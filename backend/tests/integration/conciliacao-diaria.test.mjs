import test,{before,beforeEach,after} from 'node:test';
import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {criarPool} from '../../src/postgres.mjs';import {migrar} from '../../src/migracoes.mjs';
import {RepositorioPostgres} from '../../src/repositorio-postgres.mjs';import {conciliarDia} from '../../src/conciliacao-diaria.mjs';
const schema='test_'+randomUUID().replaceAll('-','');let admin,pool,repo;
const item={ordem:0,sku:'SKU',cod_produto:'P',quantidade:2,preco_centavos:'1000',descricao:'Sintético'};
const op=(id,extra={})=>({filial:'1',tipo_operacao:'S',cod_operacao:String(id),data_operacao:'2026-11-29',quantidade:2,valor_final_centavos:'2000',cancelada:false,ajuste_centavos:'0',subtotal_itens_centavos:'2000',conciliacao:'conciliada',produtos:[item],complementos:{nota_fiscal:{numero_nota:'100'}},...extra});
const run=extra=>conciliarDia({pool,tenant:'teste',filiais:['1'],hoje:'2026-11-30',consultarVendas:async()=>[op(1)],consultarCancelamentos:async()=>[],...extra});
const ready=async()=>{
 for(const recurso of ['vendas','cancelamentos']){
  await repo.transacao({tenant:'teste',filial:'1'},tx=>tx.salvarCheckpoint('2026-11-30',recurso));
  await pool.query('INSERT INTO sync_status(filial,recurso,ultimo_sucesso,falhas_consecutivas) VALUES(1,$1,now(),0)',[recurso]);
 }
};
before(async()=>{admin=criarPool(process.env.TENANT_DATABASE_URL);await admin.query(`CREATE SCHEMA ${schema}`);pool=criarPool(process.env.TENANT_DATABASE_URL,{options:`-c search_path=${schema}`});await migrar(pool,new URL('../../../database/migrations/tenant/',import.meta.url));await pool.query("INSERT INTO tenant_identity(tenant_key) VALUES('teste')");repo=new RepositorioPostgres(pool,'teste');});
beforeEach(async()=>{await pool.query('TRUNCATE operacoes,operacao_itens,cancelamentos,conciliacoes_diarias,sync_checkpoints,sync_status CASCADE');});
after(async()=>{await pool?.end();if(admin){await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);await admin.end();}});
test('Concilia cabeçalhos e itens sem escrever operações, eventos ou checkpoints',async()=>{
 await ready();await repo.transacao({tenant:'teste',filial:'1'},tx=>tx.salvarOperacoes([op(1)]));
 const before=(await pool.query('SELECT to_jsonb(o) AS o FROM operacoes o')).rows;
 const checkpoints=(await pool.query('SELECT to_jsonb(c) AS c FROM sync_checkpoints c ORDER BY recurso')).rows;
 assert.equal((await run()).situacao,'conferido');
 const r=(await pool.query('SELECT resultado FROM conciliacoes_diarias')).rows[0].resultado;assert.deepEqual(r.painel,r.erp);assert.equal(r.painel.vendas,1);
 assert.deepEqual((await pool.query('SELECT to_jsonb(o) AS o FROM operacoes o')).rows,before);assert.deepEqual((await pool.query('SELECT to_jsonb(c) AS c FROM sync_checkpoints c ORDER BY recurso')).rows,checkpoints);
});
test('Não chama ERP ou declara conferido enquanto a sincronização estiver ausente, antiga ou falhando',async()=>{
 const consultar=async()=>{throw Error('NAO_DEVE_CONSULTAR');};
 assert.equal((await run({consultarVendas:consultar})).situacao,'aguardando_sincronizacao');
 await ready();await pool.query('UPDATE sync_status SET ultimo_sucesso=now()-interval \'1 hour\'');await pool.query('TRUNCATE conciliacoes_diarias');
 assert.equal((await run({consultarVendas:consultar})).situacao,'aguardando_sincronizacao');
 await pool.query('UPDATE sync_status SET ultimo_sucesso=now(),falhas_consecutivas=1');await pool.query('TRUNCATE conciliacoes_diarias');
 assert.equal((await run({consultarVendas:consultar})).situacao,'aguardando_sincronizacao');
});
test('Resposta parcial é falha persistida; próximo dia/filial continua disponível',async()=>{
 await ready();assert.equal((await run({consultarVendas:async()=>{throw Error('PAGINACAO_NAO_SUPORTADA');}})).situacao,'falha');
 const r=(await pool.query('SELECT resultado,erro_codigo,proxima_tentativa>now() AS adiada FROM conciliacoes_diarias')).rows[0];
 assert.equal(r.resultado.consulta_completa,false);assert.equal(r.erro_codigo,'PAGINACAO_NAO_SUPORTADA');assert.ok(r.adiada);
 assert.equal((await run({filiais:['2']})).situacao,'aguardando_sincronizacao');
});
test('Vendas ausentes e itens diferentes são detectados, ainda que os totais possam coincidir',async()=>{
 await ready();await repo.transacao({tenant:'teste',filial:'1'},tx=>tx.salvarOperacoes([op(1),op(2)]));
 assert.equal((await run({consultarVendas:async()=>[op(1,{produtos:[{...item,sku:'OUTRO'}]})]})).situacao,'divergente');
 const r=(await pool.query('SELECT resultado FROM conciliacoes_diarias')).rows[0].resultado;assert.equal(r.contagens.itens,1);assert.equal(r.contagens.ausente_erp,1);assert.equal(r.operacoes_divergentes,2);
});
test('Cancelamento posterior ao dia é comparado sem importar evento pelo diagnóstico',async()=>{
 await ready();await repo.transacao({tenant:'teste',filial:'1'},tx=>tx.salvarOperacoes([op(1)]));
 const evento={filial:'1',tipo_operacao:'S',cod_operacao:'1',data_cancelou:'/Date(1796040000000-180)/'};
 assert.equal((await run({consultarCancelamentos:async p=>{assert.deepEqual(p,{filial:'1',inicio:'2026-11-29',fim:'2026-11-30'});return [evento];}})).situacao,'divergente');
 assert.equal((await pool.query('SELECT count(*) FROM cancelamentos')).rows[0].count,'0');assert.equal((await pool.query('SELECT cancelada FROM operacoes')).rows[0].cancelada,false);
});
test('Ausência de movimento só confere com resposta completa e cobertura pronta; nunca escolhe o dia atual',async()=>{
 await ready();const r=await run({consultarVendas:async p=>{assert.equal(p.inicio,'2026-11-29');return [];}});assert.equal(r.situacao,'conferido');assert.equal(r.dia,'2026-11-29');
 assert.equal((await pool.query('SELECT resultado FROM conciliacoes_diarias')).rows[0].resultado.painel.vendas,0);
});
test('Tenant errado, outra filial e falha em comparação não vazam ou homologam dados',async()=>{
 await ready();await assert.rejects(run({tenant:'outro'}),/TENANT_INCORRETO/);
 assert.equal((await run({consultarVendas:async()=>[op(1,{filial:'2'})]})).situacao,'falha');
 assert.equal((await pool.query('SELECT resultado FROM conciliacoes_diarias')).rows[0].resultado.consulta_completa,false);
});
test('Conferências simultâneas são serializadas e repetição adiada não duplica o mesmo dia',async()=>{
 await ready();let entered,release;const e=new Promise(r=>entered=r),r=new Promise(x=>release=x);
 const first=run({consultarVendas:async()=>{entered();await r;return [];}});await e;
 assert.equal((await run()).ocupado,true);release();await first;
 const next=await run({consultarVendas:async()=>[]});assert.equal(next.dia,'2026-11-28');assert.equal((await pool.query('SELECT count(*) FROM conciliacoes_diarias')).rows[0].count,'2');
});
