import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {calcularComissoes,validarConfiguracaoComissoes,hashComissao,moedaComissao} from '../src/comissoes-calculo.mjs';
const regra=(patch={})=>({id:randomUUID(),nome:'Comissão mensal',cargo:'vendedor',tipo:'comissao',base:'proprias',percentual:'1.00',valor:null,condicoes:{vendas:null,pa:null,ticket:null},ativa:true,grupo:null,...patch});
const pessoa=(patch={})=>({id:randomUUID(),nome:'Pessoa exemplo',codigo:'10',cargo:'vendedor',ativo:true,ajuste:'0.00',motivo_ajuste:'',...patch});
const venda=(patch={})=>({tipo_operacao:'S',cancelada:false,evento_cancelamento:false,conciliacao:'conciliada',vendedor_codigo:'10',quantidade:'2',valor_final_centavos:'10000',...patch});
const config=(regras,participantes=[pessoa()])=>({regras,participantes});
test('comissão soma centavos antes de arredondar e preserva precisão acima de Number seguro',()=>{
 const c=config([regra({percentual:'50.00'})]);
 assert.equal(calcularComissoes({configuracao:c,operacoes:[venda({valor_final_centavos:'1'}),venda({valor_final_centavos:'1'})]}).total.comissao_centavos,'1');
 c.regras[0].percentual='1.00';assert.equal(calcularComissoes({configuracao:c,operacoes:[venda({valor_final_centavos:'9007199254740993'})]}).total.comissao_centavos,'90071992547410');
 assert.equal(moedaComissao('-10.01',{sinal:true}),'-1001');
});
test('exclui canceladas, evento de cancelamento e entradas; gerente sem vendas recebe sobre loja para cada pessoa',()=>{
 const c=config([regra({cargo:'gerente',base:'loja',percentual:'0.20'})],[pessoa({codigo:null,cargo:'gerente'}),pessoa({codigo:null,cargo:'gerente'})]);
 const r=calcularComissoes({configuracao:c,operacoes:[venda({valor_final_centavos:'20000000'}),venda({cancelada:true}),venda({evento_cancelamento:true}),venda({tipo_operacao:'E'})]});
 assert.equal(r.loja.vendas,1);assert.deepEqual(r.linhas.map(l=>l.comissao_centavos),['40000','40000']);assert.equal(r.total.total_centavos,'80000');assert.deepEqual(r.pendencias,[]);
});
test('premiações verificam todas as condições; ausência ou zero é pendência, falha de meta é inelegibilidade',()=>{
 const p=regra({tipo:'premio',nome:'Resultado',percentual:null,valor:'300.00',condicoes:{vendas:'100.00',pa:'100.00',ticket:'100.00'}}),c=config([regra(),p]);
 const metasVendedores=[{vendedor_codigo:'10',valor_centavos:'10000',pa_centesimos:200,ticket_centavos:'10000'}];
 let r=calcularComissoes({configuracao:c,operacoes:[venda()],metasVendedores});assert.equal(r.total.total_centavos,'30100');
 metasVendedores[0].pa_centesimos=300;r=calcularComissoes({configuracao:c,operacoes:[venda()],metasVendedores});assert.equal(r.total.premiacao_centavos,'0');assert.deepEqual(r.pendencias,[]);
 metasVendedores[0].pa_centesimos=0;r=calcularComissoes({configuracao:c,operacoes:[venda()],metasVendedores});assert.ok(r.pendencias.some(p=>p.includes('Meta ausente ou zero')));
});
test('faixas de prêmio não somam e prêmios distintos acumulam; ajustes justificados não mudam base',()=>{
 const premio=(valor,exigido,grupo)=>regra({nome:'Prêmio',tipo:'premio',percentual:null,valor,grupo,condicoes:{vendas:exigido,pa:null,ticket:null}});
 const c=config([premio('100.00','100.00','faixas'),premio('200.00','110.00','faixas'),premio('50.00','100.00',null)],[pessoa({ajuste:'-10.00',motivo_ajuste:'Ajuste conferido'})]);
 validarConfiguracaoComissoes(c);
 const r=calcularComissoes({configuracao:c,operacoes:[venda({valor_final_centavos:'11000'})],metasVendedores:[{vendedor_codigo:'10',valor_centavos:'10000'}]});assert.equal(r.total.premiacao_centavos,'25000');assert.equal(r.total.total_centavos,'24000');assert.equal(r.loja.valor_centavos,'11000');
});
test('validação impede cargos sobrepostos pelo código, regras duplicadas e configurações incompatíveis',()=>{
 const r=regra(),p=pessoa();assert.deepEqual(validarConfiguracaoComissoes(config([r],[p])),config([r],[p]));
 for(const c of [config([r,regra()]),config([r],[p,pessoa()]),config([regra({percentual:'100.01'})]),config([regra({base:'loja',condicoes:{vendas:null,pa:'100.00',ticket:null}})]),config([r],[pessoa({ajuste:'1.00'})]),config([regra({tipo:'premio',percentual:null,valor:'1.00'})]),config([regra({ativa:'true'})])])assert.throws(()=>validarConfiguracaoComissoes(c),{status:400});
 assert.equal(hashComissao({a:1,b:2}),hashComissao({b:2,a:1}));
});
test('sem código individual, sem regra, base negativa, vendas pendentes ou não atribuídas impedem aprovação',()=>{
 const r=calcularComissoes({configuracao:config([regra()],[pessoa({codigo:null}),pessoa({codigo:'20',cargo:'gerente'})]),operacoes:[venda({vendedor_codigo:null,conciliacao:'pendente'})]});
 assert.ok(r.pendencias.some(p=>p.includes('sem vendedor')));assert.ok(r.pendencias.some(p=>p.includes('sem regra')));assert.ok(r.pendencias.some(p=>p.includes('sem código')));assert.ok(r.pendencias.some(p=>p.includes('conferência')));
});
