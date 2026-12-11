// Gera somente a prova de autenticação; não faz chamadas de rede nem grava a chave.
import {readFile} from 'node:fs/promises';
import {createPrivateKey,randomUUID,sign} from 'node:crypto';

try {
 const {CLIENT_ID,KEY_ID,PRIVATE_KEY_FILE}=process.env;
 if(!CLIENT_ID||!KEY_ID||!PRIVATE_KEY_FILE)throw Error();
 const key=createPrivateKey(await readFile(PRIVATE_KEY_FILE));
 if(key.asymmetricKeyType!=='rsa'||key.asymmetricKeyDetails.modulusLength<2048)throw Error();
 const now=Math.floor(Date.now()/1000),encode=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
 const unsigned=encode({alg:'RS256',typ:'JWT',kid:KEY_ID})+'.'+encode({iss:CLIENT_ID,sub:CLIENT_ID,
  aud:'https://api-varejo.aeropostale.joinnetwork.com.br/oauth/token',iat:now,exp:now+60,jti:randomUUID()});
 process.stdout.write(unsigned+'.'+sign('RSA-SHA256',Buffer.from(unsigned),key).toString('base64url')+'\n');
}catch{
 console.error('Não foi possível gerar a prova. Confira CLIENT_ID, KEY_ID e PRIVATE_KEY_FILE (chave privada RSA sem senha, mínimo 2048 bits).');
 process.exitCode=1;
}
