// Manutenção remota: usa o mesmo lock global do coletor. Exige o coletor pausado.
import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';
import {criarPool,erroSeguro} from '../backend/src/postgres.mjs';
import {consultarEventos,preencherEventos} from '../backend/src/preencher-eventos.mjs';
import {validarDia} from '../backend/src/sincronizar-cancelamentos.mjs';
const aplicar=process.argv.includes('--aplicar');
if(process.argv.slice(2).some(x=>x!=='--aplicar'))throw Error('ARGUMENTO_INVALIDO');
const config=JSON.parse(await readFile(new URL('../config/piloto.json',import.meta.url))),filiais=config.tenantGroupingConfirmed?config.branchIds:['30098297'];
const tenant=process.env.TENANT_KEY,pool=criarPool(process.env.TENANT_DATABASE_URL),lock=await pool.connect();
const folder='artifacts/eventos-operacoes',file=folder+'/progresso.json';let report={tenant,aplicar,iniciado_em:new Date().toISOString(),janelas:[]};
const guardar=async()=>{await mkdir(folder,{recursive:true});await writeFile(file+'.tmp',JSON.stringify(report,null,2),{mode:0o600});await rename(file+'.tmp',file);};
const somarDia=(dia,n)=>new Date(Date.parse(dia+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
try{
 if((await lock.query('SELECT tenant_key FROM tenant_identity WHERE singleton')).rows[0]?.tenant_key!==tenant)throw Error('TENANT_INCORRETO');
 if(!(await lock.query("SELECT pg_try_advisory_lock(hashtextextended('worker:' || $1,0)) ok",[tenant])).rows[0].ok)throw Error('WORKER_JA_ATIVO');
 try{const previous=JSON.parse(await readFile(file,'utf8'));if(previous.tenant!==tenant||previous.aplicar!==aplicar)throw Error('EVENTOS_RETOMADA_INVALIDA');report=previous;}catch(e){if(e.code!=='ENOENT')throw e;}
 const base={baseUrl:process.env.MILLENNIUM_BASE_URL,token:process.env.MILLENNIUM_BASIC_TOKEN};
 async function janela(filial,inicio,fim){
  if(report.janelas.some(j=>j.filial===filial&&j.inicio<=inicio&&j.fim>=fim&&j.ok&&!j.pendentes))return;
  const start=Date.now();
  try{
   const result=await preencherEventos({pool,tenant,filial,inicio,fim,responsavel:'manutencao_autorizada_eventos_20261214',aplicar,consultar:p=>consultarEventos({...base,...p})});
   report.janelas=report.janelas.filter(j=>j.filial!==filial||j.inicio<inicio||j.fim>fim);report.janelas.push({...result,ok:true,duracao_ms:Date.now()-start});await guardar();
   console.log(JSON.stringify({evento:'metadados_eventos_janela',filial,inicio,fim,aplicadas:result.aplicadas,pendentes:result.pendentes}));
  }catch(e){
   // Falhas de banco/configuração param a manutenção; não multiplicar chamadas ERP.
   if(e.severity||['TENANT_INCORRETO','EVENTOS_CONFIGURACAO_INVALIDA'].includes(e.message))throw e;
   // Respostas incompletas/conflitos/timeouts são isolados até o dia; nunca gravar uma janela parcial.
   if(inicio!==fim){const days=Math.round((Date.parse(fim)-Date.parse(inicio))/86400000),mid=somarDia(inicio,Math.floor(days/2));await janela(filial,inicio,mid);await janela(filial,somarDia(mid,1),fim);}
   else{report.janelas=report.janelas.filter(j=>j.filial!==filial||j.inicio!==inicio||j.fim!==fim);report.janelas.push({filial,inicio,fim,ok:false,erro:erroSeguro(e)});await guardar();console.log(JSON.stringify({evento:'metadados_eventos_pendente',filial,dia:inicio,codigo:erroSeguro(e)}));}
  }
 }
 for(const filial of filiais){
  const bounds=(await pool.query("SELECT min(data_operacao)::text inicio,max(data_operacao)::text fim FROM operacoes WHERE filial=$1 AND tipo_operacao IN('S','E')",[filial])).rows[0];
  if(!bounds?.inicio)continue;validarDia(bounds.inicio);validarDia(bounds.fim);
  for(let fim=bounds.fim;fim>=bounds.inicio;){const inicio=somarDia(fim,-30)<bounds.inicio?bounds.inicio:somarDia(fim,-30);await janela(filial,inicio,fim);fim=somarDia(inicio,-1);}
 }
 report.finalizado_em=new Date().toISOString();report.concluido=!report.janelas.some(j=>!j.ok||j.pendentes);await guardar();
 console.log(JSON.stringify({evento:'metadados_eventos_finalizado',concluido:report.concluido,janelas:report.janelas.length}));if(!report.concluido)process.exitCode=2;
}catch(e){console.error(JSON.stringify({evento:'metadados_eventos_falhou',codigo:erroSeguro(e)}));process.exitCode=1;}
finally{await lock.query('SELECT pg_advisory_unlock_all()');lock.release();await pool.end();}
