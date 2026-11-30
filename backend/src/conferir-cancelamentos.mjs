import {validarDia} from './sincronizar-cancelamentos.mjs';
import {diaMillennium} from './vendas.mjs';
import {erroSeguro} from './postgres.mjs';
import {registrarEstadoRecebido} from './observacoes-cancelamento.mjs';

export function avaliarCancelamento(atual,vendas,eventos,{filial,inicio,fim}){
 validarDia(inicio);validarDia(fim);
 if(!Array.isArray(vendas)||!Array.isArray(eventos)||inicio>fim)throw Error('PROVA_CANCELAMENTO_INVALIDA');
 if(String(atual.filial)!==String(filial)||atual.tipo_operacao!=='S'||atual.data_operacao!==inicio)throw Error('ESCOPO_CONFERENCIA_INVALIDO');
 for(const v of vendas){
  if(v.filial!==String(filial)||v.data_operacao!==inicio||typeof v.cancelada!=='boolean')throw Error('VENDA_FORA_DA_CONFERENCIA');
 }
 for(const e of eventos){
  const dia=diaMillennium(e.data_cancelou);
  if(e.filial!==String(filial)||dia<inicio||dia>fim)throw Error('EVENTO_FORA_DA_CONFERENCIA');
 }
 const evento=eventos.some(e=>e.tipo_operacao==='S'&&e.cod_operacao===atual.cod_operacao);
 const candidatas=vendas.filter(v=>v.tipo_operacao==='S'&&v.cod_operacao===atual.cod_operacao);
 if(candidatas.length>1)throw Error('VENDA_DUPLICADA_NA_CONFERENCIA');
 const venda=candidatas[0]??null;
 const dadosCoincidem=!!venda&&venda.quantidade===atual.quantidade&&String(venda.valor_final_centavos)===atual.valor_final_centavos
  &&(atual.nota===null||String(venda.complementos?.nota_fiscal?.numero_nota??'')===atual.nota);
 const situacao=atual.evento||evento?'confirmado_evento':!atual.cancelada?'sem_divergencia':!venda?'ausente':venda.cancelada?'confirmado_cabecalho':!dadosCoincidem?'dados_alterados':'divergente';
 return {situacao,venda,prova:{cancelada_local:atual.cancelada,cancelada_erp:venda?.cancelada??null,evento_local:atual.evento,evento_erp:evento,dados_coincidem:dadosCoincidem,inicio_cancelamentos:inicio,fim_cancelamentos:fim}};
}

