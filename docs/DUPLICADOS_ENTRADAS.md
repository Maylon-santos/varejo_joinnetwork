# Entradas repetidas com documentos fiscais diferentes

## Causa identificada em 07/12/2026

A sincronização regular da AERO-015 estava bloqueada por `CHAVE_DUPLICADA_CONFLITANTE`. O último sucesso era de 02/12; o coletor tentava novamente o mesmo intervalo com sobreposição, preservando o checkpoint e sem importar os dias posteriores ao erro. As demais filiais não compartilhavam esse bloqueio.

A consulta de 02/12 retornava quatro operações E repetidas com diferenças exclusivamente no número da nota e na chave fiscal. Uma operação tinha mais de duas versões, totalizando cinco conflitos não idênticos. Cabeçalhos, itens, preços, quantidades, valores, cancelamento, pessoas e pagamentos normalizados coincidiam. Essas entradas eram recebidas pela mesma rota das vendas; a rejeição de uma delas impedia confirmar o dia inteiro.

## Tratamento na consulta regular

`resolverDuplicadoEntradaFiscal`, em `backend/src/duplicados-entrada.mjs`, aceita apenas operações **E** cuja diferença seja exclusivamente `complementos.nota_fiscal`:

- Mantém uma operação por chave composta de filial/tipo/código.
- Deixa `nota_fiscal = null`, sem escolher um documento como correto.
- Preserva as versões distintas em `notas_fiscais_divergentes` e informa a pendência fiscal no objeto normalizado.
- Exige igualdade exata dos demais campos. Não soma valores, altera itens ou transforma entradas em vendas/devoluções.

Duplicidades conflitantes em vendas S continuam bloqueadas na consulta regular. A política histórica própria permanece inalterada. Erros financeiros, de identidade, escopo, datas ou resposta parcial também continuam bloqueantes. O tratamento de entradas não modifica a regra de cancelamento nem a política de reversão.

O checkpoint avança somente após o commit normal de cada dia pelo coletor existente. Repetir o intervalo não cria outra operação nem outra cópia de um documento na mesma coleção recebida. A coleção representa as versões do retorno atual; não substitui uma modelagem fiscal completa ou a conferência dos documentos no ERP.

## Verificação e operação

141 testes unitários e 38 integrações PostgreSQL isoladas aprovados. Os testes incluem recuperação do dia seguinte, preservação das notas, indicadores sem entradas, repetição idempotente, outra filial preservada e rollback do dia/checkpoint quando os valores divergem.

Publicação restrita ao coletor, imagem `entradas-fiscais-20261207`, após backup conferido. Sem migration, coletor concorrente ou alteração de API, notificações, credenciais ou JoinSales. A primeira tentativa encontrou timeout do ERP; somente a tentativa da filial foi reagendada após uma consulta pequena confirmar a disponibilidade da origem. Não houve ajuste financeiro ou avanço manual de checkpoint.

Detalhes comerciais e comparativos reais ficam em `artifacts/aero015-20261207`, fora do Git. A evidência agregada e a situação final da recuperação estão em [validacao-aero015-dezembro.json](validacao-aero015-dezembro.json).
