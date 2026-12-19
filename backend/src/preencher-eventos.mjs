import {randomUUID} from 'node:crypto';
import {consultarVendas,diaMillennium} from './vendas.mjs';
import {eventoDaVenda} from './complementos-venda.mjs';
import {chaveOperacao} from './cancelamentos.mjs';
import {validarDia} from './sincronizar-cancelamentos.mjs';

export function consultarEventos(params){
 return consultarVendas({...params,resolverDuplicado:null,normalizador:(v,filial,inicio,fim)=>{
  if(String(v.filial)!==String(filial))throw Error('EVENTOS_FILIAL_INVALIDA');
  chaveOperacao(String(v.cod_operacao),v.tipo_operacao,String(filial));
  if(!['S','E'].includes(v.tipo_operacao))throw Error('EVENTOS_TIPO_INVALIDO');
  const dia=diaMillennium(v.data);if(dia<inicio||dia>fim)throw Error('EVENTOS_DATA_INVALIDA');
  return {filial:String(filial),cod_operacao:String(v.cod_operacao),tipo_operacao:v.tipo_operacao,data_operacao:dia,...eventoDaVenda(v)};
 }});
}

// Enriquecimento de metadados: não usa salvarOperacoes nem reimporta itens/valores.
export async function preencherEventos({pool,tenant,filial,inicio,fim,responsavel,consultar,aplicar=false}){
 validarDia(inicio);validarDia(fim);
 if(!tenant||typeof responsavel!=='string'||!responsavel||responsavel.length>120||inicio>fim||Date.parse(fim)-Date.parse(inicio)>30*86400000)throw Error('EVENTOS_CONFIGURACAO_INVALIDA');
 chaveOperacao('0','S',String(filial));
 const recebidos=await consultar({filial:String(filial),inicio,fim});
 const mapa=new Map();
 for(const op of recebidos){
  if(op.filial!==String(filial)||op.data_operacao<inicio||op.data_operacao>fim)throw Error('EVENTOS_ESCOPO_INVALIDO');
  chaveOperacao(op.cod_operacao,op.tipo_operacao,op.filial);
  const normalized=eventoDaVenda({codigo:op.evento_codigo,descricao_evento:op.evento_descricao});
  const k=op.tipo_operacao+':'+op.cod_operacao;
  if(mapa.has(k)&&JSON.stringify(mapa.get(k))!==JSON.stringify(op))throw Error('EVENTOS_DUPLICADO_CONFLITANTE');
  mapa.set(k,{...op,...normalized});
 }
 const db=await pool.connect();
 try{
  await db.query('BEGIN');await db.query("SET LOCAL lock_timeout='5s'");await db.query("SET LOCAL statement_timeout='40s'");
  if((await db.query('SELECT tenant_key FROM tenant_identity WHERE singleton')).rows[0]?.tenant_key!==tenant)throw Error('TENANT_INCORRETO');
  await db.query("SELECT pg_advisory_xact_lock(hashtextextended(current_schema() || ':' || $1,0))",[String(filial)]);
  const locais=(await db.query("SELECT tipo_operacao,cod_operacao::text,to_char(data_operacao,'YYYY-MM-DD') dia,evento_codigo,complementos->>'evento_descricao' evento_descricao FROM operacoes WHERE filial=$1 AND data_operacao BETWEEN $2 AND $3 FOR UPDATE",[filial,inicio,fim])).rows;
  const mudancas=[];let pendentes=0;
  for(const local of locais){
   const op=mapa.get(local.tipo_operacao+':'+local.cod_operacao);
   if(!op||op.data_operacao!==local.dia)throw Error('EVENTOS_OPERACAO_AUSENTE_OU_DATA_DIVERGENTE');
   if(!op.evento_codigo||!op.evento_descricao){pendentes++;continue;}
   if(local.evento_codigo===op.evento_codigo&&local.evento_descricao===op.evento_descricao)continue;
   mudancas.push({id:randomUUID(),tipo:local.tipo_operacao,operacao:local.cod_operacao,codigo:op.evento_codigo,descricao:op.evento_descricao,
    antes:{evento_codigo:local.evento_codigo,evento_descricao:local.evento_descricao},depois:{evento_codigo:op.evento_codigo,evento_descricao:op.evento_descricao}});
  }
  if(aplicar&&mudancas.length){
   await db.query("SET LOCAL app.integration_origin='enriquecimento_eventos'");
   const result=await db.query(`WITH novos AS (SELECT * FROM jsonb_to_recordset($2::jsonb) AS x(id uuid,tipo text,operacao text,codigo text,descricao text,antes jsonb,depois jsonb)),
    gravados AS (UPDATE operacoes o SET evento_codigo=n.codigo,complementos=COALESCE(o.complementos,'{}'::jsonb)||jsonb_build_object('evento_descricao',n.descricao),atualizado_em=now()
     FROM novos n WHERE o.filial=$1 AND o.tipo_operacao=n.tipo AND o.cod_operacao=n.operacao::bigint RETURNING o.tipo_operacao,o.cod_operacao)
    INSERT INTO eventos_operacao_auditoria(id,tenant_key,filial,tipo_operacao,cod_operacao,responsavel,antes,depois)
     SELECT n.id,$3,$1,n.tipo,n.operacao::bigint,$4,n.antes,n.depois FROM novos n JOIN gravados g ON g.tipo_operacao=n.tipo AND g.cod_operacao=n.operacao::bigint`,[filial,JSON.stringify(mudancas),tenant,responsavel]);
   if(result.rowCount!==mudancas.length)throw Error('EVENTOS_AUDITORIA_INCOMPLETA');
  }
  await db.query('COMMIT');return {filial:String(filial),inicio,fim,operacoes:locais.length,alteracoes:mudancas.length,aplicadas:aplicar?mudancas.length:0,pendentes};
 }catch(e){await db.query('ROLLBACK');throw e;}finally{db.release();}
}