// Uma operação por rodada do coletor existente. Não importa vendas, não avança
// cursores e não reativa operações: diagnóstico separado de autorização de ajuste.
export async function conferirCancelamento({pool,tenant,filiais,consultarVendas,consultarCancelamentos,hoje=new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}),parar=()=>false}){
 validarDia(hoje);
 const db=await pool.connect();let lock=false,job;
 try{
  if((await db.query('SELECT tenant_key FROM tenant_identity WHERE singleton')).rows[0]?.tenant_key!==tenant)throw Error('TENANT_INCORRETO');
  lock=(await db.query("SELECT pg_try_advisory_lock(hashtextextended(current_schema() || ':conferir_cancelamentos:' || $1,0)) AS ok",[tenant])).rows[0].ok;
  if(!lock)return {ocupado:true};
  job=(await db.query(`SELECT o.filial::text,o.tipo_operacao,o.cod_operacao::text,o.data_operacao::text
   FROM operacoes o LEFT JOIN conferencias_cancelamento c USING(filial,tipo_operacao,cod_operacao)
   WHERE o.filial=ANY($1::bigint[]) AND o.tipo_operacao='S' AND o.data_operacao<=$2::date
    AND o.data_operacao>=($2::date-90)
    AND ((o.cancelada AND NOT EXISTS(SELECT 1 FROM cancelamentos e WHERE e.filial=o.filial AND e.tipo_operacao=o.tipo_operacao AND e.cod_operacao=o.cod_operacao))
      OR c.situacao IN ('divergente','dados_alterados','ausente','falha'))
    AND (c.proxima_tentativa IS NULL OR c.proxima_tentativa<=clock_timestamp())
   ORDER BY c.conferido_em NULLS FIRST,o.data_operacao,o.filial,o.cod_operacao LIMIT 1`,[filiais,hoje])).rows[0];
  if(!job||parar())return {vazio:!job,interrompido:!!job};
  await db.query('BEGIN');await db.query("SET LOCAL lock_timeout='5s'");await db.query("SET LOCAL statement_timeout='40s'");
  await db.query("SELECT pg_advisory_xact_lock(hashtextextended(current_schema() || ':' || $1,0))",[job.filial]);
  const atual=(await db.query(`SELECT o.filial::text,o.tipo_operacao,o.cod_operacao::text,o.data_operacao::text,o.cancelada,o.quantidade,o.valor_final_centavos::text,
    o.complementos->'nota_fiscal'->>'numero_nota' AS nota,
    EXISTS(SELECT 1 FROM cancelamentos e WHERE e.filial=o.filial AND e.tipo_operacao=o.tipo_operacao AND e.cod_operacao=o.cod_operacao) AS evento
    FROM operacoes o WHERE o.filial=$1 AND o.tipo_operacao='S' AND o.cod_operacao=$2 FOR UPDATE`,[job.filial,job.cod_operacao])).rows[0];
  if(!atual||atual.data_operacao!==job.data_operacao)throw Error('CONFERENCIA_DESATUALIZADA');
  let resultado;
  try{
   if(atual.evento||!atual.cancelada)resultado={situacao:atual.evento?'confirmado_evento':'sem_divergencia',prova:{evento_local:atual.evento,cancelada_local:atual.cancelada}};
   else{
    if(parar())throw Error('INTERRUPCAO_SOLICITADA');
    const vendas=await consultarVendas({filial:job.filial,inicio:job.data_operacao,fim:job.data_operacao}),eventos=[];
    // Eventos são filtrados pela data do cancelamento, cobrindo todo o intervalo
    // desde a venda. Subdivisão mensal limita volume e tempo de cada resposta.
    let inicio=job.data_operacao;
    while(inicio<=hoje){
     if(parar())throw Error('INTERRUPCAO_SOLICITADA');
     const ultimo=new Date(Date.UTC(Number(inicio.slice(0,4)),Number(inicio.slice(5,7)),0)).toISOString().slice(0,10);
     const fim=ultimo<hoje?ultimo:hoje;
     eventos.push(...await consultarCancelamentos({filial:job.filial,inicio,fim}));
     inicio=new Date(Date.parse(fim)+86400000).toISOString().slice(0,10);
    }
    resultado=avaliarCancelamento(atual,vendas,eventos,{filial:job.filial,inicio:job.data_operacao,fim:hoje});
    if(resultado.venda)await registrarEstadoRecebido(db,resultado.venda,{origem:'conferencia'});
   }
  }catch(e){resultado={situacao:'falha',erro:erroSeguro(e),prova:{consulta_completa:false}};}
  const horas=resultado.situacao==='falha'?1:24;
  await db.query(`INSERT INTO conferencias_cancelamento(filial,tipo_operacao,cod_operacao,situacao,erro_codigo,prova,proxima_tentativa)
   VALUES($1,'S',$2,$3,$4,$5::jsonb,clock_timestamp()+$6*interval '1 hour')
   ON CONFLICT(filial,tipo_operacao,cod_operacao) DO UPDATE SET situacao=EXCLUDED.situacao,tentativas=conferencias_cancelamento.tentativas+1,
    conferido_em=clock_timestamp(),proxima_tentativa=EXCLUDED.proxima_tentativa,erro_codigo=EXCLUDED.erro_codigo,prova=EXCLUDED.prova`,
  [job.filial,job.cod_operacao,resultado.situacao,resultado.erro??null,JSON.stringify(resultado.prova),horas]);
  await db.query('COMMIT');
  return {filial:job.filial,situacao:resultado.situacao,...(resultado.erro?{codigo:resultado.erro}:{})};
 }catch(e){await db.query('ROLLBACK').catch(()=>{});throw e;}
 finally{if(lock)await db.query("SELECT pg_advisory_unlock(hashtextextended(current_schema() || ':conferir_cancelamentos:' || $1,0))",[tenant]);db.release();}
}
