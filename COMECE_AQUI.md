# Comece aqui — estado atual em 19/12/2026

## Nota autorizada e Imigrantes recuperada — 19/12/2026

- [x] Regra fiscal confirmada pelo titular: uma nota status `100` prevalece sobre a versão provisória observada, com igualdade exata de todos os demais campos da venda. Operação única, nota principal e duas versões preservadas com critério explícito; cancelamento separado. Duas notas autorizadas diferentes e conflitos financeiros/identidade permanecem bloqueantes; entradas E preservadas. [Processo](docs/DUPLICADOS_ENTRADAS.md).
- [x] 153 unitários e 22 integrações PostgreSQL isoladas aprovados. Prévia real de sete dias somente em memória; publicado apenas `sync-worker:nota-autorizada-20261219`, após backup conferido, sem migration. Outros 29 containers/envs/Nginx preservados; worker local desligado. [Evidência](docs/validacao-nota-autorizada.json).
- [x] Imigrantes recuperada pelo coletor existente, sem avanço manual de checkpoint. Conferência real de 13 a 19/12 por operação/quantidade/valor/itens/nota/cancelamento sem divergência; Visão geral/lista/consolidado HTTPS de 13 a 18/12 conferidos. Todas as 15 filiais com vendas/cancelamentos consultados até 19/12 e sem falha. Dia 19 em andamento; a operação conflitante permanece cancelada conforme origem.
- [ ] Apurar as pendências auxiliares de clientes em cinco filiais e complementos em oito. Esta correção não conclui homologação financeira geral, arquivo fiscal completo, rotinas históricas próprias ou SaaS.

## Sincronizações e bloqueio da Imigrantes — 19/12/2026

- [x] Conferidas as 15 filiais em produção, somente leitura: 14 com coleta de vendas consultada até 19/12 e sem falha; cancelamentos, estoque e cadastro de filiais sem falha registrada. Consulta normal reproduziu `CHAVE_DUPLICADA_CONFLITANTE` na AERO-020 em 14/12: uma venda S repetida com diferenças exclusivamente nos quatro campos fiscais; demais campos normalizados iguais. Há vendas importadas em 12, 13 e parcialmente 14/12. [Evidência](docs/validacao-sincronizacao-20261219.json).
- [x] Relação privada dos códigos de operação por filial extraída em 19/12: `artifacts/aero020-20261219/codigos-operacao-por-filial.md`. Conferência por chave em todo o banco distinguiu venda sem registro de operação já gravada em outra data: o código fiscal conflitante de Imigrantes está em 13/12 no painel e em 14/12 no ERP atual. Catarina identificada pela última conciliação registrada; sem reconsulta individual ou mudança comercial.
- [x] Reconsultada a rota original com e sem filtro de operação: dois registros fiscais da mesma venda S, ambos cancelados; retorno filtrado HTTP 200 com duas ocorrências, mesmos registros do lote diário. Recorte e parâmetros privados em `artifacts/aero020-20261219/como-reproduzir-30853943.md`; consulta de 13/12 sem ocorrência. Sem normalização de tipos no recorte ou escrita em produção.
- [x] Recuperar Imigrantes após tratar a cardinalidade fiscal na origem ou implementar tratamento explícito das versões em S. Diagnóstico inicial somente leitura; concluído posteriormente em 19/12 pela regra confirmada de nota 100, com backup e conferência real/HTTPS. [Evidência da recuperação](docs/validacao-nota-autorizada.json). Detalhe privado em `artifacts/aero020-20261219/relatorio.md`.
- [ ] Apurar uma divergência de cancelamento na AERO-018 em 18/12 e falhas auxiliares de clientes em cinco filiais/complementos em oito; coleta principal atualizada não equivale a conciliação integral. Worker local desativado; sem implantação ou mudança no JoinSales.

## Produtos externos e eventos da origem — publicados em 14/12, conferidos em 19/12/2026

- [x] `tipo_prod=todos` equivale a omitir o filtro, em vez de procurar o tipo literal “todos”; `desconhecido` seleciona cadastros sem tipo. Serviço publicado conferido com concessão real de produtos: primeira página de Itupeva com dez registros e próxima página. Sem emissão de token ou ampliação de acesso.
- [x] Código numérico do evento preservado como texto, conforme decisão final do titular; descrição recebida em `descricao_evento`, com catálogo confirmado apenas para registros legados. Persistência em complementos, projeções e CSV compatíveis, sem inferir códigos de exibição. 150 unitários e 22 integrações sequenciais aprovados, incluindo escopo, paginação, auditoria atômica e preservação financeira. [Evidência](docs/validacao-produtos-eventos.json).
- [x] Preenchimento remoto auditado de 176.937 operações em 411 janelas, uma filial por vez, zero pendências. Backup conferido, migration tenant aditiva 025 e hashes de valores/itens/cancelamentos/checkpoints preservados. Coletor retomado; três serviços atualizados, demais containers/envs preservados. 25 arquivos da documentação pública iguais às fontes por HTTPS. [Manutenção](docs/PREENCHIMENTO_EVENTOS.md). Worker local permanece desligado; sem homologação financeira ou SaaS adicional.

## Validade da chave e mensagem PEM — 12/12/2026

- [x] Mensagem de PEM era exibida para validade fora do limite. Cadastro agora distingue `INVALID_EXPIRY` (data futura, até 366 dias), `INVALID_PUBLIC_KEY` (PEM RSA de 2048 a 8192 bits) e status inválido. Limites, chaves, escopos e permissões preservados. 30 testes de segurança/integração aprovados; fluxo Chrome com data inválida, PEM inválido, gravação válida, MFA e revogação em dados sintéticos aprovado.
- [x] Publicado somente `integracoes-api`, imagem `validade-chave-20261212`, com fontes/override anteriores preservados, saúde e JS HTTPS conferidos. Sem migration ou escrita comercial, env preservado e outros 29 containers sem reinício. [Evidência](docs/validacao-validade-chave.json).

## Collection para consultas no Insomnia — 11/12/2026

- [x] Collection Postman v2.1 importável no Insomnia com 16 requisições: token, filiais, vendas, itens/pagamentos, produtos/variações e estoque. Ambiente sem credenciais, gerador JWT Node sem dependências e [guia de uso](docs/integracoes/insomnia.md). Rotas/parâmetros conferidos contra OpenAPI; scripts de token/ETag/cursor e assinatura RSA testados com dados sintéticos. [Evidência](docs/validacao-collection-insomnia.json).
- [x] Metadados do servidor consultados somente para leitura: ambiente produção, nenhum cadastro de homologação ou token vigente; cadastro ativo com chave válida, 11 filiais e somente `filiais:ler`. Sem alterar permissões, credenciais, workers ou dados. Importação na interface não concluída por perda de acesso à janela; arquivos entregues para importação pelo titular.
- [ ] Credencial própria para testar vendas ainda precisa ser definida. Campo de evento corrigido na origem informado pelo titular; validação e recarga das vendas ficam para etapa posterior, sem reprocessamento nesta entrega.

## Seleção de funcionários por filial — 11/12/2026

- [x] Formulário de participantes de Comissões com loja/filial explícita, busca por nome/código sem distinção de acentos, lista inicial de quem teve vendas válidas no mês e histórico opcional da mesma filial. Trocar a loja recarrega a consulta e limpa funcionário/nome anteriores; edição mantém a filial original. Funcionário já vinculado aparece indisponível para duplicação; seleção existente é preservada fora do filtro. Códigos com zeros e cadastro manual preservados.
- [x] Seis integrações PostgreSQL do módulo aprovadas, incluindo código igual em filiais diferentes, competência, cancelamentos e entradas. Novo seletor e fluxo completo de comissões conferidos no Google Chrome com dados fictícios, em 1440/390/320 px; vendas e cadastros da outra filial preservados. Sem importação de regras ou funcionários da planilha de referência.
- [x] Publicado na API/interface, imagem `filtro-funcionarios-20261211`, sem migration, nova permissão ou alteração do cálculo financeiro. Consulta real e assets HTTPS conferidos; seletor publicado testado com APIs sintéticas. Outros 29 containers sem reinício. [Evidência](docs/validacao-filtro-funcionarios.json). R43 continua em validação comercial.


## Metas e Comissões — implementação de 10/12/2026

- [x] Menu agrupado **Metas e Comissões → Metas / Comissões**, preservando as metas por loja e vendedor. Novo módulo mensal por loja: regras de comissão/premiação por cargo, participantes Millennium ou cadastro manual, prévia e memória de cálculo, pendências, aprovação com conferência comercial, relatório CSV para o DP, registro de envio, reabertura versionada e registro de pagamento. Cópia de regras para até doze meses posteriores com prévia e proteção; participantes/ajustes preservados.
- [x] Autorizações próprias de consulta, cadastro, aprovação, DP e pagamento, inicialmente apenas Admin; cargos comerciais separados do perfil de acesso. Valores exatos, fontes aprovadas preservadas, concorrência, idempotência e auditoria. 147 unitários e 156 integrações PostgreSQL isoladas aprovados; telas de comissões, metas por vendedor e navegação em Chrome, inclusive 390/320 px, sem overflow ou erro JS. [Manual](docs/PROCESSO_COMISSOES_PREMIACOES.md).
- [x] Publicado somente o módulo/API/interface, imagem `comissoes-20261210-r2`, com backup e migrations aditivas conferidos, consulta real e assets HTTPS aprovados. Dados comerciais e metas preservados, notificações e demais serviços sem reinício; coletor remoto retomado. [Evidência](docs/validacao-comissoes.json).
- [ ] R43 em validação: cadastrar e homologar percentuais, bases, critérios e premiações reais com a empresa; sem regras financeiras predefinidas. DP por encaminhamento externo e registro com referência, sem disparo automático, folha ou execução bancária. Não conclui homologação financeira ou SaaS; JoinSales preservado.


## Comissões e premiações por cargo — proposta de 10/12/2026

- [x] Processo funcional preparado para avaliação, seguindo o padrão mensal de Metas por loja: comissões e premiações por Gerente, Subgerente, Vendedor responsável e Vendedor; participantes, prévia, fechamento e histórico. Cargo comercial separado do perfil de acesso. Fluxo ajustado conforme solicitado: aprovação → envio ao DP → registro do pagamento, com responsável, data e versão do fechamento. [Proposta](docs/PROCESSO_COMISSOES_PREMIACOES.md).
- [ ] R43: aprovar bases por cargo, percentuais, prêmios/condições/acumulação, participação parcial, critério comercial e acessos; depois implementar e validar. Nenhum módulo ativado, regra real cadastrada, cálculo financeiro executado ou ambiente publicado nesta etapa. JoinSales preservado.


## AERO-015: vendas de dezembro recuperadas — 07/12/2026

- [x] Causa confirmada: quatro entradas E com versões fiscais diferentes na rota de movimentações bloqueavam a sincronização desde 02/12. Tratamento restrito preserva operação única e todas as versões, sem eleger documento; demais campos exigem igualdade exata. Vendas S conflitantes e qualquer conflito financeiro continuam bloqueados. [Processo](docs/DUPLICADOS_ENTRADAS.md).
- [x] 141 unitários e 38 integrações PostgreSQL isoladas aprovados. Recuperação pelo coletor existente, sem alterar checkpoint manualmente. Conferência real de 01 a 07/12 coincide com o ERP por operação, cabeçalho, itens, quantidade, valor e cancelamento; Visão geral/lista/consolidado HTTPS conferidos, sincronização sem falhas. Dia 07 em andamento; quatro entradas permanecem com identificação fiscal pendente. Detalhes comerciais somente em artifacts ignorados. [Evidência](docs/validacao-aero015-dezembro.json).
- [x] Publicado somente sync-worker, imagem entradas-fiscais-20261207, após backup conferido, sem migration. API/notificações e outros 29 containers, Nginx/envs/demais fontes preservados; JoinSales sem alteração. Uma tentativa encontrou timeout do ERP, recuperado após rechecagem e reagendamento restrito.


## Conciliação diária e reversão por duas provas — 30/11/2026

- [x] Conciliação por filial/dia nos sete últimos dias encerrados, uma consulta por rodada do coletor existente. Compara identidades, cabeçalhos, itens, peças, valores e cancelamentos, incluindo eventos posteriores. Exige checkpoints/status recentes; ausência, falha e resposta parcial não são homologadas como zero vendas. [Processo](docs/CONSISTENCIA_VENDAS.md).
- [x] Política restrita publicada: duas provas completas com intervalo mínimo de dez minutos/máximo de duas horas, dia encerrado, nota/itens/dados iguais e nenhum evento. Observação verdadeira intermediária reinicia; intervenção manual e dados alterados bloqueiam. Somente cancelada/timestamp mudam, com auditoria do sistema e antes/depois/provas. Falha da auditoria reverte toda a alteração; cancelamentos legítimos continuam protegidos.
- [x] 137 unitários e 36 integrações PostgreSQL isoladas aprovados. Consulta real somente leitura conferiu 29/11 nas 15 filiais, sem divergências; três amostras reais exercitaram elegibilidade com estado cancelado simulado apenas em memória. [Evidência agregada](docs/validacao-conciliacao-diaria.json); valores/detalhes somente nos artifacts ignorados.
- [x] Publicado somente sync-worker, imagem conciliacao-20261130, após backup conferido e migration tenant aditiva 023. API/notificações/outros 28 containers, envs/Nginx/demais fontes preservados. Modo restrito ligado no override do piloto; padrão do código desativado. Conciliações agendadas de 28 e 29/11 nas 15 filiais sem divergências e 30 recursos sem falhas; correções anteriores e 220 cancelamentos preservados na releitura.
- [ ] Acompanhar a primeira reversão automática real, a conclusão da janela agendada, tela/alertas operacionais e auditoria histórica. Causa inicial do campo ERP e regras bruto/líquido/devoluções não comprovadas por esta entrega. R42/R11 continuam em andamento/pendentes; não há homologação SaaS ou de todos os meses/anos.

## Consistência: lote corrigido e monitoramento publicado — 30/11/2026

- [x] Corrigidas as 138 marcas divergentes identificadas no trimestre, em 12 filiais, após backup conferido e nova prova nas duas rotas do ERP/preflight antes de cada transação. Gravadas 138 auditorias individuais com responsável, motivo e antes/depois. Apenas cancelada/timestamp alterados; notas ausentes, demais campos e itens preservados. [Evidência](docs/validacao-ajuste-cancelamentos-3meses.json).
- [x] Indicadores HTTPS das 15 filiais confirmaram os acréscimos exatos de vendas/peças/valores. Releitura após publicação: 138 operações/projeções ativas e 220 cancelamentos confirmados preservados. Dados e relatórios comerciais somente em artifacts ignorados.
- [x] Observações prospectivas da marca recebida versus estado efetivo e conferência periódica no coletor existente, uma operação por rodada, janela móvel de 90 dias. Sem reativação automática ou avanço de checkpoint pelo monitor. 128 unitários e 21 integrações PostgreSQL isoladas aprovados. [Processo e limites](docs/CONSISTENCIA_VENDAS.md), [evidência](docs/validacao-monitoramento-cancelamentos.json).
- [x] Publicado somente sync-worker, imagem consistencia-20261130, com backup e migration tenant aditiva 022. API/notificações e outros 28 containers, envs/Nginx/demais fontes preservados; nenhum coletor concorrente/local. Primeira leitura: 913 observações, nove conferências (oito cabeçalhos confirmados e uma nova divergência), 30 recursos sem falhas.
- [x] A nova ocorrência detectada pelo monitor foi revalidada e corrigida separadamente, com backup e auditoria própria: 139 correções nesta etapa, além das seis anteriores preservadas. Pendência encerrada e projeção ativa. [Evidência complementar](docs/validacao-ajuste-nova-ocorrencia.json).
- [ ] R42: confirmar semântica do ERP, política de reversão, alertas/tela e conciliação diária completa de totais. A correção do lote e o diagnóstico não concluem R11, bruto/líquido/devoluções ou expansão SaaS.

## Cancelamentos de setembro a novembro — conferência em 30/11/2026

