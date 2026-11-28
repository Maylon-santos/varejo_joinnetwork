# Datas de entrada e inatividade do estoque

Verificação solicitada em 28/11/2026. Esta etapa é uma análise; os indicadores abaixo ainda não foram implementados no painel.

## O que está gravado

`estoque_atual` guarda `data_atualizacao_erp`, quando a origem a informa, e `consultado_em`, atualizado pela sincronização. `estoque_historico` guarda posições de saldo por filial/SKU/transação, com `data_atualizacao_erp` e `observado_em`. Essas datas não representam entrada de mercadoria. Não existe campo persistido de primeira ou última entrada nessas tabelas.

O normalizador de `backend/src/produtos-estoque-erp.mjs` e a gravação de `backend/src/sincronizar-estoque.mjs` também não importam `primeira_entrada`. O histórico de posições começou a ser observado pelo painel; sua primeira observação não comprova quando a mercadoria chegou à loja.

As vendas guardam a data da operação e os SKUs/códigos dos itens. O detalhe de produto já retorna `ultima_venda`, mas calcula o máximo somente dentro do período filtrado. Esse campo não deve ser reutilizado diretamente como última venda de todo o histórico.

## Confirmação em produção — 28/11/2026

Conferência somente leitura do banco confirmou ausência de campo de entrada. Na posição da BAW-001 consultada havia 2.255 SKUs atuais, dos quais 1.105 com saldo positivo; todos tinham data de atualização do ERP e de consulta. Esses campos não permitem calcular entrada de mercadoria.

Três consultas complementares por filial/SKU retornaram `primeira_entrada` preenchida, datas válidas/não futuras e a mesma identidade solicitada. Os três SKUs também tinham última venda no histórico local, calculada excluindo canceladas. A consulta completa à rota padrão de saldo expirou no limite de 45 segundos; seus campos atuais não foram confirmados nesta tentativa. A ausência de persistência da entrada foi confirmada no esquema e no código, independentemente desse timeout. Nenhum serviço, saldo, venda ou cursor foi alterado. [Evidência agregada](validacao-datas-estoque.json).

## Origem da primeira entrada

A consulta complementar documentada do Millennium é `MILLENIUM!JOINNETWORK.VAREJO.CONSULTAESTOQUES`, com `filial` e `sku`. Seu contrato contém `primeira_entrada`; a rotina de saldo em uso é `millenium_eco/produtos/saldodeestoque`, com `filial` e `trans_id`. A consulta complementar não faz parte da sincronização atual.

Persistir esse dado requer confirmar a identidade filial/SKU e o significado da data na origem. Ausência, falha ou data inválida devem permanecer explícitas. Não preencher com data da consulta, do cadastro do produto ou da primeira venda.

## Indicadores pretendidos

| Indicador | Base necessária | Tratamento |
| --- | --- | --- |
| Dias desde a primeira entrada informada pelo ERP | Primeira entrada confirmada por filial/SKU | Data de referência menos a data de entrada, usando dias de calendário em São Paulo. Ausência não vira zero. |
| Última venda registrada | Maior data entre vendas válidas do mesmo produto/SKU e filial | Considerar todo o histórico disponível; excluir canceladas e operações de entrada. Informar atualização/cobertura. |
| Dias sem venda | Última venda registrada | Data de referência menos a última venda. Reposição de estoque não reinicia esse contador. |
| Sem venda registrada | Nenhuma venda localizada no histórico disponível | Exibir ausência de registro e cobertura, sem afirmar que o produto nunca vendeu. |

Para uma visão de estoque parado, considerar apenas posição atual com saldo positivo. No nível de produto, a última venda é o máximo entre suas variantes; no nível SKU, cor e tamanho permanecem separados. Uma venda de outro tamanho não reinicia o contador do SKU.

A primeira entrada não mede a idade das peças que compõem o saldo atual: pode ter havido venda total e reposição posterior. Idade por lote ou tempo contínuo em estoque exige movimentos de entrada/saída e reposições confirmados. O histórico de snapshots não comprova todos os movimentos entre consultas.

## Etapa seguinte

Importar/persistir a primeira entrada confirmada, preencher os SKUs atuais e criar a consulta de última venda em todo o histórico. Depois apresentar entrada, última venda, dias sem vender e faixas de inatividade no estoque, preservando tenant, filiais, permissões e a distinção entre SKU e produto. Esta verificação não altera a sincronização, o contrato público ou as regras financeiras.
