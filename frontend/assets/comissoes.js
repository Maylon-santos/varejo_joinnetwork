const cargos={gerente:'Gerente',subgerente:'Subgerente',vendedor_responsavel:'Vendedor responsável',vendedor:'Vendedor'};
const estados={aberta:'Em apuração',aprovada:'Aprovada',enviada_dp:'Enviada ao DP',pagamento_registrado:'Pagamento registrado'};
const acoes={copiar_regras:'Regras copiadas de outra competência',configurar:'Cadastro atualizado',aprovar:'Fechamento aprovado',reabrir:'Fechamento reaberto',enviar_dp:'Envio ao DP registrado',registrar_pagamento:'Pagamento registrado'};
const erros={COMISSAO_COPIA_INVALIDA:'Selecione até 12 meses posteriores a uma competência com regras cadastradas.',COMISSAO_COPIA_PROTEGIDA:'Uma competência está fechada ou tem regras sem confirmação de substituição. Gere a prévia novamente.',COMISSAO_DADOS_INVALIDOS:'Confira os campos. Use percentuais de 0 a 100 para comissão, valores com duas casas decimais e uma comissão por cargo. Premiações exigem ao menos uma condição.',COMISSAO_DESATUALIZADA:'Outra alteração foi salva. Feche o formulário, atualize a consulta e revise os dados.',COMISSAO_PREVIA_DESATUALIZADA:'As vendas, metas ou regras mudaram. Atualize a prévia e confira novamente antes de aprovar.',COMISSAO_FECHADA:'Esta competência está fechada. Reabra antes de alterar o cadastro.',COMISSAO_PENDENCIAS:'Resolva as pendências da prévia antes de aprovar.',COMISSAO_CONFERENCIA_OBRIGATORIA:'Confirme a conferência com o ERP, o critério comercial e informe uma referência.',COMISSAO_ENVIO_INVALIDO:'Informe destinatário, canal, referência do envio e confirme a comunicação de substituição quando necessária.',COMISSAO_TRANSICAO_INVALIDA:'A etapa mudou. Atualize a consulta para continuar.',COMISSAO_VENDEDOR_INVALIDO:'O código do vendedor precisa existir no histórico desta loja.',COMISSAO_DATA_PAGAMENTO_INVALIDA:'A data do pagamento deve ser igual ou posterior ao envio ao DP e não pode estar no futuro.',COMISSAO_EM_EDICAO:'Outra gravação está em andamento. Tente novamente em instantes.'};
const e=(tag,text='',className)=>{const n=document.createElement(tag);n.textContent=text;if(className)n.className=className;return n;};
const dinheiro=v=>{if(v==null)return '—';const n=BigInt(v),a=n<0n?-n:n;return `${n<0n?'− ':''}R$ ${new Intl.NumberFormat('pt-BR').format(a/100n)},${String(a%100n).padStart(2,'0')}`;};
const reais=v=>{const n=BigInt(v),a=n<0n?-n:n;return `${n<0n?'-':''}${a/100n},${String(a%100n).padStart(2,'0')}`;};
const decimal=(s,{sinal=false}={})=>{s=s.trim().replace(/\s/g,'');if(!s)return null;if(!/^-?[\d.,]+$/.test(s)||(!sinal&&s.startsWith('-')))throw new Error('Informe um número válido. Exemplo: 1.250,00.');if(s.includes(','))s=s.replaceAll('.','').replace(',','.');if(!/^-?\d+(\.\d{1,2})?$/.test(s))throw new Error('Use no máximo duas casas decimais.');const [i,d='']=s.split('.');return i+'.'+d.padEnd(2,'0');};
const hoje=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const dataHora=s=>s?new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}).format(new Date(s)):'—';
const campo=(label,input)=>{const l=e('label');input.setAttribute('aria-label',label);if(input.type==='checkbox')l.append(input,e('span',label));else l.append(e('span',label),input);return l;};
function input(value='',attrs={}){const n=document.createElement('input');n.value=value;for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;}
function select(options,value){const n=document.createElement('select');for(const [v,t] of options)n.append(new Option(t,v));n.value=value??options[0][0];return n;}
function botao(t,fn,primary=false){const b=e('button',t,'button'+(primary?' primary':''));b.type='button';b.addEventListener('click',fn);return b;}
function tabela(headers,rows){const wrap=e('div','','table-scroll'),table=e('table'),head=e('thead'),tr=e('tr');headers.forEach(h=>tr.append(e('th',h)));head.append(tr);table.append(head);const body=e('tbody');for(const cells of rows){const tr=e('tr');for(const c of cells){const td=e('td');typeof c==='string'?td.textContent=c:td.append(c);tr.append(td);}body.append(tr);}table.append(body);wrap.append(table);return wrap;}
export function criarComissoesUI({api,estaNaPagina,toast}){
 const root=document.getElementById('commissions-panel');
 root.innerHTML=`<section class="panel commission-intro"><h2>Do planejamento ao fechamento</h2><p>Regras mensais por loja e cargo, com comissões e premiações apresentadas separadamente.</p><div class="commission-steps" aria-label="Etapas do processo"><span>1 · Regras</span><span>2 · Participantes</span><span>3 · Prévia e conferência</span><span>4 · Aprovação</span><span>5 · Envio ao DP</span><span>6 · Pagamento</span></div></section><form id="commission-filters" class="filters goals-filters"><div><label for="commission-branch">Loja</label><select id="commission-branch" required></select></div><div><label for="commission-month">Competência</label><input id="commission-month" type="month" min="2000-01" max="2099-12" required></div><button class="button" type="submit">Consultar</button></form><p id="commission-status" class="commission-status" role="status" aria-live="polite"></p><p id="commission-error" class="form-error" role="alert"></p><div id="commission-metrics" class="consolidated-metrics goals-metrics"></div><div id="commission-tabs" class="commission-tabs" role="group" aria-label="Etapas da comissão"><button class="button primary" type="button" data-commission-tab="regras" aria-pressed="true">Regras por cargo</button><button class="button" type="button" data-commission-tab="participantes" aria-pressed="false">Participantes</button><button class="button" type="button" data-commission-tab="apuracao" aria-pressed="false">Apuração e fechamento</button></div><div id="commission-content"></div>`;
 const $=id=>document.getElementById(id),dialog=document.createElement('dialog');dialog.className='commission-dialog';dialog.setAttribute('aria-labelledby','commission-dialog-title');document.body.append(dialog);
 let dados=null,filiais=null,tab='regras',geracao=0,abort=null,ocupado=false,abertura=null;
 $('commission-month').value=hoje().slice(0,7);
 function erro(x){return erros[x.codigo]||x.message;}
 function cancelar(){geracao++;abort?.abort();dialog.close();abertura=null;}
 function limpar(){cancelar();dados=null;filiais=null;tab='regras';ocupado=false;$('commission-branch').replaceChildren();$('commission-content').replaceChildren();$('commission-metrics').replaceChildren();$('commission-error').textContent='';}
 async function abrir(){
  if(!estaNaPagina())return;
  const g=++geracao;abort?.abort();abort=new AbortController();$('commission-error').textContent='';$('commission-status').textContent='Consultando regras e resultados…';$('commission-content').replaceChildren();$('commission-metrics').replaceChildren();dados=null;
  try{
   if(!filiais){const r=await api('/comissoes',{signal:abort.signal});if(g!==geracao||!estaNaPagina())return;filiais=r.filiais;$('commission-branch').replaceChildren(...filiais.map(f=>new Option([f.cod_filial,f.fantasia].filter(Boolean).join(' - '),f.filial)));}
   if(!filiais.length){$('commission-status').textContent='Nenhuma filial atribuída ao seu acesso.';return;}
   const d=await api('/comissoes/'+$('commission-branch').value+'/'+$('commission-month').value,{signal:abort.signal});if(g!==geracao||!estaNaPagina())return;dados=d;render();
  }catch(x){if(x.name!=='AbortError'&&g===geracao&&estaNaPagina()){$('commission-error').textContent=erro(x);$('commission-status').textContent='Consulta não concluída.';}}
 }
 function quadro(titulo,sub){const sec=e('section','','panel commission-block'),h=e('div','','panel-heading'),text=e('div');text.append(e('h2',titulo));if(sub)text.append(e('p',sub));h.append(text);sec.append(h);return {sec,h};}
 function render(){
  if(!dados)return;const m=dados.mes,aprovada=m.situacao!=='aberta',p=aprovada?m.fechamento:dados.previa;
  const label=filiais.find(f=>f.filial===m.filial);$('commission-status').replaceChildren(e('span',estados[m.situacao],'commission-badge'),document.createTextNode(' · '+[label?.cod_filial,label?.fantasia].filter(Boolean).join(' - ')+' · '+m.competencia.slice(0,7)+' · versão '+m.versao));
  $('commission-metrics').replaceChildren(...[['Comissão',p.total.comissao_centavos],['Premiação',p.total.premiacao_centavos],['Ajustes',p.total.ajuste_centavos],['Total',p.total.total_centavos]].map(([t,v])=>{const n=e('article','','metric');n.append(e('div',t,'metric-label'),e('strong',dinheiro(v)),e('div',aprovada?'Fechamento aprovado':'Prévia · sujeita a conferência','metric-foot'));return n;}));
  for(const b of $('commission-tabs').children){b.classList.toggle('primary',b.dataset.commissionTab===tab);b.setAttribute('aria-pressed',String(b.dataset.commissionTab===tab));}
  const content=$('commission-content');content.replaceChildren();
  if(tab==='regras')renderRegras(content);else if(tab==='participantes')renderParticipantes(content);else renderApuracao(content,p);
 }
 function renderRegras(content){
  const {sec,h}=quadro('Regras por cargo','Percentuais e prêmios definidos para a loja e a competência selecionadas.');
  if(dados.permissoes.gerenciar){const actions=e('div','','commission-actions');if(dados.mes.situacao==='aberta')actions.append(botao('Cadastrar regra',()=>regra(),true));if(dados.mes.configuracao.regras.length)actions.append(botao('Aplicar aos próximos meses',copiar));h.append(actions);}
  const rs=dados.mes.configuracao.regras;
  if(!rs.length)sec.append(e('p','Nenhuma regra cadastrada. Defina as condições antes de incluir participantes na apuração.','commission-empty'));
  else sec.append(tabela(['Regra / Cargo','Tipo / Base','Percentual ou valor','Condições','Situação','Ações'],rs.map(r=>{
   const name=e('div',r.nome);name.append(e('small',cargos[r.cargo]));
   return [name,(r.tipo==='comissao'?'Comissão':'Premiação')+' · '+(r.base==='loja'?'Vendas da loja':'Vendas próprias'),r.tipo==='comissao'?r.percentual.replace('.',',')+'%':dinheiro(decimalParaCentavos(r.valor)),Object.entries(r.condicoes).filter(([,v])=>v!==null).map(([k,v])=>`${k==='vendas'?'Vendas':k==='pa'?'PA':'Ticket'}: ${v.replace('.',',')}% da meta`).join(' + ')||'Sem condição de meta',r.ativa?'Ativa':'Desativada',dados.permissoes.gerenciar&&dados.mes.situacao==='aberta'?botao('Editar',()=>regra(r)):e('span','—')];
  })));
  sec.append(e('p','Prêmios com nomes/grupos diferentes são somados. Faixas do mesmo grupo concedem somente o maior prêmio elegível.','commission-dp-note'));content.append(sec);
 }
 function renderParticipantes(content){
  const {sec,h}=quadro('Participantes do mês','O cargo comercial define a comissão; ele não altera o acesso ao painel.');
  if(dados.permissoes.gerenciar&&dados.mes.situacao==='aberta')h.append(botao('Vincular participante',()=>participante(),true));
  const ps=dados.mes.configuracao.participantes;
  if(!ps.length)sec.append(e('p','Vincule os vendedores do Millennium ou cadastre a identificação de quem recebe pelo resultado da loja.','commission-empty'));
  else sec.append(tabela(['Participante','Código Millennium','Cargo','Ajuste','Participação','Ações'],ps.map(p=>[p.nome,p.codigo||'Sem vendas próprias',cargos[p.cargo],dinheiro(decimalParaCentavos(p.ajuste)),p.ativo?'Ativa':'Desativada',dados.permissoes.gerenciar&&dados.mes.situacao==='aberta'?botao('Editar',()=>participante(p)):e('span','—')])));
  sec.append(e('p','Cada pessoa recebe integralmente as regras do cargo. Admissões, férias e mudanças de função são ajustadas manualmente, com justificativa; não há rateio por dias.','commission-dp-note'));content.append(sec);
 }
 function renderApuracao(content,p){
  const m=dados.mes,aberta=m.situacao==='aberta';
  const {sec}=quadro(aberta?'Prévia da competência':'Fechamento da competência',aberta?'Conferir a base e as metas antes de aprovar.':'Os valores aprovados estão preservados nesta versão.');
  sec.append(e('p',`Base da loja: ${dinheiro(p.loja.valor_centavos)} · ${p.loja.vendas} vendas · ${p.loja.pecas} peças`,'commission-status'));
  if(p.pendencias.length){const n=e('div','','commission-pending');n.append(e('h3','Pendências antes da aprovação'));const list=e('ul');p.pendencias.forEach(t=>list.append(e('li',t)));n.append(list);sec.append(n);}
  if(!p.linhas.length)sec.append(e('p','Nenhum participante ativo nesta competência.','commission-empty'));
  else sec.append(tabela(['Participante / Memória de cálculo','Comissão','Premiação','Ajustes','Total'],p.linhas.map(l=>{
   const d=e('details'),s=e('summary',l.participante.nome);d.append(s,e('small',cargos[l.participante.cargo]));
   for(const r of l.detalhes){const n=e('div','','commission-detail');n.append(e('strong',r.nome),e('p',`${r.base==='loja'?'Loja':'Vendas próprias'}: ${dinheiro(r.base_centavos)}${r.percentual?' × '+r.percentual.replace('.',',')+'%':''}`),e('p',`${r.elegivel?(r.considerada?'Considerada':'Outra faixa do grupo foi considerada'):'Condição não atingida ou pendente'} · ${dinheiro(r.valor_centavos)}`));for(const c of r.condicoes)n.append(e('small',c.motivo||`${c.indicador}: ${c.exigido}% da meta · ${c.estado==='atingida'?'Atingida':'Não atingida'}`));d.append(n);}
   if(l.participante.motivo_ajuste)d.append(e('p','Ajuste: '+l.participante.motivo_ajuste));return [d,dinheiro(l.comissao_centavos),dinheiro(l.premiacao_centavos),dinheiro(l.ajuste_centavos),dinheiro(l.total_centavos)];
  })));
  sec.append(e('p',p.criterio,'commission-dp-note'));
  const actions=e('div','','commission-actions');
  if(aberta&&dados.permissoes.aprovar){const b=botao('Aprovar fechamento',()=>acao('aprovar'),true);b.disabled=p.pendencias.length>0;actions.append(b);}
  if(!aberta)actions.append(botao('Baixar relatório para o DP',relatorio));
  if(['aprovada','enviada_dp'].includes(m.situacao)&&dados.permissoes.aprovar)actions.append(botao('Reabrir fechamento',()=>acao('reabrir')));
  if(m.situacao==='aprovada'&&dados.permissoes.dp)actions.append(botao('Registrar envio ao DP',()=>acao('enviar_dp'),true));
  if(m.situacao==='enviada_dp'&&dados.permissoes.pagar)actions.append(botao('Registrar pagamento',()=>acao('registrar_pagamento'),true));
  sec.append(actions,e('p','Baixe o relatório aprovado e encaminhe pelo canal da empresa. Depois registre o envio. Baixar o arquivo não envia a mensagem nem registra pagamento.','commission-dp-note'));
  if(m.fechamento?.substitui_versao)sec.append(e('div','Este relatório substitui a versão '+m.fechamento.substitui_versao+'. Informe a substituição ao DP.','commission-pending'));
  if(m.envio)sec.append(e('p',`Envio registrado em ${dataHora(m.envio.enviado_em)} · ${m.envio.destinatario} · ${m.envio.canal} · ${m.envio.referencia}`,'commission-dp-note'));
  if(m.pagamento)sec.append(e('p',`Pagamento de ${dinheiro(m.pagamento.total_centavos)} em ${m.pagamento.data.split('-').reverse().join('/')} · ${m.pagamento.referencia}`,'commission-dp-note'));
  content.append(sec);
  const hist=quadro('Histórico da competência','Registros de cadastro, aprovação, envio e pagamento.');
  for(const item of dados.historico){const n=e('div',`${acoes[item.acao]||item.acao} · versão ${item.versao} · ${dataHora(item.criado_em)}`,'commission-history');n.append(e('small','Responsável: '+item.ator_id));hist.sec.append(n);}
  if(!dados.historico.length)hist.sec.append(e('p','Nenhuma alteração registrada.','commission-empty'));content.append(hist.sec);
 }
 function formulario(titulo,help,submit,submitLabel='Salvar'){
  const origem=dados,form=e('form','','commission-form'),title=e('h2',titulo);title.id='commission-dialog-title';form.append(title,e('p',help));const fields=e('div','','commission-fields'),error=e('p','','form-error');error.setAttribute('role','alert');form.append(fields,error);
  const actions=e('div','','goal-actions'),cancel=botao('Cancelar',()=>dialog.close()),save=botao(submitLabel,()=>{},true);save.type='submit';actions.append(cancel,save);form.append(actions);dialog.replaceChildren(form);abertura={origem,form,requisicao:crypto.randomUUID()};const edit=abertura;
  form.addEventListener('submit',async event=>{event.preventDefault();if(ocupado||abertura!==edit)return;error.textContent='';ocupado=true;save.disabled=true;cancel.disabled=true;
   try{await submit(edit);if(abertura!==edit)return;dialog.close();toast('Registro salvo com histórico.');await abrir();}
   catch(x){if(abertura===edit)error.textContent=erro(x);}
   finally{ocupado=false;save.disabled=false;cancel.disabled=false;}
  });
  dialog.showModal();return {fields,form};
 }
 dialog.addEventListener('cancel',event=>{if(ocupado)event.preventDefault();});dialog.addEventListener('close',()=>{abertura=null;});
 async function gravar(edit,acao,d){if(!estaNaPagina()||dados!==edit.origem)throw new Error('A consulta mudou. Abra o formulário novamente.');return api('/comissoes/'+dados.mes.filial+'/'+dados.mes.competencia.slice(0,7)+'/'+acao,{method:'POST',body:JSON.stringify({requisicao:edit.requisicao,versao:dados.mes.versao,dados:d})});}
 function regra(r=null){
  const id=r?.id??crypto.randomUUID();
  const cargo=select(Object.entries(cargos),r?.cargo),tipo=select([['comissao','Comissão percentual'],['premio','Premiação fixa']],r?.tipo),base=select([['','Selecione a base'],['proprias','Vendas próprias'],['loja','Vendas da loja']],r?.base??''),nome=input(r?.nome??'',{required:'',maxlength:'120'}),pct=input(r?.percentual?.replace('.',',')??'',{inputmode:'decimal',placeholder:'Ex.: 1,00'}),valor=input(r?.valor?.replace('.',',')??'',{inputmode:'decimal',placeholder:'Ex.: 300,00'}),grupo=input(r?.grupo??'',{maxlength:'80',placeholder:'Opcional: mesmo nome para faixas'}),ativa=input('',{type:'checkbox'});ativa.checked=r?.ativa??true;
  const cond={vendas:input(r?.condicoes.vendas?.replace('.',',')??'',{inputmode:'decimal',placeholder:'Ex.: 100,00'}),pa:input(r?.condicoes.pa?.replace('.',',')??'',{inputmode:'decimal',placeholder:'Ex.: 100,00'}),ticket:input(r?.condicoes.ticket?.replace('.',',')??'',{inputmode:'decimal',placeholder:'Ex.: 100,00'})};
  base.required=true;
  const {fields,form}=formulario(r?'Editar regra':'Cadastrar regra','A regra vale somente para esta loja e este mês. Percentuais e valores são informados pela empresa.',async edit=>{
   const item={id,nome:nome.value.trim(),cargo:cargo.value,tipo:tipo.value,base:base.value,percentual:tipo.value==='comissao'?decimal(pct.value):null,valor:tipo.value==='premio'?decimal(valor.value):null,condicoes:{vendas:decimal(cond.vendas.value),pa:tipo.value==='premio'&&base.value==='proprias'?decimal(cond.pa.value):null,ticket:tipo.value==='premio'&&base.value==='proprias'?decimal(cond.ticket.value):null},ativa:ativa.checked,grupo:tipo.value==='premio'?(grupo.value.trim()||null):null};
   const c=structuredClone(edit.origem.mes.configuracao),i=c.regras.findIndex(x=>x.id===item.id);if(i<0)c.regras.push(item);else c.regras[i]=item;await gravar(edit,'configurar',c);
  });
  const pctField=campo('Percentual de comissão (%)',pct),valueField=campo('Valor da premiação (R$)',valor),groupField=campo('Grupo de faixas',grupo),paField=campo('Atingimento da meta PA (%)',cond.pa),ticketField=campo('Atingimento da meta ticket (%)',cond.ticket);
  fields.append(campo('Nome da regra',nome),campo('Cargo',cargo),campo('Tipo',tipo),campo('Base de vendas',base),pctField,valueField,groupField);
  const cs=e('fieldset'),legend=e('legend','Condições para receber');cs.append(legend,e('p','Informe o percentual exigido da meta mensal cadastrada. Todos os indicadores escolhidos precisam ser atingidos. Comissão pode ficar sem condição; premiação exige ao menos uma.'),campo('Atingimento da meta de vendas (%)',cond.vendas),paField,ticketField);
  const ck=campo('Regra ativa',ativa);ck.className='commission-check';fields.after(cs,ck);
  const ajustar=()=>{const premio=tipo.value==='premio';pctField.hidden=premio;valueField.hidden=!premio;groupField.hidden=!premio;paField.hidden=ticketField.hidden=!premio||base.value==='loja';pct.required=!premio;valor.required=premio;};tipo.addEventListener('change',ajustar);base.addEventListener('change',ajustar);ajustar();
 }
 function participante(p=null){
  const id=p?.id??crypto.randomUUID(),origem=dados,filial=origem.mes.filial;
  const loja=select(filiais.map(f=>[f.filial,[f.cod_filial,f.fantasia].filter(Boolean).join(' - ')]),filial);loja.disabled=!!p;
  const busca=input('',{type:'search',maxlength:'100',placeholder:'Digite o nome ou código'}),historico=input('',{type:'checkbox'});
  const codigo=select([['','Selecione um funcionário']],''),nome=input(p?.nome??'',{required:'',maxlength:'120'}),cargo=select(Object.entries(cargos),p?.cargo),ajuste=input(p?reais(decimalParaCentavos(p.ajuste)):'0,00',{inputmode:'decimal'}),motivo=input(p?.motivo_ajuste??'',{maxlength:'500'}),ativo=input('',{type:'checkbox'});ativo.checked=p?.ativo??true;
  const resumo=e('p','','commission-picker-status');resumo.setAttribute('role','status');resumo.setAttribute('aria-live','polite');
  const normalizar=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
  const funcionarios=origem.vendedores.filter(v=>v.filial===filial).sort((a,b)=>(a.vendedor_nome||'').localeCompare(b.vendedor_nome||'','pt-BR',{sensitivity:'base'})||a.vendedor_codigo.localeCompare(b.vendedor_codigo,'pt-BR',{numeric:true}));
  let manual=p?.codigo===null;
  function filtrar(){
   const selecionado=codigo.value||(p?.codigo?'erp:'+p.codigo:''),q=normalizar(busca.value),visiveis=funcionarios.filter(v=>(historico.checked||v.vendas_no_mes>0)&&(!q||normalizar((v.vendedor_nome||'Sem nome')+' '+v.vendedor_codigo).includes(q)));
   const quantidadeResultados=visiveis.length,fixo=funcionarios.find(v=>selecionado.startsWith('erp:')&&v.vendedor_codigo===selecionado.slice(4));
   if(fixo&&!visiveis.includes(fixo))visiveis.unshift(fixo);
   codigo.replaceChildren(new Option('Selecione um funcionário',''),new Option('Sem código Millennium · cadastro manual','manual'));
   for(const v of visiveis){const vinculado=origem.mes.configuracao.participantes.some(x=>x.id!==p?.id&&x.codigo===v.vendedor_codigo),selecionadoForaDoFiltro=v===fixo&&(!(historico.checked||v.vendas_no_mes>0)||!!q&&!normalizar((v.vendedor_nome||'Sem nome')+' '+v.vendedor_codigo).includes(q)),label=(v.vendedor_nome||'Sem nome')+' · '+v.vendedor_codigo+(vinculado?' · já vinculado':selecionadoForaDoFiltro?' · selecionado fora do filtro':'');const o=new Option(label,'erp:'+v.vendedor_codigo);o.disabled=vinculado;codigo.append(o);}
   codigo.value=manual?'manual':selecionado;
   if(codigo.selectedIndex<0)codigo.value='';
   resumo.textContent=quantidadeResultados+' resultados · '+(historico.checked?'histórico da filial':'com vendas não canceladas no mês')+'.';
   if(!quantidadeResultados)resumo.textContent=q?'Nenhum resultado nesta filial. Altere a busca ou inclua o histórico.':'Nenhuma venda de funcionário encontrada no mês. Inclua o histórico ou use cadastro manual.';
  }
  codigo.addEventListener('change',()=>{manual=codigo.value==='manual';const v=funcionarios.find(v=>codigo.value.startsWith('erp:')&&v.vendedor_codigo===codigo.value.slice(4));nome.value=v?.vendedor_nome||'';});
  busca.addEventListener('keydown',event=>{if(event.key==='Enter')event.preventDefault();});
  busca.addEventListener('input',filtrar);historico.addEventListener('change',filtrar);
  const {fields}=formulario(p?'Editar participante':'Vincular participante','Escolha a filial e busque o funcionário pelo nome ou código. Use o histórico para localizar quem não teve vendas no mês.',async edit=>{
   if(!codigo.value)throw new Error('Selecione um funcionário ou a opção de cadastro manual.');
   const item={id,nome:nome.value.trim(),codigo:codigo.value==='manual'?null:codigo.value.slice(4),cargo:cargo.value,ativo:ativo.checked,ajuste:decimal(ajuste.value,{sinal:true}),motivo_ajuste:motivo.value.trim()},c=structuredClone(edit.origem.mes.configuracao),i=c.participantes.findIndex(x=>x.id===item.id);if(i<0)c.participantes.push(item);else c.participantes[i]=item;await gravar(edit,'configurar',c);
  });
  const contexto=e('div','','commission-picker-context');contexto.append(campo('Loja / filial',loja),e('p','Competência: '+origem.mes.competencia.slice(5,7)+'/'+origem.mes.competencia.slice(0,4)+' · O vínculo será salvo nesta filial.'));
  const selecao=e('fieldset','','commission-picker');selecao.append(e('legend','Funcionário da filial'),campo('Buscar funcionário',busca));
  const h=campo('Incluir funcionários do histórico desta filial',historico);h.className='commission-check';selecao.append(h,campo('Vendedor no Millennium',codigo),resumo);
  fields.before(contexto,selecao);
  const ck=campo('Participação ativa neste mês',ativo);ck.className='commission-check';fields.append(campo('Nome do participante',nome),campo('Cargo no mês',cargo),campo('Ajuste manual (R$)',ajuste),campo('Justificativa do ajuste',motivo));fields.after(ck);
  loja.addEventListener('change',async()=>{
   const destino=loja.value;if(ocupado){loja.value=filial;return;}if(destino===filial)return;
   dialog.close();$('commission-branch').value=destino;await abrir();
   if(estaNaPagina()&&dados?.mes.filial===destino&&dados.mes.situacao==='aberta'&&dados.permissoes.gerenciar)participante();
  });
  filtrar();
 }
 function acao(acao){
  let obter,rotulo,help;const nodes=[];
  if(acao==='aprovar'){
   rotulo='Aprovar fechamento';help='A aprovação preserva os valores, regras, metas e vendas desta versão. As duas conferências são obrigatórias.';
   const erp=input('',{type:'checkbox',required:''}),crit=input('',{type:'checkbox',required:''}),obs=input('',{required:'',maxlength:'500',placeholder:'Referência da conferência / critério utilizado'});
   for(const [t,n] of [['Conferi o mês completo com o ERP, inclusive cancelamentos e cobertura histórica.',erp],['Confirmo o uso do valor dos cabeçalhos S não cancelados, sem descontar entradas E; revisei descontos, frete e devoluções para esta remuneração.',crit]]){const l=campo(t,n);l.className='commission-check';nodes.push(l);}nodes.push(campo('Referência e observações',obs));obter=()=>({assinatura:dados.previa.assinatura,conferencia_erp:erp.checked,criterio_comercial:crit.checked,observacao:obs.value.trim()});
  }else if(acao==='reabrir'){
   rotulo='Reabrir fechamento';help='A versão anterior permanece no histórico. Após alterar, será preciso aprovar e encaminhar novamente ao DP. Fechamentos pagos não podem ser reabertos.';const motivo=input('',{required:'',maxlength:'500'});nodes.push(campo('Motivo da reabertura',motivo));obter=()=>({motivo:motivo.value.trim()});
  }else if(acao==='enviar_dp'){
   rotulo='Registrar envio ao DP';help='Registre somente depois de encaminhar o relatório aprovado. Esta ação não envia e-mail nem efetua pagamento.';const dest=input('',{required:'',maxlength:'254'}),canal=input('',{required:'',maxlength:'80',placeholder:'Ex.: portal da folha ou e-mail corporativo'}),ref=input('',{required:'',maxlength:'500',placeholder:'Protocolo ou referência verificável'}),ck=input('',{type:'checkbox'});ck.required=!!dados.mes.fechamento.substitui_versao;
   nodes.push(campo('Destinatário / setor',dest),campo('Canal utilizado',canal),campo('Referência do envio',ref));if(ck.required){const l=campo('Comuniquei ao DP que este relatório substitui a versão anterior.',ck);l.className='commission-check';nodes.push(l);}obter=()=>({destinatario:dest.value.trim(),canal:canal.value.trim(),referencia:ref.value.trim(),substituicao_comunicada:ck.checked});
  }else{
   rotulo='Registrar pagamento';help='Informe o pagamento já realizado de '+dinheiro(dados.mes.fechamento.total.total_centavos)+'. Este registro não executa transferência bancária.';const data=input(hoje(),{type:'date',required:'',max:hoje()}),ref=input('',{required:'',maxlength:'500'});nodes.push(campo('Data do pagamento',data),campo('Referência / comprovante',ref));obter=()=>({data:data.value,referencia:ref.value.trim()});
  }
  const {fields}=formulario(rotulo,help,edit=>gravar(edit,acao,obter()),rotulo);fields.classList.remove('commission-fields');fields.classList.add('commission-form-fields');fields.append(...nodes);
 }
 function copiar(){
  const origem=dados,mes=origem.mes.competencia.slice(0,7),d=new Date(mes+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);
  const ate=input(d.toISOString().slice(0,7),{type:'month',required:'',min:d.toISOString().slice(0,7)}),result=e('div'),status=e('p');status.setAttribute('role','status');let previa=null;
  const {fields,form}=formulario('Aplicar regras aos próximos meses','Revise cada mês antes de salvar. A cópia inclui apenas regras; participantes, ajustes e resultados de cada competência são preservados.',async edit=>{
   if(!previa||previa.ate!==ate.value)throw new Error('Gere e confira a prévia antes de salvar.');
   const destinos=[...result.querySelectorAll('input:checked')].map(n=>({competencia:n.value,substituir:n.dataset.substituir==='true'}));if(!destinos.length)throw new Error('Selecione pelo menos um mês.');
   await api('/comissoes/'+origem.mes.filial+'/'+mes+'/copiar/confirmar',{method:'POST',body:JSON.stringify({ate:ate.value,assinatura:previa.assinatura,destinos,requisicao:edit.requisicao})});
  },'Salvar meses selecionados');
  const gerar=botao('Gerar prévia',async()=>{
   gerar.disabled=true;status.textContent='Consultando competências…';result.replaceChildren();previa=null;const edit=abertura;
   try{const p=await api('/comissoes/'+origem.mes.filial+'/'+mes+'/copiar/previa',{method:'POST',body:JSON.stringify({ate:ate.value})});if(abertura!==edit)return;previa=p;
    for(const m of p.destinos){const ck=input('',{type:'checkbox'});ck.value=m.competencia;ck.disabled=m.situacao!=='aberta';ck.checked=!ck.disabled&&!m.regras_existentes;ck.dataset.substituir=String(m.regras_existentes>0);const l=campo(m.competencia+' · '+(ck.disabled?'Fechamento protegido':m.regras_existentes?'Substituir '+m.regras_existentes+' regras existentes':'Novo cadastro'),ck);l.className='commission-check';result.append(l);}status.textContent='Meses com regras existentes começam desmarcados. Selecioná-los confirma a substituição das regras.';
   }catch(x){if(abertura===edit)status.textContent=erro(x);}finally{gerar.disabled=false;}
  });
  fields.append(campo('Aplicar até',ate),gerar);fields.after(status,result);ate.addEventListener('change',()=>{previa=null;result.replaceChildren();status.textContent='Gere novamente a prévia para o período escolhido.';});
 }
 function relatorio(){
  const m=dados.mes,f=m.fechamento;if(m.situacao==='aberta'||!f)return;
  const linhas=[['Filial','Competência','Versão','Participante ID','Participante','Código Millennium','Cargo','Comissão R$','Premiação R$','Ajustes R$','Total R$'],...f.linhas.map(l=>[m.filial,m.competencia.slice(0,7),f.versao,l.participante.id,l.participante.nome,l.participante.codigo||'',cargos[l.participante.cargo],reais(l.comissao_centavos),reais(l.premiacao_centavos),reais(l.ajuste_centavos),reais(l.total_centavos)]),['TOTAL','','','','','','',reais(f.total.comissao_centavos),reais(f.total.premiacao_centavos),reais(f.total.ajuste_centavos),reais(f.total.total_centavos)]];
  const cell=v=>'"'+String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';const blob=new Blob(['\uFEFF'+linhas.map(l=>l.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`comissoes-${m.filial}-${m.competencia.slice(0,7)}-v${f.versao}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function decimalParaCentavos(s){const neg=s.startsWith('-'),[i,d]=s.replace('-','').split('.');return ((BigInt(i)*100n+BigInt(d))*(neg?-1n:1n)).toString();}
 $('commission-filters').addEventListener('submit',event=>{event.preventDefault();if(!ocupado){dialog.close();abrir();}});
 for(const id of ['commission-month','commission-branch'])$(id).addEventListener('change',()=>{cancelar();if(!ocupado)abrir();});
 for(const b of $('commission-tabs').children)b.addEventListener('click',()=>{tab=b.dataset.commissionTab;render();});
 return {abrir,cancelar,limpar};
}
