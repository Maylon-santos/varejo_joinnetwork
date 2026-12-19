# Preenchimento dos eventos das operações

O identificador recebido em `codigo` é preservado como texto em `evento_codigo`, inclusive quando numérico. A descrição vem de `descricao_evento` e é armazenada em `operacoes.complementos.evento_descricao`. Não se converte um identificador numérico em código de exibição por semelhança de descrição. Registros legados podem usar a descrição do catálogo confirmado quando a origem ainda não foi persistida.

As importações normais passam a carregar esses metadados. O preenchimento histórico usa um processo separado, que não chama a gravação completa de vendas nem modifica valores, itens, datas, cancelamentos ou checkpoints.

## Execução de manutenção

Use somente no servidor do tenant autorizado, com backup conferido e o coletor contínuo pausado. O script adquire o mesmo lock global do coletor e verifica a identidade do banco. Nunca execute um coletor local concorrente.

`scripts/preencher-eventos.mjs` consulta uma filial por vez, em janelas de até 31 dias, começando pelas mais recentes. Sem `--aplicar`, somente calcula a prévia. Com `--aplicar`, atualiza os metadados e registra, na mesma transação, responsável, origem, data e os códigos/descrições antes e depois na tabela `eventos_operacao_auditoria`.

O diretório privado `artifacts/eventos-operacoes` deve estar montado com escrita pelo usuário do container. O relatório `progresso.json` permite retomada no mesmo modo e tenant. Preserve esse arquivo com a auditoria; não reutilize relatório de prévia em execução de aplicação.

Se houver indisponibilidade, resposta incompleta ou conflito de evento para a mesma operação, a janela é dividida até o dia para isolar a pendência. Falhas de banco/configuração interrompem a manutenção. Uma janela somente é gravada após conferir presença, identidade e data de todas as operações locais. Respostas duplicadas só são aceitas quando os metadados coincidem; isso não homologa a composição financeira das versões recebidas.

Código ou descrição ausentes na origem ficam pendentes; não apagam valores já registrados. Operações novas retornadas pela consulta não são inseridas por esta manutenção. Falha na auditoria desfaz a atualização da janela inteira. Repetir uma janela com o mesmo conteúdo não cria novas auditorias.

Sempre retome o coletor no encerramento, inclusive em falhas. Verifique hashes financeiros/itens/cancelamentos/checkpoints, andamento da publicação das projeções e a revisão da venda na API. Cursores existentes mantêm o snapshot anterior; reinicie a consulta para ler o novo conteúdo. Itens e pagamentos continuam exigindo o ETag da revisão consultada.

## Execução concluída

Em 14/12/2026, 176.937 operações foram atualizadas em 411 janelas, sem pendências. O backup foi conferido antes da migration aditiva 025 e da aplicação. A manutenção preservou os hashes financeiros e os checkpoints, e o coletor foi retomado. A conferência do serviço e da documentação foi concluída em 19/12. Evidência sem dados individuais: [validação](validacao-produtos-eventos.json). Arquivos de operação e relatórios completos permanecem nos artifacts privados.

O filtro externo de produtos também foi corrigido: `tipo_prod=todos` equivale a omitir a classificação; `tipo_prod=desconhecido` seleciona cadastros sem tipo. Escopos, filiais autorizadas, paginação e limites de chamada permanecem obrigatórios.
