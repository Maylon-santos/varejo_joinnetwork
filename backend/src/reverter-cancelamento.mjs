import {randomUUID} from 'node:crypto';
import {avaliarReversao,retratoComercial,POLITICA_REVERSAO} from './consistencia-operacoes.mjs';

// Requer transação, identidade de tenant e bloqueio da filial já adquiridos pelo
// conferidor. A única escrita comercial permitida é a marca de cancelamento.
export async function reconciliarMarca(db,{atual,venda,eventoErp,hoje,habilitada=false,agora=Date.now()}){
 if(typeof habilitada!=='boolean')throw Error('POLITICA_CANCELAMENTO_INVALIDA');
 const key=[atual.filial,atual.cod_operacao];
 const c=(await db.query("SELECT primeira_prova FROM conferencias_cancelamento WHERE filial=$1 AND tipo_operacao='S' AND cod_operacao=$2 FOR UPDATE",key)).rows[0];
 const primeira=c?.primeira_prova??null;
 const observacao=(await db.query("SELECT max(id)::text AS id FROM venda_estado_observacoes WHERE filial=$1 AND tipo_operacao='S' AND cod_operacao=$2",key)).rows[0]?.id;
 if(!habilitada)return {primeira:null,decisao:'desativada',revertida:false};
 const mudou=primeira&&/^\d+$/.test(primeira.observacao_ate??'')?(await db.query(`SELECT 1 FROM venda_estado_observacoes
  WHERE filial=$1 AND tipo_operacao='S' AND cod_operacao=$2 AND id>$3::bigint AND (cancelada_recebida OR evento_confirmado) LIMIT 1`,[...key,primeira.observacao_ate])).rowCount>0:false;
 const decisao=avaliarReversao({atual,venda,eventoErp,primeira,observacaoAtual:observacao,interrompidaPorEstadoVerdadeiro:mudou,hoje,agora});
 if(decisao.decisao!=='reverter')return {...decisao,revertida:false};
 const id=randomUUID(),antes={...retratoComercial(atual),cancelada:true,evento_local:false};
 await db.query("SET LOCAL app.integration_origin='reprocessamento'");
 const result=await db.query(`UPDATE operacoes o SET cancelada=false,atualizado_em=clock_timestamp()
  WHERE filial=$1 AND tipo_operacao='S' AND cod_operacao=$2 AND cancelada
   AND NOT EXISTS(SELECT 1 FROM cancelamentos c WHERE c.filial=o.filial AND c.tipo_operacao=o.tipo_operacao AND c.cod_operacao=o.cod_operacao)
  RETURNING md5((to_jsonb(o)-'cancelada'-'atualizado_em')::text) AS demais_campos_hash`,key);
 if(result.rowCount!==1||result.rows[0].demais_campos_hash!==atual.demais_campos_hash)throw Error('REVERSAO_ESCOPO_ALTERADO');
 const itens=(await db.query(`SELECT md5(COALESCE(jsonb_agg(to_jsonb(i) ORDER BY i.ordem),'[]'::jsonb)::text) AS hash
  FROM operacao_itens i WHERE filial=$1 AND tipo_operacao='S' AND cod_operacao=$2`,key)).rows[0].hash;
 if(itens!==atual.itens_hash)throw Error('REVERSAO_ITENS_ALTERADOS');
 await db.query(`INSERT INTO reversoes_cancelamento_auditoria(id,filial,tipo_operacao,cod_operacao,politica,responsavel,antes,depois,provas)
  VALUES($1,$2,'S',$3,$4,'sistema',$5::jsonb,$6::jsonb,$7::jsonb)`,[id,...key,POLITICA_REVERSAO,JSON.stringify(antes),JSON.stringify({...antes,cancelada:false}),JSON.stringify([decisao.primeira,decisao.atual])]);
 return {...decisao,primeira:null,revertida:true,auditoria:id};
}
