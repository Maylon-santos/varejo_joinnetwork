// Chamado na mesma transação da importação. Só registra mudanças dos campos
// operacionais mínimos, mantendo distinta a resposta da origem do estado efetivo.
export async function registrarEstadoRecebido(db,op,{origem}={}){
 if(!origem){
  const atual=(await db.query("SELECT current_setting('app.integration_origin',true) AS origem")).rows[0]?.origem;
  origem=['historica','reprocessamento'].includes(atual)?atual:'continua';
 }
 if(!['continua','historica','reprocessamento','conferencia'].includes(origem))throw Error('ORIGEM_OBSERVACAO_INVALIDA');
 if(typeof op.cancelada!=='boolean')throw Error('ESTADO_RECEBIDO_INVALIDO');
 const nota=op.complementos?.nota_fiscal?.numero_nota??null;
 await db.query(`WITH atual AS (
   SELECT o.*,EXISTS(SELECT 1 FROM cancelamentos c WHERE c.filial=o.filial AND c.tipo_operacao=o.tipo_operacao AND c.cod_operacao=o.cod_operacao) AS evento
   FROM operacoes o WHERE o.filial=$1 AND o.tipo_operacao=$2 AND o.cod_operacao=$3
  ), anterior AS (
   SELECT * FROM venda_estado_observacoes WHERE filial=$1 AND tipo_operacao=$2 AND cod_operacao=$3 ORDER BY id DESC LIMIT 1
  )
  INSERT INTO venda_estado_observacoes(filial,tipo_operacao,cod_operacao,data_operacao,quantidade,valor_final_centavos,nota_numero,cancelada_recebida,cancelada_local,evento_confirmado,origem)
  SELECT $1,$2,$3,$4::date,$5,$6::bigint,$7,$8,o.cancelada,o.evento,$9 FROM atual o
  WHERE NOT EXISTS(SELECT 1 FROM anterior a WHERE
   ROW(a.data_operacao,a.quantidade,a.valor_final_centavos,a.nota_numero,a.cancelada_recebida,a.cancelada_local,a.evento_confirmado,a.origem)
   IS NOT DISTINCT FROM ROW($4::date,$5::integer,$6::bigint,$7::text,$8::boolean,o.cancelada,o.evento,$9::text))`,
 [op.filial,op.tipo_operacao,op.cod_operacao,op.data_operacao,op.quantidade,String(op.valor_final_centavos),nota,op.cancelada,origem]);
}
