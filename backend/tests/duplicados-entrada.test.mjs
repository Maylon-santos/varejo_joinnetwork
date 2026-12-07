import test from 'node:test';
import assert from 'node:assert/strict';
import {consultarVendas,normalizarVenda} from '../src/vendas.mjs';
const entrada={cod_operacao:11,tipo_operacao:'E',filial:1,data:`/Date(${Date.parse('2026-12-02T12:00:00Z')})/`,qtde:2,valor_final:20,cancelada:false,v_acerto:0,numero_nota:'0001',idnfe:'1'.repeat(44),produtos:[{sku:'001',cod_produto:7,quantidade:2,preco:10}]};
const escopo=['1','2026-12-02','2026-12-02'];
const consultar=rows=>consultarVendas({baseUrl:'https://example.invalid',token:'ficticio',filial:'1',inicio:escopo[1],fim:escopo[2],fetchImpl:async()=>({ok:true,json:async()=>({'odata.count':rows.length,value:rows})})});
test('Notas diferentes em entradas não duplicam a operação nem impedem a venda do mesmo dia',async()=>{
 const v={...entrada,tipo_operacao:'S',cod_operacao:12},b={...entrada,numero_nota:'0002',idnfe:'2'.repeat(44)};
 const r=await consultar([entrada,b,b,{...b,numero_nota:'0003'},v]);
 assert.equal(r.length,2);const e=r.find(o=>o.tipo_operacao==='E');
 assert.equal(e.complementos.nota_fiscal,null);assert.equal(e.nota_fiscal_pendencia,'NOTA_FISCAL_DIVERGENTE');
 assert.deepEqual(e.complementos.notas_fiscais_divergentes.map(n=>n.numero_nota),['0001','0002','0003']);
 assert.deepEqual(r.find(o=>o.tipo_operacao==='S'),normalizarVenda(v,...escopo));
 const {complementos,nota_fiscal_pendencia,...rest}=e,{complementos:old,...expected}=normalizarVenda(entrada,...escopo);
 assert.deepEqual(rest,expected);assert.deepEqual(entrada.numero_nota,'0001');
});
test('Diferenças fora dos documentos fiscais continuam bloqueantes, inclusive cancelamento, pessoas e itens',async()=>{
 for(const fields of [{valor_final:21},{v_acerto:1},{qtde:3},{cancelada:true},{codigo:'OUTRO'},{v_frete:1},{cortesia:1},{vendedor:[{funcionario:9,nome:'Exemplo'}]},{customers:[{nome:'Exemplo'}]},{lancamentos:[]},{produtos:[{...entrada.produtos[0],quantidade:3}]},{produtos:[{...entrada.produtos[0],sku:'002'}]}]){
  await assert.rejects(consultar([entrada,{...entrada,numero_nota:'0002',...fields}]),/CHAVE_DUPLICADA_CONFLITANTE/);
 }
});
test('Vendas S com notas divergentes continuam bloqueadas na sincronização regular',async()=>{
 await assert.rejects(consultar([{...entrada,tipo_operacao:'S'},{...entrada,tipo_operacao:'S',numero_nota:'0002'}]),/CHAVE_DUPLICADA_CONFLITANTE/);
});
test('Identidade, quantidade do envelope, datas e tipos continuam validados',async()=>{
 await assert.rejects(consultar([entrada,{...entrada,filial:2}]),/FILIAL_INESPERADA/);
 await assert.rejects(consultar([entrada,{...entrada,data:`/Date(${Date.parse('2026-12-03T12:00:00Z')})/`}]),/DATA_FORA_DO_PERIODO/);
 await assert.rejects(consultarVendas({baseUrl:'https://example.invalid',token:'ficticio',filial:'1',inicio:escopo[1],fim:escopo[2],fetchImpl:async()=>({ok:true,json:async()=>({'odata.count':3,value:[entrada,entrada]})})}),/PAGINACAO_NAO_SUPORTADA/);
});
