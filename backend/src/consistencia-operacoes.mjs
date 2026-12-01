import {createHash} from 'node:crypto';
import {validarDia} from './sincronizar-cancelamentos.mjs';
import {diaMillennium} from './vendas.mjs';
import {chaveOperacao} from './cancelamentos.mjs';

function inteiro(v){if((typeof v==='number'&&!Number.isSafeInteger(v))||!['string','number'].includes(typeof v)||!/^-?\d+$/.test(String(v)))throw Error('VALOR_CONFERENCIA_INVALIDO');return BigInt(v).toString();}
export function itensComerciais(itens){
 if(!Array.isArray(itens))throw Error('ITENS_CONFERENCIA_INVALIDOS');
 return itens.map(i=>{
  if(!Number.isSafeInteger(i.quantidade)||i.quantidade<=0)throw Error('ITENS_CONFERENCIA_INVALIDOS');
  return {sku:i.sku==null?null:String(i.sku),cod_produto:i.cod_produto==null?null:String(i.cod_produto),quantidade:i.quantidade,preco_centavos:inteiro(i.preco_centavos)};
 }).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),'en'));
}
export function retratoComercial(op){
 validarDia(op.data_operacao);
 if(!/^\d+$/.test(op.filial)||!/^\d+$/.test(op.cod_operacao)||op.tipo_operacao!=='S'||!Number.isSafeInteger(op.quantidade)||op.quantidade<0||typeof op.cancelada!=='boolean')throw Error('OPERACAO_CONFERENCIA_INVALIDA');
 const nota=op.nota??op.complementos?.nota_fiscal?.numero_nota??null;
 return {filial:op.filial,tipo_operacao:'S',cod_operacao:op.cod_operacao,data:op.data_operacao,quantidade:op.quantidade,valor_centavos:inteiro(op.valor_final_centavos),nota:nota==null?null:String(nota),itens:itensComerciais(op.itens??op.produtos??[])};
}
export function hashComercial(op){return createHash('sha256').update(JSON.stringify(retratoComercial(op))).digest('hex');}
export function validarEventos(eventos,{filial,inicio,fim}){
 validarDia(inicio);validarDia(fim);if(!Array.isArray(eventos)||inicio>fim)throw Error('EVENTOS_CONFERENCIA_INVALIDOS');
 for(const e of eventos){chaveOperacao(e.cod_operacao,e.tipo_operacao,e.filial);const dia=diaMillennium(e.data_cancelou);if(e.filial!==filial||dia<inicio||dia>fim)throw Error('EVENTO_FORA_DA_CONFERENCIA');}
 return new Set(eventos.filter(e=>e.tipo_operacao==='S').map(e=>e.cod_operacao));
}

export function compararDia({filial,dia,ate,locais,vendas,eventos}){
 validarDia(dia);validarDia(ate);
 const cancelados=validarEventos(eventos,{filial,inicio:dia,fim:ate});
 function mapa(ops,erp){
  const map=new Map();
  for(const op of ops){
   if(op.filial!==filial||op.data_operacao!==dia)throw Error('OPERACAO_FORA_DA_CONFERENCIA');
   if(op.tipo_operacao!=='S')continue;
   const r=retratoComercial(op);if(map.has(op.cod_operacao))throw Error('OPERACAO_DUPLICADA_NA_CONFERENCIA');
   map.set(op.cod_operacao,{...r,cancelada:op.cancelada||(erp?cancelados.has(op.cod_operacao):op.evento===true)});
  }
  return map;
 }
 const painel=mapa(locais,false),erp=mapa(vendas,true),detalhes=[],contagens={};let divergentes=0,notasAusentes=0;
 const resumo=map=>{
  let vendas=0,pecas=0n,valor=0n,canceladas=0;
  for(const op of map.values())if(op.cancelada)canceladas++;else{vendas++;pecas+=BigInt(op.quantidade);valor+=BigInt(op.valor_centavos);}
  return {operacoes:map.size,vendas,pecas:pecas.toString(),valor_centavos:valor.toString(),canceladas};
 };
 for(const codigo of new Set([...painel.keys(),...erp.keys()])){
  const p=painel.get(codigo),e=erp.get(codigo),campos=[];
  if(!p)campos.push('ausente_painel');else if(!e)campos.push('ausente_erp');
  else{
   for(const campo of ['cancelada','quantidade','valor_centavos'])if(p[campo]!==e[campo])campos.push(campo);
   if(p.nota===null||e.nota===null)notasAusentes++;else if(p.nota!==e.nota)campos.push('nota');
   if(JSON.stringify(p.itens)!==JSON.stringify(e.itens))campos.push('itens');
  }
  if(campos.length){
   divergentes++;for(const c of campos)contagens[c]=(contagens[c]??0)+1;
   if(detalhes.length<500){const minimo=o=>o?{cancelada:o.cancelada,quantidade:o.quantidade,valor_centavos:o.valor_centavos,nota:o.nota}:null;detalhes.push({operacao:codigo,campos,painel:minimo(p),erp:minimo(e)});}
  }
 }
 return {situacao:divergentes?'divergente':'conferido',painel:resumo(painel),erp:resumo(erp),operacoes_divergentes:divergentes,contagens,notas_ausentes:notasAusentes,detalhes,detalhes_truncados:divergentes>detalhes.length};
}