- [x] Inventariadas 15 filiais com corte em 30/11 às 13h33 de São Paulo. Nas 12 com exclusões locais, 358 marcas cruzadas com vendas e eventos atuais do ERP; rota de cancelamentos conferida em todos os 91 dias. Envelopes/contagens/paginação validados, sem consulta pendente, ausência ou conflito. [Evidência agregada](docs/validacao-cancelamentos-3meses.json).
- [x] Identificadas 138 marcas locais divergentes em 12 filiais, sem evento local ou do ERP: 31 em setembro, 44 em outubro e 63 em novembro. Outros 220 cancelamentos confirmados (212 por evento e oito pelo cabeçalho atual). Datas, peças e valores coincidem nos 358 casos; 322 notas presentes coincidem, outras 36 ausentes no banco. Detalhes e valores somente em artifacts ignorados.
- [x] Releitura final preserva os 358 estados do corte; seis vendas já corrigidas continuam ativas. Uma nova marca chegou depois do corte e fica fora deste relatório. Nesta etapa não houve correção, alteração de regra/checkpoint, novo coletor ou publicação.
- [ ] Revalidar e tratar as 138 divergências antes de eventual ajuste auditado; origem inicial e regra automática continuam pendentes. Novembro/dia corrente parciais. Auditoria das marcas não equivale à comparação financeira integral de todas as vendas nem conclui R11.

## Seis vendas ajustadas por autorização — 30/11/2026

- [x] Revalidação imediata de vendas/cancelamentos no ERP, backup com COMPLETE/checksums conferidos e preflight. Transação alterou somente a marca local de cancelamento e seu timestamp nas seis operações identificadas em cinco filiais; seis auditorias individuais concluídas com responsável/motivo/antes/depois/prova ERP. [Evidência](docs/validacao-ajuste-cancelamentos.json), [procedimento e limites](docs/ORIGEM_CANCELAMENTOS.md).
- [x] Valores, peças, itens e demais campos preservados. Outras 806 operações do dia, quatro cancelamentos legítimos e checkpoints conferidos durante a transação. Consolidado HTTPS das 15 filiais confirmou os acréscimos exatos; seis projeções da API de integrações ativas. Detalhes comerciais/relatório somente em artifacts ignorados.
- [ ] A correção foi individual. Regra automática e motivo inicial do retorno do ERP continuam pendentes; não houve build, migration, publicação ou novo coletor. As seções anteriores registram o estado anterior ao ajuste, sem concluir R11 ou outros períodos.

## Origem dos cancelamentos — investigação em 30/11/2026

- [x] Auditoria das seis vendas: primeiro evento publicado já cancelado, origem contínua e zero reprocessamentos manuais. Todas receberam atualização de nota fiscal/conferência na versão seguinte, após cerca de seis minutos; cinco também de pagamentos. Normalizador exige booleano e copia a origem; gatilhos apenas enfileiram projeções. [Análise e limites](docs/ORIGEM_CANCELAMENTOS.md), [evidência](docs/validacao-origem-cancelamentos.json).
- [x] Confirmado o mecanismo de permanência: `cancelada=operacoes.cancelada OR EXCLUDED.cancelada`. Uma marca verdadeira anterior bloqueia a volta a falso mesmo sem evento local. Reimportar/reprocessar pela rotina atual não a desfaz. Regra originalmente protege cancelamentos legítimos, mas não distingue a marca do cabeçalho de um evento confirmado.
- [ ] Sem resposta original por consulta, o motivo inicial do campo retornado pelo ERP não está comprovado. Atualização fiscal posterior não prova estado provisório. Confirmar semântica da rota, definir reconciliação e observação auditada de mudanças de estado. As seis vendas continuam excluídas: investigação somente leitura, sem correção comercial, mudança de código ou publicação.

## Cancelamentos nas demais filiais — dia 29/11, conferido em 30/11/2026

- [x] Inventariadas as 15 filiais no dia 29/11. Sete não tinham vendas excluídas por cancelamento local. Nas oito com exclusões, 732 vendas S foram cruzadas com a API atual, por operação, nota, data, peças e valor: nenhuma ausência ou diferença nesses campos. Consolidado HTTPS das 15 filiais conferido com o banco. [Evidência agregada](docs/validacao-cancelamentos-filiais-20261129.json).
- [x] Mesma divergência da BAW confirmada em mais quatro filiais: AERO-010, AERO-018, AERO-020 e ITUPEVA, uma venda em cada. Incluindo BAW, seis vendas em cinco filiais têm cancelamento local sem confirmação no retorno atual de vendas, sem evento local e sem evento na rota consultada de 29 a 30/11. Outros quatro cancelamentos foram confirmados pelo ERP e pelos eventos.
- [ ] Origem da marcação inicial e eventual reversão continuam pendentes. Conferência somente leitura do dia 29/11, sem ampliar a conclusão a outros dias; nenhuma venda/regra/checkpoint alterado e nenhuma publicação. Relatório com operações e valores somente em artifacts ignorados.

## Vendas BAW-001 de 29/11 — conferência em 30/11/2026

- [x] Planilha, API atual do Millennium e banco cruzados por 71 notas únicas: datas, peças e valores individuais coincidem. Nenhuma operação ausente. Duas vendas estão marcadas como canceladas no banco, embora a API atual retorne ambas não canceladas. Sem eventos correspondentes na tabela local ou na rota de cancelamentos consultada de 29 a 30/11. [Evidência agregada](docs/validacao-conferencia-baw-20261129.json); detalhes comerciais somente em artifacts ignorados.
- [x] Indicadores autenticados por HTTPS conferidos: 69 vendas ativas. A contagem informada de 61 não foi reproduzida. As duas exclusões explicam integralmente a diferença monetária informada. Código publicado preserva a marca de cancelamento anterior mesmo quando a consulta atual retorna falso.
- [ ] A origem da marcação inicial e a regra para eventual reversão ainda precisam ser apuradas. Nenhuma venda, cancelamento, checkpoint ou regra alterada nesta conferência; não houve publicação. A verificação deste dia não conclui a homologação financeira geral da R11.

## Datas de entrada e dias sem venda — verificação em 28/11/2026

- [x] Banco e código conferidos: estoque grava atualização ERP/consulta e histórico de observação, mas não primeira/última entrada. Três consultas por filial/SKU à `CONSULTAESTOQUES` retornaram `primeira_entrada` válida; última venda histórica localizada nos três casos. Consulta completa da rota padrão expirou em 45 s, sem alteração de estado. [Análise](docs/IDADE_ESTOQUE.md), [evidência](docs/validacao-datas-estoque.json).
- [x] Campo `ultima_venda` do detalhe atual considera somente o período filtrado. Inatividade exige todo o histórico disponível e venda válida da mesma filial/produto ou SKU. Ausência de venda não equivale a nunca vendido; primeira entrada não mede idade das peças atuais após reposição.
- [ ] R41: persistir/enriquecer primeira entrada confirmada e criar indicadores de entrada, última venda e dias sem venda por filial/SKU/produto, com cobertura explícita. Nesta etapa houve somente verificação, sem implementação ou publicação.


## Fotos da BAW-001: cores corrigidas — 28/11/2026

- [x] Cor comercial confirmada nos itens do Millennium (`cod_cor`/`desc_cor`), vinculada ao ID interno somente por filial/SKU/código de produto coincidentes. Tabela visual auxiliar, reuso entre tamanhos do mesmo produto/cor e bloqueio de conflitos; sem remover zeros ou escolher foto de outra cor. Cache distingue a confirmação; HTTP 429 suspende novas chamadas à alternativa conforme Retry-After. [Regras](docs/IMAGENS_PRODUTOS.md).
- [x] 123 unitários e 12 integrações PostgreSQL aprovados. As 14 variantes da amostra antes incompatível foram recuperadas pela alternativa e pelo HTTPS do painel (sete SKUs sem URL principal). Quatro referências de vendas retornadas pelo catálogo abriram como WebP; três fotos reais inspecionadas. [Evidência](docs/validacao-cores-imagens.json).
- [x] Releitura somente visual em dois lotes/182 janelas diárias. Conferência posterior: 628 de 2.258 SKUs com cor comercial confirmada, zero conflitos. Isso não representa quantidade de fotos. Ainda há 158 grupos com venda histórica sem correspondência; em dois exemplos, o SKU salvo não reapareceu na consulta atual do ERP. Histórico preservado, sem inventar associação ou prometer cobertura integral.
- [x] Publicadas API e coletor `cores-imagens-20261128` após backup conferido e migration tenant aditiva 021. Overlay do coletor preservou as demais fontes/dependências; parada graciosa, sem coletor financeiro concorrente. API saudável, outros 27 containers, notificações, Nginx/envs/credenciais/permissões/metas/histórico preservados. Trinta recursos de vendas/cancelamentos com sucesso após a publicação e sem falhas. R40 concluída para a correspondência; fotos ausentes na origem e variantes não confirmadas continuam limitadas.


## Fotos da BAW-001 verificadas — 27/11/2026

- [x] Estoque atualizado na consulta: 2.258 SKUs, 1.237 códigos de produto e 637 SKUs com URL principal. Das 452 URLs distintas encontradas, 27 abriram como imagem válida. Oito exemplos no painel retornaram 404; duas imagens positivas abriram por HTTPS/WebP e foram inspecionadas visualmente. [Evidência](docs/validacao-fotos-baw.json).
- [x] Alternativa verificada parcialmente: 429 interrompeu o teste; retomada a 1.100 ms, sem novo bloqueio. Total de 142 códigos com respostas finais. Na retomada de 53 grupos produto/cor: 35 com imagens sem cor compatível, sete sem fotos cadastradas e 11 sem produto. Três exemplos confirmaram ID interno de cor no estoque versus código comercial/descrição na segunda base.
- [x] R40 corrigida e verificada em 28/11, conforme a atualização acima. Este diagnóstico foi somente leitura em 27/11; detalhes/fotos reais permanecem privados. A cobertura integral da alternativa não foi apurada.

## Metas mensais por vendedor — 27/11/2026

- [x] **Menu → Metas → Por vendedor**, com metas individuais de vendas em reais, PA e ticket médio por filial/código Millennium/mês. Período parcial dentro do mês, busca, histórico sem movimento, função/admissão opcionais e manuais. Ajustes individuais sem rateio ou divisão da meta da loja, conforme confirmado. [Processo](docs/METAS_VENDEDORES.md).
- [x] Metas mensais integrais distintas do realizado no intervalo; PA e ticket pelas somas, sem média de médias. Vendas sem código separadas, peças/vendas identificadas corretamente, pendências sinalizadas e cancelamentos excluídos. Mesmos cargos/permissões/vínculos explícitos das metas por loja; histórico, versão e idempotência, sem ampliar contas ou acesso à API pública.
- [x] 121 unitários, 15 integrações PostgreSQL e interface local/HTTPS em 1440/390/320 px aprovados; regressões de metas por loja/menu. Capturas revisadas, ações contidas no celular. Consulta autenticada somente leitura de três filiais (01–15/11) coincidiu com os indicadores em vendas, peças e valores. Nenhuma meta do exemplo criada. [Evidência](docs/validacao-metas-vendedores.json).
- [x] Publicada somente `api`, imagem `metas-vendedores-20261127`, após backup conferido e migration tenant aditiva `020_metas_vendedores.sql`. Novas tabelas vazias na publicação; metas anteriores/histórico, outros 28 containers, Nginx/envs/credenciais/permissões preservados, notificações sem reinício. R39 atendida para vendedor manual; produto/classificação, rateio, cadastro de RH, alertas e homologação financeira permanecem separados.

## Metas sugeridas por crescimento anual — 27/11/2026

- [x] Cadastro com modos **Valor informado / Crescimento anual**, percentual e mês final (até 12 meses). Prévia por mês com vendas/peças/valor do mesmo mês do ano anterior, sugestão, meta vigente e avisos; grava somente os meses selecionados após confirmação. Valor manual mantido. [Processo](docs/PROCESSO_METAS.md).
- [x] Metas existentes e bases parciais desmarcadas, sem base positiva/mês-base ainda aberto bloqueados. Cálculo exato em centavos, sem composição entre meses. Lote transacional, autorização revalidada, proteção contra prévia alterada e repetição; histórico individual com base/percentual/lote. Nenhuma renovação agendada ou nova regra financeira.
- [x] 119 unitários, 11 integrações PostgreSQL e interface sintética local/HTTPS em 1440/390/320 px aprovados; regressões do cadastro manual e menu 320–1440 px. Capturas revisadas, botões contidos e datas legíveis no celular. Consulta autenticada somente leitura conferiu 12 bases com o consolidado e suas sugestões; nenhuma meta real criada. [Evidência](docs/validacao-metas-crescimento.json).
- [x] Publicada somente `api`, imagem `metas-crescimento-20261127`, após backup conferido. Assets/backend na imagem e HTTPS/saúde conferidos; outros 28 containers, Nginx/envs/credenciais/permissões/metas/histórico preservados, notificações sem reinício. Sem migration. Metas por vendedor/produto (R39), alertas e homologação financeira continuam separados.

## Evolução das vendas com metas — 27/11/2026

- [x] Gráfico da Visão geral modernizado: realizado em destaque, meta mensal, referência do intervalo e barra de ritmo. Modos Diário/Acumulado, linhas verde/lilás, área suave e detalhes por mouse/toque/teclado. Referência linear em dias corridos, com rateio exato em centavos; não cria metas diárias.
- [x] Leitura interna de competência/valor apenas para a filial e os acessos de metas já autorizados; cargos, vínculos e restrição a vendas próprias preservados. Meses sem meta/zero distintos, acumulado a partir do filtro, lacunas sem inferir zero, agrupamento mensal e corte por sincronização/dia atual. API pública e regras comerciais preservadas. [Uso](docs/EVOLUCAO_VENDAS_METAS.md).
- [x] 116 unitários, seis integrações PostgreSQL, interface local/HTTPS e regressões de cadastro de metas/crescimento/navegação aprovados. Capturas revisadas; menu revalidado em 320–1440 px. Consulta autenticada confirmou meta igual ao cadastro, sem gravações. [Evidência](docs/validacao-evolucao-metas.json).
- [x] Publicada somente `api`, imagem `evolucao-metas-20261127-r2`, após backup conferido. HTML/CSS/JS e backend na imagem conferidos; API saudável, outros 28 containers/Nginx/envs/credenciais/permissões/metas/histórico preservados. Notificações sem reinício. A primeira revisão detectou regressão de estilo do menu móvel; restaurada e revalidada antes de concluir. Sem migration ou novos alertas.

## Metas mensais por loja — 27/11/2026

- [x] Área **Menu → Metas**, com atalho em Visão das filiais, cadastro mensal em reais para as filiais do Millennium, edição/remoção com histórico e acompanhamento de realizado, percentual e falta. Filtros de loja/situação e cartões da seleção; meta zero distinta de ausente. Valores existentes, backend, regras e permissões preservados.
- [x] Quatro testes de integração PostgreSQL e interface sintética em 1440/390 px aprovados: cadastro/edição/remoção, conflito de versão, meses independentes, vínculos, consulta sem edição, filtros sem novas consultas e recuperação de falha. Regressões do consolidado e gráfico interativo aprovadas; capturas revisadas. Mesma interface com assets HTTPS e API interceptada aprovada, sem cadastro comercial em produção. [Processo](docs/PROCESSO_METAS.md), [evidência](docs/validacao-metas-lojas.json).
- [x] Publicada somente `api`, imagem `metas-lojas-20261127`, após backup conferido. HTML/CSS/JS iguais por HTTPS, saúde e bloqueio sem autenticação conferidos. Metas/histórico, outros 28 containers, Nginx, envs, credenciais e permissões preservados; notificações sem reinício. Sem migration ou novos alertas.
- [ ] Metas por vendedor/loja e produto/classificação ficam na R39; definir origem, unidade e regras comerciais antes de implementar. A primeira etapa é mensal por loja, com cadastro no painel, conforme confirmado.

## Gráfico interativo do crescimento — 25/11/2026

