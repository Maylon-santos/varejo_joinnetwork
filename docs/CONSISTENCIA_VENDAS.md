# Consistência dos estados de venda

## Escopo atual

A importação mantém separadas a marca `cancelada` recebida na rota de vendas e a existência de evento na rota de cancelamentos. O estado efetivo permanece conservador: uma marca verdadeira anterior não é removida por uma importação comum. Um evento confirmado continua retirando a venda dos indicadores.

A migration tenant `022_observacoes_cancelamento.sql` acrescenta evidência e acompanhamento, sem modificar registros comerciais existentes. Esta etapa entrega diagnóstico contínuo; não autoriza nem implementa reversão automática, apuração de devoluções ou nova definição de faturamento.

## Evidência da origem

`venda_estado_observacoes` registra a primeira observação após a publicação e as mudanças nos campos mínimos: chave composta, data, peças, valor em centavos, número da nota, cancelamento recebido, cancelamento local, presença de evento, origem e horário da gravação.

A observação é confirmada na mesma transação da importação. Uma falha reverte também sua evidência; repetições idênticas não acrescentam linhas. Os dados não contêm cliente, vendedor, pagamentos, credenciais ou resposta bruta do ERP. Os estados anteriores à implantação não são reconstruídos nem presumidos.

A sequência permite identificar prospectivamente se o ERP retornou verdadeiro e depois falso enquanto o estado efetivo permaneceu verdadeiro. O horário é o da gravação da observação, não uma data de atualização informada pelo ERP.

## Conferência periódica

O próprio coletor financeiro executa no máximo uma conferência por rodada, após os recursos regulares de vendas/cancelamentos. Não há segundo agendador ou coletor concorrente.

São elegíveis operações S dos últimos 90 dias até a data atual, inclusive, com marca local verdadeira e sem evento local; pendências já registradas também podem ser revisitadas para fechamento. O diagnóstico é persistido em `conferencias_cancelamento`, com prova mínima, tentativas, horário e próxima execução.

- Consulta as vendas do dia da operação e os cancelamentos desde essa data até hoje, divididos por mês. As rotas existentes recusam retorno incompleto/paginação não suportada e validam filial, datas e duplicatas.
- Compara chave composta, data, peças, valor e nota local quando presente. Nota ausente não é inventada nem preenchida pelo diagnóstico.
- Classifica como divergente, confirmado por evento, confirmado pelo cabeçalho, sem divergência, dados alterados, ausente ou falha.
- Cancelamento por evento tem precedência. Entrada E ou mesmo código em outra filial não confirma o cancelamento da venda S.
- Falhas ficam explícitas e voltam a ser tentadas após uma hora; resultados completos após 24 horas. O horário efetivo depende da duração da rodada e da fila; não há promessa de cobertura diária integral.
- Usa identidade do tenant, bloqueio de sessão da conferência e o mesmo bloqueio transacional por filial da importação. Não altera operações, itens, eventos, totais ou checkpoints.

A janela de 90 dias limita a carga adicional. Períodos mais antigos exigem conferência histórica específica. Uma resposta ausente, parcial, conflitante ou com dados alterados não é tratada como prova para reativar uma venda.

## Consulta operacional

No serviço remoto existente, executar `node scripts/resumo-cancelamentos.mjs` para obter contagens por situação e horário da última observação/conferência. A configuração privada já existente do container fornece a identidade e conexão; não imprimir nem copiar as credenciais.

Logs usam os eventos `cancelamento_conferido` e `conferencia_cancelamento_falhou`, sem dados pessoais. Este acompanhamento ainda não envia alertas aos usuários nem aparece em uma tela própria.

## Correções autorizadas

O lote de 138 divergências de setembro a novembro recebeu ajuste individual auditado por filial, após backup, prova atual nas duas rotas e preflight. Apenas `cancelada` e `atualizado_em` foram modificados; notas ausentes, valores, peças e itens foram preservados. [Evidência agregada](validacao-ajuste-cancelamentos-3meses.json). Novos casos detectados não integram automaticamente esse lote. A primeira nova divergência detectada foi revalidada e corrigida em lote separado, com auditoria e fechamento da pendência. [Evidência complementar](validacao-ajuste-nova-ocorrencia.json).

As seis correções anteriores permanecem registradas separadamente. [Origem, procedimento e limites](ORIGEM_CANCELAMENTOS.md).

## Próximas etapas

1. Confirmar a semântica da marca de cancelamento na rota do Millennium e observar mudanças reais após a publicação.
2. Definir e testar a política de reconciliação autorizada, incluindo proteção contra observação antiga, confirmação por consultas independentes, trilha de antes/depois e evento de cancelamento que chegue depois.
3. Disponibilizar pendências e alertas operacionais, com acesso por tenant/filial.
4. Implementar conciliação diária por filial/dia de vendas, peças, valores e cancelamentos com o ERP. Esta entrega não verifica ausência de vendas ativas, nem homologa todos os totais mensais/anuais.
5. Formalizar bruto, líquido e devoluções antes de ampliar os indicadores e concluir a homologação financeira.
