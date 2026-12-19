# Operações repetidas por documentos fiscais

## Nota autorizada e versão provisória — 19/12/2026

O titular confirmou a regra comercial: no caso observado, a nota com `status = "100"` deve prevalecer sobre a versão provisória sem documento efetivado. A consulta original devolvia a mesma venda S duas vezes; o conflito fiscal interrompia a confirmação do dia. Os registros e parâmetros reais ficam somente nos artifacts privados.

O tratamento de vendas S exige igualdade exata de todos os campos normalizados fora da nota, incluindo filial, código, tipo, data, valores, itens, pessoas, pagamentos e cancelamento. Aceita exclusivamente uma nota distinta com status `100`, número/modelo positivos e identificação fiscal preenchida, acompanhada da versão provisória observada (`numero_nota = -1`, `modelo = 0`, `idnfe = null`, `status = null`). Não generaliza a escolha para outros status ou documentos incompletos.

A operação permanece única. `complementos.nota_fiscal` contém a nota autorizada; `notas_fiscais_versoes` preserva as versões distintas do retorno e `nota_fiscal_criterio = STATUS_100_COM_PROVISORIA` informa a seleção aplicada. Ordem e repetição dos registros não alteram o resultado. Trata-se das versões do retorno corrente, não de um arquivo fiscal imutável de todas as respostas históricas.

Duas notas autorizadas diferentes, outras versões fiscais ou qualquer divergência comercial continuam bloqueantes. O status fiscal não reativa uma venda: `cancelada` e os eventos da rota de cancelamentos continuam sujeitos às regras existentes. A data recebida é aplicada pelo upsert normal da operação, mantendo a mesma chave; não se cria outra venda ao atualizar a data.

O tratamento das entradas E abaixo permanece inalterado. A conferência inclui repetição idempotente, avanço transacional de checkpoint, recuperação dos dias seguintes, preservação de cancelamento e rollback completo para conflito financeiro. A publicação é restrita ao coletor; a API/interface e as rotinas históricas próprias não são substituídas por esta entrega.

## Causa identificada em 07/12/2026

A sincronização regular da AERO-015 estava bloqueada por `CHAVE_DUPLICADA_CONFLITANTE`. O último sucesso era de 02/12; o coletor tentava novamente o mesmo intervalo com sobreposição, preservando o checkpoint e sem importar os dias posteriores ao erro. As demais filiais não compartilhavam esse bloqueio.

A consulta de 02/12 retornava quatro operações E repetidas com diferenças exclusivamente no número da nota e na chave fiscal. Uma operação tinha mais de duas versões, totalizando cinco conflitos não idênticos. Cabeçalhos, itens, preços, quantidades, valores, cancelamento, pessoas e pagamentos normalizados coincidiam. Essas entradas eram recebidas pela mesma rota das vendas; a rejeição de uma delas impedia confirmar o dia inteiro.

## Tratamento na consulta regular

`resolverDuplicadoEntradaFiscal`, em `backend/src/duplicados-entrada.mjs`, aceita apenas operações **E** cuja diferença seja exclusivamente `complementos.nota_fiscal`:

- Mantém uma operação por chave composta de filial/tipo/código.
- Deixa `nota_fiscal = null`, sem escolher um documento como correto.
- Preserva as versões distintas em `notas_fiscais_divergentes` e informa a pendência fiscal no objeto normalizado.
- Exige igualdade exata dos demais campos. Não soma valores, altera itens ou transforma entradas em vendas/devoluções.

Duplicidades conflitantes em vendas S fora da regra restrita de nota autorizada acima continuam bloqueadas na consulta regular. A política histórica própria permanece inalterada. Erros financeiros, de identidade, escopo, datas ou resposta parcial também continuam bloqueantes. O tratamento de entradas não modifica a regra de cancelamento nem a política de reversão.

O checkpoint avança somente após o commit normal de cada dia pelo coletor existente. Repetir o intervalo não cria outra operação nem outra cópia de um documento na mesma coleção recebida. A coleção representa as versões do retorno atual; não substitui uma modelagem fiscal completa ou a conferência dos documentos no ERP.

## Verificação e operação

141 testes unitários e 38 integrações PostgreSQL isoladas aprovados. Os testes incluem recuperação do dia seguinte, preservação das notas, indicadores sem entradas, repetição idempotente, outra filial preservada e rollback do dia/checkpoint quando os valores divergem.

Publicação restrita ao coletor, imagem `entradas-fiscais-20261207`, após backup conferido. Sem migration, coletor concorrente ou alteração de API, notificações, credenciais ou JoinSales. A primeira tentativa encontrou timeout do ERP; somente a tentativa da filial foi reagendada após uma consulta pequena confirmar a disponibilidade da origem. Não houve ajuste financeiro ou avanço manual de checkpoint.

Detalhes comerciais e comparativos reais ficam em `artifacts/aero015-20261207`, fora do Git. A evidência agregada e a situação final da recuperação estão em [validacao-aero015-dezembro.json](validacao-aero015-dezembro.json).