- [x] Mouse, toque e teclado mostram valores exatos por mês/ano, diferença e variação do indicador selecionado. Suporte ao ano anterior e a todos os anos; destaque do mês, fixação por toque/clique e fechamento por novo toque, fora ou Escape. Nulos e base zero/negativa mantêm o tratamento existente.
- [x] Interface com PostgreSQL isolado e dados sintéticos aprovada em 1440/390 px: quatro indicadores, ambos os modos, teclado, toque, mês final após rolagem, limites da tela e limpeza ao filtrar/navegar/sair. Capturas revisadas; mesma verificação com assets HTTPS de produção e API interceptada aprovada. [Uso](docs/CRESCIMENTO_ANUAL.md), [evidência](docs/validacao-crescimento-interativo.json).
- [x] Publicada somente `api`, imagem `crescimento-interativo-20261125`, após backup conferido. CSS/JS iguais por HTTPS e saúde aprovados; outros 28 containers, Nginx, envs, chaves/concessões/autenticadores e permissões preservados. Worker das notificações sem reinício, sem migration ou alteração de backend/dados comerciais.


## Expansão do resumo diário — 24/11/2026

- [x] Três contas solicitadas, existentes e ativas liberadas na lista privada; total de quatro contas contando o titular. Permissões de leitura já existentes confirmadas: 12 filiais para uma conta e 15 para cada uma das outras duas; sem ampliar vínculos ou perfis.
- [x] Alterado somente `WEB_PUSH_PILOT_USERS`; VAPID/cofre preservados. Recriadas somente API e worker com a mesma imagem, sem build ou migration, após backup conferido. API/worker saudáveis, HTTPS e bloqueio sem autenticação conferidos, contas fora da lista bloqueadas; outros 27 containers, Nginx, fontes, envs anteriores, integrações, identidades, preferências e aparelhos preservados. [Evidência](docs/validacao-expansao-notificacoes.json).
- [ ] Cada participante deve atualizar/abrir o aplicativo, autorizar o próprio aparelho, enviar teste e salvar o resumo/filiais. Liberação não cria inscrições nem ativa preferências; recebimento nos novos aparelhos ainda não confirmado. Metas/conferência/Lista da Vez, R30 e webhooks permanecem separados.


## Aplicativo e resumo diário — 23/11/2026

- [x] Implementados manifesto/ícones, service worker sem cache de dados autenticados e área Notificações com instalação orientada, opt-in, filiais, aparelhos, teste pessoal e histórico. Piloto limitado à conta do titular; resumo diário desligado até adesão.
- [x] Resumo após 22h05 de São Paulo, com vendas, peças, valor, PA e ticket; dados atrasados aguardam até 22h30 e geram versão parcial explícita. Outbox cifrada, idempotência, checagem de acesso e LOGIN restrito; nenhum aviso por atendimento ou webhook reativado.
- [x] 111 unitários, 30 integrações PostgreSQL e interface aprovados. Transporte cifrado/decifrado com dados sintéticos; service worker real recebe push sintético. Instalação/inscrição nativa simuladas nos testes automatizados; recebimento real confirmado pelo titular no piloto abaixo. [Uso e operação](docs/ALERTAS_NOTIFICACOES.md), [interface](docs/validacao-notificacoes-ui.json).
- [x] Publicados API e novo worker, imagem `pwa-20261123`, após backup conferido. Somente migration central aditiva; saúde, nove assets HTTPS e interface com dados sintéticos aprovados. Outros 27 containers, Nginx, envs anteriores e credenciais/permissões preservados. [Publicação](docs/validacao-notificacoes.json).
- [x] Titular instalou/autorizou o iPhone e salvou o resumo para 11 filiais. Dois testes aceitos com HTTP 201; recebimento confirmado pelo titular e captura do aviso às 14h33, após teste no 4G/5G. A causa da ausência inicial não foi determinada. Evidência agregada em docs/validacao-notificacoes.json; captura pessoal fora do Git.
- [x] Em 24/11, titular confirmou o recebimento automático das notificações das 11 lojas programadas. Confirmação de recebimento, sem consulta adicional ao servidor nesta etapa.
- [x] Em 24/11, titular confirmou valores e abertura da filial/dia corretos ao tocar no aviso. Piloto de aplicativo e resumo diário (R38) homologado pela confirmação do titular; sem amostra detalhada ou conferência independente adicional nesta etapa. Alertas de metas/conferência/Lista da Vez e liberação a outras contas continuam separados.


## Troca rápida de filiais e alertas — 23/11/2026

- [x] Corrigida a causa do 429: cota de consultas por conta/tenant, separada das imagens; teto de entrada, anônimos e proteção de login mantidos. `Retry-After` real, contagem de espera, agrupamento por 250 ms, cancelamento de consultas/fotos antigas e fotos sob demanda. Legenda usa a filial aplicada. Datas e mensagem ajustadas para celular.
- [x] 105 unitários e 30 integrações PostgreSQL aprovados. Interface sintética: dez seleções rápidas fazem uma consulta final; doze trocas sequenciais sem 429, isolamento de contas, resposta antiga descartada, espera/recuperação e logout. Navegação móvel revalidada. [Regras](docs/TROCA_FILIAIS.md), [interface](docs/validacao-troca-filiais-ui.json).
- [x] Publicada somente `api`, imagem `navegacao-fluida-20261123`, após backup conferido. Assets HTTPS, limitador na imagem, saúde e navegador com dados sintéticos aprovados; outros 27 containers, Nginx, envs e credenciais preservados. [Publicação](docs/validacao-troca-filiais.json).
- [x] Etapa de definição do piloto concluída; implementação/publicação registrada na seção Aplicativo e resumo diário acima. Primeiro piloto definido: somente a conta do titular, em seu iPhone, com resumo diário por filial após 22h e métricas de vendas, peças, valor, PA e ticket; sem alertas por atendimento. [Requisitos e roteiro](docs/ALERTAS_NOTIFICACOES.md); R17, R30 e webhooks separados da correção.

## Navegação no celular — 23/11/2026

- [x] Menu sanduíche no cabeçalho até 760 px, com painel lateral, página atual e o mesmo conjunto de links/permissões. Fechamento por seleção, X, toque externo e Escape; foco contido/restaurado, fundo sem rolagem, opções roláveis e retorno ao topo ao navegar. Computador/tablet mantêm a barra lateral; sessão expirada fecha o menu.
- [x] Filtros reorganizados no celular: período em linha inteira, datas lado a lado, ações próprias, campos de 16 px e botões com área de toque de 44 px. 100 unitários e interface sintética real em 320/390/430/760/900/1440 px aprovados; capturas revisadas. [Uso e plano de Web Push](docs/NAVEGACAO_MOBILE.md), [evidência](docs/validacao-navegacao-mobile-ui.json).
- [x] Publicada somente `api`, imagem `mobile-20261123`, após backup conferido. HTML/CSS/JS iguais por HTTPS, API saudável e navegador com assets públicos/dados sintéticos aprovado; outros 27 containers, Nginx, envs, clientes/chaves/autenticadores preservados. Sem migrations; worker local e webhooks preservados. [Publicação](docs/validacao-navegacao-mobile.json). Web Push/PWA apenas estudados, ainda não implementados; R17 permanece separada.

## Descrição do evento e exemplos dos escopos — 18/11/2026

- [x] Implementado `evento_descricao` ao lado lógico de `evento_codigo` na lista e no detalhe de vendas. Texto do catálogo de dez códigos confirmado na origem em 31/10; código desconhecido/ausente retorna null. Projeções existentes atendidas na leitura, sem modificar valores, itens, versões comerciais ou disparar webhooks. Cursores anteriores podem omitir o campo até expirar.
- [x] Documentação pública e exemplos atualizados: vendas/itens, cruzamento com marca/categoria do cadastro atual e dados pessoais com `vendas:ler` + `vendas:pessoas:ler` + `incluir_pessoas=true`. Código do vendedor já disponível sem dados pessoais; clientes somente no detalhe. Sem prometer cobertura cadastral histórica ou rankings prontos.
- [x] 100 unitários, 17 integração PostgreSQL, 19 respostas compatíveis com OpenAPI, 11 exemplos JSON e portal em 1440/390 px aprovados. Escopos independentes, restrição por filial e omissão de pessoas preservados. [Exemplos](docs/integracoes/consultas.md), [evidência](docs/validacao-eventos-escopos-api.json).
- [x] Publicada somente `integracoes-api`, imagem `eventos-vendas-20261118`, após backup conferido. API saudável, DTO na imagem e 25 arquivos públicos iguais por HTTPS; outros 27 containers, Nginx, envs, clientes/chaves/autenticadores preservados. Sem migrations; worker local e webhooks desativados. Concessão existente continua somente `filiais:ler` para 11 filiais; novos escopos dependem de liberação explícita no console.

## Fonte alternativa de imagens — 16/11/2026

- [x] Foto principal mantida como prioridade. Ausência, HTTP com erro ou imagem corrompida acionam a segunda API por código exato; seleção por cor quando disponível. Catálogo sem venda com foto também atendido, preservando permissões de filial/vendedor e imagens.
- [x] Chave `PASSWORD_JOINKEY` somente no servidor/API do painel; navegador recebe bytes pela sessão existente. URLs restritas, sem redirecionamento, limites de tamanho/pixels, cache e controle de concorrência/memória.
- [x] 98 unitários, 30 integração PostgreSQL e interface computador/celular aprovados. Download real da segunda base decodificado no Mac e na VPS. HTTPS/login/catálogo e bloqueios de acesso conferidos; as três fotos históricas amostradas continuaram indisponíveis nas origens. Na amostra inicial de oito produtos sem URL principal, dois existem na segunda base, ambos sem fotos; não garante cobertura de todo o catálogo.
- [x] Publicada somente `api`, imagem `imagens-alternativas-20261116`, com backup `backup-20261117T022423Z-4fCCKn` conferido e outros 24 containers/Nginx/concessões/autenticadores preservados. Sem migrations; worker local e webhooks desativados. [Regras e configuração](docs/IMAGENS_PRODUTOS.md), [evidência](docs/validacao-imagens-alternativas.json).

## Experiência do console de integrações — 16/11/2026

- [x] Visão geral compacta por aplicação, com busca por nome/client_id, status/ambiente, resumo de acessos/chaves e histórico revogado acessível por filtro. Formulário separado da lista, seções de identificação/permissões/confirmação, cópia do client_id e adição de chave em área própria.
- [x] Permissões com descrições e filiais com nome/código das projeções já autorizadas, busca e contagem sem perder seleção. Configuração opcional de domínios não ativa webhooks. Nenhum acesso adicional ao banco ou à API pública.
- [x] Modal de revogação corrigido, motivo e alvo claros e botões contidos em computador/celular. Prazo do MFA visível e renovação preservando campos somente em memória; concessão alterada por outro operador invalida o rascunho, sem envio automático.
- [x] 16 testes de integração e fluxos sintéticos de console, modal, rascunho, QR e manual aprovados em 1440/390 px. Publicada somente `integracoes-api`, imagem `console-ux-20261116`; backup conferido e outros 24 containers/Nginx/credenciais preservados. Sem migrations; worker local e webhooks desativados. HTTPS igual à fonte e novo visual de login observado no Safari. [Uso](docs/CONSOLE_INTEGRACOES_UX.md), [evidência](docs/validacao-console-integracoes-ux.json).

## Revogação de chaves simplificada — 16/11/2026

- [x] Lista de chaves cadastradas com botão **Revogar** por kid e confirmação identificando aplicação/chave. Motivo obrigatório, sem pedir PEM ou validade; cancelamento e MFA expirado tratados na interface. Manual interno atualizado.
- [x] Rota administrativa exige operador, MFA vinculado à sessão, tenant, If-Match e motivo. Auditoria transacional; preserva PEM, validade, outras chaves e concessões. Chaves expiradas também podem ser revogadas; tokens associados passam a ser recusados e reativação permanece bloqueada.
- [x] 16 testes de integração PostgreSQL e interface sintética computador/celular aprovados, incluindo cancelamento e MFA expirado. Publicada somente `integracoes-api`, imagem `revogacao-20261116`; outros 24 containers, Nginx, configurações e credenciais preservados. Backup prévio verificado, sem migration. [Evidência](docs/validacao-revogacao-chaves.json).
- [x] Titular confirmou a revogação real no console. Consulta somente leitura confirmou chave anterior inativa, nova como única ativa e igualdade com o PEM recebido; client_id, 11 filiais e somente `filiais:ler` preservados. Auditoria conferida; três cadastros temporários permanecem revogados.
- [ ] Integrador deve testar a assinatura com a chave privada correspondente à nova chave pública.

## Nova chave de integração conferida — 16/11/2026

- [x] Titular informou o cadastro de nova chave pelo console; consulta somente leitura confirmou o client_id esperado, chave pública RSA 3072 ativa e igualdade com o PEM recebido. Cadastro ativo em produção, 11 filiais e somente `filiais:ler` preservados. Chaves, identificadores e validade individual mantidos em preparação privada. [Evidência](docs/validacao-nova-chave-integracao.json).
- [x] Substituição concluída pelo titular: chave anterior revogada e nova como única ativa, com auditoria e concessões preservadas conferidas no servidor.
- [ ] O teste assinado com a nova chave privada cabe ao integrador; validação de cadastro não comprova autenticação. Webhooks continuam desativados.

## Crescimento: textos removidos e pendências apuradas — 16/11/2026

- [x] Removidos os dois textos abaixo do comparativo nos modos ano anterior/todos os anos. Cálculos e dados preservados. Interface isolada e navegador em produção computador/celular aprovados; publicação somente de `api`, imagem `crescimento-limpo-20261116`, outros 24 containers e Nginx preservados.
- [x] Consulta somente leitura: 29 pendências em Itupeva e 29 em Imigrantes no corte atual. As 58 conferidas no ERP coincidem com o banco: 34 com cortesia negativa/regra não homologada e 24 com quantidade dos itens superior ao cabeçalho. Relação individual privada, sem reprocessamento ou homologação automática. [Apuração e encaminhamento](docs/APURACAO_CONFERENCIA_CRESCIMENTO.md), [evidência](docs/validacao-limpeza-crescimento-apuracao.json).
- [ ] Validar fórmula comercial da cortesia e documentos das quantidades divergentes antes de corrigir. O levantamento completo contém outras pendências; a conferência do ERP ficou restrita às duas filiais. R11/R22/R29/SaaS permanecem separados.

## Texto do rodapé atualizado — 16/11/2026

- [x] Rodapé compartilhado do painel atualizado para **Feito por Join Network**. Busca nas fontes e HTML recebido por HTTPS conferidos, com igualdade de bytes e uma ocorrência do texto novo. Publicada somente `api`, imagem `rodape-20261116`; demais assets, outros 24 containers e Nginx preservados. [Evidência](docs/validacao-rodape.json).

## Comparação de todos os anos — 16/11/2026

- [x] Novo filtro **Comparar com → Todos os anos** no Crescimento anual: gráfico com uma linha por ano, colunas anuais por filial e mês e variações consecutivas. Anos até a referência selecionada; todos usam o mesmo modo/corte de data. Cartões mantêm o resumo da referência versus seu anterior.
- [x] **Ano anterior (padrão)** permanece selecionado ao abrir ou retornar à tela, sem preferência persistida. Filtros de filial/indicador, permissões e tratamento de base zero preservados; histórico não revela anos de filiais fora dos vínculos.
- [x] 89 unitários, 28 integração PostgreSQL e interface computador/celular aprovados. Publicado somente `api`, imagem `crescimento-todos-20261116`, com backup `backup-20261116T151554Z-ud7mPC` conferido no servidor. Outros 24 containers/Nginx, histórico financeiro/itens, integrações e autenticadores preservados; sem migrations. Remoto ativo, local e webhooks desativados.
- [x] Produção: anos 2023–2026 acumulados e 2023–2025 completos conferidos nas 15 filiais contra o consolidado, incluindo somas mensais. Navegador confirmou a opção, o retorno ao padrão e celular sem transbordamento. [Regras](docs/CRESCIMENTO_ANUAL.md) e [evidência](docs/validacao-crescimento-todos-anos.json). Complementa R32; homologações comerciais permanecem separadas.

