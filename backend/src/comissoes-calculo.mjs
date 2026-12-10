import {createHash} from 'node:crypto';
import {ErroApi} from './painel.mjs';
import {uuidMeta} from './metas-crescimento.mjs';
export const cargosComissao=['gerente','subgerente','vendedor_responsavel','vendedor'];
export const nomesCargos={gerente:'Gerente',subgerente:'Subgerente',vendedor_responsavel:'Vendedor responsável',vendedor:'Vendedor'};
const invalido=()=>{throw new ErroApi(400,'COMISSAO_DADOS_INVALIDOS');};
const exato=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join(',')===[...keys].sort().join(',');
const texto=(s,max=120)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
export function moedaComissao(v,{sinal=false}={}){
 if(typeof v!=='string'||!(sinal?/^-?\d{1,12}\.\d{2}$/:/^\d{1,12}\.\d{2}$/).test(v))invalido();
 const negativo=v.startsWith('-'),[i,d]=v.replace('-','').split('.');return ((BigInt(i)*100n+BigInt(d))*(negativo?-1n:1n)).toString();
}
export function pontosPercentual(v){
 if(typeof v!=='string'||!/^\d{1,5}\.\d{2}$/.test(v))invalido();
 const n=Number(v.split('.')[0])*100+Number(v.split('.')[1]);if(n>1000000)invalido();return n;
}
export function validarConfiguracaoComissoes(c){
 if(!exato(c,['regras','participantes'])||!Array.isArray(c.regras)||!Array.isArray(c.participantes)||c.regras.length>40||c.participantes.length>200)invalido();
 const ids=new Set(),comissoes=new Set(),codigos=new Set();
 for(const r of c.regras){
  if(!exato(r,['id','nome','cargo','tipo','base','percentual','valor','condicoes','ativa','grupo'])||!uuidMeta(r.id)||ids.has(r.id)||!texto(r.nome)||!cargosComissao.includes(r.cargo)||!['comissao','premio'].includes(r.tipo)||!['loja','proprias'].includes(r.base)||typeof r.ativa!=='boolean'||(r.grupo!==null&&!texto(r.grupo,80)))invalido();
  ids.add(r.id);
  if(!exato(r.condicoes,['vendas','pa','ticket']))invalido();
  for(const [k,v] of Object.entries(r.condicoes)){if(v!==null&&pontosPercentual(v)<=0)invalido();if(r.base==='loja'&&k!=='vendas'&&v!==null)invalido();}
  if(r.tipo==='comissao'){
   if(r.grupo!==null||r.valor!==null||pontosPercentual(r.percentual)>10000||r.condicoes.pa!==null||r.condicoes.ticket!==null)invalido();
   // Também protege regras desativadas: edição/reativação conserva a identidade mensal por cargo.
   if(comissoes.has(r.cargo))invalido();comissoes.add(r.cargo);
  }else{if(r.percentual!==null)invalido();moedaComissao(r.valor);if(Object.values(r.condicoes).every(v=>v===null))invalido();}
 }
 const pessoas=new Set();
 for(const p of c.participantes){
  if(!exato(p,['id','nome','codigo','cargo','ativo','ajuste','motivo_ajuste'])||!uuidMeta(p.id)||pessoas.has(p.id)||!texto(p.nome)||!cargosComissao.includes(p.cargo)||typeof p.ativo!=='boolean'||(p.codigo!==null&&!texto(p.codigo,100))||typeof p.motivo_ajuste!=='string'||p.motivo_ajuste.length>500)invalido();
  pessoas.add(p.id);moedaComissao(p.ajuste,{sinal:true});
  if(BigInt(moedaComissao(p.ajuste,{sinal:true}))!==0n&&!p.motivo_ajuste.trim())invalido();
  if(p.codigo!==null){if(p.codigo!==p.codigo.trim()||codigos.has(p.codigo))invalido();codigos.add(p.codigo);}
 }
 // Faixas da mesma premiação devem avaliar a mesma base e os mesmos indicadores.
 const grupos=new Map();for(const r of c.regras.filter(r=>r.ativa&&r.tipo==='premio'&&r.grupo)){
  const k=r.cargo+':'+r.grupo,indicadores=Object.keys(r.condicoes).filter(k=>r.condicoes[k]!==null),forma=JSON.stringify([r.base,indicadores]);
  const anteriores=grupos.get(k)??[];
  for(const anterior of anteriores){
   if(anterior.forma!==forma)invalido();
   const diferencas=indicadores.map(k=>pontosPercentual(r.condicoes[k])-pontosPercentual(anterior.regra.condicoes[k]));
   if(diferencas.every(n=>n===0)||(!diferencas.every(n=>n>=0)&&!diferencas.every(n=>n<=0)))invalido();
   const valor=BigInt(moedaComissao(r.valor)),antes=BigInt(moedaComissao(anterior.regra.valor));
   if((diferencas.every(n=>n>=0)&&valor<=antes)||(diferencas.every(n=>n<=0)&&valor>=antes))invalido();
  }
  anteriores.push({forma,regra:r});grupos.set(k,anteriores);
 }
 return structuredClone(c);
}
const ordenar=v=>Array.isArray(v)?v.map(ordenar):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,ordenar(v[k])])):v;
export const hashComissao=v=>createHash('sha256').update(JSON.stringify(ordenar(v))).digest('hex');
const arredondar=(n,d)=>{const a=n<0n?-n:n;return ((a+d/2n)/d)*(n<0n?-1n:1n);};
function somar(operacoes){return operacoes.reduce((a,o)=>({vendas:a.vendas+1,valor_centavos:(BigInt(a.valor_centavos)+BigInt(o.valor_final_centavos)).toString(),pecas:(BigInt(a.pecas)+BigInt(o.quantidade)).toString()}),{vendas:0,valor_centavos:'0',pecas:'0'});}
function condicao(k,exigido,base,meta){
 const referencia=k==='vendas'?meta?.valor_centavos:k==='pa'?meta?.pa_centesimos:meta?.ticket_centavos;
 if(referencia==null||BigInt(referencia)<=0n)return {indicador:k,exigido,estado:'pendente',motivo:'Meta ausente ou zero'};
 if(k!=='vendas'&&!base.vendas)return {indicador:k,exigido,estado:'pendente',motivo:'Indicador sem vendas'};
 const n=BigInt(k==='pa'?base.pecas:base.valor_centavos)*(k==='pa'?100n:1n),d=BigInt(referencia)*(k==='vendas'?1n:BigInt(base.vendas));
 return {indicador:k,exigido,estado:n*10000n>=d*BigInt(pontosPercentual(exigido))?'atingida':'nao_atingida',meta:String(referencia)};
}
export function calcularComissoes({configuracao,operacoes,metaLoja,metasVendedores=[]}){
 const validas=operacoes.filter(o=>o.tipo_operacao==='S'&&!o.cancelada&&!o.evento_cancelamento),loja=somar(validas),pendencias=[];
 const naoConciliadas=validas.filter(o=>o.conciliacao!=='conciliada'&&!(o.erro_erp_confirmado_por&&['divergente','quantidade_divergente'].includes(o.conciliacao)));
 if(naoConciliadas.length)pendencias.push(`${naoConciliadas.length} vendas com pendência de conferência`);
 const participantes=configuracao.participantes.filter(p=>p.ativo);
 if(!participantes.length)pendencias.push('Nenhum participante ativo');
 const semVendedor=validas.filter(o=>!o.vendedor_codigo?.trim());
 if(semVendedor.length&&configuracao.regras.some(r=>r.ativa&&r.base==='proprias'))pendencias.push(`${semVendedor.length} vendas sem vendedor para conferir`);
 const linhas=participantes.map(p=>{
  const regras=configuracao.regras.filter(r=>r.ativa&&r.cargo===p.cargo),proprias=somar(validas.filter(o=>p.codigo!==null&&o.vendedor_codigo===p.codigo)),detalhes=[],pend=[];
  if(!regras.length)pend.push('Cargo sem regra ativa');
  for(const r of regras){
   const base=r.base==='loja'?loja:proprias,meta=r.base==='loja'?metaLoja:metasVendedores.find(m=>m.vendedor_codigo===p.codigo);
   const cs=Object.entries(r.condicoes).filter(([,v])=>v!==null).map(([k,v])=>condicao(k,v,base,meta));
   if(r.base==='proprias'&&p.codigo===null)cs.push({estado:'pendente',motivo:'Participante sem código Millennium'});
   if(BigInt(base.valor_centavos)<0n)cs.push({estado:'pendente',motivo:'Base de vendas negativa: revisar o critério comercial'});
   if(cs.some(c=>c.estado==='pendente'))pend.push(r.nome+': '+cs.filter(c=>c.estado==='pendente').map(c=>c.motivo).join('; '));
   const elegivel=cs.every(c=>c.estado==='atingida'),valor=elegivel?(r.tipo==='comissao'?arredondar(BigInt(base.valor_centavos)*BigInt(pontosPercentual(r.percentual)),10000n):BigInt(moedaComissao(r.valor))):0n;
   detalhes.push({regra_id:r.id,nome:r.nome,tipo:r.tipo,base:r.base,base_centavos:base.valor_centavos,percentual:r.percentual,grupo:r.grupo,condicoes:cs,elegivel,valor_centavos:valor.toString(),considerada:true});
  }
  for(const grupo of new Set(detalhes.filter(d=>d.tipo==='premio'&&d.grupo).map(d=>d.grupo))){
   const ds=detalhes.filter(d=>d.grupo===grupo&&d.elegivel).sort((a,b)=>BigInt(a.valor_centavos)>BigInt(b.valor_centavos)?-1:BigInt(a.valor_centavos)<BigInt(b.valor_centavos)?1:a.regra_id.localeCompare(b.regra_id));
   ds.slice(1).forEach(d=>{d.considerada=false;});
  }
  const totalTipo=tipo=>detalhes.filter(d=>d.tipo===tipo&&d.considerada).reduce((a,d)=>a+BigInt(d.valor_centavos),0n),comissao=totalTipo('comissao'),premio=totalTipo('premio'),ajuste=BigInt(moedaComissao(p.ajuste,{sinal:true})),total=comissao+premio+ajuste;
  if(total<0n)pend.push('Total negativo: revisar ajuste');
  pendencias.push(...pend.map(m=>p.nome+': '+m));
  return {participante:p,realizado:proprias,detalhes,comissao_centavos:comissao.toString(),premiacao_centavos:premio.toString(),ajuste_centavos:ajuste.toString(),total_centavos:total.toString(),pendencias:pend};
 });
 const total=k=>linhas.reduce((a,l)=>a+BigInt(l[k]),0n).toString();
 return {loja,linhas,pendencias,total:{comissao_centavos:total('comissao_centavos'),premiacao_centavos:total('premiacao_centavos'),ajuste_centavos:total('ajuste_centavos'),total_centavos:total('total_centavos')},sem_vendedor:semVendedor.length};
}
