import test from 'node:test';
import assert from 'node:assert/strict';
import {compararDia,itensComerciais,avaliarReversao} from '../src/consistencia-operacoes.mjs';
import {diasEncerrados} from '../src/conciliacao-diaria.mjs';
const item={sku:'001_A',cod_produto:'001',quantidade:2,preco_centavos:'1000'};
const op=(id,extra={})=>({filial:'1',tipo_operacao:'S',cod_operacao:String(id),data_operacao:'2026-11-29',quantidade:2,valor_final_centavos:'2000',cancelada:false,nota:'100',itens:[item],...extra});
const venda=(id,extra={})=>({...op(id),nota:undefined,itens:undefined,produtos:[item],conciliacao:'conciliada',complementos:{nota_fiscal:{numero_nota:'100'}},...extra});
const comparar=extra=>compararDia({filial:'1',dia:'2026-11-29',ate:'2026-11-30',locais:[op(1)],vendas:[venda(1)],eventos:[],...extra});
const evento={filial:'1',tipo_operacao:'S',cod_operacao:'1',data_cancelou:'/Date(1796040000000-180)/'};
test('Conciliação por operação coincide com somas exatas e não modifica entradas',()=>{
 const local=[op(1)],copia=structuredClone(local),r=comparar({locais:local});
 assert.equal(r.situacao,'conferido');assert.deepEqual(r.painel,r.erp);assert.equal(r.painel.valor_centavos,'2000');assert.deepEqual(local,copia);
});
test('Compensações de totais não escondem alterações em operações diferentes',()=>{
 const r=comparar({locais:[op(1),op(2)],vendas:[venda(1,{valor_final_centavos:'1999'}),venda(2,{valor_final_centavos:'2001'})]});
 assert.equal(r.painel.valor_centavos,r.erp.valor_centavos);assert.equal(r.operacoes_divergentes,2);assert.equal(r.contagens.valor_centavos,2);
 assert.equal(comparar({vendas:[]}).contagens.ausente_erp,1);assert.equal(comparar({locais:[]}).contagens.ausente_painel,1);
});
test('Evento posterior ao dia de venda prevalece, e entrada não compõe vendas',()=>{
 const r=comparar({locais:[op(1,{evento:true})],vendas:[venda(1),{...venda(2),tipo_operacao:'E'}],eventos:[evento]});
 assert.equal(r.situacao,'conferido');assert.equal(r.erp.vendas,0);assert.equal(r.erp.canceladas,1);
 assert.equal(comparar({eventos:[evento]}).contagens.cancelada,1);
});
test('Nota ausente é explícita, e itens são comparados por conteúdo sem apagar zeros',()=>{
 assert.equal(comparar({locais:[op(1,{nota:null})]}).notas_ausentes,1);
 assert.equal(comparar({vendas:[venda(1,{complementos:{nota_fiscal:{numero_nota:'101'}}})]}).contagens.nota,1);
 assert.equal(comparar({vendas:[venda(1,{produtos:[{...item,cod_produto:'1'}]})]}).contagens.itens,1);
 assert.deepEqual(itensComerciais([item,{...item,sku:'B'}]),itensComerciais([{...item,sku:'B'},item]));
});
test('Centavos grandes continuam exatos; duplicação, filial e data inválidas falham',()=>{
 const valor='9007199254740993';const r=comparar({locais:[op(1,{valor_final_centavos:valor}),op(2,{valor_final_centavos:valor})],vendas:[venda(1,{valor_final_centavos:valor}),venda(2,{valor_final_centavos:valor})]});
 assert.equal(r.painel.valor_centavos,'18014398509481986');
 assert.throws(()=>comparar({vendas:[venda(1),venda(1)]}));assert.throws(()=>comparar({locais:[op(1,{filial:'2'})]}));
 assert.throws(()=>comparar({vendas:[venda(1,{data_operacao:'2026-11-28'})]}));assert.throws(()=>comparar({eventos:[{...evento,filial:'2'}]}));
 assert.throws(()=>comparar({vendas:[venda(1,{valor_final_centavos:9007199254740992})]}));
});
test('Janela usa somente sete dias encerrados, inclusive na virada do ano e no bissexto',()=>{
 assert.deepEqual(diasEncerrados('2027-01-01',2),['2026-12-31','2026-12-30']);assert.equal(diasEncerrados('2024-03-01',1)[0],'2024-02-29');assert.equal(diasEncerrados('2026-11-30').length,7);
 assert.throws(()=>diasEncerrados('2026-02-30'));assert.throws(()=>diasEncerrados('2026-11-30',8));
});
const base={atual:op(1,{cancelada:true,evento:false}),venda:venda(1),eventoErp:false,hoje:'2026-11-30',observacaoAtual:'1',agora:Date.parse('2026-11-30T12:00:00Z')};
test('Reversão exige duas provas completas distantes dez minutos, no máximo duas horas',()=>{
 const first=avaliarReversao(base);assert.equal(first.decisao,'aguardar');
 assert.equal(avaliarReversao({...base,primeira:first.primeira,agora:base.agora+599999}).decisao,'aguardar');
 assert.equal(avaliarReversao({...base,primeira:first.primeira,agora:base.agora+600000}).decisao,'reverter');
 assert.equal(avaliarReversao({...base,primeira:first.primeira,agora:base.agora+7200001}).motivo,'primeira_prova');
});
test('Reversão bloqueia evento, dia em andamento, nota/item diferentes, ausência e intervenção manual',()=>{
 for(const extra of [{eventoErp:true},{atual:{...base.atual,evento:true}},{atual:{...base.atual,data_operacao:base.hoje}},{venda:null},{venda:venda(1,{cancelada:true})},{venda:venda(1,{conciliacao:'regra_pendente'})},{venda:venda(1,{produtos:[{...item,preco_centavos:'999'}]})},{atual:{...base.atual,nota:null}},{atual:{...base.atual,reprocessando:true}},{atual:{...base.atual,erro_confirmado:true}}])
  assert.equal(avaliarReversao({...base,...extra}).decisao,'bloqueada');
});
test('Observação verdadeira intermediária e mudança comercial reiniciam a prova; não há reuso entre filiais',()=>{
 const first=avaliarReversao(base).primeira,agora=base.agora+600000;
 assert.equal(avaliarReversao({...base,agora,primeira:first,interrompidaPorEstadoVerdadeiro:true}).decisao,'aguardar');
 assert.equal(avaliarReversao({...base,agora,primeira:first,atual:op(1,{cancelada:true,evento:false,valor_final_centavos:'2001'}),venda:venda(1,{valor_final_centavos:'2001'})}).decisao,'aguardar');
 assert.equal(avaliarReversao({...base,agora,primeira:first,atual:op(1,{filial:'2',cancelada:true}),venda:venda(1,{filial:'2'})}).decisao,'aguardar');
 assert.equal(avaliarReversao({...base,agora,primeira:first,observacaoAtual:'0'}).decisao,'bloqueada');
 assert.equal(avaliarReversao({...base,agora,primeira:{...first,fim_cancelamentos:null}}).decisao,'bloqueada');
 assert.equal(avaliarReversao({...base,agora,primeira:{...first,consulta_completa:false}}).decisao,'aguardar');
 assert.equal(avaliarReversao({...base,agora,primeira:first,observacaoAtual:null}).decisao,'bloqueada');
});