## Crescimento anual das filiais — 16/11/2026

- [x] Menu **Crescimento anual** com ano de referência, ano anterior, filtro de filial e indicador (valor, vendas, peças e ticket), cartões, gráfico e tabelas por filial/mês. Padrão de ano atual acumulado com mesmo corte de data nos dois anos; anos encerrados permitem comparação completa. Base anterior zero/negativa permanece sem percentual, com diferença absoluta e atualização explícitas.
- [x] Mesmas regras de vendas não canceladas e permissões do consolidado; Diretoria/Supervisão limitadas aos vínculos. Ticket total recalculado pelas somas, centavos em BigInt, transação somente leitura. Conferência de cobertura e pendências preservada; não subtrai entradas como devoluções sem homologação.
- [x] 89 unitários, 27 integração em PostgreSQL isolado e interfaces sintéticas aprovados. Publicado somente `api`, imagem `crescimento-20261116`; outros 24 containers, Nginx, integrações/autenticadores e histórico financeiro/itens preservados. Backup `backup-20261116T143826Z-Q1gyqu` conferido no servidor. Sem migrations; remoto ativo, local e webhooks desativados.
- [x] HTTPS e navegador público aprovados, computador/celular sem transbordamento. Totais das 15 filiais e somas mensais iguais ao consolidado nos comparativos de 2024, 2025 e 2026. [Uso e regras](docs/CRESCIMENTO_ANUAL.md), [publicação](docs/validacao-crescimento-anual.json). R11/R22/R29/SaaS continuam separados.

## Primeiro acesso de integração validado — 14/11/2026

- [x] Titular confirmou o autenticador diretamente no console. Integração cadastrada e ativada pela interface com concessão explícita de `filiais:ler` para 11 filiais e chave RSA de teste válida até 21/11/2026 às 23h59 de São Paulo. Identificadores, chave e inventário detalhado permanecem na preparação privada, fora do Git.
- [x] Teste pelo HTTPS público com `curl`: OAuth HTTP 200, token de 900 segundos e consulta HTTP 200 contendo exatamente as 11 filiais concedidas, sem página adicional. Filial não concedida e vendas sem escopo retornaram HTTP 403. Prova JWT e token mantidos somente em memória/stdin, sem gravação ou exposição em argumentos do curl.
- [x] Consulta operacional somente leitura confirmou cliente ativo, escopo único, 11 filiais, chave ativa, auditoria e ausência de inscrições de webhook. Envios continuam desativados; worker local desativado. Sem deploy, migration ou alteração de dados comerciais. [Evidência agregada](docs/validacao-acesso-integracao-filiais.json).
- [ ] Demais recursos dependem de escopos expressamente definidos. Credencial de teste expira e não substitui a homologação completa do consumidor, renovação de chave ou R11/R22/R29/SaaS. Este estado substitui as pendências anteriores de matrícula do titular e primeiro cadastro.

## QR code para configurar o autenticador — 14/11/2026

- [x] Cadastro inicial do autenticador agora apresenta QR code e instruções para **Google Authenticator → + → Ler QR code**. Geração no próprio navegador com biblioteca local, sem enviar a chave a serviços externos. Entrada manual preservada; QR e chave apagados após confirmação, expiração ou saída.
- [x] QR decodificado e comparado ao endereço de cadastro com dados sintéticos em computador/celular; expiração e confirmação TOTP verificadas. 85 testes unitários, 17 de integração direcionados e os dois fluxos de interface aprovados, sem requisições externas ou armazenamento persistente de credenciais.
- [x] Publicada somente `integracoes-api`, imagem `qr-20261114`; outros 24 containers e os demais vhosts preservados, histórico financeiro/itens iguais e cinco portais HTTP 200. Backup `backup-20261114T151131Z-I7CbfB` com checksums conferidos no servidor. Sem migrations, alteração do segredo do autenticador ou ativação de webhooks. Evidência: [validação do QR](docs/validacao-qr-autenticador.json).
- [ ] A confirmação real do autenticador continua a cargo do titular. O acesso looklab-rgb-dash ainda não foi provisionado; chave pública validada e 11 filiais definidas em preparação privada. A API de terceiros permanece dependente do cadastro autorizado; webhooks seguem desativados.

## Console e manual integrados ao painel — 14/11/2026

- [x] Acesso **Integrações e API** no menu de Admin, abrindo o console na aba Manual em https://aeropostale.joinnetwork.com.br/admin/integracoes/console#manual . Console habilitado no domínio do painel; administração continua HTTP 404 no domínio público da API. Documentação pública preservada.
- [x] Cadastro inicial do autenticador pelo titular: exige conta Admin ativa, senha válida, convite individual emitido por SSH, desafio de cinco minutos vinculado à sessão e confirmação TOTP. Chave mascarada e apagada da interface após confirmação/expiração, sem armazenamento persistente no navegador. Um convite de 24 horas foi preparado para a conta administrativa configurada; **o titular ainda precisa confirmar o autenticador no primeiro acesso**. Nenhuma chave/código foi confirmado pela automação.
- [x] 85 unitários, 94 integração PostgreSQL 16 e interface sintética computador/celular aprovados. Publicadas somente as imagens do painel e da API de integrações; outros 23 containers preservados, hashes financeiros/itens históricos iguais e cinco portais HTTP 200. Backup prévio `backup-20261114T132727Z-4yq6pf` com checksums conferidos no servidor. Sem migrations; API ganhou apenas permissão adicional para ativar o convite já existente, sem alterar seu segredo. Evidência: `docs/validacao-console-integracoes.json`.
- [ ] **Envios de webhooks permanecem desativados**, como solicitado. Nenhum consumidor real ou destino criado; autenticação forte e concessões continuam obrigatórias. A ativação do console não conclui a homologação de um consumidor nem R11/R22/R29. Worker local desativado. O estado atual substitui os registros anteriores de console desativado.

## Carga histórica concluída nas 15 filiais — 14/11/2026

- [x] Consultadas as 1.096 datas de 2023–2025 de cada uma das 15 filiais, na ordem solicitada. Conclusão em 14/11 às 00h29 de São Paulo; 138.543 operações e 3.591 eventos de cancelamento processados. Contagens por filial no banco iguais ao progresso persistido. Quatro filiais sem operações no retorno desse período, sem presumir ausência fora dele.
- [x] Conferência às 09h32 de São Paulo: os 30 checkpoints regulares de vendas/cancelamentos alcançaram 14/11/2026, fila de projeções vazia, API/banco saudáveis e seis endereços HTTPS com HTTP 200. O serviço complementar terminou com saída zero e permanece parado; coletor regular ativo, local desativado, outros 19 containers preservados.
- [ ] Permanecem 19 cadastros de cliente, 14 composições de parcelas e 50 notas fiscais divergentes pendentes, sem impedir a carga das vendas. Versões fiscais preservadas, sem escolha automática; nenhuma conciliação forçada. Homologações R11/R22/R29 e demais pendências comerciais continuam separadas. Console/webhooks não ativados.

Evidência final: [validação da carga histórica](docs/validacao-carga-historica-2023.json). Este resultado substitui o progresso parcial registrado em 13/11 abaixo.

## Histórico desde 2023 em carga sequencial — 13/11/2026

- [x] Rotina complementar publicada na HostGator para 01/01/2023–31/12/2025, começando por ITUPEVA e seguindo a ordem cadastrada, uma filial inteira por vez. O coletor regular continua cobrindo 2026 até o dia atual; checkpoints atuais preservados. Janelas diárias, retomada persistente, proteção contra identidade em outra data e cancelamento anterior à operação, origem `historica` e espera pela fila de projeções.
- [x] Backup prévio `backup-20261113T213043Z-NEJ5qh` completo e com checksums conferidos no servidor. Serviço isolado de 512 MiB/0,5 CPU; outros 19 containers preservados. 85 testes unitários e 13 testes de integração PostgreSQL 16 aprovados. Cadastro de cliente e parcelas inválidos na origem ficam pendentes somente na carga histórica, sem criar identidade, arredondar parcelas ou dispensar validações de cabeçalho/itens; comportamento regular preservado.
- [ ] **Carga em andamento, não concluída:** histórico de ITUPEVA de 2023–2025 concluído, com 27.979 operações e 627 cancelamentos; cobertura regular de 2026 confirmada. Nove cadastros de cliente e quatro composições de parcelas ficaram pendentes. AERO-009 também concluiu o histórico; AERO-010 avançou até janeiro de 2024 na conferência de 13/11 às 21h33 de São Paulo. As demais aguardam sua vez. Por escolha expressa, duplicidades que diferem somente na nota fiscal serão carregadas com nota pendente e versões preservadas; diferenças comerciais continuam bloqueantes. Conferir o estado privado e os erros antes de afirmar cobertura integral; identidade de clientes, conciliação, R11/R22/R29 e homologação das demais filiais permanecem separados. Worker local desativado; webhooks e console continuam desativados.

Operação: [carga histórica](docs/CARGA_HISTORICA_VENDAS.md). Evidência inicial: [validação da carga](docs/validacao-carga-historica-2023.json).

## Manual interno para integrações — 13/11/2026

- [x] Aba **Manual** no console administrativo de integrações, com dez etapas: identidades, preparação, cadastro, escopos/filiais, chave pública, OAuth, criação de webhook pela API, teste/ativação, manutenção e diagnóstico. Índice por etapa, tabelas e exemplos copiáveis; conteúdo alinhado aos formulários e ações existentes.
- [x] Conteúdo servido exclusivamente por `GET /admin/integracoes/manual`, após operador habilitado e MFA válido. Testados bloqueio sem confirmação forte, expiração, token de máquina e console desativado. Manual fora da documentação pública e dos assets de login.
- [x] 80 testes unitários, 16 testes de integração em PostgreSQL 16 descartável e interface sintética em 1440/390 px aprovados. Publicada a imagem `manual-20261113` somente na API de integrações; outros 18 containers, Nginx, documentação pública e cinco portais preservados. Sem migration ou cadastro de consumidor. Evidência: [manual das integrações](docs/validacao-manual-integracoes.json).
- [ ] **Console e entregas continuam desativados em produção.** O manual está preparado na imagem e será acessível pela aba após habilitação operacional privada do console e matrícula do operador com MFA. Não existe papel global SuperAdmin nesta entrega. Backup anterior à atualização `backup-20261113T195149Z-DtgyDG` verificado no servidor; a tentativa imediata de conferir a nova cópia no MacBook Home não foi concluída. Cópias externas anteriores e a coleta agendada foram preservadas; confirmar a coleta do novo backup e diagnosticar a falha da conferência externa.

## Documentação pública da API revisada — 13/11/2026

- [x] Guia público reescrito para integradores em seis seções, com descrições técnicas diretas, exemplos fictícios e sem nomes pessoais, gestão de usuários, regras de SuperAdmin ou regras internas do ERP. OpenAPI e dicionário sem mapeamentos de tabelas, históricos de publicação ou metadados internos. As 21 operações, 51 esquemas, 277 campos, escopos e formatos das respostas foram preservados por comparação estrutural.
- [x] Publicação limitada aos 25 arquivos do manifesto `config/documentacao-integracoes-publica.json`. Guias de administração, implementação e operação, README de deploy e relatório da migração retornam 404, inclusive por acesso direto. Fontes internas preservadas fora da raiz servida; revisão pública própria e snippet Nginx com caminhos exatos.
- [x] OpenAPI, 11 exemplos JSON, JWT/HMAC, links, busca, cópia e layout computador/celular aprovados. Conteúdo HTTPS igual à fonte, Nginx válido, 19 containers e outros vhosts preservados; cinco portais HTTP 200 e consulta sem token HTTP 401. Sem migrations, reinício de containers, alteração de banco ou ativação de webhooks. Evidência: [revisão pública](docs/validacao-revisao-api-publica.json).

## API externa publicada para uso futuro — 13/11/2026

- [x] **API/OAuth e documentação publicados na HostGator:** https://api-varejo.aeropostale.joinnetwork.com.br/docs/integracoes/ . Migration 019 aplicada após backup, preservando por hash vendas, itens, cancelamentos e checkpoints. Worker de projeções ativo; carga inicial de **94.829 recursos** concluída (31.307 vendas, 15 filiais, 19.968 vínculos de produtos e 43.539 estoques).
- [x] HTTPS específico, renovação simulada, login do painel e suas 15 filiais, OAuth/consultas/permissões e revogação verificados. Credenciais temporárias de validação revogadas; **zero consumidores reais ativos, tokens, inscrições e entregas** na conferência final. Painel/coletor atualizados; PostgreSQL e outros 14 containers da HostGator preservados. Quatro portais anteriores e o piloto responderam 200.
- [x] LOGINs de menor privilégio e CONNECT somente no banco correspondente. API/worker não alteram dados comerciais; rede permite apenas PostgreSQL enquanto não há consumidor. Política persistente, limites de 256 MiB/0,5 CPU por serviço adicional e chave cifradora com cópia protegida externa. Sharp atualizado para 0.35.5; 80 unitários, 92 integração em PostgreSQL 17 descartável e contrato/documentação aprovados.
- [x] Backup `backup-20261113T100337Z-WiY71c` restaurado em PostgreSQL 17 sem rede, incluindo migration 019 e decifragem de uma projeção com a chave preservada, sem exibir dados. Cópia no MacBook Home com checksums conferidos; timers de backup/renovação ativos, retenção anterior preservada.
- [ ] **Por decisão de Maylon, sistema consumidor ainda não definido.** Console e entregas de webhooks desativados. Quando houver sistema: aprovar responsável, finalidade, escopos/filiais e chave pública; matricular operador com MFA, configurar destino/egress se houver webhook e homologar consulta/carga/revogação/entrega. R31 continua em andamento até esse aceite; não conclui R11/R22/R29/SaaS. R30 permanece pausada separadamente.

Evidência: [publicação das integrações](docs/validacao-publicacao-integracoes-hostgator.json). [Operação e provisionamento](docs/integracoes/operacao.md). Este estado prevalece sobre a recuperação inicial e os históricos abaixo.

## Piloto recuperado na HostGator — 13/11/2026

- [x] **Produção em https://aeropostale.joinnetwork.com.br**, agora na HostGator (`Hostgator`, `143.95.219.212:22022`, `/opt/aeropostale-varejo`). Maylon alterou o registro A e confirmou o desligamento da VPS antiga pelo console. Worker remoto ativo; local continua com `SYNC_ENABLED=false`.
- [x] Restaurado o backup externo `backup-20261112T033238Z-S86XWx` (12/11 às 00h32 de São Paulo), primeiro em PostgreSQL 17 descartável e depois no volume próprio do projeto. Contagens iguais: 8 usuários, 31.260 operações, 72.745 itens, 1.149 cancelamentos e 30 checkpoints. Hashes comerciais/checkpoints preservados antes de retomar a sincronização. Recuperação limitada ao conteúdo desse backup; alterações manuais posteriores não estão garantidas.
- [x] Versão estável `c1c1eb2`, com nota fiscal e migrations até 018. HTTPS, login, 15 filiais, indicadores, ranking, vendas, detalhe, bloqueios 401/403 e encerramento de sessão aprovados pelo DNS público. Certbot passou por renovação simulada e real e usa webroot com timer ativo. **R31/migration 019 não foram publicadas.**
- [x] API e PostgreSQL saudáveis, worker sem reinícios. Primeira rodada de vendas/cancelamentos concluída nas 15 filiais, sem erro nesses recursos. Estoque teve esperas excedidas e duas consultas concluídas na amostra; complementos/identidade mantêm pendências de validação, sem forçar conciliação. Os 14 containers existentes da HostGator foram preservados (13 ativos e um parado); quatro portais existentes responderam HTTP 200. Cerca de 154 GiB livres em disco e 5,9 GiB de memória disponível na conferência final, sem constituir teste de carga.
- [x] Backup diário na HostGator e coleta horária no MacBook Home retomados, com chave restrita sem shell, identidade SSH conferida e cron anterior preservado. Novo backup `backup-20261113T035422Z-4TFW7A` copiado e validado no Mac. Retenção: 5 dias na origem após confirmação externa e 90 dias no Mac.
- [ ] **Envio diário de relatórios (R30) pausado:** configuração privada e recibos por arquivo não fazem parte dos dumps dos bancos; recuperar/conferir esses arquivos antes de reativar o timer. Nenhum relatório foi enviado na migração. R11/R22/R29, demais homologações e SaaS permanecem separados. Locaweb, discos e snapshots preservados; nenhum reparo/restauração do snapshot executado.

