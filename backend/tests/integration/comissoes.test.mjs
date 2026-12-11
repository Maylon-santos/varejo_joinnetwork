import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {ambienteFila} from '../fixtures/fila.mjs';
import {criarConsolidado} from '../../src/consolidado.mjs';
const mes='2026-11',url='/api/v1/comissoes/1/'+mes;
const regra=(patch={})=>({id:randomUUID(),nome:'Comissão',cargo:'vendedor',tipo:'comissao',base:'proprias',percentual:'1.00',valor:null,condicoes:{vendas:null,pa:null,ticket:null},ativa:true,grupo:null,...patch});
const pessoa=(patch={})=>({id:randomUUID(),nome:'Pessoa de exemplo',codigo:'10',cargo:'vendedor',ativo:true,ajuste:'0.00',motivo_ajuste:'',...patch});
const config=()=>({regras:[regra()],participantes:[pessoa()]});
async function req(e,path=url,{method='GET',body,role='admin'}={}){const r=await fetch(e.base+path,{method,headers:{Authorization:'Bearer '+e.tokens[role],'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,body:await r.json()};}
const post=(e,acao,dados,versao,requisicao=randomUUID(),path=url)=>req(e,path+'/'+acao,{method:'POST',body:{dados,versao,requisicao}});
async function preparar(e){
 await e.pool.query("UPDATE operacoes SET data_operacao='2026-11-10',conciliacao='conciliada',valor_final_centavos=10000,quantidade=2");
 await e.pool.query("INSERT INTO sync_checkpoints(recurso,filial,ate) VALUES('vendas',1,'2026-11-30'),('cancelamentos',1,'2026-11-30')");
}
const aprovacao=p=>({assinatura:p.assinatura,conferencia_erp:true,criterio_comercial:true,observacao:'Mês conferido no ERP e critério comercial validado.'});
test('processo completo: prévia, aprovação imutável, envio externo e pagamento auditados/idempotentes',async()=>{
 const e=await ambienteFila({hoje:()=> '2026-12-10'});try{
  await preparar(e);const antes=(await e.pool.query('SELECT row_to_json(o)::text AS r FROM operacoes o ORDER BY filial,cod_operacao')).rows;
  const c=config();assert.equal((await post(e,'configurar',c,0)).status,200);
  let d=(await req(e)).body;assert.equal(d.previa.total.comissao_centavos,'100');assert.deepEqual(d.previa.pendencias,[]);
  assert.equal((await post(e,'enviar_dp',{destinatario:'DP',canal:'Portal',referencia:'P-1',substituicao_comunicada:false},1)).status,409);
  const aprov=aprovacao(d.previa),id=randomUUID();const a=await post(e,'aprovar',aprov,1,id);assert.equal(a.status,200);assert.equal((await post(e,'aprovar',aprov,1,id)).body.repetida,true);
  assert.equal((await post(e,'configurar',c,2)).status,409);
  assert.equal((await post(e,'registrar_pagamento',{data:'2026-12-10',referencia:'P-2'},2)).status,409);
  const envio={destinatario:'Departamento Pessoal',canal:'Portal corporativo',referencia:'P-1',substituicao_comunicada:false};
  assert.equal((await post(e,'enviar_dp',envio,2)).status,200);
  const pagamento={data:'2026-12-10',referencia:'Folha 123'},pid=randomUUID();assert.equal((await post(e,'registrar_pagamento',pagamento,3,pid)).status,200);assert.equal((await post(e,'registrar_pagamento',pagamento,3,pid)).body.repetida,true);
  assert.equal((await post(e,'reabrir',{motivo:'Revisar'},4)).status,409);
  await e.pool.query("UPDATE operacoes SET valor_final_centavos=20000 WHERE filial=1 AND cod_operacao=10");
  d=(await req(e)).body;assert.equal(d.mes.situacao,'pagamento_registrado');assert.equal(d.mes.fechamento.total.total_centavos,'100');assert.equal(d.previa.total.total_centavos,'200');
  assert.equal(d.mes.pagamento.versao_fechamento,2);assert.equal(d.historico.length,4);
  assert.equal((await e.pool.query('SELECT count(*)::int AS n FROM metas_filiais')).rows[0].n,0);
  await e.pool.query("UPDATE operacoes SET valor_final_centavos=10000 WHERE filial=1 AND cod_operacao=10");assert.deepEqual((await e.pool.query('SELECT row_to_json(o)::text AS r FROM operacoes o ORDER BY filial,cod_operacao')).rows,antes);
 }finally{await e.close();}
});
test('pendências, mês aberto, cobertura e prévia alterada bloqueiam aprovação sem alterar vendas',async()=>{
 const e=await ambienteFila({hoje:()=> '2026-12-10'});try{
  await preparar(e);await post(e,'configurar',config(),0);let d=(await req(e)).body;
  await e.pool.query("UPDATE operacoes SET valor_final_centavos=20000 WHERE filial=1 AND cod_operacao=10");assert.equal((await post(e,'aprovar',aprovacao(d.previa),1)).status,409);
  await e.pool.query("UPDATE operacoes SET conciliacao='pendente' WHERE filial=1 AND cod_operacao=10");d=(await req(e)).body;assert.equal((await post(e,'aprovar',aprovacao(d.previa),1)).body.erro,'COMISSAO_PENDENCIAS');
  await e.pool.query("UPDATE operacoes SET conciliacao='conciliada' WHERE filial=1");await e.pool.query("DELETE FROM sync_checkpoints WHERE recurso='cancelamentos'");d=(await req(e)).body;assert.ok(d.previa.pendencias.some(p=>p.includes('Sincronização')));
  assert.equal((await post(e,'aprovar',aprovacao(d.previa),1)).status,409);
  const current=await req(e,url.replace('2026-11','2026-12'));assert.ok(current.body.previa.pendencias.some(p=>p.includes('encerrada')));
  assert.equal((await e.pool.query("SELECT count(*)::int AS n FROM comissoes_historico WHERE acao='aprovar'")).rows[0].n,0);
 }finally{await e.close();}
});
test('reabertura mantém a versão anterior e exige comunicação da substituição ao DP',async()=>{
 const e=await ambienteFila({hoje:()=> '2026-12-10'});try{
  await preparar(e);await post(e,'configurar',config(),0);const d=(await req(e)).body;await post(e,'aprovar',aprovacao(d.previa),1);const envio={destinatario:'DP',canal:'Portal',referencia:'P-1',substituicao_comunicada:false};await post(e,'enviar_dp',envio,2);
  assert.equal((await post(e,'reabrir',{motivo:'Correção conferida'},3)).status,200);let n=(await req(e)).body;assert.equal(n.mes.fechamento.versao,2);assert.equal(n.mes.envio,null);await post(e,'aprovar',aprovacao(n.previa),4);
  assert.equal((await post(e,'enviar_dp',envio,5)).body.erro,'COMISSAO_ENVIO_INVALIDO');assert.equal((await post(e,'enviar_dp',{...envio,substituicao_comunicada:true},5)).status,200);
  n=(await req(e)).body;assert.equal(n.mes.fechamento.substitui_versao,2);assert.equal(n.mes.envio.versao_fechamento,5);assert.equal(n.historico.length,6);
 }finally{await e.close();}
});
test('concorrência, idempotência, tenant, cargos e filiais explícitas protegem remuneração',async()=>{
 const e=await ambienteFila({hoje:()=> '2026-12-10'});try{
  await preparar(e);const c=config(),id=randomUUID();assert.equal((await post(e,'configurar',c,0,id)).status,200);assert.equal((await post(e,'configurar',c,0,id)).body.repetida,true);assert.equal((await post(e,'configurar',config(),0,id)).status,409);
  const rs=await Promise.all([post(e,'configurar',c,1),post(e,'configurar',c,1)]);assert.deepEqual(rs.map(r=>r.status).sort(),[200,409]);
  for(const role of ['leitor','vendas'])assert.equal((await req(e,url,{role})).status,403);
  await e.control.query("UPDATE admin_users SET role='Supervisao' WHERE email='leitor@fila.local'");assert.equal((await req(e,url,{role:'leitor'})).status,403);
  await e.control.query("UPDATE access_roles SET permissoes='[\"comissoes:ler\"]'::jsonb WHERE role='Supervisao'");await e.control.query('DELETE FROM user_branches WHERE user_id=$1 AND filial<>1',[e.usuarios.leitor]);
  assert.equal((await req(e,url,{role:'leitor'})).status,200);assert.equal((await req(e,url.replace('/1/','/2/'),{role:'leitor'})).status,403);
  const u=await e.auth.autenticar(e.tokens.leitor),s=criarConsolidado(e.pool,'teste',e.filiais,{hoje:()=> '2026-12-10'});
  await assert.rejects(s.consultarComissoes({...u,tenant_key:'outro'},'1',mes),{status:403});
  await assert.rejects(s.alterarComissoes(u,'1',mes,'configurar',{versao:2,requisicao:randomUUID(),dados:c}),{status:403});
  const admin=await e.auth.autenticar(e.tokens.admin);await assert.rejects(s.alterarComissoes(admin,'1',mes,'configurar',{versao:2,requisicao:randomUUID(),dados:c},async()=>({...admin,permissoes:[]})),{status:403});
  assert.equal((await req(e,url+'?filial=2')).status,400);
 }finally{await e.close();}
});
test('cópia de regras: prévia, proteção de meses, preservação de participantes e lote atômico/idempotente',async()=>{
 const e=await ambienteFila({hoje:()=> '2026-12-10'});try{
  await preparar(e);await post(e,'configurar',config(),0);
  const c=config();c.regras[0].percentual='2.00';await post(e,'configurar',c,0,randomUUID(),url.replace('2026-11','2026-12'));
  const previa=async ate=>(await req(e,url+'/copiar/previa',{method:'POST',body:{ate}})).body;
  const p=await previa('2027-01');assert.equal(p.destinos[0].regras_existentes,1);assert.equal(p.destinos[1].versao,0);
  const b={ate:'2027-01',assinatura:p.assinatura,destinos:[{competencia:'2026-12',substituir:false},{competencia:'2027-01',substituir:false}],requisicao:randomUUID()};
  assert.equal((await req(e,url+'/copiar/confirmar',{method:'POST',body:b})).status,409);
  assert.equal((await e.pool.query("SELECT count(*)::int AS n FROM comissoes_meses WHERE competencia='2027-01-01'")).rows[0].n,0);
  b.destinos[0].substituir=true;const r=await req(e,url+'/copiar/confirmar',{method:'POST',body:b});assert.equal(r.status,200);assert.equal(r.body.salvos,2);assert.equal((await req(e,url+'/copiar/confirmar',{method:'POST',body:b})).body.repetida,true);
  const dec=(await req(e,url.replace('2026-11','2026-12'))).body;assert.deepEqual(dec.mes.configuracao.participantes,c.participantes);assert.equal(dec.mes.configuracao.regras[0].percentual,'1.00');assert.equal((await req(e,url.replace('2026-11','2027-01'))).body.mes.configuracao.participantes.length,0);
  assert.equal((await req(e,url+'/copiar/previa',{method:'POST',body:{ate:'2028-01'}})).status,400);
 }finally{await e.close();}
});
test('seletor de funcionários identifica filial e vendas válidas da competência sem misturar códigos entre lojas',async()=>{
 const e=await ambienteFila({hoje:()=> '2026-12-11'});try{
  await preparar(e);
  await e.pool.query("UPDATE operacoes SET data_operacao='2026-10-15' WHERE filial=1 AND vendedor_codigo='20'");
  await e.pool.query("UPDATE operacoes SET cancelada=true WHERE filial=1 AND vendedor_codigo='30'");
  await e.pool.query("UPDATE operacoes SET vendedor_nome='Nome diferente na outra loja' WHERE filial=2 AND vendedor_codigo='10'");
  await e.pool.query("INSERT INTO operacoes(cod_operacao,tipo_operacao,filial,data_operacao,quantidade,valor_final_centavos,cancelada,vendedor_codigo,vendedor_nome,conciliacao) VALUES(70,'E',1,'2026-11-10',1,100,false,'70','Somente entrada','nao_elegivel'),(80,'S',1,'2026-11-10',1,100,false,'80','Cancelamento por evento','conciliada')");
  await e.pool.query("INSERT INTO cancelamentos(cod_operacao,tipo_operacao,filial,data_cancelou) VALUES(80,'S',1,now())");
  const d=(await req(e)).body;
  assert.ok(d.vendedores.every(v=>v.filial==='1'));
  assert.equal(d.vendedores.find(v=>v.vendedor_codigo==='10').vendas_no_mes,1);
  assert.equal(d.vendedores.find(v=>v.vendedor_codigo==='10').vendedor_nome,'Ana Exemplo');
  for(const codigo of ['20','30','70','80'])assert.equal(d.vendedores.find(v=>v.vendedor_codigo===codigo).vendas_no_mes,0);
  const outra=(await req(e,url.replace('/1/','/2/'))).body;
  assert.equal(outra.vendedores.find(v=>v.vendedor_codigo==='10').vendedor_nome,'Nome diferente na outra loja');
  assert.ok(outra.vendedores.every(v=>v.filial==='2'));
  assert.ok((await req(e,url.replace('2026-11','2026-12'))).body.vendedores.every(v=>v.vendas_no_mes===0));
  const c=config();c.participantes[0].codigo='70';assert.equal((await post(e,'configurar',c,0)).status,200);
  const errado=config();errado.participantes[0].codigo='99999';assert.equal((await post(e,'configurar',errado,1)).body.erro,'COMISSAO_VENDEDOR_INVALIDO');
 }finally{await e.close();}
});
