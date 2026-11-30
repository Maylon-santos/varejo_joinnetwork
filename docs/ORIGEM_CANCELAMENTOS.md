# Cancelamentos preservados na importação

Conferência em 30/11/2026 das seis vendas de 29/11 identificadas em cinco filiais. A investigação foi somente leitura. As vendas continuam excluídas dos indicadores; nenhuma reversão foi executada.

## Causa confirmada da permanência

O campo `cancelada` da resposta de vendas deve ser booleano e é copiado sem conversão pelo normalizador de `backend/src/vendas.mjs`. Na gravação, `RepositorioPostgres.salvarOperacoes` usa:

```sql
cancelada = operacoes.cancelada OR EXCLUDED.cancelada
```

Uma marca anterior verdadeira permanece verdadeira mesmo quando uma consulta posterior retorna falso. A inserção também aplica eventos da tabela `cancelamentos`; o painel exclui uma operação quando qualquer uma das duas fontes a identifica como cancelada.

Essa regra foi criada para impedir que uma releitura antiga reativasse um cancelamento legítimo. O problema é que também conserva a marca recebida pelo cabeçalho de vendas sem distinguir sua origem nem oferecer uma reconciliação de mudança de estado. Reimportar ou usar o reprocessamento comum não resolve esse caso.

## O que a auditoria mostrou

- As seis vendas já estavam canceladas no primeiro evento `venda.importada`, versão 1, com origem `continua`. Não há reprocessamentos manuais para elas.
- Na versão seguinte, cerca de seis minutos depois, todas receberam alterações em `nota_fiscal` e `conferencia`; cinco também em pagamentos. A marca efetiva permaneceu verdadeira. O evento informa os campos alterados, sem guardar o conteúdo anterior completo desses campos.
- As seis não têm evento de cancelamento na tabela local. A consulta anterior à rota de cancelamentos de 29 a 30/11 também não encontrou eventos correspondentes. A API atual de vendas retorna falso para as seis.
- Os gatilhos das tabelas operacionais apenas enfileiram projeções. A projeção publica o estado efetivo; não cria cancelamentos na tabela de operações.

Os fatos localizam a primeira marca conhecida na entrada pelo fluxo contínuo e confirmam o mecanismo que a conserva. São compatíveis com uma mudança de estado durante a finalização fiscal, mas **não comprovam** essa hipótese. A primeira resposta bruta do ERP não foi preservada por consulta; não é possível afirmar que houve falha ou estado provisório do Millennium somente com esses registros.

## Correção a definir

A reversão não foi implementada nesta investigação. O desenho precisa distinguir a marca recebida de `LISTAVENDAS` do evento confirmado de cancelamento e registrar a sequência de observações antes/depois, rota, instante da consulta e motivo da decisão, sem dados de clientes ou credenciais.

Para os seis casos identificados, revalidar o estado atual e a ausência de evento de cancelamento, confirmar o significado do campo na rota do ERP e executar eventual correção individual auditada. Preservar valores, itens, identidade composta e checkpoints. Cancelamentos confirmados por evento devem continuar protegidos; uma resposta isolada ou incompleta de vendas não deve reativá-los.

Antes de alterar a regra contínua, confirmar com a definição da rota do ERP quando uma venda em emissão/finalização pode aparecer como cancelada e quais campos demonstram seu estado definitivo. A captura mínima das mudanças de estado permitirá comprovar a origem em novas ocorrências.

[Evidência agregada](validacao-origem-cancelamentos.json). Horários, operações e relatório detalhado permanecem somente nos artifacts privados e ignorados pelo Git.
