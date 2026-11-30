import {associarItensComplementares,faltamComplementos} from './complementos-venda.mjs';
import { aplicarCancelamentos, chaveOperacao } from './cancelamentos.mjs';
import { validarDia } from './sincronizar-cancelamentos.mjs';
import {registrarCoresImagens} from './cores-imagens.mjs';
import {registrarEstadoRecebido} from './observacoes-cancelamento.mjs';

export class RepositorioPostgres {
  constructor(pool, tenant) { this.pool = pool; this.tenant = tenant; }

  async transacao({ tenant, filial }, executar) {
    if (tenant !== this.tenant || !tenant) throw new Error('Tenant fora do escopo');
    chaveOperacao('0', 'S', filial);
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL lock_timeout = '5s'");
      await client.query("SET LOCAL statement_timeout = '40s'");
      const identidade = await client.query('SELECT tenant_key FROM tenant_identity WHERE singleton');
      if (identidade.rows[0]?.tenant_key !== tenant) throw new Error('Banco pertence a outro tenant');
      // Mesmo lock para importação de operações e cancelamentos desta filial.
      await client.query("SELECT pg_advisory_xact_lock(hashtextextended(current_schema() || ':' || $1,0))", [String(filial)]);
      const tx = {
        salvarHistorico: async (operacoes,eventos,{inicio,fim}) => {
          validarDia(inicio);validarDia(fim);
          if(inicio>fim||!Array.isArray(operacoes)||!Array.isArray(eventos))throw Error('HISTORICO_JANELA_INVALIDA');
          for(const op of operacoes)if(String(op.filial)!==String(filial)||op.data_operacao<inicio||op.data_operacao>fim)throw Error('HISTORICO_FORA_DA_JANELA');
          const keys=operacoes.map(o=>({codigo:String(o.cod_operacao),tipo:o.tipo_operacao,dia:o.data_operacao}));
          const conflito=await client.query(`SELECT 1 FROM jsonb_to_recordset($2::jsonb) x(codigo text,tipo text,dia date)
            JOIN operacoes o ON o.filial=$1 AND o.cod_operacao=x.codigo::bigint AND o.tipo_operacao=x.tipo
            WHERE o.data_operacao<>x.dia LIMIT 1`,[filial,JSON.stringify(keys)]);
          if(conflito.rowCount)throw Error('HISTORICO_IDENTIDADE_CONFLITANTE');
          const cancelamentos=[...aplicarCancelamentos(new Map(),eventos,filial).values()].map(e=>{
            const ms=Number(/^\/Date\((-?\d+)/.exec(e.data_cancelou)[1]);
            const dia=new Date(ms).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
            if(dia<inicio||dia>fim)throw Error('HISTORICO_FORA_DA_JANELA');
            return {codigo:e.cod_operacao,tipo:e.tipo_operacao,dia};
          });
          const datas=new Map(keys.map(k=>[k.codigo+':'+k.tipo,k.dia]));
          if(cancelamentos.some(c=>(datas.get(c.codigo+':'+c.tipo)??'')>c.dia))throw Error('HISTORICO_CANCELAMENTO_CONFLITANTE');
          const futuro=await client.query(`SELECT 1 FROM jsonb_to_recordset($2::jsonb) x(codigo text,tipo text,dia date)
            JOIN operacoes o ON o.filial=$1 AND o.cod_operacao=x.codigo::bigint AND o.tipo_operacao=x.tipo
            WHERE o.data_operacao>x.dia LIMIT 1`,[filial,JSON.stringify(cancelamentos)]);
          if(futuro.rowCount)throw Error('HISTORICO_CANCELAMENTO_CONFLITANTE');
          const historicas=[];
          for(const op of operacoes){
            let preservar=op;
            if(op.pagamentos_pendencia||op.nota_fiscal_pendencia){
              const anterior=(await client.query('SELECT complementos FROM operacoes WHERE filial=$1 AND cod_operacao=$2 AND tipo_operacao=$3',[filial,op.cod_operacao,op.tipo_operacao])).rows[0]?.complementos;
              const complementos={...op.complementos};
              if(op.pagamentos_pendencia&&Array.isArray(anterior?.lancamentos))complementos.lancamentos=anterior.lancamentos;
              if(op.nota_fiscal_pendencia){
                const notas=[...(complementos.notas_fiscais_divergentes??[]),...(anterior?.notas_fiscais_divergentes??[]),...(anterior?.nota_fiscal?[anterior.nota_fiscal]:[])];
                complementos.notas_fiscais_divergentes=[...new Map(notas.map(n=>[JSON.stringify(Object.entries(n).sort(([a],[b])=>a.localeCompare(b))),n])).values()];
              }
              preservar={...op,complementos};
            }
            historicas.push(preservar);
          }
          await client.query("SET LOCAL app.integration_origin='historica'");
          await tx.salvarOperacoes(historicas);
          await tx.salvarCancelamentos(eventos);
        },
        lerCheckpoint: async (recurso = 'cancelamentos') => {
          const r = await client.query("SELECT ate::text FROM sync_checkpoints WHERE filial=$1 AND recurso=$2", [filial, recurso]);
          return r.rows[0]?.ate ?? null;
        },
        salvarCheckpoint: async (fim, recurso = 'cancelamentos') => {
          validarDia(fim);
          await client.query(`INSERT INTO sync_checkpoints(filial,recurso,ate) VALUES($1,$3,$2)
            ON CONFLICT(filial,recurso) DO UPDATE SET ate=GREATEST(sync_checkpoints.ate,EXCLUDED.ate),atualizado_em=now()`, [filial, fim, recurso]);
        },
        salvarCancelamentos: async eventos => {
          const validos = [...aplicarCancelamentos(new Map(), eventos, filial).values()];
          for (const evento of validos) {
            const timestamp = Number(/^\/Date\((-?\d+)/.exec(evento.data_cancelou)[1]);
            if (!Number.isSafeInteger(timestamp) || !Number.isFinite(new Date(timestamp).getTime())) throw new Error('Data inválida');
            await client.query(`INSERT INTO cancelamentos(cod_operacao,tipo_operacao,filial,data_cancelou)
              VALUES($1,$2,$3,$4) ON CONFLICT(cod_operacao,tipo_operacao,filial)
              DO UPDATE SET data_cancelou=GREATEST(cancelamentos.data_cancelou,EXCLUDED.data_cancelou),atualizado_em=now()`,
            [evento.cod_operacao, evento.tipo_operacao, filial, new Date(timestamp)]);
            await client.query(`UPDATE operacoes SET cancelada=true,atualizado_em=now()
              WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3`, [evento.cod_operacao, evento.tipo_operacao, filial]);
          }
        },
        preencherClientes: async operacoes => {
          let atualizadas=0;
          for(const op of operacoes){
            chaveOperacao(op.cod_operacao,op.tipo_operacao,op.filial);
            if(String(op.filial)!==String(filial)||!Array.isArray(op.clientes))throw new Error('CLIENTES_INVALIDOS');
            const r=await client.query(`UPDATE operacoes SET clientes=$4::jsonb,clientes_importados_em=now()
              WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3 AND data_operacao=$5 AND clientes IS NULL`,
              [op.cod_operacao,op.tipo_operacao,filial,JSON.stringify(op.clientes),op.data_operacao]);
            atualizadas+=r.rowCount;
          }
          return atualizadas;
        },
        preencherIdentidadeClientes: async operacoes => {
          let atualizadas=0;
          for(const op of operacoes){
            chaveOperacao(op.cod_operacao,op.tipo_operacao,op.filial);
            if(String(op.filial)!==String(filial)||!Array.isArray(op.clientes))throw Error('CLIENTES_INVALIDOS');
            const r=await client.query(`UPDATE operacoes SET clientes=$4::jsonb,clientes_importados_em=now(),clientes_identidade_importada=true
              WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3 AND data_operacao=$5 AND NOT clientes_identidade_importada`,
              [op.cod_operacao,op.tipo_operacao,filial,JSON.stringify(op.clientes),op.data_operacao]);
            atualizadas+=r.rowCount;
          }
          return atualizadas;
        },
        preencherComplementos: async operacoes => {
          let atualizadas=0;
          for(const op of operacoes){
            chaveOperacao(op.cod_operacao,op.tipo_operacao,op.filial);
            if(String(op.filial)!==String(filial)||!op.complementos||!Array.isArray(op.produtos))throw new Error('COMPLEMENTOS_INVALIDOS');
            const key=[op.cod_operacao,op.tipo_operacao,filial];
            const target=await client.query(`SELECT complementos,conciliacao,cancelada,quantidade,valor_final_centavos::text,ajuste_centavos::text,subtotal_itens_centavos::text
              FROM operacoes WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3
              AND ${faltamComplementos} FOR UPDATE`,key);
            if(!target.rowCount)continue;
            const existing=(await client.query('SELECT ordem,sku,cod_produto,quantidade,preco_centavos FROM operacao_itens WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3 ORDER BY ordem',key)).rows;
            const associados=associarItensComplementares(existing,op.produtos);
            const atual=target.rows[0];
            const mesmoCabecalho=atual.quantidade===op.quantidade&&atual.valor_final_centavos===String(op.valor_final_centavos)
              &&atual.ajuste_centavos===(op.ajuste_centavos??null)&&atual.subtotal_itens_centavos===(op.subtotal_itens_centavos??null);
            const conciliacao=mesmoCabecalho&&!atual.cancelada&&!op.cancelada&&op.tipo_operacao==='S'&&atual.conciliacao==='regra_pendente'?op.conciliacao:atual.conciliacao;
            if(atual.complementos!==null){
              if(!mesmoCabecalho)throw Error('CONFERENCIA_CABECALHO_DIVERGENTE');
              if(!Object.hasOwn(op.complementos,'frete_centavos')||!Object.hasOwn(op.complementos,'cortesia_informada'))throw Error('CAMPOS_CONFERENCIA_AUSENTES');
              // Acrescentar somente campos ausentes; preservar pagamentos e
              // conferência já importados ao completar a nota fiscal do histórico.
              const campos={};for(const campo of ['frete_centavos','cortesia_informada','nota_fiscal'])if(!Object.hasOwn(atual.complementos,campo)){
                if(!Object.hasOwn(op.complementos,campo))throw Error('CAMPOS_COMPLEMENTARES_AUSENTES');
                campos[campo]=op.complementos[campo];
              }
              const novaConciliacao=Object.hasOwn(campos,'frete_centavos')||Object.hasOwn(campos,'cortesia_informada')?conciliacao:atual.conciliacao;
              await client.query('UPDATE operacoes SET complementos=complementos||$4::jsonb,complementos_importados_em=now(),conciliacao=$5 WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3',[...key,JSON.stringify(campos),novaConciliacao]);
              atualizadas++;continue;
            }
            for(const item of associados)await client.query('UPDATE operacao_itens SET preco_tabela_centavos=$5,desconto_informado=$6,preco_aplicado_centavos=$7 WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3 AND ordem=$4',[...key,item.ordem,item.preco_tabela_centavos,item.desconto_informado,item.preco_aplicado_centavos]);
            await client.query('UPDATE operacoes SET complementos=$4::jsonb,complementos_importados_em=now(),conciliacao=$5 WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3',[...key,JSON.stringify(op.complementos),conciliacao]);atualizadas++;
          }
          return atualizadas;
        },
        reprocessarVenda: async (id,op) => {
          await client.query("SET LOCAL app.integration_origin='reprocessamento'");
          const key=[op.cod_operacao,op.tipo_operacao,filial];
          const job=(await client.query("SELECT 1 FROM reprocessamentos_venda WHERE id=$1 AND cod_operacao=$2 AND tipo_operacao=$3 AND filial=$4 AND estado='processando' FOR UPDATE",[id,...key])).rowCount;
          if(!job)throw Error('REPROCESSAMENTO_DESATUALIZADO');
          const snapshot=async()=> (await client.query(`SELECT jsonb_build_object('operacao',to_jsonb(o),'itens',COALESCE((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.ordem) FROM operacao_itens i WHERE i.cod_operacao=o.cod_operacao AND i.tipo_operacao=o.tipo_operacao AND i.filial=o.filial),'[]'::jsonb))::text AS dados FROM operacoes o WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3 FOR UPDATE`,key)).rows[0]?.dados;
          const antes=await snapshot();if(!antes)throw Error('OPERACAO_NAO_ENCONTRADA');
          await tx.salvarOperacoes([op]);
          await client.query('UPDATE operacoes SET erro_erp_confirmado_por=NULL,erro_erp_confirmado_em=NULL WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3',key);
          const depois=await snapshot(),v=(await client.query('SELECT conciliacao,cancelada,quantidade,valor_final_centavos::text FROM operacoes WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3',key)).rows[0];
          await client.query("UPDATE reprocessamentos_venda SET estado='concluido',finalizado_em=now(),antes=$2::jsonb,depois=$3::jsonb,resultado=$4::jsonb WHERE id=$1",[id,antes,depois,JSON.stringify({conciliacao:v.conciliacao,cancelada:v.cancelada,quantidade:v.quantidade,valor_final_centavos:String(v.valor_final_centavos)})]);
          await client.query("SET LOCAL app.integration_origin='continua'");
        },
        salvarOperacoes: async operacoes => {
          for (const op of operacoes) {
            chaveOperacao(op.cod_operacao, op.tipo_operacao, op.filial);
            if (String(op.filial) !== String(filial)) throw new Error('Filial fora do escopo');
            validarDia(op.data_operacao);
            if (!Number.isSafeInteger(op.quantidade) || op.quantidade < 0 || typeof op.cancelada !== 'boolean'
              || !/^-?\d+$/.test(String(op.valor_final_centavos))) throw new Error('Operação inválida');
            await client.query(`INSERT INTO operacoes(cod_operacao,tipo_operacao,filial,data_operacao,quantidade,valor_final_centavos,cancelada)
              VALUES($1,$2,$3,$4,$5,$6,$7 OR EXISTS(SELECT 1 FROM cancelamentos WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3))
              ON CONFLICT(cod_operacao,tipo_operacao,filial) DO UPDATE SET
                data_operacao=EXCLUDED.data_operacao,quantidade=EXCLUDED.quantidade,
                valor_final_centavos=EXCLUDED.valor_final_centavos,
                cancelada=operacoes.cancelada OR EXCLUDED.cancelada,atualizado_em=now()`,
            [String(op.cod_operacao), op.tipo_operacao, filial, op.data_operacao, op.quantidade, String(op.valor_final_centavos), op.cancelada]);
            await registrarEstadoRecebido(client,op);
            if (Array.isArray(op.clientes)) {
              await client.query(`UPDATE operacoes SET clientes=$4::jsonb,clientes_importados_em=now(),clientes_identidade_importada=true
                WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3`,
              [op.cod_operacao,op.tipo_operacao,filial,JSON.stringify(op.clientes)]);
            }
            if (op.complementos) await client.query('UPDATE operacoes SET complementos=$4::jsonb,complementos_importados_em=now() WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3',[op.cod_operacao,op.tipo_operacao,filial,JSON.stringify(op.complementos)]);
            if (op.produtos) {
              await client.query(`UPDATE operacoes SET ajuste_centavos=$4,subtotal_itens_centavos=$5,conciliacao=$6,
                vendedor_codigo=$7,vendedor_nome=$8,evento_codigo=$9 WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3`,
              [op.cod_operacao,op.tipo_operacao,filial,op.ajuste_centavos,op.subtotal_itens_centavos,op.conciliacao,op.vendedor_codigo,op.vendedor_nome,op.evento_codigo]);
              await client.query('DELETE FROM operacao_itens WHERE cod_operacao=$1 AND tipo_operacao=$2 AND filial=$3',[op.cod_operacao,op.tipo_operacao,filial]);
              for (const item of op.produtos) {
                await client.query(`INSERT INTO operacao_itens(cod_operacao,tipo_operacao,filial,ordem,sku,cod_produto,descricao,quantidade,preco_centavos,imagem_url,preco_tabela_centavos,desconto_informado,preco_aplicado_centavos)
                  VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,[op.cod_operacao,op.tipo_operacao,filial,item.ordem,item.sku,item.cod_produto,item.descricao,item.quantidade,item.preco_centavos,item.imagem_url??null,item.preco_tabela_centavos??null,item.desconto_informado??null,item.preco_aplicado_centavos??null]);
              }
            }
          }
          await registrarCoresImagens(client,filial,operacoes.flatMap(op=>op.produtos??[]));
        },
      };
      const resultado = await executar(tx);
      await client.query('COMMIT');
      return resultado;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally { client.release(); }
  }
}
