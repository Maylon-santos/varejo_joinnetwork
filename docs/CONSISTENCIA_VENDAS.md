# Consistência dos estados de venda

Entradas repetidas com documentos fiscais diferentes recebem, desde 07/12/2026, [tratamento restrito próprio](DUPLICADOS_ENTRADAS.md) para não interromper a sincronização de vendas do mesmo dia. Esse tratamento não altera as regras de elegibilidade ou de reversão abaixo.

## Origem e estado efetivo

A marca `cancelada` recebida na rota de vendas é distinta do evento da rota de cancelamentos. A importação comum continua conservadora: uma marca verdadeira anterior permanece verdadeira pelo OR. Eventos confirmados nunca são removidos pela reconciliação e continuam retirando a venda dos indicadores.

A migration tenant `022_observacoes_cancelamento.sql` acrescentou observação prospectiva e conferência. A migration `023_conciliacao_diaria.sql` acrescenta a primeira prova da política de reversão, auditorias automáticas e resultados da conciliação diária. Nenhuma migration reclassifica vendas existentes.

`venda_estado_observacoes` registra a primeira observação após a implantação e as mudanças mínimas: chave composta, data, peças, centavos, nota, cancelamento recebido/local, evento, origem e horário de gravação. Repetições idênticas não crescem; rollback reverte a observação com a venda. Não há clientes, vendedores, pagamentos, credenciais ou resposta bruta nessa tabela. O horário não representa uma data de atualização fornecida pelo ERP e a evidência não reconstrói importações anteriores à publicação.

## Reversão automática restrita

O coletor existente confere no máximo uma operação por rodada, na janela móvel de 90 dias até hoje, inclusive. O padrão do código é desativado; somente o override do piloto configura `CANCELAMENTOS_REVERSAO_AUTOMATICA=true`. O recurso deve ser decidido por empresa na preparação de novos ambientes.

A política `duas_provas_dia_encerrado_v1` exige:

1. Venda S de dia já encerrado no fuso de São Paulo, ainda cancelada localmente e sem evento local. Dias em andamento continuam bloqueados.
2. Resposta atual de vendas válida, única e não cancelada. Os adaptadores validam escopo, datas, tipos, contagem e ausência de paginação parcial.
3. Eventos consultados por todos os meses desde a data da venda até hoje, sem evento correspondente. Falha ou resposta incompleta invalida a confirmação.
4. Mesma filial/operação/data, nota presente e igual, quantidade, valor exato e conteúdo comercial de todos os itens. Itens são comparados como multiconjunto de SKU/código/quantidade/preço, preservando zeros e duplicatas; ordem, descrição e imagens não determinam igualdade. A venda normalizada precisa estar conciliada pelas regras financeiras existentes.
5. Duas consultas completas independentes, separadas por pelo menos dez minutos e no máximo duas horas, com a mesma impressão comercial. Mudanças de dados ou observação verdadeira/evento entre as consultas reiniciam a prova. Referências inválidas, prova expirada ou incompleta não são aproveitadas.
6. Nenhum reprocessamento pendente/processando ou erro do ERP confirmado manualmente para a operação.

A segunda consulta e a alteração usam o mesmo bloqueio transacional da filial. A atualização muda somente `cancelada` e `atualizado_em`. Hashes verificam preservação dos demais campos e de todos os itens. A auditoria em `reversoes_cancelamento_auditoria` registra responsável `sistema`, versão da política, antes/depois comercial e as duas provas, sem dados de pessoas. Falha ao gravar a auditoria reverte também a mudança da venda. A alteração enfileira a projeção da API de integrações pela rotina existente.

Um evento de cancelamento que chegue depois volta a cancelar a operação pelo fluxo normal. Não existe promessa de simultaneidade entre ERP e painel; o estado depende das consultas e da sincronização. A política reconcilia evidências atuais, sem afirmar que a causa da primeira marca verdadeira do ERP foi comprovada.