Evidência: [validação da migração](docs/validacao-migracao-hostgator.json). Operação atual: [deploy/README.md](deploy/README.md). Este estado prevalece sobre os registros históricos abaixo.

Na etapa inicial da recuperação, a API externa ainda não estava publicada. A publicação posterior, seu escopo e as pendências estão registrados acima.

## Histórico: capacidade da HostGator para recuperar o piloto — 12/11/2026

- [x] A pedido de Maylon, interrompida a tentativa de recuperação pela Locaweb e analisada a HostGator somente por leitura: Ubuntu 22.04, 4 vCPUs, 7,8 GiB de RAM (6,1 GiB disponíveis) e raiz de 196 GiB com aproximadamente 155 GiB livres. Os 13 containers ativos e o Nginx existentes foram preservados; Docker/Compose disponíveis, configuração atual do Nginx válida e portas 3100/55432 livres na consulta.
- [x] **Há capacidade para receber o Aeropostale Varejo**, sem ampliar o plano na condição observada. Referência anterior: cerca de 310 MiB de RAM nos três containers e banco tenant de 126 MB. Reservas propostas de 20 GiB em disco e 2 GiB de RAM são margens de planejamento, não consumo medido nem teste de carga. Evidência: `docs/validacao-capacidade-hostgator.json`.
- [ ] **Migração ainda não executada:** restaurar e verificar o backup em PostgreSQL 17 isolado, preparar projeto/credenciais/vhost próprios e validar dados, API, HTTPS e backup externo antes da troca de DNS. Preservar os portais já existentes, manter worker local desativado e impedir sincronizações simultâneas em bancos separados. R31/migration 019 e homologações comerciais continuam pendentes.
- [ ] **Incidente anterior permanece sem recuperação confirmada:** último diagnóstico da Locaweb encontrou LVM ativo, mas raiz sem sistema de arquivos identificado e montagem somente leitura malsucedida; montagem do Rescue pelo painel retornou erro 500 em duas tentativas. Snapshot anterior disponível, sem confirmação de abrangência dos dois discos; nenhuma restauração ou reparo foi executado. MacBook Home acessível, com 873 GiB livres e 95 backups do Aeropostale; quatro mais recentes com checksums válidos, incluindo `backup-20261112T033238Z-S86XWx`. Imagens completas dos discos ainda não copiadas. Estes backups são dos dois bancos do Aeropostale, não dos outros serviços da VPS.

## Backup e reinicialização da VPS — 11/11/2026

- [x] Backup atualizado dos dois bancos, `backup-20261112T004339Z-u1FTI2`, com leitura estrutural aprovada, checksums no servidor e cópia privada fora da VPS conferida. Dumps e capturas permanecem fora do Git; não foi feita nova restauração integral deste backup.
- [x] Snapshot `pre-upgrade-disco-20261111` disponível, conferido no painel da Locaweb; snapshot anterior preservado. Reinício por SSH concluído e, após o disco permanecer igual, reinício pelo provedor com encerramento controlado dos 16 containers e sincronização do disco. Novos boots confirmados.
- [x] Os 16 containers anteriores retomados; cinco healthchecks configurados saudáveis, mesmos IDs/imagens/montagens e container anteriormente inativo preservado. Nginx, Docker, API/PostgreSQL, coletor remoto e timers de backup/relatórios ativos; HTTPS público com HTTP 200. Worker local continua desativado. Não representa homologação dos fluxos comerciais dos demais serviços.
- [ ] **Ampliação ainda pendente na hospedagem:** adicional de disco aparece ativo na Central, mas o Linux continua vendo dois discos de 10 GiB, raiz de 19G com 1,5G livres (92%) e LVM sem espaço livre, mesmo após os dois reinícios. Nenhuma partição/LVM/filesystem alterado. Aguardar apresentação da capacidade física antes de estender o volume; publicação da R31 continua pendente.

Evidência: `docs/validacao-reinicio-vps.json`. Snapshot complementa a cópia externa e não a substitui.

## API externa e webhooks implementados — 11/11/2026