export const POLITICA_REVERSAO='duas_provas_dia_encerrado_v1';
export function avaliarReversao({atual,venda,eventoErp,primeira,observacaoAtual,interrompidaPorEstadoVerdadeiro,hoje,agora=Date.now()}){
 validarDia(hoje);
 const base={politica:POLITICA_REVERSAO,decisao:'bloqueada',primeira:null};
 if(!atual.cancelada||atual.evento||eventoErp||!venda||venda.cancelada)return {...base,motivo:'estado_ou_evento'};
 if(atual.reprocessando||atual.erro_confirmado)return {...base,motivo:'intervencao_manual'};
 if(atual.data_operacao>=hoje)return {...base,motivo:'dia_em_andamento'};
 const p=retratoComercial(atual),e=retratoComercial(venda);
 if(!p.nota||!e.nota||!p.itens.length||venda.conciliacao!=='conciliada'||JSON.stringify(p)!==JSON.stringify(e))return {...base,motivo:'dados_nao_confirmados'};
 if(!/^\d+$/.test(String(observacaoAtual)))return {...base,motivo:'observacao_ausente'};
 const hash=hashComercial(atual),prova={politica:POLITICA_REVERSAO,hash,consulta_completa:true,verificado_em:new Date(agora).toISOString(),observacao_ate:String(observacaoAtual),cancelada_erp:false,evento_local:false,evento_erp:false,inicio_cancelamentos:atual.data_operacao,fim_cancelamentos:hoje};
 const idade=agora-Date.parse(primeira?.verificado_em??'');
 if(!primeira||primeira.politica!==POLITICA_REVERSAO||primeira.hash!==hash||primeira.consulta_completa!==true||primeira.cancelada_erp!==false||primeira.evento_erp!==false||primeira.evento_local!==false||!/^\d+$/.test(primeira.observacao_ate??'')||!Number.isFinite(idade)||idade<0||idade>2*3600000||interrompidaPorEstadoVerdadeiro)return {...base,decisao:'aguardar',motivo:'primeira_prova',primeira:prova,atual:prova};
 if(idade<600000)return {...base,decisao:'aguardar',motivo:'intervalo_minimo',primeira,atual:prova};
 try{validarDia(primeira.fim_cancelamentos);}catch{return {...base,motivo:'prova_fora_do_escopo'};}
 if(BigInt(prova.observacao_ate)<BigInt(primeira.observacao_ate)||primeira.inicio_cancelamentos!==atual.data_operacao||primeira.fim_cancelamentos<atual.data_operacao||primeira.fim_cancelamentos>hoje)return {...base,motivo:'prova_fora_do_escopo'};
 return {...base,decisao:'reverter',motivo:'duas_provas_completas',primeira,atual:prova};
}