Casos bloqueados permanecem no diagnóstico: nota ausente, itens ou valores diferentes, venda ausente, dias abertos ou retorno inválido não são reativados. Falha volta após uma hora, prova aguardando após dez minutos, divergência/dados alterados após trinta minutos e confirmação após 24 horas. O intervalo efetivo depende da duração da rodada. Pendências já resolvidas localmente ou confirmadas por evento são encerradas sem esperar nova consulta ao ERP.

## Conciliação diária por filial

A rotina executa no máximo uma filial/dia por rodada do mesmo coletor. Revisa os sete últimos dias encerrados, priorizando datas recentes ainda não consultadas; não verifica o dia em andamento. Não importa vendas, altera itens, grava eventos de cancelamento ou avança checkpoints.

Antes de consultar o ERP, exige checkpoints e sucessos recentes de vendas/cancelamentos, sem falhas: vendas cobrindo o dia, cancelamentos cobrindo hoje e último sucesso de cada recurso nos últimos trinta minutos. Sem isso, registra `aguardando_sincronizacao`, com nova tentativa após quinze minutos.

Compara todas as operações S retornadas para o dia, inclusive as canceladas, por identidade e campos. Os eventos do ERP são consultados da data da operação até hoje, contemplando cancelamentos lançados depois. Entradas E não são convertidas em vendas ou subtraídas como devoluções.

O resultado contém:

- Totais do painel e ERP: operações, vendas ativas, peças, valor em centavos e canceladas.
- Diferenças por operação: ausente no painel/ERP, estado, quantidade, valor, nota ou itens. Totais iguais por compensação não escondem diferenças individuais.
- Notas ausentes separadas: a ausência não é preenchida nem inventada e não impede conferir os campos comerciais restantes.
- Até 500 detalhes por resultado, com contagens completas e sinalização explícita se houver truncamento. Sem nomes ou contatos de pessoas.

`conferido` significa que os dados comparados coincidiam naquela consulta; não é um fechamento fiscal imutável ou prova de ausência de limites silenciosos do ERP. O horário é preservado. Resultados sem diferença voltam após 24 horas; divergências após trinta minutos e falhas após uma hora. Uma consulta incompleta é `falha`, nunca zero vendas ou conferência concluída. O serviço não promete completar toda a janela em um horário fixo.

Dias anteriores à janela exigem auditoria histórica específica. Alterações fora dos sete dias não são cobertas pela rotina diária, embora os cancelamentos sem evento local continuem na conferência de 90 dias. Bruto/líquido/devoluções, ausência de itens na origem e homologação mensal/anual permanecem separados.

## Consulta e operação

No serviço remoto existente, executar `node scripts/resumo-cancelamentos.mjs`. O comando apresenta contagens de situações, dias/filiais consultados, observações, auditorias automáticas e o modo efetivo da instância. Credenciais são herdadas do container e nunca devem ser exibidas.

Logs: `cancelamento_conferido`, `conferencia_cancelamento_falhou`, `conciliacao_diaria` e `conciliacao_diaria_falhou`, sem dados pessoais. Resultados detalhados ficam nas tabelas do tenant e seus backups. Tela própria e alertas aos operadores ainda não integram esta entrega.

Para suspender somente as reversões, configurar o override do coletor com `CANCELAMENTOS_REVERSAO_AUTOMATICA=false` e recriar apenas esse serviço, preservando as demais configurações. O diagnóstico e a conciliação continuam ativos. Não remover auditorias, eventos, tabelas, backups ou checkpoints.

## Histórico de correções e próximos passos

O lote de 138 divergências de setembro a novembro foi corrigido por autorização individual auditada, com backup, prova atual e preflight por filial. Uma ocorrência nova detectada pelo monitor foi corrigida em lote separado. Esses ajustes não foram automáticos. As seis correções anteriores permanecem registradas separadamente. [Lote trimestral](validacao-ajuste-cancelamentos-3meses.json), [ocorrência complementar](validacao-ajuste-nova-ocorrencia.json), [origem e limites](ORIGEM_CANCELAMENTOS.md).

Próximos passos: acompanhar a primeira reversão automática real e suas provas, disponibilizar tela e alertas com acesso por tenant/filial, ampliar a auditoria histórica e concluir as regras financeiras com relatórios do ERP antes de expandir a plataforma.
