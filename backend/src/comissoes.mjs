import {ErroApi,elegivel} from './painel.mjs';
import {periodoMeta} from './consolidado.mjs';
import {uuidMeta,requisicaoMensal} from './metas-crescimento.mjs';
import {validarDia} from './sincronizar-cancelamentos.mjs';
import {calcularComissoes,validarConfiguracaoComissoes,hashComissao} from './comissoes-calculo.mjs';
const campos='filial::text,competencia::text,versao,configuracao,situacao,fechamento,envio,pagamento,atualizado_em::text';
const vazio=(filial,mes)=>({filial,competencia:mes+'-01',versao:0,configuracao:{regras:[],participantes:[]},situacao:'aberta',fechamento:null,envio:null,pagamento:null});
const texto=(v,max=500)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const camposExatos=(v,ks)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join(',')===[...ks].sort().join(',');
export function criarComissoes({escopo,transacao,hoje}){
 function autorizar(u,f,p='comissoes:ler'){
  if(!escopo(u,'comissoes:ler').includes(f)||!escopo(u,p).includes(f))throw new ErroApi(403,'FILIAL_NAO_AUTORIZADA');
 }
 async function ler(db,f,mes){return (await db.query(`SELECT ${campos} FROM comissoes_meses WHERE filial=$1 AND competencia=$2`,[f,mes+'-01'])).rows[0]??vazio(f,mes);}
 async function previa(db,f,mes,row){
  const {inicio,fim}=periodoMeta(mes);
  // Snapshot consistente de fontes locais. Não consulta nem altera o ERP.
  const operacoes=(await db.query(`SELECT o.cod_operacao::text,o.tipo_operacao,o.filial::text,o.data_operacao::text,o.quantidade::text,o.valor_final_centavos::text,o.cancelada,o.vendedor_codigo,o.conciliacao,o.erro_erp_confirmado_por::text,
    EXISTS(SELECT 1 FROM cancelamentos c WHERE c.filial=o.filial AND c.tipo_operacao=o.tipo_operacao AND c.cod_operacao=o.cod_operacao) AS evento_cancelamento,
    to_jsonb(o) AS registro,
    (SELECT jsonb_agg(to_jsonb(i) ORDER BY i.ordem) FROM operacao_itens i WHERE i.filial=o.filial AND i.tipo_operacao=o.tipo_operacao AND i.cod_operacao=o.cod_operacao) AS itens
    FROM operacoes o WHERE o.filial=$1 AND o.data_operacao BETWEEN $2 AND $3 ORDER BY o.cod_operacao,o.tipo_operacao`,[f,inicio,fim])).rows;
  for(const o of operacoes){o.registro_hash=hashComissao(o.registro);delete o.registro;}
  const metaLoja=(await db.query('SELECT valor_centavos::text,versao FROM metas_filiais WHERE filial=$1 AND competencia=$2',[f,inicio])).rows[0]??null;
  const metasVendedores=(await db.query('SELECT vendedor_codigo,valor_centavos::text,pa_centesimos,ticket_centavos::text,versao FROM metas_vendedores WHERE filial=$1 AND competencia=$2 ORDER BY vendedor_codigo',[f,inicio])).rows;
  const cobertura=(await db.query("SELECT recurso,ate::text FROM sync_checkpoints WHERE filial=$1 AND recurso IN ('vendas','cancelamentos') ORDER BY recurso",[f])).rows;
  const calculo=calcularComissoes({configuracao:row.configuracao,operacoes,metaLoja,metasVendedores});
  if(fim>=hoje())calculo.pendencias.push('Competência ainda não encerrada');
  if(cobertura.length!==2||cobertura.some(c=>c.ate<fim))calculo.pendencias.push('Sincronização de vendas/cancelamentos não cobre o fim do mês');
  const fontes={operacoes,meta_loja:metaLoja,metas_vendedores:metasVendedores,cobertura};
  const assinatura=hashComissao({filial:f,competencia:mes,versao:row.versao,configuracao:row.configuracao,fontes});
  return {...calculo,assinatura,inicio,fim,criterio:'Cabeçalhos de vendas S não canceladas, por data da operação. Entradas E não são descontadas. Conferir descontos, frete e devoluções antes da aprovação.',fontes};
 }
 async function previaCopia(db,f,mes,ate){
  periodoMeta(mes);periodoMeta(ate);const meses=[];let d=new Date(mes+'-01T12:00:00Z');
  while(true){d.setUTCMonth(d.getUTCMonth()+1);const m=d.toISOString().slice(0,7);if(m>ate)break;meses.push(m);if(meses.length>12)throw new ErroApi(400,'COMISSAO_COPIA_INVALIDA');}
  if(!meses.length)throw new ErroApi(400,'COMISSAO_COPIA_INVALIDA');
  const origem=await ler(db,f,mes);if(!origem.configuracao.regras.length)throw new ErroApi(400,'COMISSAO_COPIA_INVALIDA');
  const destinos=[];for(const m of meses){const r=await ler(db,f,m);destinos.push({competencia:m,versao:r.versao,situacao:r.situacao,regras_existentes:r.configuracao.regras.length});}
  return {origem:mes,ate,destinos,assinatura:hashComissao({filial:f,origem,ate,destinos})};
 }
 const permissoes=u=>Object.fromEntries(['gerenciar','aprovar','dp','pagar'].map(p=>[p,u.permissoes.includes('comissoes:'+p)]));
 return {
  listarComissoes:async user=>{
   const fs=escopo(user,'comissoes:ler');return transacao(async db=>({filiais:(await db.query('SELECT filial::text,cod_filial,fantasia FROM cadastro_filiais WHERE filial=ANY($1::bigint[]) ORDER BY cod_filial,filial',[fs])).rows,permissoes:permissoes(user)}));
  },
  consultarComissoes:async(user,f,mes)=>{
   autorizar(user,f);periodoMeta(mes);
   return transacao(async db=>{
    const row=await ler(db,f,mes),p=await previa(db,f,mes,row);
    const historico=(await db.query('SELECT acao,ator_id::text,criado_em::text,depois->>\'versao\' AS versao,depois->\'envio\' AS envio,depois->\'pagamento\' AS pagamento FROM comissoes_historico WHERE filial=$1 AND competencia=$2 ORDER BY criado_em DESC,requisicao LIMIT 30',[f,mes+'-01'])).rows;
    const {inicio,fim}=periodoMeta(mes);
    const vendedores=(await db.query(`WITH cadastro AS (
     SELECT DISTINCT ON(vendedor_codigo) vendedor_codigo,vendedor_nome FROM operacoes
     WHERE filial=$1 AND NULLIF(btrim(vendedor_codigo),'') IS NOT NULL
     ORDER BY vendedor_codigo,data_operacao DESC,cod_operacao DESC
    ), movimento AS (
     SELECT o.vendedor_codigo,count(*)::int AS vendas_no_mes,max(o.data_operacao)::text AS ultima_venda_no_mes
     FROM operacoes o WHERE o.filial=$1 AND o.data_operacao BETWEEN $2 AND $3 AND ${elegivel} GROUP BY o.vendedor_codigo
    ) SELECT $1::text AS filial,c.vendedor_codigo,c.vendedor_nome,COALESCE(m.vendas_no_mes,0) AS vendas_no_mes,m.ultima_venda_no_mes
     FROM cadastro c LEFT JOIN movimento m USING(vendedor_codigo) ORDER BY c.vendedor_nome NULLS LAST,c.vendedor_codigo`,[f,inicio,fim])).rows;
    const {fontes,...publica}=p;
    return {mes:row,previa:publica,vendedores,historico,permissoes:permissoes(user)};
   });
  },
  previaCopiaComissoes:async(user,f,mes,body)=>{
   autorizar(user,f,'comissoes:gerenciar');if(!camposExatos(body,['ate']))throw new ErroApi(400,'COMISSAO_COPIA_INVALIDA');
   return transacao(db=>previaCopia(db,f,mes,body.ate));
  },
  copiarComissoes:async(user,f,mes,body,revalidar=async()=>user)=>{
   autorizar(user,f,'comissoes:gerenciar');
   if(!camposExatos(body,['ate','destinos','assinatura','requisicao'])||!uuidMeta(body.requisicao)||!Array.isArray(body.destinos)||!body.destinos.length||body.destinos.length>12||new Set(body.destinos.map(d=>d?.competencia)).size!==body.destinos.length||body.destinos.some(d=>!camposExatos(d,['competencia','substituir'])||typeof d.substituir!=='boolean'))throw new ErroApi(400,'COMISSAO_COPIA_INVALIDA');
   periodoMeta(mes);periodoMeta(body.ate);for(const d of body.destinos)periodoMeta(d.competencia);
   const hash=hashComissao({f,mes,body}),destinos=[...body.destinos].sort((a,b)=>a.competencia.localeCompare(b.competencia)),ids=destinos.map(d=>requisicaoMensal(body.requisicao,d.competencia,destinos[0].competencia));
   return transacao(async db=>{
    await db.query("SET LOCAL lock_timeout='5s'");
    // Mesma ordem em todos os lotes e no cadastro mensal: não há escrita parcial.
    for(const m of [...new Set([mes,...destinos.map(d=>d.competencia)])].sort())await db.query("SELECT pg_advisory_xact_lock(hashtextextended(current_schema() || ':comissoes:' || $1 || ':' || $2,0))",[f,m]);
    const atual=await revalidar();if(!atual||atual.id!==user.id)throw new ErroApi(403,'RECURSO_NAO_AUTORIZADO');autorizar(atual,f,'comissoes:gerenciar');
    const repetidas=(await db.query('SELECT ator_id,pedido_hash FROM comissoes_historico WHERE requisicao=ANY($1::uuid[])',[ids])).rows;
    if(repetidas.length){if(repetidas.length!==ids.length||repetidas.some(r=>r.ator_id!==user.id||r.pedido_hash!==hash))throw new ErroApi(409,'REQUISICAO_REUTILIZADA');return {salvos:ids.length,repetida:true};}
    const p=await previaCopia(db,f,mes,body.ate);if(p.assinatura!==body.assinatura)throw new ErroApi(409,'COMISSAO_PREVIA_DESATUALIZADA');
    const origem=await ler(db,f,mes);
    for(let i=0;i<destinos.length;i++){
     const d=destinos[i],item=p.destinos.find(x=>x.competencia===d.competencia);
     if(!item||item.situacao!=='aberta'||(item.regras_existentes&&!d.substituir))throw new ErroApi(409,'COMISSAO_COPIA_PROTEGIDA');
     const antes=await ler(db,f,d.competencia),depois={...antes,versao:antes.versao+1,configuracao:{...antes.configuracao,regras:origem.configuracao.regras}};
     await db.query(`INSERT INTO comissoes_meses(filial,competencia,versao,configuracao,atualizado_por) VALUES($1,$2,$3,$4::jsonb,$5) ON CONFLICT(filial,competencia) DO UPDATE SET versao=EXCLUDED.versao,configuracao=EXCLUDED.configuracao,atualizado_por=EXCLUDED.atualizado_por,atualizado_em=now()`,[f,d.competencia+'-01',depois.versao,JSON.stringify(depois.configuracao),user.id]);
     await db.query("INSERT INTO comissoes_historico(requisicao,filial,competencia,ator_id,acao,pedido_hash,antes,depois) VALUES($1,$2,$3,$4,'copiar_regras',$5,$6::jsonb,$7::jsonb)",[ids[i],f,d.competencia+'-01',user.id,hash,JSON.stringify(antes),JSON.stringify(depois)]);
    }
    return {salvos:ids.length,repetida:false};
   },true).catch(e=>{if(e.code==='23505')throw new ErroApi(409,'REQUISICAO_REUTILIZADA');if(e.code==='55P03')throw new ErroApi(409,'COMISSAO_EM_EDICAO');throw e;});
  },
  alterarComissoes:async(user,f,mes,acao,body,revalidar=async()=>user)=>{
   const permissoesAcao={configurar:'gerenciar',aprovar:'aprovar',reabrir:'aprovar',enviar_dp:'dp',registrar_pagamento:'pagar'};
   if(!permissoesAcao[acao])throw new ErroApi(404,'ROTA_NAO_ENCONTRADA');
   autorizar(user,f,'comissoes:'+permissoesAcao[acao]);periodoMeta(mes);
   if(!camposExatos(body,['versao','requisicao','dados'])||!uuidMeta(body.requisicao)||!Number.isInteger(body.versao)||body.versao<0||body.versao>2147483646)throw new ErroApi(400,'COMISSAO_DADOS_INVALIDOS');
   const hash=hashComissao({f,mes,acao,body});
   return transacao(async db=>{
    await db.query("SET LOCAL lock_timeout='5s'");
    await db.query("SELECT pg_advisory_xact_lock(hashtextextended(current_schema() || ':comissoes:' || $1 || ':' || $2,0))",[f,mes]);
    const atual=await revalidar();if(!atual||atual.id!==user.id)throw new ErroApi(403,'RECURSO_NAO_AUTORIZADO');autorizar(atual,f,'comissoes:'+permissoesAcao[acao]);
    const anterior=(await db.query('SELECT ator_id,pedido_hash,depois FROM comissoes_historico WHERE requisicao=$1',[body.requisicao])).rows[0];
    if(anterior){if(anterior.ator_id!==user.id||anterior.pedido_hash!==hash)throw new ErroApi(409,'REQUISICAO_REUTILIZADA');return {mes:anterior.depois,repetida:true};}
    const antes=await ler(db,f,mes),depois=structuredClone(antes),d=body.dados;
    if(antes.versao!==body.versao)throw new ErroApi(409,'COMISSAO_DESATUALIZADA');
    const momento=new Date().toISOString();
    if(acao==='configurar'){
     if(antes.situacao!=='aberta')throw new ErroApi(409,'COMISSAO_FECHADA');
     depois.configuracao=validarConfiguracaoComissoes(d);
     for(const p of d.participantes.filter(p=>p.codigo!==null)){
      if(!(await db.query('SELECT 1 FROM operacoes WHERE filial=$1 AND vendedor_codigo=$2 LIMIT 1',[f,p.codigo])).rowCount)throw new ErroApi(400,'COMISSAO_VENDEDOR_INVALIDO');
     }
    }else if(acao==='aprovar'){
     if(antes.situacao!=='aberta')throw new ErroApi(409,'COMISSAO_FECHADA');
     if(!camposExatos(d,['assinatura','conferencia_erp','criterio_comercial','observacao'])||d.conferencia_erp!==true||d.criterio_comercial!==true||!texto(d.observacao))throw new ErroApi(400,'COMISSAO_CONFERENCIA_OBRIGATORIA');
     const p=await previa(db,f,mes,antes);
     if(p.assinatura!==d.assinatura)throw new ErroApi(409,'COMISSAO_PREVIA_DESATUALIZADA');
     if(p.pendencias.length)throw new ErroApi(409,'COMISSAO_PENDENCIAS');
     depois.situacao='aprovada';depois.envio=null;depois.pagamento=null;
     depois.fechamento={...p,configuracao:antes.configuracao,versao:antes.versao+1,aprovado_por:user.id,aprovado_em:momento,conferencia:d,substitui_versao:antes.fechamento?.versao??null};
    }else if(acao==='reabrir'){
     if(!['aprovada','enviada_dp'].includes(antes.situacao))throw new ErroApi(409,'COMISSAO_TRANSICAO_INVALIDA');
     if(!camposExatos(d,['motivo'])||!texto(d.motivo))throw new ErroApi(400,'COMISSAO_DADOS_INVALIDOS');
     depois.situacao='aberta';depois.envio=null;depois.pagamento=null;
     // O relatório aprovado anterior permanece no histórico e como referência de substituição.
    }else if(acao==='enviar_dp'){
     if(antes.situacao!=='aprovada')throw new ErroApi(409,'COMISSAO_TRANSICAO_INVALIDA');
     if(!camposExatos(d,['destinatario','canal','referencia','substituicao_comunicada'])||!texto(d.destinatario,254)||!texto(d.canal,80)||!texto(d.referencia)||typeof d.substituicao_comunicada!=='boolean'||(antes.fechamento.substitui_versao&&!d.substituicao_comunicada))throw new ErroApi(400,'COMISSAO_ENVIO_INVALIDO');
     depois.situacao='enviada_dp';depois.envio={...d,versao_fechamento:antes.fechamento.versao,responsavel:user.id,enviado_em:momento,enviado_dia:hoje()};
    }else if(acao==='registrar_pagamento'){
     if(antes.situacao!=='enviada_dp')throw new ErroApi(409,'COMISSAO_TRANSICAO_INVALIDA');
     if(!camposExatos(d,['data','referencia'])||!texto(d.referencia))throw new ErroApi(400,'COMISSAO_DADOS_INVALIDOS');
     try{validarDia(d.data);}catch{throw new ErroApi(400,'COMISSAO_DADOS_INVALIDOS');}
     if(d.data>hoje()||d.data<antes.envio.enviado_dia)throw new ErroApi(400,'COMISSAO_DATA_PAGAMENTO_INVALIDA');
     depois.situacao='pagamento_registrado';depois.pagamento={...d,versao_fechamento:antes.fechamento.versao,total_centavos:antes.fechamento.total.total_centavos,responsavel:user.id,registrado_em:momento};
    }
    depois.versao=antes.versao+1;
    await db.query(`INSERT INTO comissoes_meses(filial,competencia,versao,configuracao,situacao,fechamento,envio,pagamento,atualizado_por) VALUES($1,$2,$3,$4::jsonb,$5,$6::jsonb,$7::jsonb,$8::jsonb,$9)
     ON CONFLICT(filial,competencia) DO UPDATE SET versao=EXCLUDED.versao,configuracao=EXCLUDED.configuracao,situacao=EXCLUDED.situacao,fechamento=EXCLUDED.fechamento,envio=EXCLUDED.envio,pagamento=EXCLUDED.pagamento,atualizado_por=EXCLUDED.atualizado_por,atualizado_em=now()`,[f,mes+'-01',depois.versao,JSON.stringify(depois.configuracao),depois.situacao,JSON.stringify(depois.fechamento),JSON.stringify(depois.envio),JSON.stringify(depois.pagamento),user.id]);
    await db.query('INSERT INTO comissoes_historico(requisicao,filial,competencia,ator_id,acao,pedido_hash,antes,depois) VALUES($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb)',[body.requisicao,f,mes+'-01',user.id,acao,hash,JSON.stringify(antes),JSON.stringify(depois)]);
    return {mes:depois,repetida:false};
   },true).catch(e=>{if(e.code==='23505')throw new ErroApi(409,'REQUISICAO_REUTILIZADA');if(e.code==='55P03')throw new ErroApi(409,'COMISSAO_EM_EDICAO');throw e;});
  }
 };
}
