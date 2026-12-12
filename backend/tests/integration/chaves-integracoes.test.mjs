import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {ambienteFila} from '../fixtures/fila.mjs';
import {cofre,totp,etag} from '../../src/integracoes/seguranca.mjs';
import {criarAdministracao} from '../../src/integracoes/administracao.mjs';

test('cadastro de chave distingue validade, status e PEM sem alterar o cadastro recusado',async t=>{
 const a=await ambienteFila(),crypt=cofre('f4'.repeat(32)),secret='c5'.repeat(20),id=randomUUID();
 try{
  const u=await a.auth.autenticar(a.tokens.admin);
  await a.pool.query('INSERT INTO integration_admins(usuario_id,tenant_key,totp_secret) VALUES($1,$2,$3)',[u.id,'teste',crypt.cifrar(secret,'admin:'+u.id)]);
  await a.pool.query(`INSERT INTO integration_clients(id,tenant_key,client_id,nome,ambiente,finalidade,estado,escopos,filiais) VALUES($1,'teste','int_validacao_chave','Teste sintético','homologacao','Validar mensagens','ativo','["filiais:ler"]','["1"]')`,[id]);
  const admin=criarAdministracao(a.pool,'teste',crypt,a.auth,a.filiais),params=new URLSearchParams();
  const req={method:'POST',headers:{authorization:'Bearer '+a.tokens.admin},socket:{remoteAddress:'127.0.0.1'}};
  const mfa=await admin(req,'/admin/integracoes/step-up',params,{codigo:totp(secret,Math.floor(Date.now()/30000))});
  req.method='PUT';req.headers['x-integration-admin']=mfa.body.token;req.headers['if-match']=etag(id,'1');
  const pem=generateKeyPairSync('rsa',{modulusLength:2048}).publicKey.export({type:'spki',format:'pem'});
  const path='/admin/integracoes/clientes/'+id+'/chaves/kid_sintetico';
  const body={public_key:pem,ativa:true,valida_ate:new Date(Date.now()+86400000).toISOString(),motivo:'Teste da validade da chave'};
  const state=async()=>({client:(await a.pool.query('SELECT * FROM integration_clients WHERE id=$1',[id])).rows,
   keys:(await a.pool.query('SELECT * FROM integration_keys WHERE cliente_id=$1',[id])).rows,
   audit:(await a.pool.query('SELECT * FROM integration_admin_audit WHERE alvo_id=$1',[id])).rows});
  const before=await state();
  for(const [name,change,code] of [
   ['validade passada',{valida_ate:new Date(Date.now()-86400000).toISOString()},'INVALID_EXPIRY'],
   ['validade acima de 366 dias',{valida_ate:new Date(Date.now()+367*86400000).toISOString()},'INVALID_EXPIRY'],
   ['validade sem data',{valida_ate:''},'INVALID_EXPIRY'],
   ['PEM inválido com validade permitida',{public_key:'conteudo_sintetico_invalido'},'INVALID_PUBLIC_KEY'],
   ['status inválido',{ativa:'true'},'INVALID_PARAMETER']
  ])await t.test(name,async()=>{await assert.rejects(()=>admin(req,path,params,{...body,...change}),e=>e.status===422&&e.code===code);assert.deepEqual(await state(),before);});
  await t.test('chave pública válida e prazo de 365 dias são salvos e auditados',async()=>{
   const result=await admin(req,path,params,{...body,valida_ate:new Date(Date.now()+365*86400000).toISOString()});
   assert.equal(result.status,200);const after=await state();assert.equal(after.keys.length,1);assert.equal(after.keys[0].public_key,pem);assert.equal(after.audit.length,1);assert.equal(String(after.client[0].versao),'2');
  });
 }finally{await a.close();}
});
