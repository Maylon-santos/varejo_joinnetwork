# Cancelamentos preservados na importação

Conferência em 30/11/2026 das seis vendas de 29/11 identificadas em cinco filiais. A investigação inicial foi somente leitura. Posteriormente, o titular autorizou o ajuste individual das seis operações, concluído e verificado conforme a seção abaixo.

## Reconciliação automática restrita — atualização de 30/11/2026

Foi publicada a política operacional de duas provas atuais para reconciliar marcas sem evento, sem remover o OR da importação comum. Ela exige dia encerrado, nota e conteúdo comercial dos itens iguais, vendas conciliadas, consultas completas de vendas/eventos em dois momentos e auditoria atômica do sistema. Observações verdadeiras intermediárias, eventos e intervenções manuais impedem a reversão. [Critérios e operação](CONSISTENCIA_VENDAS.md), [evidência](validacao-conciliacao-diaria.json).

A política trata o estado atual com provas restritas; não comprova por que o ERP informou verdadeiro na entrada original. Consulta real somente leitura de 29/11 nas 15 filiais coincidiu com o painel, inclusive itens. A primeira reversão automática real ainda não ocorreu na verificação da publicação; os caminhos positivos e de rollback foram exercitados em PostgreSQL isolado. As correções de 139 e das seis vendas anteriores foram autorizadas individualmente e não foram realizadas por essa política.

## Ajuste do lote trimestral e observação prospectiva

Após autorização para prosseguir com os ajustes de consistência, as 138 divergências do relatório trimestral foram revalidadas no ERP e corrigidas em transações por filial, com backup, preflight e 138 auditorias individuais. Apenas cancelada/timestamp mudaram; os demais campos/itens permaneceram iguais. Treze notas ausentes no banco não foram preenchidas. O consolidado HTTPS confirmou o efeito exato e a releitura preservou os outros 220 cancelamentos. [Evidência](validacao-ajuste-cancelamentos-3meses.json).

Foi publicado acompanhamento prospectivo da marca recebida versus estado efetivo e conferência periódica limitada aos últimos 90 dias, no coletor existente. O monitor encontrou uma nova divergência fora do lote fechado. Ela foi revalidada e corrigida separadamente com backup/auditoria, totalizando 139 correções nesta etapa. A pendência do monitor foi encerrada; não houve correção automática. [Evidência complementar](validacao-ajuste-nova-ocorrencia.json). Naquela publicação, a reversão automática ainda não estava implementada. A importação por OR permanece conservadora; a política restrita da atualização acima faz a reconciliação separadamente, sem trocar esse operador. [Processo, limites e próximos passos](CONSISTENCIA_VENDAS.md), [evidência](validacao-monitoramento-cancelamentos.json).

## Ampliação da conferência: setembro a novembro

Em 30/11 foi realizada uma auditoria somente de leitura das marcas locais de cancelamento nas 15 filiais, no intervalo de 01/09 a 30/11/2026, com corte no banco às 13h33 de São Paulo. As 12 filiais com exclusões tinham 358 operações S a verificar. As consultas atuais de vendas e cancelamentos tiveram envelopes, contagens e paginação validados; os eventos cobriram todos os 91 dias. Não houve caso pendente, venda ausente ou retorno conflitante.

Foram identificadas 138 marcas divergentes em 12 filiais: o retorno atual não cancela a venda, sem evento local nem na rota consultada do ERP, e data, quantidade e valor coincidem. São 31 em setembro, 44 em outubro e 63 em novembro. Outras 220 exclusões foram confirmadas, sendo 212 por evento e oito pelo cabeçalho atual. Nos 358 casos, os dados de data/peças/valor coincidem; 322 notas locais presentes coincidem e 36 não estão gravadas no banco.

A releitura final confirmou estabilidade das 358 operações do corte e que as seis vendas antes ajustadas continuam ativas. Uma marca nova chegou após o corte e não integra os resultados. As 138 divergências não foram corrigidas nesta etapa. Antes de eventual reversão, repetir a prova atual e aplicar o procedimento auditado autorizado. A causa inicial permanece sem comprovação; a regra de permanência abaixo continua inalterada.

Novembro e o dia corrente estão em andamento. Esta conferência cobre as exclusões locais, sem afirmar que todas as vendas e totais financeiros dos três meses foram homologados. [Evidência agregada](validacao-cancelamentos-3meses.json); operações e valores somente nos artifacts privados.

## Ajuste individual concluído em 30/11/2026

As seis operações foram revalidadas nas rotas de vendas e cancelamentos do Millennium imediatamente antes da correção: vendas não canceladas e sem evento correspondente no intervalo de 29 a 30/11. Backup `backup-20261130T133132Z-LAwEyF` com COMPLETE e checksums dos dois bancos conferidos.

Uma transação com os mesmos bloqueios por filial da importação alterou somente `cancelada` para falso e `atualizado_em` dessas seis operações. Foram gravadas seis auditorias concluídas em `reprocessamentos_venda`, com ação `reversao_cancelamento_cabecalho`, responsável administrador, motivo, versões anterior/posterior e prova filtrada do ERP. Não foram criados pedidos pendentes para o coletor executar novamente.

Valores, quantidades, itens e demais campos foram preservados. Comparação dentro da transação confirmou preservação de outras 806 operações do dia, quatro cancelamentos legítimos e checkpoints. Após o commit, o consolidado HTTPS das 15 filiais confirmou exatamente os acréscimos esperados. As seis projeções da API de integrações também retornaram estado ativo.

Foi uma correção individual dos casos autorizados. Naquela correção individual, a regra automática de importação permaneceu inalterada e o tratamento futuro das mudanças de estado ainda estava pendente. A origem do primeiro retorno do ERP continua não comprovada; a política atual está descrita acima. Não houve build, migration, publicação, reinício de serviço ou novo coletor financeiro. [Evidência do ajuste](validacao-ajuste-cancelamentos.json). Operações, valores e relatório detalhado permanecem privados nos artifacts.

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

## Política automática e limites

A importação/reprocessamento comum continua preservando cancelamentos pelo OR. O processo separado de reconciliação publicado em 30/11 pode remover somente uma marca sem evento quando a política de duas provas for integralmente satisfeita e estiver habilitada para a instância. A alteração e a auditoria são uma única transação; um evento posterior volta a cancelar a venda pelo fluxo existente.

O motivo inicial do campo continua não comprovado. A evidência prospectiva, os resultados por dia e as provas das reversões devem apoiar a investigação e a conferência com relatórios do ERP. Dados ausentes, diferentes ou incompletos não autorizam ajuste financeiro automático. [Processo detalhado](CONSISTENCIA_VENDAS.md).

[Evidência da investigação original](validacao-origem-cancelamentos.json). Operações e detalhes comerciais permanecem somente nos artifacts privados e ignorados pelo Git.
