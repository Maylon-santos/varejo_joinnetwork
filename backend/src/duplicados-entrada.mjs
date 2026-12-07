// A rota de movimentações pode repetir uma entrada com documentos fiscais
// diferentes. Só essa diferença é tolerada; nenhuma versão fiscal é escolhida.
export function resolverDuplicadoEntradaFiscal(a,b){
 if(a.tipo_operacao!=='E'||b.tipo_operacao!=='E')throw Error('CHAVE_DUPLICADA_CONFLITANTE');
 const comparavel=o=>({...o,nota_fiscal_pendencia:undefined,complementos:{...o.complementos,nota_fiscal:null,notas_fiscais_divergentes:undefined}});
 if(JSON.stringify(comparavel(a))!==JSON.stringify(comparavel(b)))throw Error('CHAVE_DUPLICADA_CONFLITANTE');
 const notas=[...(a.complementos.notas_fiscais_divergentes??[a.complementos.nota_fiscal]),...(b.complementos.notas_fiscais_divergentes??[b.complementos.nota_fiscal])].filter(n=>n!==null);
 const distintas=[...new Map(notas.map(n=>[JSON.stringify(Object.entries(n).sort(([a],[b])=>a.localeCompare(b))),n])).values()];
 return {...a,nota_fiscal_pendencia:'NOTA_FISCAL_DIVERGENTE',complementos:{...a.complementos,nota_fiscal:null,notas_fiscais_divergentes:distintas}};
}
