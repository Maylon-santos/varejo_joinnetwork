import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {ambienteFila} from '../fixtures/fila.mjs';
import {preencherEventos} from '../../src/preencher-eventos.mjs';
import {cofre} from '../../src/integracoes/seguranca.mjs';
import {criarPublicador} from '../../src/integracoes/projecoes.mjs';
import {criarConsultas} from '../../src/integracoes/consultas.mjs';

test('eventos históricos: somente metadados, auditoria atômica, idempotência, escopo e projeção externa',async()=>{
 const a=await ambienteFila();
 try{
  const day=(await a.pool.query("SELECT to_char(data_operacao,'YYYY-MM-DD') dia FROM operacoes LIMIT 1")).rows[0].dia;
  await a.pool.query("INSERT INTO operacao_itens(filial,tipo_operacao,cod_operacao,ordem,sku,quantidade,preco_centavos) VALUES(1,'S',10,0,'ITEM_SINTETICO',1,100)");
  const financial=async()=>({ops:(await a.pool.query("SELECT to_jsonb(o)-'evento_codigo'-'complementos'-'atualizado_em' AS op,COALESCE(complementos,'{}'::jsonb)-'evento_descricao' AS extras FROM operacoes o ORDER BY filial,tipo_operacao,cod_operacao")).rows,
   itens:(await a.pool.query('SELECT * FROM operacao_itens ORDER BY filial,cod_operacao,ordem')).rows,checkpoints:(await a.pool.query('SELECT * FROM sync_checkpoints ORDER BY filial,recurso')).rows});
  const base=await financial(),source=[10,20,30].map(code=>({filial:'1',tipo_operacao:'S',cod_operacao:String(code),data_operacao:day,evento_codigo:'30098298',evento_descricao:'EVENTO CONFIRMADO NA ORIGEM'}));
  const args={pool:a.pool,tenant:'teste',filial:'1',inicio:day,fim:day,responsavel:'teste_sintetico',consultar:async()=>source};
  assert.equal((await preencherEventos(args)).alteracoes,3);assert.equal((await a.pool.query('SELECT count(*)::int n FROM eventos_operacao_auditoria')).rows[0].n,0);
  await assert.rejects(()=>preencherEventos({...args,aplicar:true,consultar:async()=>source.slice(1)}),/EVENTOS_OPERACAO_AUSENTE/);
  await assert.rejects(()=>preencherEventos({...args,tenant:'outro',aplicar:true}),/TENANT_INCORRETO/);
  await assert.rejects(()=>preencherEventos({...args,aplicar:true,consultar:async()=>[{...source[0],filial:'2'}]}),/EVENTOS_ESCOPO_INVALIDO/);
  assert.equal((await preencherEventos({...args,aplicar:true})).aplicadas,3);assert.deepEqual(await financial(),base);
  assert.equal((await a.pool.query('SELECT count(*)::int n FROM eventos_operacao_auditoria')).rows[0].n,3);
  assert.equal((await preencherEventos({...args,aplicar:true})).aplicadas,0);
  const before=(await a.pool.query('SELECT * FROM operacoes ORDER BY filial,cod_operacao')).rows;
  await a.pool.query("CREATE FUNCTION falhar_auditoria_eventos() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'FALHA_SINTETICA'; END; $$");
  await a.pool.query('CREATE TRIGGER falha_eventos BEFORE INSERT ON eventos_operacao_auditoria FOR EACH ROW EXECUTE FUNCTION falhar_auditoria_eventos()');
  await assert.rejects(()=>preencherEventos({...args,aplicar:true,consultar:async()=>source.map(o=>({...o,evento_descricao:'OUTRA DESCRIÇÃO'}))}),/FALHA_SINTETICA/);
  assert.deepEqual((await a.pool.query('SELECT * FROM operacoes ORDER BY filial,cod_operacao')).rows,before);
  const id=randomUUID(),crypt=cofre('a2'.repeat(32));
  await a.pool.query(`INSERT INTO integration_clients(id,tenant_key,client_id,nome,ambiente,finalidade,estado,escopos,filiais) VALUES($1,'teste','int_eventos','Sintético','homologacao','Teste de eventos','ativo','["vendas:ler"]','["1"]')`,[id]);
  await criarPublicador(a.pool,'teste',crypt,a.filiais)(1000);
  const r=await criarConsultas(a.pool,'teste',crypt,a.filiais).consultar({id,versao:'1',escopos:['vendas:ler'],filiais:['1']},'/v1/vendas/vnd_1_S_10',new URLSearchParams(),{},randomUUID());
  assert.equal(r.body.data.evento_codigo,'30098298');assert.equal(r.body.data.evento_descricao,'EVENTO CONFIRMADO NA ORIGEM');assert.equal(r.body.data.valor_final_centavos,'100');
 }finally{await a.close();}
});
