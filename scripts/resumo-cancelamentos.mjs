import {criarPool} from '../backend/src/postgres.mjs';
const pool=criarPool(process.env.TENANT_DATABASE_URL);
try{
 if((await pool.query('SELECT tenant_key FROM tenant_identity WHERE singleton')).rows[0]?.tenant_key!==process.env.TENANT_KEY)throw Error('TENANT_INCORRETO');
 const estados=(await pool.query('SELECT situacao,count(*)::int AS quantidade,max(conferido_em) AS ultima_conferencia FROM conferencias_cancelamento GROUP BY situacao ORDER BY situacao')).rows;
 const observacoes=(await pool.query('SELECT count(*)::int AS quantidade,max(observado_em) AS ultima_observacao FROM venda_estado_observacoes')).rows[0];
 const diarias=(await pool.query('SELECT dia::text,situacao,count(*)::int AS filiais,max(conferido_em) AS ultima_conferencia FROM conciliacoes_diarias GROUP BY dia,situacao ORDER BY dia DESC,situacao')).rows;
 const reversoes=(await pool.query('SELECT count(*)::int AS quantidade,max(criado_em) AS ultima FROM reversoes_cancelamento_auditoria')).rows[0];
 console.log(JSON.stringify({estados,observacoes,diarias,reversoes,correcaoAutomatica:process.env.CANCELAMENTOS_REVERSAO_AUTOMATICA==='true'}));
}finally{await pool.end();}
