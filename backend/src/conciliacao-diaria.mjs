import {validarDia} from './sincronizar-cancelamentos.mjs';
import {compararDia,validarEventos} from './consistencia-operacoes.mjs';
import {erroSeguro} from './postgres.mjs';

export function diasEncerrados(hoje,quantidade=7){
 validarDia(hoje);if(!Number.isInteger(quantidade)||quantidade<1||quantidade>7)throw Error('JANELA_CONCILIACAO_INVALIDA');
 return Array.from({length:quantidade},(_,i)=>new Date(Date.parse(hoje)-(i+1)*86400000).toISOString().slice(0,10));
}
export async function eventosDoPeriodo(consultar,{filial,inicio,fim,parar=()=>false}){
 validarDia(inicio);validarDia(fim);if(inicio>fim)throw Error('PERIODO_CONCILIACAO_INVALIDO');
 const eventos=[];let cursor=inicio;
 while(cursor<=fim){
  if(parar())throw Error('INTERRUPCAO_SOLICITADA');
  const ultimo=new Date(Date.UTC(Number(cursor.slice(0,4)),Number(cursor.slice(5,7)),0)).toISOString().slice(0,10),ate=ultimo<fim?ultimo:fim;
  const rows=await consultar({filial,inicio:cursor,fim:ate});validarEventos(rows,{filial,inicio:cursor,fim:ate});eventos.push(...rows);
  cursor=new Date(Date.parse(ate)+86400000).toISOString().slice(0,10);
 }
 return eventos;
}
export async function lerDia(db,filial,dia){
 return (await db.query(`SELECT o.filial::text,o.tipo_operacao,o.cod_operacao::text,o.data_operacao::text,o.quantidade,o.valor_final_centavos::text,o.cancelada,
  o.complementos->'nota_fiscal'->>'numero_nota' AS nota,
  EXISTS(SELECT 1 FROM cancelamentos c WHERE c.filial=o.filial AND c.tipo_operacao=o.tipo_operacao AND c.cod_operacao=o.cod_operacao) AS evento,
  COALESCE((SELECT jsonb_agg(jsonb_build_object('sku',i.sku,'cod_produto',i.cod_produto,'quantidade',i.quantidade,'preco_centavos',i.preco_centavos::text) ORDER BY i.ordem)
   FROM operacao_itens i WHERE i.filial=o.filial AND i.tipo_operacao=o.tipo_operacao AND i.cod_operacao=o.cod_operacao),'[]'::jsonb) AS itens
  FROM operacoes o WHERE o.filial=$1 AND o.data_operacao=$2::date AND o.tipo_operacao='S' ORDER BY o.cod_operacao`,[filial,dia])).rows;
}

export async function conciliarDia({pool,tenant,filiais,consultarVendas,consultarCancelamentos,hoje=new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}),parar=()=>false}){
 const dias=diasEncerrados(hoje),db=await pool.connect();let lock=false,job;
 try{
  if((await db.query('SELECT tenant_key FROM tenant_identity WHERE singleton')).rows[0]?.tenant_key!==tenant)throw Error('TENANT_INCORRETO');
  lock=(await db.query("SELECT pg_try_advisory_lock(hashtextextended(current_schema() || ':conciliacao_diaria:' || $1,0)) AS ok",[tenant])).rows[0].ok;
  if(!lock)return {ocupado:true};
  job=(await db.query(`SELECT f::text AS filial,d::text AS dia FROM unnest($1::bigint[]) f CROSS JOIN unnest($2::date[]) d
   LEFT JOIN conciliacoes_diarias c ON c.filial=f AND c.dia=d
   WHERE c.proxima_tentativa IS NULL OR c.proxima_tentativa<=clock_timestamp()
   ORDER BY (c.conferido_em IS NULL) DESC,d DESC,c.conferido_em NULLS FIRST,f LIMIT 1`,[filiais,dias])).rows[0];
  if(!job||parar())return {vazio:!job,interrompido:!!job};
  await db.query('BEGIN');await db.query("SET LOCAL lock_timeout='5s'");await db.query("SET LOCAL statement_timeout='40s'");
  await db.query("SELECT pg_advisory_xact_lock(hashtextextended(current_schema() || ':' || $1,0))",[job.filial]);
  const inicio=(await db.query('SELECT clock_timestamp() AS instante')).rows[0].instante;
  const cobertura=(await db.query(`SELECT c.recurso,c.ate::text,COALESCE(s.falhas_consecutivas,1) AS falhas,
    COALESCE(s.ultimo_sucesso>clock_timestamp()-interval '30 minutes',false) AS recente
    FROM sync_checkpoints c LEFT JOIN sync_status s USING(filial,recurso)
    WHERE c.filial=$1 AND c.recurso IN ('vendas','cancelamentos')`,[job.filial])).rows;
  const pronto=cobertura.length===2&&cobertura.every(c=>c.falhas===0&&c.recente&&c.ate>=(c.recurso==='vendas'?job.dia:hoje));
  let resultado,erro=null;
  if(!pronto)resultado={situacao:'aguardando_sincronizacao',consulta_completa:false};
  else{
   // Exceções do ERP não tornam uma ausência ou divergência em prova completa.
   let vendas,eventos;
   try{
    if(parar())throw Error('INTERRUPCAO_SOLICITADA');
    vendas=await consultarVendas({filial:job.filial,inicio:job.dia,fim:job.dia});
    eventos=await eventosDoPeriodo(consultarCancelamentos,{filial:job.filial,inicio:job.dia,fim:hoje,parar});
   }catch(e){erro=erroSeguro(e);}
   if(erro)resultado={situacao:'falha',consulta_completa:false};
   else{
    const locais=await lerDia(db,job.filial,job.dia);
    try{resultado={...compararDia({filial:job.filial,dia:job.dia,ate:hoje,locais,vendas,eventos}),consulta_completa:true,cancelamentos_ate:hoje};}
    catch(e){erro=erroSeguro(e);resultado={situacao:'falha',consulta_completa:false};}
   }
  }
  const minutos=resultado.situacao==='aguardando_sincronizacao'?15:resultado.situacao==='falha'?60:resultado.situacao==='divergente'?30:24*60;
  await db.query(`INSERT INTO conciliacoes_diarias(filial,dia,situacao,iniciado_em,erro_codigo,resultado,proxima_tentativa)
   VALUES($1,$2::date,$3,$4,$5,$6::jsonb,clock_timestamp()+$7*interval '1 minute')
   ON CONFLICT(filial,dia) DO UPDATE SET situacao=EXCLUDED.situacao,tentativas=conciliacoes_diarias.tentativas+1,
    iniciado_em=EXCLUDED.iniciado_em,conferido_em=clock_timestamp(),erro_codigo=EXCLUDED.erro_codigo,resultado=EXCLUDED.resultado,proxima_tentativa=EXCLUDED.proxima_tentativa`,
  [job.filial,job.dia,resultado.situacao,inicio,erro,JSON.stringify(resultado),minutos]);
  await db.query('COMMIT');return {filial:job.filial,dia:job.dia,situacao:resultado.situacao,operacoesDivergentes:resultado.operacoes_divergentes??null,...(erro?{codigo:erro}:{})};
 }catch(e){await db.query('ROLLBACK').catch(()=>{});throw e;}
 finally{try{if(lock)await db.query("SELECT pg_advisory_unlock(hashtextextended(current_schema() || ':conciliacao_diaria:' || $1,0))",[tenant]);}finally{db.release();}}
}
