import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarCancelamento} from '../src/conferir-cancelamentos.mjs';
const atual={filial:'1',tipo_operacao:'S',cod_operacao:'10',data_operacao:'2026-11-28',quantidade:2,valor_final_centavos:'12345',nota:'100',cancelada:true,evento:false};
const venda={...atual,cancelada:false,complementos:{nota_fiscal:{numero_nota:'100'}}};
const escopo={filial:'1',inicio:'2026-11-28',fim:'2026-11-30'};
const evento={filial:'1',tipo_operacao:'S',cod_operacao:'10',data_cancelou:'/Date(1796040000000-180)/'};
test('Conferência distingue divergência sem mudar o estado da operação',()=>{
 const original=structuredClone(atual),r=avaliarCancelamento(atual,[venda],[],escopo);
 assert.equal(r.situacao,'divergente');assert.deepEqual(atual,original);assert.equal(r.prova.dados_coincidem,true);
});
test('Evento confirmado prevalece sobre cabeçalho falso; tipo e operação são compostos',()=>{
 assert.equal(avaliarCancelamento(atual,[venda],[evento],escopo).situacao,'confirmado_evento');
 assert.equal(avaliarCancelamento(atual,[venda],[{...evento,tipo_operacao:'E'}],escopo).situacao,'divergente');
 assert.equal(avaliarCancelamento(atual,[venda],[{...evento,cod_operacao:'11'}],escopo).situacao,'divergente');
});
test('Cabeçalho verdadeiro, evento local e estado já corrigido são distintos',()=>{
 assert.equal(avaliarCancelamento(atual,[{...venda,cancelada:true}],[],escopo).situacao,'confirmado_cabecalho');
 assert.equal(avaliarCancelamento({...atual,evento:true},[venda],[],escopo).situacao,'confirmado_evento');
 assert.equal(avaliarCancelamento({...atual,cancelada:false},[venda],[],escopo).situacao,'sem_divergencia');
});
test('Ausência, mudança de quantidade, valor ou nota impedem confirmação de igualdade',()=>{
 assert.equal(avaliarCancelamento(atual,[],[],escopo).situacao,'ausente');
 for(const fields of [{quantidade:3},{valor_final_centavos:'12346'},{complementos:{nota_fiscal:{numero_nota:'101'}}}])
  assert.equal(avaliarCancelamento(atual,[{...venda,...fields}],[],escopo).situacao,'dados_alterados');
 assert.equal(avaliarCancelamento({...atual,nota:null},[venda],[],escopo).situacao,'divergente');
});
test('Rejeita duplicação, respostas de outra filial, estado inválido e data fora do escopo',()=>{
 assert.throws(()=>avaliarCancelamento(atual,[venda,venda],[],escopo));
 for(const fields of [{filial:'2'},{cancelada:'false'},{data_operacao:'2026-11-27'}])assert.throws(()=>avaliarCancelamento(atual,[{...venda,...fields}],[],escopo));
 assert.throws(()=>avaliarCancelamento({...atual,filial:'2'},[venda],[],escopo));
 assert.throws(()=>avaliarCancelamento(atual,[venda],[{...evento,filial:'2'}],escopo));
 assert.throws(()=>avaliarCancelamento(atual,[venda],[{...evento,data_cancelou:'/Date(0)/'}],escopo));
});
