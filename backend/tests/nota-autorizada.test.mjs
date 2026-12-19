import test from 'node:test';
import assert from 'node:assert/strict';
import {consultarVendas,normalizarVenda} from '../src/vendas.mjs';
const base={cod_operacao:17,tipo_operacao:'S',filial:1,data:`/Date(${Date.parse('2026-12-14T12:00:00Z')})/`,qtde:2,valor_final:20,cancelada:true,numero_nota:-1,modelo:0,idnfe:null,status:null,produtos:[{sku:'001',cod_produto:7,quantidade:2,preco:10}]};
const valida={...base,numero_nota:101,modelo:35,idnfe:'1'.repeat(44),status:'100'};
const consultar=rows=>consultarVendas({baseUrl:'https://example.invalid',token:'ficticio',filial:'1',inicio:'2026-12-14',fim:'2026-12-14',fetchImpl:async()=>({ok:true,json:async()=>({'odata.count':rows.length,value:rows})})});
test('Nota 100 prevalece sobre provisória, independentemente da ordem/repetição, com uma venda e estado preservado',async()=>{
 const original=structuredClone([base,valida]);let esperado;
 for(const rows of [[base,valida],[valida,base],[base,valida,base,valida],[base,base,valida]]){
  const ops=await consultar(rows);assert.equal(ops.length,1);const op=ops[0];
  assert.deepEqual(op.complementos.nota_fiscal,normalizarVenda(valida,'1','2026-12-14','2026-12-14').complementos.nota_fiscal);
  assert.equal(op.complementos.notas_fiscais_versoes.length,2);assert.equal(op.complementos.nota_fiscal_criterio,'STATUS_100_COM_PROVISORIA');
  const {complementos,...rest}=op,{complementos:omitido,...normal}=normalizarVenda(valida,'1','2026-12-14','2026-12-14');
  assert.deepEqual(rest,normal);assert.equal(op.cancelada,true);
  if(esperado)assert.deepEqual(op,esperado);else esperado=op;
 }
 assert.deepEqual([base,valida],original);
 const [ativa]=await consultar([{...base,cancelada:false},{...valida,cancelada:false}]);assert.equal(ativa.cancelada,false);
});
test('Duas notas autorizadas diferentes, nota incompleta ou qualquer outra versão fiscal continuam bloqueadas',async()=>{
 for(const rows of [
  [valida,{...valida,numero_nota:102}],[valida,{...valida,idnfe:'2'.repeat(44)}],
  [base,{...valida,status:'101'}],[base,{...valida,idnfe:null}],[base,{...valida,numero_nota:0}],
  [base,{...valida,modelo:0}],[valida,{...base,numero_nota:null}],
  [base,valida,{...valida,status:'101'}],
 ])await assert.rejects(consultar(rows),/CHAVE_DUPLICADA_CONFLITANTE/);
});
test('Autorização fiscal não resolve divergência de data, cancelamento, valor, itens ou pessoas',async()=>{
 for(const changes of [{cancelada:false},{valor_final:21},{qtde:3},{codigo:'OUTRO'},{v_frete:1},{vendedor:[{funcionario:9,nome:'Exemplo'}]},{customers:[{nome:'Exemplo'}]},{produtos:[{...base.produtos[0],sku:'OUTRO'}]}]){
  await assert.rejects(consultar([base,{...valida,...changes}]),/CHAVE_DUPLICADA_CONFLITANTE/);
 }
 await assert.rejects(consultar([base,{...valida,data:`/Date(${Date.parse('2026-12-13T12:00:00Z')})/`}]),/DATA_FORA_DO_PERIODO/);
});
