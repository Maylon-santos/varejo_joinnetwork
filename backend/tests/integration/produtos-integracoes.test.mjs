import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {ambienteFila} from '../fixtures/fila.mjs';
import {cofre} from '../../src/integracoes/seguranca.mjs';
import {criarPublicador} from '../../src/integracoes/projecoes.mjs';
import {criarConsultas} from '../../src/integracoes/consultas.mjs';

test('produtos externos: todos equivale a omitir o filtro; tipo e desconhecido preservam escopo e cursor',async()=>{
 const a=await ambienteFila(),crypt=cofre('f3'.repeat(32)),id=randomUUID();
 try{
  await a.pool.query(`INSERT INTO integration_clients(id,tenant_key,client_id,nome,ambiente,finalidade,estado,escopos,filiais) VALUES($1,'teste','int_produtos','Teste sintético','homologacao','Filtro de produtos','ativo','["produtos:ler"]','["1"]')`,[id]);
  await a.pool.query(`INSERT INTO cadastro_produtos(produto,cod_produto,descricao,tipo_prod) VALUES(101,'P1','Produto sintético AC','AC'),(102,'P2','Produto sintético SE','SE'),(103,'P3','Produto sem tipo',NULL),(104,'P4','Produto de outra filial','AC')`);
  await a.pool.query(`INSERT INTO estoque_atual(filial,sku,produto,saldo,trans_id) VALUES(1,'A',101,1,1),(1,'B',102,1,1),(1,'C',103,1,1),(2,'D',104,1,1)`);
  await criarPublicador(a.pool,'teste',crypt,a.filiais)(1000);
  const consultas=criarConsultas(a.pool,'teste',crypt,a.filiais),c={id,tenant_key:'teste',versao:'1',escopos:['produtos:ler'],filiais:['1']};
  const list=async extra=>(await consultas.consultar(c,'/v1/produtos',new URLSearchParams({filial_id:'1',limite:'100',...extra}),{},randomUUID())).body;
  const all=await list({}),todos=await list({tipo_prod:'todos'});
  assert.equal(all.data.length,3);assert.deepEqual(todos.data,all.data);
  assert.deepEqual((await list({tipo_prod:'AC'})).data.map(p=>p.id),['101']);
  assert.deepEqual((await list({tipo_prod:'SE'})).data.map(p=>p.id),['102']);
  assert.deepEqual((await list({tipo_prod:'desconhecido'})).data.map(p=>p.id),['103']);
  assert.deepEqual((await list({tipo_prod:'MP'})).data,[]);
  await assert.rejects(()=>list({filial_id:'2'}),e=>e.status===403);
  const first=await list({tipo_prod:'todos',limite:'1'});assert.equal(first.paginacao.tem_mais,true);
  const second=await list({tipo_prod:'todos',limite:'1',cursor:first.paginacao.cursor_proximo});assert.notEqual(second.data[0].id,first.data[0].id);
  await assert.rejects(()=>list({tipo_prod:'AC',limite:'1',cursor:first.paginacao.cursor_proximo}),e=>e.code==='INVALID_CURSOR');
 }finally{await a.close();}
});
