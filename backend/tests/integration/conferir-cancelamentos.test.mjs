import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {criarPool} from '../../src/postgres.mjs';
import {migrar} from '../../src/migracoes.mjs';
import {RepositorioPostgres} from '../../src/repositorio-postgres.mjs';
import {conferirCancelamento} from '../../src/conferir-cancelamentos.mjs';
const schema='test_'+randomUUID().replaceAll('-','');let admin,pool,repo;
const scope={tenant:'teste',filial:'1'};
const op=id=>({filial:'1',tipo_operacao:'S',cod_operacao:String(id),data_operacao:'2026-11-28',quantidade:2,valor_final_centavos:'12345',cancelada:true});
const evento=id=>({filial:'1',tipo_operacao:'S',cod_operacao:String(id),data_cancelou:'/Date(1796040000000-180)/'});
before(async()=>{
 admin=criarPool(process.env.TENANT_DATABASE_URL);await admin.query(`CREATE SCHEMA ${schema}`);
 pool=criarPool(process.env.TENANT_DATABASE_URL,{options:`-c search_path=${schema}`});
 await migrar(pool,new URL('../../../database/migrations/tenant/',import.meta.url));await pool.query("INSERT INTO tenant_identity(tenant_key) VALUES('teste')");repo=new RepositorioPostgres(pool,'teste');
});
after(async()=>{await pool?.end();if(admin){await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);await admin.end();}});
const run=(extra={})=>conferirCancelamento({pool,tenant:'teste',filiais:['1'],hoje:'2026-11-30',consultarVendas:async()=>[],consultarCancelamentos:async()=>[],...extra});
const adiar=()=>pool.query("UPDATE conferencias_cancelamento SET proxima_tentativa=clock_timestamp()+interval '1 day'");
test('Mudanças de cabeçalho são preservadas separadas do cancelamento efetivo; duplicatas não crescem',async()=>{
 await repo.transacao(scope,tx=>tx.salvarOperacoes([op(1)]));await repo.transacao(scope,tx=>tx.salvarOperacoes([op(1)]));
 assert.equal((await pool.query('SELECT count(*) FROM venda_estado_observacoes WHERE cod_operacao=1')).rows[0].count,'1');
 await repo.transacao(scope,tx=>tx.salvarOperacoes([{...op(1),cancelada:false}]));
 const obs=(await pool.query('SELECT cancelada_recebida,cancelada_local,evento_confirmado,origem FROM venda_estado_observacoes WHERE cod_operacao=1 ORDER BY id')).rows;
 assert.deepEqual(obs,[{cancelada_recebida:true,cancelada_local:true,evento_confirmado:false,origem:'continua'},{cancelada_recebida:false,cancelada_local:true,evento_confirmado:false,origem:'continua'}]);
 assert.equal((await pool.query('SELECT cancelada FROM operacoes WHERE cod_operacao=1')).rows[0].cancelada,true);
});
test('Falha da transação reverte observações junto com a venda; não guarda dados pessoais',async()=>{
 await assert.rejects(repo.transacao(scope,async tx=>{await tx.salvarOperacoes([{...op(2),clientes:[{nome:'Pessoa sintética'}]}]);throw Error('TESTE_ROLLBACK');}));
 assert.equal((await pool.query('SELECT count(*) FROM venda_estado_observacoes WHERE cod_operacao=2')).rows[0].count,'0');
 const columns=(await pool.query("SELECT column_name FROM information_schema.columns WHERE table_schema=$1 AND table_name='venda_estado_observacoes'",[schema])).rows.map(r=>r.column_name);
 assert.ok(!columns.some(c=>/cliente|vendedor|payload|token|senha/.test(c)));
});
test('Diagnóstico persistido respeita janela dos eventos e não altera venda, itens ou checkpoint',async()=>{
 await repo.transacao(scope,tx=>tx.salvarCheckpoint('2026-11-29','vendas'));
 const antes=(await pool.query('SELECT to_jsonb(o) AS o FROM operacoes o WHERE cod_operacao=1')).rows[0];let calls=0;
 const r=await run({consultarVendas:async args=>{assert.equal(args.inicio,'2026-11-28');assert.equal(args.fim,args.inicio);return [{...op(1),cancelada:false}];},consultarCancelamentos:async args=>{calls++;assert.deepEqual(args,{filial:'1',inicio:'2026-11-28',fim:'2026-11-30'});return [];}});
 assert.equal(r.situacao,'divergente');assert.equal(calls,1);
 assert.deepEqual((await pool.query('SELECT to_jsonb(o) AS o FROM operacoes o WHERE cod_operacao=1')).rows[0],antes);
 assert.equal((await pool.query("SELECT ate::text FROM sync_checkpoints WHERE recurso='vendas'")).rows[0].ate,'2026-11-29');
 assert.equal((await pool.query('SELECT situacao FROM conferencias_cancelamento WHERE cod_operacao=1')).rows[0].situacao,'divergente');
 assert.equal((await run()).vazio,true);
});
test('Resposta incompleta ou erro gera falha com retentativa, preservando o cancelamento',async()=>{
 await repo.transacao(scope,tx=>tx.salvarOperacoes([op(3)]));
 assert.equal((await run({consultarVendas:async()=>{throw Error('PAGINACAO_NAO_SUPORTADA');}})).situacao,'falha');
 const c=(await pool.query("SELECT erro_codigo,proxima_tentativa>now() AS adiada FROM conferencias_cancelamento WHERE cod_operacao=3")).rows[0];
 assert.equal(c.erro_codigo,'PAGINACAO_NAO_SUPORTADA');assert.ok(c.adiada);
 assert.equal((await pool.query('SELECT cancelada FROM operacoes WHERE cod_operacao=3')).rows[0].cancelada,true);
});
test('Evento remoto confirma cancelamento mesmo quando a rota de vendas retorna falso',async()=>{
 await repo.transacao(scope,tx=>tx.salvarOperacoes([op(4)]));
 const r=await run({consultarVendas:async()=>[{...op(4),cancelada:false}],consultarCancelamentos:async()=>[evento(4)]});
 assert.equal(r.situacao,'confirmado_evento');assert.equal((await pool.query('SELECT cancelada FROM operacoes WHERE cod_operacao=4')).rows[0].cancelada,true);
});
test('Correção posterior fecha pendência sem consultar novamente o ERP; evento local é protegido',async()=>{
 await pool.query('UPDATE operacoes SET cancelada=false WHERE cod_operacao=1');await pool.query("UPDATE conferencias_cancelamento SET proxima_tentativa=now()-interval '1 minute' WHERE cod_operacao=1");
 assert.equal((await run({consultarVendas:async()=>{throw Error('NAO_DEVE_CONSULTAR');}})).situacao,'sem_divergencia');
 await repo.transacao(scope,tx=>tx.salvarCancelamentos([evento(3)]));await pool.query("UPDATE conferencias_cancelamento SET proxima_tentativa=now()-interval '1 minute' WHERE cod_operacao=3");
 assert.equal((await run()).situacao,'confirmado_evento');
});
test('Sem vazamento de tenant/filial e sem processar entradas ou candidatos fora dos 90 dias',async()=>{
 await adiar();await repo.transacao(scope,tx=>tx.salvarOperacoes([{...op(5),tipo_operacao:'E'},{...op(6),data_operacao:'2026-08-01'}]));
 await assert.rejects(run({tenant:'outro'}),/TENANT_INCORRETO/);
 assert.equal((await run({filiais:['2']})).vazio,true);assert.equal((await run()).vazio,true);
});
test('Mesmo coletor serializa conferências concorrentes e registra a transição histórica',async()=>{
 await repo.transacao(scope,async tx=>{await tx.salvarHistorico([op(7)],[],{inicio:'2026-11-28',fim:'2026-11-28'});});
 assert.equal((await pool.query('SELECT origem FROM venda_estado_observacoes WHERE cod_operacao=7')).rows[0].origem,'historica');
 let entered,release;const enteredP=new Promise(r=>entered=r),releaseP=new Promise(r=>release=r);
 const first=run({consultarVendas:async()=>{entered();await releaseP;return [op(7)];}});
 await enteredP;assert.equal((await run()).ocupado,true);release();assert.equal((await first).situacao,'confirmado_cabecalho');
});
test('Cancelamentos cobrem todos os meses desde a venda; falha intermediária não vira ausência de evento',async()=>{
 await adiar();const historica={...op(8),data_operacao:'2026-09-15'};await repo.transacao(scope,tx=>tx.salvarOperacoes([historica]));
 const janelas=[];
 const r=await run({consultarVendas:async()=>[{...historica,cancelada:false}],consultarCancelamentos:async p=>{janelas.push([p.inicio,p.fim]);return [];}});
 assert.equal(r.situacao,'divergente');assert.deepEqual(janelas,[['2026-09-15','2026-09-30'],['2026-10-01','2026-10-31'],['2026-11-01','2026-11-30']]);
 await pool.query("UPDATE conferencias_cancelamento SET proxima_tentativa=now()-interval '1 minute' WHERE cod_operacao=8");
 const failed=await run({consultarVendas:async()=>[{...historica,cancelada:false}],consultarCancelamentos:async p=>{if(p.inicio==='2026-10-01')throw Error('ERP_TIMEOUT');return [];}});
 assert.equal(failed.situacao,'falha');assert.equal((await pool.query('SELECT cancelada FROM operacoes WHERE cod_operacao=8')).rows[0].cancelada,true);
 assert.equal((await pool.query('SELECT prova FROM conferencias_cancelamento WHERE cod_operacao=8')).rows[0].prova.consulta_completa,false);
});
