import test from 'node:test';
import assert from 'node:assert/strict';
import {eventoDaVenda} from '../src/complementos-venda.mjs';
import {consultarEventos} from '../src/preencher-eventos.mjs';
import {permitirPessoas} from '../src/integracoes/projecoes.mjs';
import {descricaoEvento} from '../src/integracoes/eventos-venda.mjs';

test('evento preserva código numérico como texto e descrição da origem sem inferência',()=>{
 assert.deepEqual(eventoDaVenda({codigo:30098298,descricao_evento:' VENDA ORIGEM '}),{evento_codigo:'30098298',evento_descricao:'VENDA ORIGEM'});
 assert.deepEqual(eventoDaVenda({codigo:'FR-02'}),{evento_codigo:'FR-02',evento_descricao:null});
 assert.deepEqual(eventoDaVenda({}),{evento_codigo:null,evento_descricao:null});
 for(const codigo of [1.2,Number.MAX_SAFE_INTEGER+1,{},'x'.repeat(101)])assert.throws(()=>eventoDaVenda({codigo}),/EVENTO_CODIGO_INVALIDO/);
 assert.throws(()=>eventoDaVenda({descricao_evento:{}}),/EVENTO_DESCRICAO_INVALIDA/);
 const raw={data:{evento_codigo:'FR-02',evento_descricao:'DESCRIÇÃO ATUAL DA ORIGEM',vendedor:{codigo:'1',nome:'Nome sintético'},clientes:[]}};
 const out=permitirPessoas(raw,false);assert.equal(out.data.evento_descricao,'DESCRIÇÃO ATUAL DA ORIGEM');assert.ok(!('nome' in out.data.vendedor));assert.ok(!('clientes' in out.data));
 assert.equal(permitirPessoas({data:{evento_codigo:'FR-02'}},false).data.evento_descricao,'VENDA VAREJO CUPOM FISCAL  - FRANQUIA');
 assert.equal(permitirPessoas({data:{evento_codigo:'DESCONHECIDO'}},false).data.evento_descricao,null);
});

test('consulta de eventos recusa resposta parcial, filial errada e evento conflitante para a mesma operação',async()=>{
 const raw={filial:1,cod_operacao:10,tipo_operacao:'S',data:'/Date(1798772400000-180)/',codigo:30098298,descricao_evento:'Evento sintético'};
 const dia=new Date(1798772400000).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
 const query=(value,extra={})=>consultarEventos({baseUrl:'https://erp.example.invalid/api',token:'sintetico',filial:'1',inicio:dia,fim:dia,fetchImpl:async()=>new Response(JSON.stringify({'odata.count':value.length,value,...extra}))});
 assert.equal((await query([raw,raw])).length,1);
 await assert.rejects(()=>query([raw],{'odata.count':2}),/PAGINACAO_NAO_SUPORTADA/);
 await assert.rejects(()=>query([{...raw,filial:2}]),/EVENTOS_FILIAL_INVALIDA/);
 await assert.rejects(()=>query([raw,{...raw,codigo:30098299}]),/CHAVE_DUPLICADA_CONFLITANTE/);
});

test('descrição do evento usa código confirmado e preserva o texto da origem; ausente/desconhecido é null',()=>{
 assert.equal(descricaoEvento('FR-02'),'VENDA VAREJO CUPOM FISCAL  - FRANQUIA');
 for(const codigo of [null,undefined,10,'DESCONHECIDO','toString','__proto__','FR-02 '])assert.equal(descricaoEvento(codigo),null);
});

test('projeção antiga recebe descrição sem mutação ou alteração da versão; dados pessoais seguem opt-in',()=>{
 const original={data:{id:'vnd_1_S_1',filial_id:'1',cod_operacao:'1',tipo_operacao:'S',evento_codigo:'FR-02',versao:'7',vendedor:{codigo:'42',nome:'Pessoa fictícia'},clientes:[{cliente_codigo:'99',nome:'Cliente fictício'}],cobertura:{pessoas:'disponivel'},itens_url:'/itens',pagamentos_url:'/pagamentos'},itens:[{sku:'A'}],pagamentos:[]};
 const lista=permitirPessoas(original,false,true);assert.equal(lista.data.evento_descricao,descricaoEvento('FR-02'));assert.equal(lista.data.versao,'7');assert.ok(!('nome' in lista.data.vendedor));assert.ok(!('clientes' in lista.data));assert.ok(!('itens_url' in lista.data));
 const detalhe=permitirPessoas(original,true);assert.equal(detalhe.data.clientes[0].cliente_codigo,'99');assert.equal(detalhe.data.vendedor.nome,'Pessoa fictícia');assert.equal(detalhe.data.evento_descricao,lista.data.evento_descricao);
 assert.ok(!('evento_descricao' in original.data));assert.equal(original.data.vendedor.nome,'Pessoa fictícia');
 assert.equal(permitirPessoas({data:{evento_codigo:'DESCONHECIDO',vendedor:{}},itens:[],pagamentos:null},false).data.evento_descricao,null);
});
