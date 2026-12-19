// A rota pode repetir a operação por documento fiscal. Diferenças comerciais
// continuam bloqueantes; status fiscal nunca modifica o cancelamento da venda.
export function resolverDuplicadoEntradaFiscal(a,b){
 if(a.tipo_operacao!==b.tipo_operacao||!['E','S'].includes(a.tipo_operacao))throw Error('CHAVE_DUPLICADA_CONFLITANTE');
 const comparavel=o=>({...o,nota_fiscal_pendencia:undefined,complementos:{...o.complementos,nota_fiscal:null,notas_fiscais_divergentes:undefined,notas_fiscais_versoes:undefined,nota_fiscal_criterio:undefined}});
 if(JSON.stringify(comparavel(a))!==JSON.stringify(comparavel(b)))throw Error('CHAVE_DUPLICADA_CONFLITANTE');
 if(a.tipo_operacao==='S')return resolverNotaAutorizada(a,b);
 const notas=[...(a.complementos.notas_fiscais_divergentes??[a.complementos.nota_fiscal]),...(b.complementos.notas_fiscais_divergentes??[b.complementos.nota_fiscal])].filter(n=>n!==null);
 const distintas=[...new Map(notas.map(n=>[JSON.stringify(Object.entries(n).sort(([a],[b])=>a.localeCompare(b))),n])).values()];
 return {...a,nota_fiscal_pendencia:'NOTA_FISCAL_DIVERGENTE',complementos:{...a.complementos,nota_fiscal:null,notas_fiscais_divergentes:distintas}};
}

function resolverNotaAutorizada(a,b){
 const assinatura=n=>JSON.stringify(Object.entries(n).sort(([a],[b])=>a.localeCompare(b)));
 const notas=[a,b].flatMap(o=>o.complementos.notas_fiscais_versoes??[o.complementos.nota_fiscal]);
 if(notas.some(n=>!n||typeof n!=='object'))throw Error('CHAVE_DUPLICADA_CONFLITANTE');
 const distintas=[...new Map(notas.map(n=>[assinatura(n),n])).entries()].sort(([a],[b])=>a.localeCompare(b)).map(([,n])=>n);
 const autorizada=n=>n.status==='100'&&/^[1-9]\d*$/.test(n.numero_nota??'')&&/^[1-9]\d*$/.test(n.modelo??'')&&typeof n.idnfe==='string'&&n.idnfe.length>0;
 // Somente a versão provisória efetivamente observada e confirmada pelo titular.
 const provisoria=n=>n.numero_nota==='-1'&&n.modelo==='0'&&n.idnfe===null&&n.status===null;
 const validas=distintas.filter(autorizada);
 if(validas.length!==1||distintas.some(n=>!autorizada(n)&&!provisoria(n)))throw Error('CHAVE_DUPLICADA_CONFLITANTE');
 return {...a,complementos:{...a.complementos,nota_fiscal:validas[0],notas_fiscais_versoes:distintas,nota_fiscal_criterio:'STATUS_100_COM_PROVISORIA'}};
}