- [x] **GitHub confirmado:** implementação registrada no commit `62891ea` e enviada ao remoto configurado; [workflow de validação aprovado](https://github.com/Maylon-santos/varejo_joinnetwork/actions/runs/43126674181) com PostgreSQL 17 descartável e Chromium. Código publicado no GitHub não ativa produção.

- [x] **Retomada e preparação da publicação — 11/11:** repetidos 80 unitários, 92 integração em PostgreSQL descartável, 19 respostas OpenAPI, console e portal em computador/celular; sintaxe e revisão do escopo aprovadas. Consulta SSH somente leitura confirmou DNS no resolvedor do servidor, painel/banco saudáveis e coletor remoto ativo.
- [ ] **Infraestrutura antes de ativar:** raiz em 92% de uso, 1,6 GB livres e certificado específico ausente. Maylon escolheu ampliar o disco e preservar imagens de retorno; nenhuma limpeza autorizada. Os dois discos de 10 GiB estão alocados no LVM, sem espaço livre no grupo; a ampliação depende da hospedagem. Reserva para projeções/retenção/backups, carga real e egress ainda precisam de validação. Migration 019 e serviços externos não ativados; timers preservados. Evidência: `docs/validacao-preparacao-integracoes.json`.

- [x] **R31 — implementação em ambiente isolado:** 21 operações para OAuth, vendas/itens/pagamentos, filiais, produtos/variações, estoque, alterações e webhooks. Credenciais de máquina separadas do painel, RS256/private_key_jwt, jti atômico, tokens por hash, escopos/filiais/ambientes e revogação.
- [x] Migration aditiva 019, captura transacional, projeções cifradas/revisões por conteúdo, snapshots assinados de 30 minutos, log de 30 dias e outbox recuperável. Worker separado, HMAC/rotação, idempotência, teste antes de ativar, retries/replay, circuito e proteção SSRF com DNS validado/IP fixado. Pools, cotas e concorrência próprios.
- [x] Console delegado do tenant com habilitação explícita e MFA/TOTP, cadastro de clientes/chaves públicas, concessões/revogação, ações de webhook auditadas, acessos, entregas e p50/p95/p99 reais. Admin não vira SuperAdmin global. Papéis PostgreSQL separados impedem alterações comerciais; identidade central usa grupo restrito ao login/sessões.
- [x] 80 testes unitários, 92 de integração em PostgreSQL 16 isolado, 19 respostas contra OpenAPI e Chrome em 1440/390 px aprovados. Inclui concorrência de captura, grant/cursor emprestado, revogação, BigInt, saldo negativo/ausente, retry/replay, MFA e permissões SQL. Evidência: `docs/validacao-implementacao-integracoes.json`.
- [x] Portal atualizado para nove capítulos, 51 schemas e 277 campos, com [operação e ativação](docs/integracoes/operacao.md). Serviços opt-in, vhost adicional, backup de dados cifrados e workflow de validação GitHub preparados. Deploy continua via SSH; push não publica produção.
- [ ] **R31 continua em andamento:** publicação do domínio confirmado `api-varejo.aeropostale.joinnetwork.com.br`, DNS/TLS/egress, capacidade/carga real, provisionamento de operador/cliente/destino e homologação com consumidor. Nenhuma credencial real ou webhook criado; produção e coletor local não alterados. SuperAdmin global/exportação de auditoria são evoluções. R11/R22/R29/SaaS permanecem separados.

## Nota fiscal nos detalhes da venda — 11/11/2026

- [x] Quatro campos confirmados na LISTAVENDAS e implementados em **Nota fiscal** nos detalhes: número da nota, modelo, IDNFE e status original do ERP. Identificadores textuais preservados; status nulo separado de histórico aguardando importação.
- [x] Importação/reprocessamento e preenchimento gradual do histórico preparados, sem migration. Carga exclusivamente fiscal preserva pagamentos, frete/cortesia existentes, valores, peças, itens, conciliação, cancelamentos e checkpoints; divergências bloqueiam a atualização.
- [x] 74 testes unitários, 76 de integração em PostgreSQL 16 isolado e navegador sintético em 1280/390 px aprovados. Regressão de cortesia zero verificada. Evidências: `docs/validacao-fonte-nota-fiscal.json`, `docs/validacao-nota-fiscal.json` e `docs/validacao-nota-fiscal-ui.json`.
- [x] Publicado e validado em **11/11/2026**, backup `backup-20261111T122541Z-Gpm2lu` e imagens de retorno preservadas. Saúde, login, 15 filiais, conteúdo fiscal e computador/celular conferidos. Hashes de vendas, itens, cancelamentos e checkpoints iguais na troca; amostra fiscal preservou também pagamentos, frete/cortesia e conciliação. Worker remoto retomado e local desativado; outros serviços e timer Talk preservados. Evidência: `docs/validacao-nota-fiscal-producao.json`.
- [ ] Preenchimento completo do histórico continua gradual: 358 de 31.192 operações na conferência posterior; retentativas por validação de cliente/itens registradas na evidência, sem forçar gravação. Status nulo permanece sem interpretação fiscal. Falha da última execução diária de relatórios já existia antes da publicação; timer ativo preservado, sem disparar novos envios.

Uso e operação: [Nota fiscal na venda](docs/NOTA_FISCAL_VENDA.md).

## Classificação pelo cadastro e recarga do estoque — 31/10/2026

- [x] `CONSULTAPRODUTOS` passou a retornar `tipo_prod`, confirmado em consulta ao ERP. Implementado o vínculo por ID interno do produto: tipo cadastral principal, tipo do saldo como alternativa e ausência explícita quando ambos não informados. Todas as variações usam a mesma classificação; filtros/total/paginação coerentes e tipo visível nos detalhes.
- [x] Migration aditiva 018 e rotina de recarga completa/classificação por produto preparadas, com lock, lotes sequenciais e hashes das vendas/itens/cancelamentos/checkpoints. 73 testes unitários, 74 de integração e navegador sintético computador/celular aprovados.
- [x] Publicado e reprocessado em **01/11**: recarga completa das **15 filiais**, 7.337 produtos consultados e 7.301 cadastros atualizados. **38.558 SKUs AC entre 38.606 presentes**; em ITUPEVA, **4.256 AC e 19 sem tipo**. Backup `backup-20261101T125720Z-scBjC3`, migration 018 e imagens anteriores preservadas. Vendas/itens/cancelamentos/checkpoints iguais por hash, API saudável, worker remoto e timer Talk ativos; local desativado.
- [ ] **48 SKUs / 36 produtos** continuam sem cadastro pelo ID na API. Conferência por código: 33 sem retorno e 3 retornando outro ID; nenhuma identidade trocada ou classificação presumida. Evidência: `docs/validacao-tipo-cadastro-producao.json`.

Regra e comando: [Tipo pelo cadastro](docs/TIPO_PRODUTO_CADASTRO.md). Não representa homologação das demais pendências da R19/R22/R11.

## Todas as pendências reprocessadas — 31/10/2026

- [x] Pedido expresso de Maylon: reprocessar todas as pendências. Levantamento inicial com 3.462; 228 resolvidas pelo preenchimento automático antes de iniciar. Lote congelado nas **3.234 vendas S ativas pendentes** das 15 filiais autorizadas, mantendo erros ERP já aceitos separados.
- [x] **3.234 vendas com reprocessamento concluído; 2.390 conciliadas.** Uma falha inicial de validação de cliente foi superada com consulta isolada por código da operação, mantendo a mesma validação. 3.235 tentativas auditadas, nenhuma falha técnica ou pedido ativo ao terminar. ERP consultado sequencialmente, com resposta por dia/filial reaproveitada (718 consultas no lote principal).
- [x] Rotina administrativa existente, responsável Admin e snapshots antes/depois; 40 cabeçalhos atualizados conforme retorno ERP. Vendas fora dos lotes, cancelamentos e checkpoints preservados em ambas as execuções. Backups `backup-20261031T221053Z-Lc45fa` e `backup-20261031T221804Z-g2Ud46`. API saudável, worker remoto retomado, local desativado e timer Talk preservado. Nenhuma regra financeira alterada.
- [ ] **844 continuam pendentes no retorno atual:** 15 diferenças de quantidade e 829 com cortesia numérica não zerada, cuja composição depende da R22. Reprocessamento não força conciliação nem homologa os totais da R11.

Evidência agregada: `docs/validacao-reprocessamento-lote.json`. Plano, recibos e detalhes das vendas permanecem nos artifacts privados, fora do Git.

## Cortesia zero e campos de conferência — 31/10/2026

- [x] Cortesia zero explícita não aciona regra pendente. Quantidades, valor, ajuste e tolerância de dois centavos continuam verificados; frete/cortesia não zerados ou formatos não confirmados continuam pendentes.
- [x] Detalhes incluem Frete e Cortesia, distinguindo zero, resposta nula e histórico aguardando importação. Campos persistidos nos complementos, sem migration. Preenchimento gradual conserva pagamentos, itens, totais e checkpoints e rejeita cabeçalho divergente.
- [x] 72 testes unitários, 73 de integração PostgreSQL e navegador sintético em 1280/390 px aprovados. [Regra e operação](docs/FRETE_CORTESIA.md); evidência `docs/validacao-cortesia-ui.json`.
- [x] API/worker publicados com backup `backup-20261031T220134Z-4D11RO` e imagens de retorno preservadas. Venda indicada conciliada, fora das pendências e com campos visíveis; comparação com snapshot anterior confirmou valores, peças e itens preservados. Hashes comerciais/cancelamentos/checkpoints iguais na publicação; API saudável, worker remoto e timer Talk ativos, local desativado. Evidência: `docs/validacao-cortesia-producao.json`. R22 continua aberta para composições não zeradas, bruto/líquido e devoluções.

## Exportações CSV, layout ajustado e envio diário — 31/10/2026

- [x] Amostra **01 a 20/10/2026** e histórico **01/01 a 30/10/2026**, após substituição de 2025 por 2026. Seis CSVs iniciais e dois de vendas por cupom ajustados aceitos pela API Talk, exclusivamente ao WhatsApp administrativo autorizado; aceite não comprova entrega/leitura.
- [x] **Vendas por cupom:** uma linha por operação, exatamente `data;empresa;canal;DESCRICAO;TIPO_OPERACAO;VALOR_FINAL;QTDE`. Empresa = código - Fantasia, canal de loja física, descrição dos dez eventos confirmada no ERP e valor com vírgula. AERO-MKTP excluída somente dos CSVs: **14 filiais exportáveis**, sem mudar painel/sincronização. Meia-noite é convenção do layout, sem afirmar hora real.
- [x] **R30 — rotina ativa às 08h de São Paulo pela Talk**, do primeiro dia do mês anterior até ontem, conforme confirmação. Primeira janela 01/09–30/10 aceita; repetição sem novos envios. Próxima execução conferida: **01/11 às 08h**. Configuração privada, serviço isolado, lock e recibos por arquivo. Backup `backup-20261031T213658Z-zzmj4o`; API saudável, banco/worker remoto preservados e worker local desativado.
- [x] Totais, peças, campos e checksums verificados; 70 testes unitários Node, um teste PostgreSQL da exportação e três SMTP simulados aprovados. Geração final no servidor: sete colunas, 4.990 operações na janela e 14 filiais.
- [ ] Devoluções/bruto/líquido continuam na R22 e homologação comercial na R11. Consolidado/cadastro preservam dimensões sem mapeamento. Nenhuma regra financeira ou venda alterada.

Uso: [Exportações CSV](docs/EXPORTACAO_CSV.md). Evidência: `docs/validacao-exportacao-csv.json`. Arquivos e recibos em `artifacts/exportacoes-csv/`, fora do Git.

## Clareza da conferência — 19/10/2026

- [x] Detalhes apresentam comparação de peças, soma de preços × quantidades, ajuste, valor do cabeçalho e diferença com tolerância de R$ 0,02. Dados ausentes não são presumidos como zero.
- [x] Motivo e orientação por situação; regra pendente identificada como frete/cortesia ainda não homologados, mesmo quando os números coincidem. Reprocessamento sem alteração não garante resolução. Nenhuma regra financeira ou dado importado alterado.
- [x] Validação: 62 testes unitários e sintaxe aprovados; Chrome em 1280 e 390 px com dados sintéticos, comparação de 2 peças/R$ 369,98/diferença zero e ausência de transbordamento.
- [x] Publicado no piloto em 19/10/2026, backup `backup-20261019T180222Z-Zx25Ne`. API saudável; banco e worker remoto preservados. Chrome público validou assets idênticos, login, detalhes, comparação, desktop/celular sem transbordamento ou erros JS. Evidência: `docs/validacao-conferencia-clareza.json`. R22 e homologação ERP permanecem pendentes.


## Vendas por hora — preparação em 28/09/2026

- [x] Pedido registrado como **R29**, com proposta para Visão geral e Visão das filiais: 24 faixas, valor, quantidade de vendas e peças, acumulados no período e respeitando permissões.
- [x] Fonte conferida: nas 21 operações de ITUPEVA de 27/09, `data` veio às 00:00 no horário de São Paulo; sem campo específico do horário de venda. O banco guarda somente o dia.
- [ ] **Dependência ERP:** incluir/confirmar o horário real na resposta da LISTAVENDAS. Proposto `hora_venda` em `HH:mm:ss`, horário de Brasília; aguardando confirmação de Maylon. Não usar meia-noite do campo data nem horário da importação como venda por hora.
- [ ] Persistência, carga dos horários do histórico, gráficos e validação pendentes. **Ainda não publicado.** Vendas sem horário deverão ter cobertura explícita e grupo separado.

[Planejamento e contrato proposto](docs/VENDAS_POR_HORA.md). [Evidência da consulta](docs/validacao-fonte-horarios.json).

## AERO-BAZAR habilitada — 23/09/2026

- [x] Maylon autorizou publicar somente a nova **AERO-BAZAR — BAZAR AERO COMPANY LTDA**, ID `30098803`, deixando a conferência das demais para depois.
- [x] Cadastro confirmado na API ERP e acrescentado ao escopo em `config/piloto.json`. Agora são **15 filiais**. As 14 anteriores foram preservadas; a ordem da nova filial é a última da rodada.
- [x] API/worker publicados com backup `backup-20260923T211529Z-5HlZ1y`. Releitura cadastral recebeu 15 filiais e gravou apenas a nova. API/banco saudáveis, worker remoto ativo.
- [x] Verificação pública: código/Fantasia no seletor Admin, indicadores disponíveis, inclusão no consolidado e bloqueio de filial não autorizada. Seis testes de cadastro/ordenação aprovados. Nenhum vínculo de usuário ou meta criado por inferência.
- [x] **R28 — carga inicial concluída em 23/09 às 22h58 de Brasília:** Maylon confirmou início das vendas em **20/09/2026**. A carga estava percorrendo meses sem vendas; foi executada a importação direcionada de 20/09 a 23/09 usando as rotinas existentes, sem avançar checkpoint sem consultar o dia. ERP retornou 26 operações e 16 eventos de cancelamento; 15 vendas ativas após aplicação dos cancelamentos. Checkpoints de vendas/cancelamentos em 23/09; leitura pública confirmou cobertura e totais. API/banco saudáveis e worker automático retomado. Hashes das operações, itens, cancelamentos e checkpoints das demais filiais preservados. Backup `backup-20260924T015804Z-tQFhcd`; evidência `docs/validacao-carga-bazar.json`. A rotina contínua segue do checkpoint atual; nenhuma data global de importação foi alterada.

Evidência: `docs/validacao-aero-bazar.json`. A descoberta de cadastro no ERP continua separada da habilitação no painel; novas filiais não são autorizadas automaticamente. Conferência das outras filiais adiada a pedido de Maylon.

## Visão das filiais e metas mensais — 20/09/2026

- [x] Novo dashboard **Visão das filiais**, com período independente, valor de vendas, peças, quantidade de vendas, ranking, participação, total, pendências e cobertura por filial. Inclui filiais sem vendas.
- [x] Restrito a **Admin, Diretoria e Supervisão**, com validação na API. Admin acessa as 14 filiais autorizadas; Diretoria/Supervisão consultam e editam somente vínculos explícitos, mesmo se outros recursos permitirem todas as filiais. Gerentes/Vendas bloqueados.
- [x] Cadastro mensal de metas pelos três cargos, com filial, competência e valor; edição/remoção com versão, auditoria e proteção contra concorrência. Acompanhamento do mês inteiro separado do período do ranking, percentual e valor faltante. Filiais sem meta não entram no atingimento conjunto.
- [x] **Setembro/2026: nove metas cadastradas, total R$ 1.490.000,00**, conforme imagem e autorização. OUTLET 729 vinculado a **AERO-019**; TIVOLI a **AERO-009**, por confirmação expressa. AERO-009 conserva Fantasia **AERO - SBDE** do ERP. As cinco filiais não listadas na imagem ficam sem meta, sem inferir zero.
- [x] 62 testes unitários e 70 de integração; computador/celular com dados sintéticos, cargos, filial atribuída, edição e limpeza de sessão aprovados. Leitura pública comparou os resultados de **19/09/2026** com os indicadores individuais das 14 filiais, preservando os totais.
- [x] API publicada com backup `backup-20260921T001032Z-tCu61y`, migrations central 007/tenant 017 e worker remoto retomado. Nove metas verificadas após gravação; nenhum cadastro anterior sobrescrito. Nenhuma venda alterada por esta entrega.
- [ ] **R22:** identificar os eventos de devolução e homologar a composição bruto/líquido antes de reproduzir essas colunas do relatório ERP. Hoje o consolidado usa o mesmo valor de vendas da Visão geral; entradas não são presumidas como devoluções.
- [ ] **R11:** conferência mensal/anual com o ERP permanece pendente; comparação entre telas do painel não substitui esse aceite.

Manual: [Visão das filiais e metas](docs/CONSOLIDADO_METAS.md). Evidências: `docs/validacao-consolidado-ui.json`, `docs/validacao-consolidado-producao.json` e `docs/validacao-cadastro-metas.json`. Plano de carga e capturas ficam em `artifacts/deploy`, fora do Git.

## Reprocessamento Admin e tolerância de dois centavos — 20/09/2026

- [x] **Conferência → Reprocessar venda**, exclusivo Admin, também nos detalhes. Confirmação, fila persistida, atualização automática do resultado e apresentação em cards no celular. Filtro padrão reúne todas as pendências; erros ERP anteriormente aceitos continuam no filtro específico.
- [x] Worker consulta o dia/filial no ERP e grava somente a operação selecionada. Guarda responsável e versões anterior/posterior; mantém cancelamentos, valores recebidos e cursores. Falhas preservam dados anteriores; pedido interrompido pode ser retomado.
- [x] Maylon autorizou tolerância de **até R$ 0,02 por venda**, em ambos os sentidos. Diferenças maiores, de quantidade, dados incompletos e composição não homologada permanecem pendentes. Nenhum arredondamento dos valores importados.
- [x] Migration 016 reclassificou **145 vendas** existentes; comparação de hashes comprovou preservação dos campos comerciais, itens, checkpoints e cancelamentos. Migration 015 criou a fila/auditoria administrativa. Backup final: `backup-20260920T122853Z-a3R3Nm`.
- [x] 62 testes unitários e 66 de integração aprovados. Reprocessamento completo testado com ERP sintético; leitura pública verifica botão, status e celular sem reprocessar vendas reais. API/PostgreSQL saudáveis, worker remoto retomado e local desativado.
- [ ] Maylon selecionar e reprocessar as vendas corrigidas no ERP; resolução depende da versão devolvida pela API. Não foi disparado reprocessamento em massa. Recargas de estoque continuam automáticas; conferência mensal/anual R11 permanece pendente.

Uso: [Reprocessar vendas](docs/REPROCESSAR_VENDAS.md). Evidências: `docs/validacao-reprocessamento-ui.json`, `docs/validacao-reprocessamento-producao.json`, `docs/validacao-tolerancia.json`.

## Recarga completa priorizando AERO-023 — 19/09/2026

- [x] Pedido de Maylon: agendar todas as filiais para carga completa, começando por **AERO-023 — Ibirapuera (30098802)**.
- [x] Rotina executada como tarefa independente no servidor (`aeropostale-recarga-estoque-20260919`), com backup `backup-20260919T233559Z-BtobA2`, worker contínuo pausado durante a execução e retomada automática ao finalizar. API disponível.
- [x] Ordem: AERO-023 → ITUPEVA → AERO-009 → AERO-010 → AERO-014 → AERO-015 → AERO-018 → AERO-019 → AERO-019-2 → AERO-020 → AERO-021 → AERO-022 → AERO-MKTP → BABIES-002.
- [x] Carga por SKU com cursor zero e maior cursor preservado. Falhas deixam a posição anterior e mantêm solicitação de carga completa para retentativa; não avançam para incremental como se a recarga tivesse terminado.
- [x] 61 testes unitários e seis testes de integração de estoque aprovados. Código da primeira filial validado contra o cadastro, sem alterar o escopo autorizado nem a ordem da sincronização de vendas.
- [x] Primeiro lote: dez filiais concluídas e quatro timeouts. Na retentativa automática, AERO-023 e ITUPEVA concluíram: **12 de 14** na última conferência; AERO-009/AERO-010 continuam agendadas. Hashes comerciais/checkpoints preservados e worker retomado. Maylon pediu deixar as retentativas rodando. Evidência: `docs/validacao-recarga-priorizada.json`.
- [ ] Conclusão das filiais em retentativa e cobertura de tipo_prod: conferir o relatório da execução; uma carga completa sem o campo no retorno não homologa a classificação AC. O enriquecimento do cadastro continua em lotes de cinco produtos.

Comando: `node scripts/sincronizar-estoques.mjs --completa --primeira=AERO-023`. Log privado no servidor: `/opt/aeropostale-varejo/artifacts/recargas/recarga-aero023-20260919.log`.


## Total de estoque, tipo de produto e fotos de funcionários — 19/09/2026

- [x] Card com soma do estoque da filial para o tipo escolhido, considerando todos os SKUs/páginas e incluindo saldos negativos. Busca e filtro de saldo não alteram esse total; saldos desconhecidos são sinalizados.
- [x] Filtro local **AC — Acabado** como padrão, com SE, MP, MC, Todos os tipos e Tipo não informado. `tipo_prod` é lido do **retorno** do ERP; a requisição padrão continua enviando somente `filial` e `trans_id`.
- [x] **Funcionários**, exclusivo para Admin: seleção de filial/vendedor, upload, substituição e remoção de foto. JPEG/PNG/WebP até 2 MB, validação e armazenamento no banco do tenant. Foto também exibida no ranking; leitura respeita filial e escopo próprio.
- [x] Foto fornecida cadastrada e conferida visualmente no vendedor indicado de **AERO-014 — Curitiba**. CPF/nascimento não foram adicionados ao cadastro; arquivo pessoal permanece fora do Git.
- [x] 59 testes unitários e 59 de integração; interface no computador/celular e consulta pública das 14 filiais aprovadas. Backup `backup-20260919T152713Z-yH6mHK`; migrations 013/014, API/worker e proxy publicados. API/PostgreSQL saudáveis; worker remoto ativo, local desativado.
- [ ] **Cobertura do tipo depende do retorno do ERP**: amostra da rota padrão trouxe quatro SKUs sem `tipo_prod`. Após publicação, 13 de 14 filiais concluíram releitura automática; uma estava em retentativa. Dos 34.434 SKUs presentes, nenhum tinha tipo preenchido na conferência final. Não homologar AC nem declarar concluída a separação dos materiais.
- [ ] Confirmar publicação do campo no ERP e repetir a carga completa para preencher registros antigos. Enquanto isso, AC mostra **Aguardando classificação**; **Todos os tipos** permite consultar o total e a posição salva. Campos ausentes não são inferidos a partir do nome do produto.

Evidências: `docs/validacao-tipo-fotos.json`, `docs/validacao-tipo-fotos-producao.json`, `docs/validacao-fotos-funcionarios-ui.json` e `docs/validacao-produtos-ui.json`. Uso: [Fotos dos funcionários](docs/FOTOS_FUNCIONARIOS.md). R23 concluída; R19 mantém a dependência de dados. A proposta anterior de trocar para CONSULTAESTOQUES foi substituída pela leitura do novo campo na rota padrão.


## Estoque em lista e pagamento no celular — 16/09/2026

- [x] Condições de pagamento da Visão geral organizadas dentro do card no celular, com identificação, vendas, valor, participação e total. Detalhe do pagamento com quebra de texto e contenção.
- [x] Produtos e estoque em lista compacta com miniatura, ampliação e **Ver detalhes** por SKU. Detalhes mostram classificação, cor, tamanho, código de barras e saldo quando autorizado. Indicadores por SKU conservam desconto e cobertura.
- [x] Fotos do catálogo usam referências de vendas autorizadas; isolamento por filial/vendedor e recurso de imagens preservados. Sem consulta ERP ao abrir.
- [x] Catálogo/resumos atuais excluem SKUs marcados ausentes em carga completa. Saldo nulo de SKU presente continua diferente de zero. Histórico de vendas e de estoque preservado.
- [x] 58 testes unitários e 57 de integração; navegador local e consulta pública das 14 filiais aprovados, incluindo card no celular e detalhes. API publicada com backup `backup-20260916T164223Z-z1nzOT`; worker existente continuou ativo.
- [ ] **Recarga e retirada dos materiais ainda não executadas**: a rota em uso continua `millenium_eco/produtos/saldodeestoque`, com `filial` e `trans_id`, **sem tipo_prod**. Testar `tipo_prod=AC` retornou HTTP 400: parâmetro não suportado.
- [x] Maylon confirmou os tipos: **AC acabado; SE serviço; MP matéria-prima; MC material de consumo**. A `CONSULTAESTOQUES` ajustada já exclui a bobina, mas não aceita `trans_id` de entrada e retorna somente SKU/saldo/datas.
- [ ] Ampliar a rota customizada conforme [contrato da nova origem](apis/estoque-custom.md), validar completo/incremental e executar nova carga das 14 filiais. O código de recarga `--completa` e enriquecimento apenas de produtos presentes foi preparado/testado localmente; ainda não implantado no worker. Materiais ainda presentes na posição anterior podem continuar aparecendo até essa recarga.

Evidências: `docs/validacao-estoque-lista-producao.json`, `docs/validacao-produtos-ui.json`, `docs/validacao-visao-geral-ui.json`, `docs/validacao-contrato-estoque-ajustado.json`. R19 mantém a pendência da recarga; R11 continua aguardando conferência mensal/anual.


## Ajustes publicados — filiais e ranking de produtos — 16/09/2026

- [x] Filtros exibem **COD_FILIAL - Fantasia**, com nomes recebidos do ERP nas 14 filiais. A identificação interna e o acesso por filial permanecem preservados.
- [x] Top 20 em **lista compacta**, com foto pequena ampliável, quantidade, vendas, valor e participação.
- [x] **Valor vendido é a ordenação padrão**; opção de quantidade recalcula os 20 primeiros entre todos os produtos do filtro. Cores e tamanhos continuam somados por produto. Participação acompanha a medida escolhida.
- [x] Botão **Ver detalhes** mostra variações vendidas, SKU, peças, vendas, subtotal, último preço/data e cadastro disponível; saldo atual somente com permissão de estoque. Paginação e escopo do vendedor aplicados no servidor, sem consulta ERP ao abrir.
- [x] 58 testes unitários e 55 de integração aprovados; interface desktop/celular, ordenações, detalhes e restrições verificadas com dados sintéticos. Consulta pública das 14 filiais aprovada, incluindo nomes, duas ordenações e totais dos detalhes.
- [x] Backup `backup-20260916T101111Z-CHKp1M`, migration tenant 012 e preenchimento cadastral concluídos. API e PostgreSQL saudáveis; worker remoto retomado. Worker local desativado.

Evidências: `docs/validacao-visao-geral-ui.json` e `docs/validacao-ranking-produtos-producao.json`. [Uso e regras](docs/INDICADORES_VISAO_GERAL.md). R19 mantém as pendências de dados anteriores; estes ajustes não homologam os totais mensais/anuais da R11.


## R19.2 publicada — indicadores na Visão geral — 16/09/2026

- [x] **Top 20 por produto**, somando tamanhos e cores e ordenando por peças, conforme Maylon. Fotos com ampliação, vendas distintas, subtotal e participação nas peças de todo o escopo autorizado.
- [x] Resumo mensal com peças, vendas e valor; condições de pagamento sem duplicar parcelas; participação dos vendedores calculada antes da paginação.
- [x] Saldo disponível **atual** por marca e categoria, com classificação ausente, saldos desconhecidos e negativos explícitos. Não representa estoque histórico do período.
- [x] Permissões por recurso e restrições de filial/vendedor preservadas. Consultas usam o banco local; somente as fotos acessam a hospedagem autorizada.
- [x] 57 testes unitários e 52 de integração, interface desktop/celular e consultas públicas nas 14 filiais aprovados. Totais mensais/condições conservam os indicadores; ordenação numérica do Top 20 e do relatório por SKU verificada.
- [x] Backup `backup-20260916T041612Z-bZdNfh`; publicação da API sem migrations. Worker permaneceu ativo.
- [ ] Fotos: na consulta anual de ITUPEVA, 7 carregaram e 13 URLs retornaram **404 na hospedagem**. Lista de produtos para correção na central pessoal (`pendencias/fotos-top20-itupeva.md`).
- [ ] Evento/devoluções: cadastro dos eventos, natureza/sinal e regras de vínculo e competência.
- [ ] Tipo de pagamento: identificação, estado e vínculo dos lançamentos; base temporal e tratamento de parcelas/estornos.
- [ ] Estoque inicial/entradas/saídas/final por marca e categoria: abertura histórica e movimentos completos, com base físico/disponível e classificações.
- [ ] Bruto/líquido e cobertura de cadastro/condições/fotos continuam pendentes. Conferência mensal/anual pelo usuário permanece na R11.

Acesse **Visão geral** e escolha filial/período; para o ano, use 01/01 até a data desejada. [Análise dos modelos e informações necessárias por indicador](docs/INDICADORES_VISAO_GERAL.md). Evidências em `docs/validacao-visao-geral*.json` e `docs/validacao-fotos-top20.json`.

R19 continua em andamento pelas pendências de dados acima; R19.2 está publicada. Kanban mantém **16 de 26 tarefas concluídas**.


## R19.1 publicada — produtos, estoque e desconto percentual — 16/09/2026

- [x] **Produtos e estoque**: catálogo por filial/SKU, busca, saldo atual, negativos sinalizados, posição desconhecida distinta de zero e data da sincronização. Consulta somente o banco local.
- [x] Estoque das **14 filiais** carregado: **34.704 registros filial/SKU**, com 7.034 produtos básicos. Cursor independente por filial; incremental automático observado sem erros, reconciliação diária e snapshots desde a implantação.
- [x] Produtos vendidos por período: peças, quantidade de vendas por SKU, subtotal dos itens e desconto médio informado, com cobertura. Vendas restrito ao próprio vendedor antes dos cálculos.
- [x] Maylon confirmou: desconto no item é percentual (`20` = `20%`); saldo já desconta reservas. Não reaplicar desconto nem subtrair reservas novamente. Detalhes exibem `%`.
- [x] Permissões de produtos e estoque separadas no gerenciador; somente Admin recebe ambas automaticamente. Indicadores exigem também acesso às movimentações.
- [x] 57 testes unitários, 48 de integração, desktop/celular e leitura pública das 14 filiais aprovados. Backup `backup-20260916T010501Z-TIZjib`; hashes de operações, itens e checkpoints preservados na carga.
- [x] API/PostgreSQL saudáveis e worker remoto ativo; worker local permanece desativado. Servidor com 3,6 GB livres (80% ocupado) e cerca de 2,4 GiB de memória disponível na conferência final.
- [ ] Classificação completa do catálogo: na fotografia de **16/09 às 00h42 de Brasília**, 1.292 de 7.034 produtos enriquecidos. Carga gradual continua; 18 cadastros retornaram ausência. Uma retentativa confirmou resposta vazia do ERP. Dados básicos/estoque preservados, sem inventar marca/coleção.
- [ ] R22: regras de bruto/líquido, frete, cortesia e devoluções; confirmação de percentual do item não define os ajustes do cabeçalho.
- [ ] R11: conferência mensal/anual por Maylon continua pendente. Publicação e importação não representam homologação.

Acesse **Produtos e estoque → Catálogo e estoque atual** ou **Produtos vendidos no período**. Outros cargos precisam de liberação em **Permissões**. [Regras, uso e limites](docs/PRODUTOS_ESTOQUE.md). Evidências: `docs/validacao-produtos.json`, `docs/validacao-produtos-ui.json` e `docs/validacao-produtos-producao.json`.

R19 permanece em andamento para cobertura da classificação e indicadores dependentes da R22; a primeira entrega operacional está publicada. O Kanban mantém **16 de 26 tarefas concluídas**.

## R16.2: relatórios e movimento intenso publicados — 15/09/2026

- [x] Relatórios por filial e período de até 31 dias, com resultados por vendedor/dia, conversão informada, motivos e histórico paginado.
- [x] Tempo médio ponderado pelos concluídos e disponibilidade reconstruída pelos eventos, excluindo abordagem, atendimento, pausa e ausência. Não mede espera do cliente.
- [x] Permissão **Consultar relatórios da fila** por cargo; somente Admin habilitado automaticamente. Vendas restrito ao próprio código antes de agregar/paginar.
- [x] Gestão ativa/desativa movimento intenso com motivo e histórico. Apenas a ordem é flexibilizada; continua um registro aberto por vendedor. Sair do modo preserva atendimentos em andamento.
- [x] 52 testes unitários, 45 de integração e interface desktop/celular aprovados. Fechamento com cinco abordagens revalidado; consultas públicas das 14 filiais aprovadas sem modificar jornadas reais.
- [x] Backup `backup-20260915T191333Z-nOtjtD`, migrations central 005/tenant 010 aplicadas; API e PostgreSQL saudáveis e worker remoto retomado.
- [x] Manual v1.1 atualizado em Markdown, HTML e PDF, com dez páginas.
- [ ] Correções gerenciais do histórico: proposta de corrigir com venda/sem venda com motivo, preservando horários; aguarda definição, em entrega separada.
- [ ] R16.3: associar atendimento à operação do ERP e confirmar venda.

Acesse **Lista da Vez → Relatórios da fila → Consultar relatório**. Para um dia, use a mesma data em De/Até. Na jornada aberta, use **Ativar movimento intenso** / **Encerrar movimento intenso**, com permissão de gestão. A loja do relatório é independente da loja da jornada.

R16 permanece em andamento; Kanban mantém **16 de 26 tarefas concluídas**. Evidências: `docs/validacao-fila-r162.json`, `docs/validacao-fila-relatorio-ui.json` e `docs/validacao-fila-relatorio-producao.json`.


## Manual de treinamento da fila — 15/09/2026

Manual de boas práticas para gerentes e vendedores, com abertura, atendimento, pausas, reservado, fechamento, dúvidas frequentes, exercícios de 35 minutos e ficha de treinamento.

- Fonte editável: [Manual da Lista da Vez](docs/MANUAL_FILA_ATENDIMENTO.md), também incorporado à central pessoal.
- [HTML navegável para consulta](output/html/manual-fila-atendimento.html) e [PDF para compartilhar ou imprimir](output/pdf/manual-fila-atendimento.pdf), com nove seções/páginas no PDF.
- Conteúdo conferido com a interface e as regras publicadas. PDF revisado visualmente; HTML verificado no computador e no celular, sem transbordamento horizontal ou erros JavaScript.

Para atualizar as versões, edite o Markdown e execute `python3 scripts/gerar-manual-fila.py` em um ambiente com `reportlab` instalado. O gerador usa Arial do macOS; em outros sistemas, informe fontes TTF com `--font` e `--font-bold`. Depois execute `python3 scripts/gerar-central.py`. Ao compartilhar o HTML junto com o PDF, preserve as pastas `html/` e `pdf/` para o link entre eles funcionar.

Esta entrega é documental. R16.2 (relatórios/movimento intenso) e R16.3 (vínculo com ERP) permanecem pendentes.

## Fechamento da fila: status esclarecidos — 15/09/2026

A captura enviada por Maylon mostrava cinco abordagens abertas, ainda sem início. “Não iniciado” era um botão de encerramento, mas podia ser confundido com um status já concluído. Abordagens abertas também impedem fechar a jornada.

- [x] Status distintos: **Em abordagem — aguardando início** e **Em atendimento**. Quem não pode consultar detalhes de outro vendedor continua vendo apenas “Ocupado”.
- [x] Ação renomeada para **Encerrar sem iniciar**, com motivo e preservação da prioridade.
- [x] Resumo conta abordagens e atendimentos pendentes. Fechar jornada orienta como resolver antes de oferecer confirmação; a proteção no servidor permanece.
- [x] Cenário de cinco abordagens reproduzido com dados sintéticos: encerramento individual com motivo e fechamento bem-sucedido, sem inventar início nem apagar registros. Pendências mistas e fluxo de vendedor também verificados.
- [x] Publicação somente da interface, com backup `backup-20260915T115312Z-mI1DDW` e API saudável. Worker permaneceu ativo; nenhuma jornada real foi encerrada pelo teste.

Orientação: em registros de teste sem atendimento, usar **Encerrar sem iniciar** em cada cartão, informar o motivo e então **Fechar jornada**. Evidência: `docs/validacao-fechamento-fila-ui.json`; verificação pública em `docs/validacao-fila-producao.json`. R16.2/R16.3 seguem pendentes.


## Lista da Vez publicada — R16.1 — 15/09/2026

- [x] Jornada por empresa/filial/dia, seleção de presentes e ordem inicial manual.
- [x] Abordagem, não iniciado com motivo e preservação da vez, início e conclusão com/sem venda informada.
- [x] Pausa retorna ao final; reservado preserva prioridade; um atendimento aberto por vendedor. Presença, ausência e chegada tardia registradas.
- [x] Fechamento bloqueado com atendimentos abertos; continuidade após meia-noite sem apagar registros. A nova jornada exige encerramento da anterior.
- [x] Transações, versão da fila, requisições idempotentes e eventos de auditoria. Permissões de consulta/operação/gestão no gerenciador por empresa; apenas Admin recebe acesso automaticamente.
- [x] 48 testes unitários e 40 de integração aprovados. Fluxo real de interface com dados sintéticos em desktop/celular; recarga e restrições de vendedor verificadas.
- [x] Backup `backup-20260915T045251Z-YmDxjA`, migrations aplicadas, API saudável e worker ativo. Menu/consulta pública verificados nas 14 filiais; nenhuma jornada real aberta pelos testes.
- [ ] R16.2: relatórios consolidados, movimento intenso e exceções gerenciais.
- [ ] R16.3: vincular atendimento à operação ERP. Venda informada ainda não equivale a venda confirmada.

Como usar: **Lista da Vez → loja/dia → adicionar presentes → ajustar ordem → Abrir jornada**. Demais cargos precisam ser habilitados em Permissões e ter seus vínculos de filial/vendedor configurados. AERO-023 e AERO-MKTP ainda não têm vendedores no histórico local para montar a fila.

R16 permanece em andamento, com R16.1 concluída; Kanban mantém **16 de 26 tarefas completas**. Planejamento e manual: `docs/PLANEJAMENTO_FILA_ATENDIMENTO.md`. Evidências: `docs/validacao-fila.json`, `docs/validacao-fila-ui.json`, `docs/validacao-fila-producao.json`.


## Fila de atendimento: requisitos organizados — 15/09/2026

Maylon adicionou o fluxo da Lista da Vez ao arquivo pessoal de correções. Planejamento consolidado em `docs/PLANEJAMENTO_FILA_ATENDIMENTO.md`: abertura diária por filial, ordem dos vendedores, abordagem, resultados, pausas, reservado, movimento intenso e relatório.

R16 está **em andamento na especificação**, sem funcionalidade publicada. Maylon confirmou: retorno de pausa ao final da fila e movimento intenso apenas flexibiliza a ordem, sem atendimentos simultâneos por vendedor. A primeira etapa proposta é jornada/vez/atendimento; relatórios e integração com venda ERP vêm em etapas explícitas. Resultado informado pelo vendedor não equivale a venda confirmada no ERP.

Kanban permanece com **16 de 26 tarefas concluídas**. Nenhuma tarefa de implementação foi marcada como concluída. R25/R26 continuam com a última fotografia registrada, sem nova consulta ao servidor nesta atualização.


## Clientes e aniversariantes publicados — 14/09/2026

R15 entregue; Kanban com **16 de 26 tarefas concluídas**. R26 separa a carga histórica da funcionalidade publicada.

- [x] Menu **Clientes**: busca por nome/código, contatos e filtro de aniversariantes por mês.
- [x] Agrupar pelo `customers.cliente` do ERP, preservado como `cliente_codigo`. Nomes e telefones iguais não unem pessoas distintas.
- [x] Usar somente movimentações da filial/período selecionados e do vendedor autorizado. Os contatos vêm da movimentação mais recente dentro desse acesso; nenhuma consulta ao ERP ao abrir a tela.
- [x] Fonte de aniversário validada: 59 ocorrências preenchidas em 152 registros de clientes de ITUPEVA, de 01 a 07/09. Formato Millennium, convertido em São Paulo; persistir apenas mês/dia, sem ano de nascimento. Ausência permanece explícita.
- [x] Migration 008, backup `backup-20260915T021925Z-tVk6x2` e publicação concluídos. Amostra de 154 operações preenchida com hashes dos demais campos, itens e checkpoints preservados. API saudável e worker ativo.
- [x] 42 testes unitários e 35 de integração aprovados. Busca, aniversário bissexto, isolamento, paginação, backoff, desktop e celular verificados. Na amostra pública: **111 clientes identificados, 48 com aniversário**, filtros dos 12 meses aprovados.
- [ ] R26: em 14/09 às 23h20 de Brasília, 217 operações identificadas e 25.880 pendentes; primeira rodada das 14 filiais sem erros. Um dia por filial/rodada, cooldown de 360 segundos. As novas vendas já importam identidade/aniversário junto com os demais dados.

A consulta é um cadastro de leitura derivado dos snapshots locais, agrupado por código dentro dos filtros autorizados. Ainda não é um cadastro editável independente nem uma lista irrestrita de todos os clientes do ERP. Essas evoluções pertencem aos próximos fluxos de atendimento. R16 é a próxima tarefa funcional; R22/R19 seguem com os novos indicadores, e R11 aguarda sua inclusão para conferência mensal/anual.

Evidências: `docs/validacao-fonte-clientes.json`, `docs/validacao-clientes-ui.json`, `docs/validacao-clientes-producao.json` e `docs/validacao-identidade-clientes.json`.


## Ajustes de preços e pagamento publicados — 14/09/2026

Os novos pedidos do `correcao.md` foram encaixados antes de R15, pois complementam a importação atual e fornecem dados para R19. R24 cobre importação/interface; R25 acompanha o preenchimento do histórico. A inclusão dessas duas tarefas levou o quadro a 25 tarefas, com **15 concluídas**.

- [x] Exibir código do produto e SKU, preço de tabela, desconto informado, preço e preço aplicado.
- [x] Mostrar ⚠️ quando o desconto recebido é zero e o aplicado fica abaixo da tabela. Ausência não equivale a zero; aviso não altera indicadores.
- [x] Importar condição e lançamentos junto com a venda; mostrar condição e detalhes amigáveis das parcelas a partir do banco.
- [x] Respeitar filial/vendedor e remover histórico/gerador das parcelas quando o usuário não tem acesso a clientes.
- [x] Backup, migration e publicação concluídos. Amostra de 53 operações de ITUPEVA em 13/09 preenchida com hashes dos dados comerciais, itens e checkpoints preservados.
- [x] 39 testes unitários, 33 de integração e navegador desktop/celular aprovados. API saudável e worker remoto ativo.
- [ ] R25: concluir histórico. Na consulta às 21h08 UTC: 731 preenchidas, 25.359 pendentes. Quatro filiais tinham divergências registradas aguardando retentativa/revisão; não foram sobrescritas para forçar preenchimento.
- [ ] Confirmar unidade do desconto em R22; por enquanto exibir o valor original com rótulo neutro, sem presumir percentual ou reais.

Sequência: **R24 publicado → R25 cobertura histórica → R15 cadastro unificado/fonte de aniversário → R22/R19 indicadores → R11 conferência mensal/anual**. R15 pode avançar enquanto R25 executa. Evidências: `docs/validacao-complementos.json`, `docs/validacao-complementos-ui.json` e `docs/validacao-complementos-producao.json`.

## Backups externos e retenção ativados — 14/09/2026

- [x] Destino confirmado: **mabookhome**, pasta `/Users/maylonsantos/Backups/JoinNetwork/Aeropostale`. Dez backups completos recebidos e verificados por checksum.
- [x] Coleta automática a cada hora, no minuto 17, via crontab do usuário; execuções reais em segundo plano confirmadas. Não depende de sessão gráfica. O Mac precisa estar ligado, acordado e conectado.
- [x] Chave SSH exclusiva no Mac; o servidor aceita somente exportação e confirmação de backups, sem shell ou encaminhamento de portas. Nenhuma instalação de Tailscale foi necessária.
- [x] Política final de Maylon: **5 dias na Locaweb e 90 dias no Mac**. Limpeza remota somente após confirmação dos hashes externos; sem cópia confirmada, preserva os arquivos mesmo além do prazo. A última cópia completa é preservada.
- [x] Recuperação isolada previamente aprovada; 14 testes de integridade, transferência e retenção aprovados. Nenhuma exclusão necessária na primeira execução porque todos os backups estão dentro do prazo.

R14 concluída; Kanban em **14 de 23 tarefas**. Evidências: `docs/validacao-backup-externo.json` e `docs/validacao-backup.json`. Próxima tarefa: R15, cadastro unificado de clientes e validação da fonte de aniversário. Conferência mensal/anual continua aguardando os novos indicadores.

## Backups: recuperação testada — 14/09/2026

- [x] Timer remoto ativo; última execução bem-sucedida. Na inspeção, backups ocupavam 11 MB e o servidor tinha 3,8 GB livres.
- [x] Backup `backup-20260914T115644Z-MXjfBi` copiado para `artifacts/deploy/backups/`, pasta privada fora do Git.
- [x] Checksums conferidos e ambos os dumps restaurados em PostgreSQL 17 descartável, sem rede. 26.062 operações, 60.731 itens, 895 cancelamentos, 14 filiais, 28 checkpoints, 1 Admin e 5 perfis recuperados. Sessões restauradas: zero, conforme política existente.
- [x] Container isolado removido após o teste; produção preservada. Cinco testes de validação de arquivos passaram.
- [ ] R14 em andamento: aguarda destino externo e definição da retenção. A cópia local realizada é manual, não uma rotina externa automática. Nenhum backup foi excluído.

Evidência: `docs/validacao-backup.json`. Teste reproduzível: `python3 scripts/verificar-backup.py CAMINHO_DO_BACKUP`. Requer Docker e imagem PostgreSQL 17. O teste não compara com os dados de produção que continuam mudando.

## Gestão de usuários publicada — 14/09/2026

- [x] Tela **Usuários**, exclusiva para Admin: criar, editar e desativar contas, alterar senha e atribuir cargo/filiais/vendedor.
- [x] Vendedores selecionados do histórico local de cada filial, sem consulta ao ERP. Vendas continua limitado às próprias operações.
- [x] Alterar usuário revoga suas sessões. Próprio Admin protegido contra alteração; isolamento entre empresas e validação dos vínculos no servidor.
- [x] 36 testes unitários e 31 de integração aprovados. Cadastro, login de vendedor, desativação e celular verificados com dados sintéticos; tela pública validada nas 14 filiais.
- [x] Backup concluído e API publicada saudável; worker permaneceu ativo. Nenhum usuário real foi criado automaticamente.
- [ ] R11 permanece aguardando os outros indicadores: Maylon informou que os dias consultados batem, mas ainda precisa conferir os totais do mês e do ano.

Kanban: **13 de 23 tarefas concluídas**. Evidências: `docs/validacao-usuarios-ui.json` e `docs/validacao-usuarios-producao.json`. Não há envio automático de convites ou senhas. Grupos personalizados e hierarquia continuam como evolução futura.

## Conferência parcial e sequência — 14/09/2026

Maylon informou que os dias consultados estão batendo; falta conferir os totais do mês e do ano. A conferência geral das filiais aguardará os outros indicadores, conforme solicitado. R11 permanece pendente, sem homologação mensal/anual. Seguimos com R13, cadastro de usuários e vínculos de acesso.

## Permissões publicadas e históricos atualizados — 14/09/2026

- [x] Gerenciador **Permissões** no painel: cargos à esquerda; abas Recursos e Acesso aos dados. Somente Admin pode editar, com configurações separadas por empresa.
- [x] Vendas limitado às próprias vendas por código de vendedor e filial; bloqueios verificados também em indicadores, ranking, detalhes, clientes e fotos.
- [x] Backup concluído, migration aplicada e API publicada saudável, mantendo a sincronização ativa.
- [x] 36 testes unitários e 30 de integração aprovados. Gravação/recarga, navegação de vendedor e celular validados em dados sintéticos; gerenciador e 14 filiais conferidos no domínio.
- [x] Os 28 checkpoints de vendas/cancelamentos alcançaram 14/09/2026. As 14 filiais estão com histórico atualizado até o dia corrente; a sincronização continua.
- [ ] Configurar os recursos de Diretoria, Supervisão e Gerentes na tela; esses cargos iniciam sem permissões para o Admin definir.
- [ ] Próximo passo R13: cadastro/desativação de usuários, cargo e vínculos de filial/vendedor. Grupos personalizados e hierarquia do exemplo permanecem evolução futura.
- [ ] R11: conferir com o ERP os totais das novas lojas. Carga concluída não representa homologação.

Evidências: `docs/validacao-permissoes-ui.json`, `docs/validacao-permissoes-producao.json` e `docs/validacao-producao.json`. O Kanban passou a 12 de 23 tarefas concluídas. Nenhum usuário real foi criado nesta entrega.

## Cadastro incremental e Kanban — 13/09/2026

- [x] Cadastro de filiais persistido no banco e sincronizado pelo worker usando `trans_id`; códigos do seletor lidos do banco.
- [x] Publicar migration e carregar os 14 cadastros; cursor inicial `58537686`. API pública e primeira rodada incremental automática validadas.
- [x] 35 testes unitários e 27 de integração aprovados: cursor atômico, falhas, retentativas e isolamento.
- [x] Adicionar quadro Kanban à central pessoal e ao roadmap, com progresso e lista de pendências. Notas preservadas e visual validado em desktop/celular.
- [ ] Concluir históricos das novas lojas. Na consulta de 13/09 às 21h30, checkpoints entre 18 e 25/08; ITUPEVA cobre 13/09.
- [ ] Conferir novos totais e implementar cargos/permissões por recurso e filial.

O quadro usa `config/roadmap.json`; `python3 scripts/gerar-central.py` atualiza o Markdown e o HTML pessoal. O Kanban mostra o estado registrado, sem consultar o servidor automaticamente. Evidências: `docs/validacao-trans-filiais.json`, `docs/validacao-producao.json` e `docs/validacao-kanban.json`.

## Seletor de filiais corrigido — 13/09/2026

- [x] Exibir `COD_FILIAL` do ERP nas 14 opções: ITUPEVA, AERO-009, AERO-010 e demais códigos conferidos na origem.
- [x] Preservar os IDs internos nos filtros e relacionamentos; códigos carregados da configuração local.
- [x] Publicação e troca de filial verificadas no celular; 24 testes de integração aprovados. Evidência: `docs/validacao-codigos-filiais.json`.

## Expansão iniciada — 13/09/2026

- [x] Cadastros das 14 filiais verificados no ERP após retentativas de consultas que expiraram.
- [x] Admin com 14 filiais no seletor; ITUPEVA continua como opção inicial.
- [x] Worker remoto publicado com limite de sete dias por recurso/filial em cada rodada, sem consultas paralelas ao ERP.
- [x] 32 testes unitários e 23 de integração aprovados, incluindo isolamento entre filiais autorizadas. API pública e troca de filial no celular verificadas.
- [ ] Histórico das 13 novas filiais em carga; a interface sinaliza cobertura parcial. A conclusão será verificada por checkpoints.
- [ ] Próxima entrega: cargos e permissões por recurso/filial; somente Admin está ativo.

Evidências: `docs/validacao-filiais.json`, `docs/validacao-producao.json` e `docs/validacao-expansao-ui.json`. A confirmação de ITUPEVA não homologa automaticamente os números das outras filiais.

## Homologação confirmada — 13/09/2026

- [x] Maylon confirmou a conferência dos indicadores de ITUPEVA após a pergunta sobre o período de 01/01 a 09/09/2026.
- [x] Referência do painel extraída e soma diária conferida contra os totais, sem nova consulta ao ERP. Relatório e ficha de aceite disponíveis na central pessoal.
- [x] Confirmação registrada em [validacao-homologacao.json](docs/validacao-homologacao.json). O relatório externo do ERP não foi anexado; não se trata de uma comparação automatizada com a origem.
- [x] Maylon confirmou as 14 filiais no mesmo ambiente Aeropostale.
- [x] Publicar acesso Admin às 14 filiais e iniciar carga gradual; novas lojas ainda com histórico parcial.
- [ ] Concluir históricos e implementar permissões para usuários restritos.

Esta confirmação encerra a homologação do piloto no escopo apresentado. Regras adicionais de bruto/líquido, devoluções e novas filiais continuam separadas. As 14 filiais autorizadas foram ativadas para Admin; o histórico das novas lojas está em carga.

## Clientes armazenados — 13/09/2026

- [x] Cliente gravado na mesma transação da venda, com atualização na reimportação.
- [x] Histórico preenchido: 4.031 operações em 253 dias, sem falhas ou pendências.
- [x] Valores, 9.660 itens, 75 cancelamentos e checkpoints preservados por comparação antes/depois.
- [x] Publicação validada em celular e desktop: cliente e telefone disponíveis sem consulta separada; worker remoto retomado.
- [x] 31 testes unitários e 22 de integração aprovados. Evidência: [validacao-clientes.json](docs/validacao-clientes.json).

Esta atualização substitui a consulta de clientes sob demanda publicada anteriormente. Os snapshots de clientes entram nos backups do tenant. O fluxo de mensagens será implementado futuramente sobre os contatos locais.

## Correções publicadas — 13/09/2026

- [x] Login e movimentações ajustados para celular, sem largura excedente da página.
- [x] Imagens entregues pela API autenticada em HTTPS e ampliação validada; URLs 404 na origem continuam com marcador de indisponibilidade.
- [x] Nome, DDD e telefones do cliente importados junto com a venda e armazenados no banco. Abrir detalhes consulta somente o painel, sem chamada ao ERP.
- [x] Mapa de progresso no início do roadmap; etapa atual: homologação dos números com Maylon.
- [x] GitHub configurado em `Maylon-santos/varejo_joinnetwork`; central pessoal e capturas permanecem ignoradas.

Validação: 32 testes unitários e 20 de integração aprovados. Verificação no domínio publicado com viewport mobile: login, cliente, telefone, foto, ampliação e logout. Evidência: [validacao-correcoes.json](docs/validacao-correcoes.json).

A central pessoal é atualizada com `python3 scripts/gerar-central.py`. O gerador preserva edições incorporadas ao HTML e guarda a versão anterior em `artifacts/central/`. Notas no armazenamento do navegador continuam nesse navegador; use o botão de exportação para levá-las a outro computador.

## Publicação — 12/09/2026

- Piloto publicado em **https://aeropostale.joinnetwork.com.br** na Locaweb.
- Banco restaurado e conferido: 3.991 operações, 9.541 itens e 75 cancelamentos; hashes, totais e checkpoints iguais à origem antes de ativar o worker.
- HTTPS, login, indicadores, detalhes, logout e restrições de acesso verificados. Evidência: `docs/validacao-producao.json`.
- Worker remoto ativo; worker local parado e desabilitado no `.env`.
- Backup diário configurado; cópia inicial também preservada localmente. Retenção e cópia externa recorrente pendentes.
- Operação: [guia de implantação](deploy/README.md). Homologação dos números permanece pendente.

Esta publicação prevalece sobre referências históricas a implantação ou HTTPS pendentes abaixo.

O painel de vendas da filial piloto ITUPEVA está disponível em **http://127.0.0.1:3100/**. Entre com `ADMIN_EMAIL` e `ADMIN_PASSWORD` do `.env` local.

A interface inclui indicadores, evolução das vendas, ranking por vendedor, filtros por período, movimentações e detalhes de cada operação. A aba Conferência lista as diferenças encontradas nos dados. Selecione **01/01 a 09/09/2026** para revisar o histórico inicial completo e as cinco operações já confirmadas por Maylon como erros do ERP. Os cabeçalhos foram preservados; essas operações são identificadas como `erro_erp_confirmado`. Os totais ainda aguardam homologação com o ERP.

PostgreSQL 17, API e worker executam no Docker. O banco usa a porta local `55432`; a aplicação, `3100`. O worker consulta vendas e cancelamentos separadamente, com intervalo base de seis minutos. O erro do ERP de 11/04 foi corrigido e o histórico inicial foi concluído. As outras filiais aguardam confirmação de agrupamento por tenant.

Para iniciar os serviços existentes:

```sh
docker compose up -d --build --wait
```

A sessão fica somente na memória do navegador: recarregar a página exige novo login. As credenciais não são incorporadas aos arquivos da interface.

- [Roadmap vigente](ROADMAP_MVP.md) e [tarefas de Maylon](tarefas.md).
- [Interface e verificação no navegador](frontend/README.md).
- [API e autenticação](apis/painel.md).
- [Banco e sincronização](database/README.md).
- [Conferência das cinco operações](docs/CONFERENCIA_HISTORICO.md).
- [Evidência da interface](docs/validacao-interface.json).

Validação: 26 testes unitários e 19 de integração PostgreSQL aprovados na retomada de 11/09. A validação anterior da interface registrou 13 cenários de navegador aprovados. Layout revisado em desktop, tablet e celular. Os dashboards antigos da pasta `teste` foram desconsiderados. A implantação na Locaweb ainda não foi realizada.

Acesso SSH `localweb` verificado em 11/09. Limpeza autorizada concluída em 12/09: painel antigo removido, journals/cache limpos e 4,8 GB livres (73% ocupado). Implantação aguarda definição do domínio e preparação de backup/restauração e produção. Consulte [preparação Locaweb](docs/LOCAWEB.md).

Padrão de acesso aprovado: `cliente.joinnetwork.tech`. Desenho futuro e automação documentados em [PLANEJAMENTO_SAAS.md](docs/PLANEJAMENTO_SAAS.md).

Endereço definitivo informado por Maylon para o piloto: `aeropostale.joinnetwork.com.br`. Apontamento A para a Locaweb confirmado em 1.1.1.1; propagação ainda não uniforme. Publicação e HTTPS pendentes. O padrão `.tech` anterior permanece apenas referência da discussão SaaS futura.
