import test,{before,beforeEach,after} from 'node:test';
import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {criarPool} from '../../src/postgres.mjs';import {migrar} from '../../src/migracoes.mjs';
import {RepositorioPostgres} from '../../src/repositorio-postgres.mjs';import {conferirCancelamento} from '../../src/conferir-cancelamentos.mjs';
const schema='test_'+randomUUID().replaceAll('-','');let admin,pool,repo;
const item={ordem:0,sku:'SKU',cod_produto:'P',quantidade:2,preco_centavos:'1000',descricao:'Sintético'};
const op=(id=1,extra={})=>({filial:'1',tipo_operacao:'S',cod_operacao:String(id),data_operacao:'2026-11-29',quantidade:2,valor_final_centavos:'2000',cancelada:false,ajuste_centavos:'0',subtotal_itens_centavos:'2000',conciliacao:'conciliada',produtos:[item],complementos:{nota_fiscal:{numero_nota:'100'}},...extra});
const agora=Date.parse('2026-11-30T12:00:00Z');const scope={tenant:'teste',filial:'1'};
const evento={filial:'1',tipo_operacao:'S',cod_operacao:'1',data_cancelou:'/Date(1796040000000-180)/'};
const run=(extra={})=>conferirCancelamento({pool,tenant:'teste',filiais:['1'],hoje:'2026-11-30',agora,reversaoAutomatica:true,consultarVendas:async()=>[op()],consultarCancelamentos:async()=>[],...extra});
const due=()=>pool.query("UPDATE conferencias_cancelamento SET proxima_tentativa=now()-interval '1 minute'");
const seed=(extra={})=>repo.transacao(scope,tx=>tx.salvarOperacoes([op(1,{cancelada:true,...extra})]));
const audits=async()=>Number((await pool.query('SELECT count(*) FROM reversoes_cancelamento_auditoria')).rows[0].count);
before(async()=>{admin=criarPool(process.env.TENANT_DATABASE_URL);await admin.query(`CREATE SCHEMA ${schema}`);pool=criarPool(process.env.TENANT_DATABASE_URL,{options:`-c search_path=${schema}`});await migrar(pool,new URL('../../../database/migrations/tenant/',import.meta.url));await pool.query("INSERT INTO tenant_identity(tenant_key) VALUES('teste')");repo=new RepositorioPostgres(pool,'teste');});
beforeEach(async()=>{await pool.query('TRUNCATE operacoes,operacao_itens,cancelamentos,conferencias_cancelamento,venda_estado_observacoes,reversoes_cancelamento_auditoria,reprocessamentos_venda CASCADE');});
after(async()=>{await pool?.end();if(admin){await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);await admin.end();}});
test('Duas provas com intervalo reativam só a marca e gravam auditoria sem modificar itens ou demais campos',async()=>{
 await seed();const before=(await pool.query("SELECT to_jsonb(o)-'cancelada'-'atualizado_em' AS dados FROM operacoes o")).rows[0].dados;
 assert.equal((await run()).revertida,false);assert.equal(await audits(),0);await due();
 assert.equal((await run({agora:agora+600000})).revertida,true);
 assert.equal((await pool.query('SELECT cancelada FROM operacoes')).rows[0].cancelada,false);
 assert.deepEqual((await pool.query("SELECT to_jsonb(o)-'cancelada'-'atualizado_em' AS dados FROM operacoes o")).rows[0].dados,before);
 const a=(await pool.query('SELECT responsavel,antes,depois,provas FROM reversoes_cancelamento_auditoria')).rows[0];assert.equal(a.responsavel,'sistema');assert.equal(a.provas.length,2);assert.equal(a.antes.cancelada,true);assert.equal(a.depois.cancelada,false);assert.deepEqual(a.antes.itens,a.depois.itens);
 assert.equal((await pool.query('SELECT situacao,primeira_prova FROM conferencias_cancelamento')).rows[0].situacao,'sem_divergencia');
 await run();assert.equal(await audits(),1);
});
test('Intervalo curto, modo desativado e dia atual não causam escrita comercial',async()=>{
 await seed();await run();await due();assert.equal((await run({agora:agora+599999})).revertida,false);assert.equal(await audits(),0);
 await due();await run({agora:agora+600000,reversaoAutomatica:false});assert.equal((await pool.query('SELECT primeira_prova FROM conferencias_cancelamento')).rows[0].primeira_prova,null);
 await pool.query('TRUNCATE conferencias_cancelamento');await pool.query("UPDATE operacoes SET data_operacao='2026-11-30'");
 await run({consultarVendas:async()=>[op(1,{data_operacao:'2026-11-30'})]});assert.equal(await audits(),0);assert.equal((await pool.query('SELECT cancelada FROM operacoes')).rows[0].cancelada,true);
});
test('Observação verdadeira entre as consultas reinicia a confirmação',async()=>{
 await seed();await run();await repo.transacao(scope,tx=>tx.salvarOperacoes([op(1,{cancelada:true})]));await repo.transacao(scope,tx=>tx.salvarOperacoes([op()]));await due();
 assert.equal((await run({agora:agora+600000})).revertida,false);assert.equal(await audits(),0);
 assert.equal((await pool.query('SELECT primeira_prova FROM conferencias_cancelamento')).rows[0].primeira_prova.verificado_em,new Date(agora+600000).toISOString());
});
test('Evento local ou remoto após a primeira prova impede reversão; evento posterior à reversão cancela novamente',async()=>{
 await seed();await run();await repo.transacao(scope,tx=>tx.salvarCancelamentos([evento]));
 assert.equal((await run({agora:agora+600000,consultarVendas:async()=>{throw Error('NAO_DEVE_CONSULTAR');}})).situacao,'confirmado_evento');assert.equal(await audits(),0);
 await pool.query('TRUNCATE cancelamentos,conferencias_cancelamento');await run();await due();
 assert.equal((await run({agora:agora+600000,consultarCancelamentos:async()=>[evento]})).situacao,'confirmado_evento');assert.equal(await audits(),0);
 await pool.query('TRUNCATE conferencias_cancelamento');await run();await due();await run({agora:agora+600000});assert.equal(await audits(),1);
 await repo.transacao(scope,tx=>tx.salvarCancelamentos([evento]));assert.equal((await pool.query('SELECT cancelada FROM operacoes')).rows[0].cancelada,true);
});
test('Falha, ausência, divergência de itens e nota ausente invalidam a prova sem reativar',async()=>{
 for(const extra of [{consultarCancelamentos:async()=>{throw Error('ERP_TIMEOUT');}},{consultarVendas:async()=>[]},{consultarVendas:async()=>[op(1,{produtos:[{...item,sku:'OUTRO'}]})]},{consultarVendas:async()=>[op(1,{complementos:{nota_fiscal:{numero_nota:null}}})]}]){
  await pool.query('TRUNCATE conferencias_cancelamento');if(!(await pool.query('SELECT 1 FROM operacoes')).rowCount)await seed();
  await run();await due();assert.equal((await run({agora:agora+600000,...extra})).revertida,false);assert.equal(await audits(),0);
  assert.equal((await pool.query('SELECT primeira_prova FROM conferencias_cancelamento')).rows[0].primeira_prova,null);
 }
});
test('Reprocessamento solicitado pelo administrador protege a operação contra reversão automática',async()=>{
 await seed();await pool.query("INSERT INTO reprocessamentos_venda(id,filial,tipo_operacao,cod_operacao,solicitado_por) VALUES($1,1,'S',1,$2)",[randomUUID(),randomUUID()]);
 await run();assert.equal((await pool.query('SELECT primeira_prova FROM conferencias_cancelamento')).rows[0].primeira_prova,null);assert.equal(await audits(),0);
});
test('Falha ao gravar auditoria reverte também a mudança de cancelamento',async()=>{
 await seed();await run();await due();
 await pool.query("CREATE FUNCTION rejeitar_auditoria() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RAISE EXCEPTION 'FALHA_INJETADA'; END$$");
 await pool.query('CREATE TRIGGER rejeitar_auditoria BEFORE INSERT ON reversoes_cancelamento_auditoria FOR EACH ROW EXECUTE FUNCTION rejeitar_auditoria()');
 await assert.rejects(run({agora:agora+600000}));assert.equal((await pool.query('SELECT cancelada FROM operacoes')).rows[0].cancelada,true);assert.equal(await audits(),0);
 await pool.query('DROP TRIGGER rejeitar_auditoria ON reversoes_cancelamento_auditoria');await pool.query('DROP FUNCTION rejeitar_auditoria()');
});
