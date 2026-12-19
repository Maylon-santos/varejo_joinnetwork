# Roadmap — Aeropostale Varejo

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

## Produtos externos e eventos da origem — conferência de 19/12/2026

- [x] Publicado em 14/12: filtro de produtos `todos` sem restrição e `desconhecido` para classificação ausente. Conferência no handler publicado, com concessão existente, retornou dez produtos de Itupeva e paginação; sem alterar credenciais.
- [x] Código numérico como texto e descrição do evento da origem preservados na importação, projeção externa e CSV. Carga auditada de 176.937 operações, 411 janelas, zero pendências; backup e migration tenant 025, sem alterar dados financeiros/itens/cancelamentos/checkpoints. Coletor remoto retomado e local desativado. 150 unitários, 22 integrações sequenciais, contrato/exemplos/portal e 25 arquivos HTTPS aprovados. [Evidência](docs/validacao-produtos-eventos.json), [processo](docs/PREENCHIMENTO_EVENTOS.md). Não amplia homologação comercial ou SaaS.

## Validade da chave e mensagem PEM — 12/12/2026

- [x] Corrigida mensagem que atribuía ao PEM uma validade além de 366 dias. Backend e console distinguem validade, status e chave inválida sem ampliar limites ou acesso. 30 testes de segurança/integração e Chrome 1440/390 px com rejeições sem gravação e fluxo válido aprovados.
- [x] Publicado somente `integracoes-api`, imagem `validade-chave-20261212`; saúde/JS HTTPS e env preservado conferidos, outros 29 containers sem reinício, sem migration ou alteração comercial/credenciais. [Evidência](docs/validacao-validade-chave.json).

## Collection para consultas no Insomnia — 11/12/2026

- [x] Collection Postman v2.1 importável no Insomnia com 16 requisições, ambiente sem credenciais, gerador JWT Node e [guia](docs/integracoes/insomnia.md). Contrato de rotas/parâmetros, scripts de token/ETag/cursor e assinatura RSA verificados com dados sintéticos. [Evidência](docs/validacao-collection-insomnia.json). Importação pela interface pendente após perda de acesso à janela.
- [x] Consulta remota de metadados somente leitura: servidor em produção, sem credencial de homologação nem token vigente; cadastro ativo somente `filiais:ler`, 11 filiais e chave válida. Sem alteração de acessos ou produção.
- [ ] Definir credencial própria de teste para vendas; validar correção do evento na origem e executar recarga auditada em etapa posterior. Nenhuma carga reprocessada nesta entrega.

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

- [x] Revalidação de vendas/eventos no ERP e backup prévio com COMPLETE/checksums. Ajustadas somente as seis marcas locais de cancelamento autorizadas, em cinco filiais, numa transação com bloqueios por filial e seis auditorias individuais concluídas. [Evidência](docs/validacao-ajuste-cancelamentos.json), [análise e procedimento](docs/ORIGEM_CANCELAMENTOS.md).
- [x] Valores/peças/itens/demais campos, outras 806 operações do dia, quatro cancelamentos legítimos e checkpoints preservados. Consolidado HTTPS das 15 filiais conferido e seis projeções da API de integrações ativas; dados comerciais detalhados somente em artifacts ignorados.
- [ ] Regra automática e origem do primeiro retorno do ERP continuam pendentes. Sem build, migration, publicação ou novo coletor; correção pontual não conclui R11 nem amplia homologação a outros dias.

## Origem dos cancelamentos — investigação em 30/11/2026

- [x] Nas seis vendas, primeiro evento já cancelado com origem contínua; nenhum reprocessamento manual. Segunda versão após cerca de seis minutos altera nota fiscal/conferência em todas e pagamentos em cinco. Normalizador copia booleano da origem, gatilhos somente enfileiram projeções. [Análise](docs/ORIGEM_CANCELAMENTOS.md), [evidência](docs/validacao-origem-cancelamentos.json).
- [x] Causa da persistência confirmada no `OR` entre cancelamento anterior e recebido. A proteção contra reativação por carga antiga também conserva marcas do cabeçalho sem distinguir origem. Reprocessamento comum não corrige esse estado.
- [ ] Motivo inicial da marca na origem não comprovado: resposta original por consulta não preservada; hipótese de finalização fiscal continua hipótese. Definir reconciliação e observação auditada, preservando cancelamentos confirmados por evento. Nenhuma venda ajustada, código publicado ou regra financeira alterada nesta investigação.

## Cancelamentos nas demais filiais — dia 29/11, conferido em 30/11/2026

- [x] Inventariadas as 15 filiais. Nas oito com vendas excluídas por cancelamento local, 732 vendas S cruzadas com a API atual sem ausência ou diferença de operação/nota/data/peças/valor; outras sete sem exclusão local desse tipo no dia. Consolidado HTTPS das 15 filiais coincide com o banco. [Evidência agregada](docs/validacao-cancelamentos-filiais-20261129.json).
- [x] Confirmada divergência também em AERO-010, AERO-018, AERO-020 e ITUPEVA, uma venda por filial. Incluindo BAW, seis vendas em cinco filiais com marca local divergente da API atual, sem evento local ou na rota de cancelamentos de 29 a 30/11. Quatro outros cancelamentos coincidem no ERP/banco/eventos. Detalhes comerciais preservados somente em artifacts ignorados.
- [ ] Apurar origem e eventual reversão. Somente leitura, sem correção comercial ou publicação. Escopo restrito ao dia 29/11; não conclui R11 nem confere todo o histórico.

## Vendas BAW-001 de 29/11 — conferência em 30/11/2026

- [x] Conferidas 71 notas únicas entre a planilha, a API atual do Millennium e o banco: datas, peças e valores coincidem, sem vendas ausentes. Duas operações excluídas pelo status local de cancelamento explicam a diferença monetária. A API atual retorna ambas não canceladas; nenhuma corresponde a evento local ou à consulta de cancelamentos de 29 a 30/11. [Evidência agregada](docs/validacao-conferencia-baw-20261129.json); notas, operações e valores permanecem privados nos artifacts.
- [x] Consulta autenticada por HTTPS confirmou 69 vendas ativas. A contagem de 61 informada não foi reproduzida. Regra publicada conserva cancelamento anterior; apenas conferência, sem reprocessamento, alteração comercial ou publicação.
- [ ] Apurar origem da marcação e eventual reversão explícita, antes de corrigir o estado. Esta conferência de um dia não conclui a R11 nem homologa outras filiais/períodos.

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

## R32 — Todos os anos com padrão anterior preservado — 16/11/2026

- [x] Comparar com **Todos os anos**: gráfico anual, tabela por filial/mês e variação de um ano para o seguinte, até a referência selecionada. Mesmos cortes de período, filtros, permissões e base zero. Ao abrir/retornar ao dashboard, **Ano anterior** é sempre o padrão.
- [x] 89 unitários, 28 integração PostgreSQL e interface isolada aprovados. Publicado somente `api`, outros 24 containers/Nginx preservados, backup conferido no servidor e nenhuma migration. Anos 2023–2026 acumulados e 2023–2025 completos iguais ao consolidado nas 15 filiais; navegador público/celular aprovados. Worker local e webhooks desativados. [Evidência](docs/validacao-crescimento-todos-anos.json). Extensão de R32, sem concluir R11/R22/R29/SaaS.

## R32 — Crescimento anual por filial publicado — 16/11/2026

- [x] Dashboard **Crescimento anual** para comparar cada filial e o total selecionado com o ano anterior. Ano/filial/indicador, cartões, gráfico e detalhes mensais; acumulado equivalente e anos completos encerrados. Sem percentual quando a base anterior é zero/negativa; dados ausentes e atualização apresentados explicitamente.
- [x] Mesma elegibilidade e permissão do consolidado, vínculos por filial e tenant; precisão em centavos, ticket pelas somas e consultas somente leitura. 89 unitários, 27 integração PostgreSQL e interfaces sintéticas aprovados.
- [x] Publicada somente a API do painel na HostGator, outros 24 containers/Nginx/integrações preservados, backup verificado no servidor, sem migrations. Comparativos de 2024/2025/2026 conferidos nas 15 filiais contra o consolidado; navegador público e celular aprovados. Remoto ativo, local desativado e webhooks desativados. [Uso](docs/CRESCIMENTO_ANUAL.md) e [evidência](docs/validacao-crescimento-anual.json). Não conclui homologações R11/R22/R29/SaaS.

## Acesso de leitura às filiais validado — 14/11/2026

- [x] Autenticador confirmado pelo titular e primeiro consumidor ativado pelo console, com somente `filiais:ler` para 11 filiais explícitas. Chave RSA de teste com validade até 21/11/2026 às 23h59 de São Paulo; metadados individuais e material de autenticação fora do Git.
- [x] `curl` no HTTPS público validou OAuth HTTP 200/token de 15 minutos e lista HTTP 200 com exatamente as 11 filiais. Filial sem concessão e vendas sem escopo bloqueadas com HTTP 403. Banco conferido somente em leitura: concessão/chave ativas, auditoria e zero inscrições desse consumidor. Webhooks desativados; worker local desativado. [Evidência](docs/validacao-acesso-integracao-filiais.json).
- [ ] Homologação limitada à autenticação e leitura de filiais. Recursos adicionais, renovação da chave de teste e aceite completo do consumidor permanecem pendentes; R11/R22/R29/SaaS não concluídos. Este registro substitui as pendências anteriores de MFA e primeiro cadastro.

## QR code no cadastro do autenticador — 14/11/2026

- [x] QR gerado localmente no navegador, com alternativa de chave manual e instruções de leitura no Google Authenticator. Canvas/chave removidos após confirmação, expiração ou saída; segredo não enviado a serviço externo.
- [x] Leitura real do QR sintético em computador/celular, expiração e confirmação verificadas; 85 unitários, 17 integração direcionados e interface aprovados. Publicada somente a API de integrações, outros 24 containers preservados, histórico igual e cinco portais HTTP 200. Backup conferido; sem migrations ou alteração do autenticador. [Evidência](docs/validacao-qr-autenticador.json).
- [ ] Titular deve confirmar o código no console. Credencial looklab-rgb-dash ainda não criada; webhooks permanecem desativados. Esta entrega não conclui a homologação de consumidores ou pendências comerciais.

## Console de integrações habilitado no painel — 14/11/2026

- [x] Menu Admin **Integrações e API** e link direto para a aba Manual. Primeiro acesso com senha, convite individual emitido por operação e cadastro do autenticador pelo titular; não habilita outros Admins automaticamente. Desafio vinculado à sessão, prazo de cinco minutos, bloqueio de replay e revogação auditada. Segredo não alterável pelo LOGIN da API.
- [x] 85 unitários, 94 integração PostgreSQL 16 e interface computador/celular aprovados; publicação das duas APIs com outros 23 containers e vhosts preservados. Histórico financeiro e itens preservados por hash, backup verificado, cinco portais HTTP 200. Administração protegida no domínio do painel e bloqueada no domínio público da API. Evidência: `docs/validacao-console-integracoes.json`.
- [ ] Titular deve cadastrar/confirmar o autenticador no primeiro acesso. Webhooks continuam com envios desativados; nenhum consumidor/destino real criado. Homologação R31 e pendências comerciais continuam separadas. Esta atualização substitui as notas anteriores de console desativado.

## Histórico das 15 filiais concluído — 14/11/2026

- [x] Carga 2023–2025 concluída em todas as 15 filiais, com 138.543 operações e 3.591 eventos de cancelamento. Contagens no banco conferidas por filial; 16.440 janelas diárias concluídas. Sincronização regular de 2026 atualizada até 14/11 nos 30 checkpoints e fila da API externa vazia.
- [x] Serviço complementar encerrado normalmente, sem reinícios. API/banco saudáveis, seis endereços HTTPS HTTP 200, outros 19 containers preservados e worker local desativado. Evidência final: `docs/validacao-carga-historica-2023.json`.
- [ ] Conferir 19 cadastros de cliente, 14 composições de parcelas e 50 notas fiscais pendentes no histórico. Homologação financeira, R11/R22/R29 e consumidores reais seguem separados. A conclusão da carga substitui os progressos parciais abaixo.

## Carga histórica por filial desde 2023 — 13/11/2026

- [x] Serviço complementar em produção, com ITUPEVA primeiro e as demais 14 filiais na sequência cadastrada. Carga 2023–2025 somada ao coletor regular de 2026 até hoje; transações diárias, retomada persistida e proteção de datas/identidades/checkpoints. Backup verificado e outros 19 containers preservados. 85 unitários e 13 integração PostgreSQL 16 aprovados.
- [x] Cadastro de cliente e parcelas inválidos ficam como pendências explícitas na carga histórica; vendas continuam sujeitas às validações de data, identidade, cabeçalho, itens e paginação. Nenhuma regra financeira, cliente fictício ou conciliação forçada. Projeções identificam origem histórica; nenhum consumidor ou webhook ativado.
- [ ] ITUPEVA concluiu 2023–2025 (27.979 operações e 627 cancelamentos), com 2026 atualizado pelo coletor regular. AERO-009 também concluiu; AERO-010 em andamento e demais filiais na sequência. Por escolha expressa, duplicidades exclusivamente fiscais ficam com nota pendente e versões preservadas; diferenças comerciais continuam bloqueantes. Validar cobertura integral 2023–dia atual e pendências ao concluir, acompanhando o arquivo privado de progresso. Não conclui homologação dos indicadores, identidade de clientes ou R11/R22/R29. [Operação](docs/CARGA_HISTORICA_VENDAS.md) e `docs/validacao-carga-historica-2023.json`.

## Manual administrativo das integrações — 13/11/2026

- [x] Manual em dez etapas integrado à aba **Manual** do console, com índice, tabelas e exemplos copiáveis. Cadastro da identidade de sistema, filiais/escopos, chave pública, OAuth e fluxo real de inscrição/teste/ativação de webhook documentados.
- [x] Endpoint interno protegido por operador e MFA, com bloqueio de token externo e confirmação expirada. 80 unitários, 16 de integração PostgreSQL 16 e interface computador/celular aprovados. Nova imagem somente da API de integrações; outros 18 containers, Nginx e documentação pública preservados, cinco portais HTTP 200. Evidência: `docs/validacao-manual-integracoes.json`.
- [ ] Console/entregas em produção continuam desativados; acesso ao manual depende da habilitação operacional e matrícula do operador. Nenhum consumidor real criado ou SuperAdmin global implementado. Confirmar a cópia externa do backup prévio à atualização e diagnosticar a tentativa não concluída; a conferência no servidor passou.

## Referência pública da API revisada — 13/11/2026

- [x] Documentação profissional para integradores, sem identidades pessoais, regras administrativas ou lógica interna do ERP. Seis capítulos, OpenAPI e dicionário com o contrato de acesso/consulta/eventos; estrutura das 21 operações e 277 campos preservada.
- [x] Manifesto de 25 arquivos e caminhos exatos no Nginx separam a publicação das fontes operacionais. Guias internos e relatórios retornam 404; exemplos, links, assinatura/JWT e portal computador/celular validados. Publicado com igualdade de hashes HTTPS; 19 containers, outros vhosts e cinco portais preservados. Evidência: `docs/validacao-revisao-api-publica.json`.
- [ ] Consumidor e destino reais continuam indefinidos. Esta revisão não ativa webhooks/console nem conclui a homologação da R31 ou as homologações comerciais.

## API externa preparada para o futuro — 13/11/2026

- [x] API/OAuth, documentação HTTPS e worker de projeções publicados na HostGator. Migration 019 após backup e comparação de hashes comerciais/checkpoints; 94.829 projeções iniciais concluídas. Credencial temporária de verificação revogada; zero consumidores reais, tokens, inscrições e entregas ativos na conferência.
- [x] 80 unitários, 92 integração PostgreSQL 17 descartável, contrato/documentação e verificação pública aprovados. LOGINs e conexões restritos, DML comercial negado e egress limitado ao banco. Painel/ERP e portais preservados; sharp 0.35.5 nas imagens novas. Backup pós-publicação restaurado, projeção decifrada sem exibir conteúdo e cópia no Mac verificada.
- [ ] **R31 permanece em andamento:** Maylon definiu deixar pronto para o futuro, sem sistema consumidor por enquanto. Console e entregas desativados. Provisionamento, MFA, chave pública/escopos/filiais, eventual destino/egress e homologação do consumidor dependem dessa definição. Nenhum envio real realizado; R30 segue pausada, R11/R22/R29/SaaS separados.

Evidência: `docs/validacao-publicacao-integracoes-hostgator.json`. Guia online: https://api-varejo.aeropostale.joinnetwork.com.br/docs/integracoes/ . Este estado prevalece sobre a recuperação inicial abaixo.

## Piloto recuperado na HostGator — 13/11/2026

- [x] Migração autorizada concluída para `143.95.219.212`, mantendo https://aeropostale.joinnetwork.com.br. Restaurado o backup externo de 12/11 às 00h32 de São Paulo em PostgreSQL 17 isolado antes da publicação; contagens e hashes comerciais/checkpoints conferidos. Versão estável `c1c1eb2`, migrations até 018; R31/019 não ativadas.
- [x] Maylon alterou o DNS e confirmou desligamento da origem pelo console. API/banco saudáveis, worker remoto ativo e local desativado. Vendas/cancelamentos das 15 filiais sincronizados sem erro na primeira rodada; estoque teve timeouts e duas consultas concluídas, complementos/identidade seguem as validações existentes.
- [x] HTTPS, login, dados, 401/403/logout aprovados pelo DNS público. Renovação automática webroot testada. Backup diário e coleta horária no Mac retomados; `backup-20261113T035422Z-4TFW7A` copiado com checksums conferidos. Retenção 5/90 dias e chave restrita preservadas. 14 containers e quatro portais anteriores da HostGator preservados.
- [ ] Reativar envio diário R30 somente após recuperar/conferir configuração privada e recibos anteriores; dumps dos bancos não cobrem esses arquivos. Nenhum envio realizado nesta migração. Homologações, pendências ERP e R31 continuam separadas. Dados manuais posteriores ao backup não têm recuperação garantida. Locaweb/snapshots preservados, sem reparo ou restauração.

Evidência: `docs/validacao-migracao-hostgator.json`. Este estado prevalece sobre os registros históricos abaixo.

Na recuperação inicial, a documentação foi alinhada à HostGator antes da publicação. O estado posterior de R31 está registrado acima e em `docs/integracoes/operacao.md`.

## Histórico: capacidade da HostGator para recuperar o piloto — 12/11/2026

- [x] Análise somente leitura concluída: 4 vCPUs, 7,8 GiB de RAM (6,1 GiB disponíveis), aproximadamente 155 GiB livres em disco e carga média baixa na amostra. Docker/Compose e Nginx presentes; 13 containers ativos preservados, portas 3100/55432 livres e diretório/volume do Aeropostale Varejo ainda ausentes.
- [x] Capacidade considerada suficiente para restaurar o piloto, com margens propostas de 20 GiB em disco e 2 GiB de RAM. O consumo anterior de cerca de 310 MiB nos três containers não representa pico nem carga sustentada. Evidência: `docs/validacao-capacidade-hostgator.json`.
- [ ] Migração não executada: recuperar backup em PostgreSQL 17 isolado, preparar serviços/credenciais/vhost próprios, verificar dados/HTTPS/backups e coordenar DNS e worker sem afetar os portais existentes. Worker local continua desativado. R31, migration 019 e homologações não são concluídas por esta análise.
- [ ] Locaweb sem recuperação confirmada no último diagnóstico; nenhuma restauração do snapshot, reparo ou cópia integral dos discos executados. MacBook Home com 95 backups do Aeropostale e checksums dos quatro mais recentes aprovados; cobertura dos outros serviços e dos dois discos pelo snapshot continua não confirmada. Novas orientações de capacidade acima prevalecem sobre os registros históricos abaixo.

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

- [x] LISTAVENDAS confirmada com `numero_nota`, `modelo`, `idnfe` e `status`. Seção Nota fiscal nos detalhes de Movimentações/Conferência, identificadores preservados, status sem interpretação e legado/nulo distintos.
- [x] Persistência no JSONB existente e preenchimento gradual do histórico, preservando campos já importados e conciliação na carga exclusivamente fiscal. Sem migration; autorização existente e consultas locais preservadas.
- [x] 74 testes unitários, 76 de integração em PostgreSQL 16 temporário e navegador sintético computador/celular aprovados; regressão de cortesia zero verificada. Evidência `docs/validacao-nota-fiscal.json` e documentação `docs/NOTA_FISCAL_VENDA.md`.
- [x] Publicado e validado em **11/11/2026**, backup `backup-20261111T122541Z-Gpm2lu` e imagens de retorno preservadas. Saúde, login, 15 filiais, conteúdo fiscal e computador/celular conferidos. Hashes de vendas, itens, cancelamentos e checkpoints iguais na troca; amostra fiscal preservou também pagamentos, frete/cortesia e conciliação. Worker remoto retomado e local desativado; outros serviços e timer Talk preservados. Evidência: `docs/validacao-nota-fiscal-producao.json`.
- [ ] Acompanhar preenchimento gradual do histórico: 358 de 31.192 operações na conferência posterior; retentativas por cliente/itens registradas, sem forçar gravação. Não altera homologação R11/R22 nem conclui dimensões fiscais das exportações CSV. Falha anterior da execução de relatórios registrada separadamente; timer ativo preservado.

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


<!-- KANBAN:INICIO -->
## Kanban — progresso das tarefas

28 de 43 tarefas deste quadro concluídas. Atualização: 2026-12-11. A contagem não representa prazo ou esforço.

| A fazer | Em andamento | Em validação | Concluído |
| --- | --- | --- | --- |
| R11 — Conferir totais das novas filiais | R16 — Fila de atendimento | R43 — Comissões e premiações por cargo | R01 — Importação e banco do piloto |
| R18 — Campanhas e mensagens | R17 — Notificações internas e alertas | — | R02 — Painel e acesso Admin |
| R20 — SaaS: provisionamento, planos e cobrança | R19 — Produtos, estoque e indicadores adicionais | — | R03 — Publicação com HTTPS e backup diário |
| R39 — Metas por vendedor e produto/classificação | R22 — Definir bruto, líquido e devoluções | — | R04 — Correções de celular e fotos |
| R41 — Data de entrada e dias sem venda no estoque | R25 — Completar preços e pagamentos do histórico | — | R05 — Clientes importados junto com a venda |
| — | R26 — Completar identificação e aniversários do histórico | — | R06 — Homologação de ITUPEVA |
| — | R29 — Vendas por hora nos dashboards | — | R07 — Autorizar 14 filiais no mesmo ambiente |
| — | R31 — API externa e webhooks de vendas | — | R08 — Exibir COD_FILIAL no seletor |
| — | R42 — Consistência e reconciliação do ERP | — | R09 — Sincronizar cadastro por trans_id |
| — | — | — | R10 — Concluir históricos das novas filiais |
| — | — | — | R12 — Cargos e permissões por filial |
| — | — | — | R13 — Gestão de usuários e acessos |
| — | — | — | R14 — Retenção e cópia externa dos backups |
| — | — | — | R15 — Cadastro unificado e aniversariantes |
| — | — | — | R21 — Kanban na central e no roadmap |
| — | — | — | R23 — Fotos dos vendedores |
| — | — | — | R24 — Detalhes: preços e parcelas do pagamento |
| — | — | — | R27 — Dashboard de filiais e metas mensais |
| — | — | — | R28 — Carga inicial de AERO-BAZAR |
| — | — | — | R30 — Exportações CSV e envio diário |
| — | — | — | R32 — Crescimento anual por filial |
| — | — | — | R33 — Experiência do console de integrações |
| — | — | — | R34 — Fonte alternativa de imagens de produtos |
| — | — | — | R35 — Evento da venda e exemplos dos escopos da API |
| — | — | — | R36 — Menu e filtros no celular |
| — | — | — | R37 — Troca de filiais sem bloqueio indevido |
| — | — | — | R38 — Aplicativo e resumo diário no iPhone |
| — | — | — | R40 — Corrigir correspondência de cores das fotos BAW |

### Pendências e dependências

- [ ] **R11 — Conferir totais das novas filiais:** Maylon informou em 14/09 que os dias consultados estão batendo. Aceite parcial: falta conferir os totais do mês e do ano. Em 30/11, conferência de 29/11 identificou seis marcas locais de cancelamento divergentes da API atual, em cinco filiais. Nas oito filiais com exclusões, 732 vendas S cruzadas e consolidado HTTPS das 15 conferido. Após autorização explícita, seis vendas revalidadas no ERP e ajustadas individualmente, com backup, transação e auditoria antes/depois. Valores, itens, outras 806 operações do dia, quatro cancelamentos legítimos e checkpoints preservados; HTTPS das 15 filiais e seis projeções da API conferidos. Origem do primeiro campo ERP e regra automática continuam pendentes. Evidências: docs/validacao-cancelamentos-filiais-20261129.json, docs/validacao-origem-cancelamentos.json e docs/validacao-ajuste-cancelamentos.json. O ajuste deste dia não conclui a homologação geral. Ampliação somente leitura de 01/09 a 30/11, corte 13h33 de 30/11: 358 marcas conferidas em 12 das 15 filiais; 138 divergentes sem evento (31/44/63 por mês) e 220 confirmadas. Datas/peças/valores coincidem; 138 não ajustadas. Seis antes corrigidas continuam ativas. Evidência docs/validacao-cancelamentos-3meses.json. Novas marcas posteriores ao corte ficam fora; auditoria de exclusões não homologa todos os totais. Atualização posterior em 30/11: as 138 divergências do lote foram revalidadas e corrigidas com backup/auditoria; HTTPS das 15 filiais e 138 projeções ativos conferidos, 220 cancelamentos preservados. Observação/monitoramento publicados; nova divergência fora do lote registrada sem ajuste. Evidências docs/validacao-ajuste-cancelamentos-3meses.json e docs/validacao-monitoramento-cancelamentos.json. Reconciliação e conciliação diária integral na R42; R11 continua pendente. A nova ocorrência detectada foi depois revalidada e corrigida separadamente com auditoria: 139 nesta etapa, além das seis anteriores preservadas. Pendência do monitor encerrada; nenhuma reversão automática. docs/validacao-ajuste-nova-ocorrencia.json. Em atualização posterior de 30/11, consulta real de 29/11 nas 15 filiais conferiu cabeçalhos, itens, peças, valores e cancelamentos. Conciliação diária de sete dias encerrados e reversão restrita por duas provas publicadas; isso não homologa todos os totais mensais/anuais. docs/validacao-conciliacao-diaria.json.
- [ ] **R16 — Fila de atendimento:** R16.1 e relatórios/movimento intenso da R16.2 publicados em 15/09. Relatórios por filial/período (até 31 dias), vendedor/dia, tempos, motivos e histórico. Gestão liga/desliga ordem flexível com motivo, mantendo um atendimento aberto por vendedor. Permissão específica de relatórios; Vendas somente próprios dados. 52 testes unitários, 45 de integração, desktop/celular e leitura pública das 14 filiais aprovados. Manual v1.1 entregue; treinamento da equipe ainda deve ser realizado. Pendentes: definição de correções gerenciais do histórico e R16.3 associação/confirmação de venda no ERP. Nenhum atendimento real alterado pelos testes.
- [ ] **R17 — Notificações internas e alertas:** Piloto de resumo diário (R38) homologado pelo titular em 24/11: recebimento das 11 lojas, valores e abertura corretos no iPhone. Mais três contas existentes liberadas expressamente, respeitando filiais/permissões; instalação/consentimento/testes nos novos aparelhos pendentes. Alertas de metas, conferência e Lista da Vez posteriores; R30/webhooks preservados. docs/validacao-expansao-notificacoes.json.
- [ ] **R18 — Campanhas e mensagens:** Preferências de contato, fila, deduplicação e histórico de envios; depende de cadastro unificado.
- [ ] **R19 — Produtos, estoque e indicadores adicionais:** Tipo pelo cadastro publicado e estoque reprocessado em 01/11: migration 018, vínculo por produto com prioridade cadastral e tipo do saldo como alternativa. Recarga das 15 filiais concluída (16 tentativas); 7.337 produtos consultados e 7.301 atualizados. 38.558 SKUs AC entre 38.606 presentes; ITUPEVA 4.256 AC e 19 sem tipo. Restam 48 SKUs em 36 cadastros ausentes pelo ID; alternativa por código vazia em 33 e outro ID em 3, sem trocar identidades/inferir classificação. 73 testes unitários, 74 de integração e navegador sintético/público computador/celular aprovados. Backup backup-20261101T125720Z-scBjC3, hashes comerciais/checkpoints preservados, worker remoto e timer Talk ativos, local desativado. Indicadores, Top 20, produtos e estoque publicados; completar cadastros ausentes e demais indicadores de movimentos/pagamentos/estoque histórico/bruto-líquido depende da R22, com homologação mensal/anual na R11. Evidência docs/validacao-tipo-cadastro-producao.json.
- [ ] **R20 — SaaS: provisionamento, planos e cobrança:** Etapa 7. Manter isolamento por tenant e automatizar subdomínios após fechar o produto.
- [ ] **R22 — Definir bruto, líquido e devoluções:** Maylon confirmou em 15/09: desconto do item é percentual (20 = 20%). Preços permanecem como recebidos, sem reaplicar desconto. Ainda definir bruto/líquido, frete, cortesia, trocas/devoluções e parcelas. A confirmação do item não define desconto no cabeçalho. Em 31/10, Maylon confirmou que cortesia zero não representa pendência: regra corrigida, campos Frete/Cortesia visíveis e persistidos, histórico em preenchimento gradual sem presumir zero. Venda indicada verificada conciliada com totais/itens preservados; 72 testes unitários, 73 de integração e navegador local/público aprovados. API/worker publicados com backup backup-20261031T220134Z-4D11RO, sem migrations; worker local desativado e timer Talk preservado. Composições não zeradas e demais definições da R22 continuam pendentes. Evidência docs/validacao-cortesia-producao.json. Reprocessamento de todas as pendências autorizado e concluído em 31/10: 3.234 vendas, 2.390 conciliadas, uma retentativa isolada resolvida e zero falhas técnicas restantes. Restam 15 diferenças de quantidade e 829 de cortesia não zerada; não forçar conciliação nem encerrar R22/R11. Auditoria por venda, backups, checkpoints/cancelamentos e vendas fora do lote preservados. 40 cabeçalhos atualizados conforme ERP. Evidência docs/validacao-reprocessamento-lote.json.
- [ ] **R25 — Completar preços e pagamentos do histórico:** Consulta de 14/09 às 21h08 UTC: 731 de 26.090 operações preenchidas; 25.359 pendentes. Lotes de três dias por filial/rodada. Divergências registradas em quatro filiais aguardam retentativa/revisão; associação por produto/SKU publicada para tolerar mudança de ordem. Não alterar totais ou checkpoints. Evidência: docs/validacao-complementos.json.
- [ ] **R26 — Completar identificação e aniversários do histórico:** Após R15: preencher um dia por filial/rodada, com espera de 360 segundos e backoff, sem alterar campos comerciais ou checkpoints. Em 14/09 às 23h20 de Brasília: 217 operações preenchidas, 25.880 pendentes; primeira rodada das 14 filiais sem erro. A tela mostra cobertura parcial. Ausência de código não é deduplicada por nome/telefone.
- [ ] **R29 — Vendas por hora nos dashboards:** Preparação iniciada em 28/09. Conferida a fonte: 21 operações de ITUPEVA de 27/09 com data às 00:00, sem horário real da venda. Aguardar campo específico na LISTAVENDAS (proposto hora_venda HH:mm:ss, horário de Brasília). Depois persistir e preencher histórico, agregar 24 faixas por valor/vendas/peças na Visão geral e Visão das filiais, com permissões e grupo sem horário. Ainda não publicado. Plano: docs/VENDAS_POR_HORA.md; evidência: docs/validacao-fonte-horarios.json.
- [ ] **R31 — API externa e webhooks de vendas:** Infraestrutura da API externa, documentação pública separada e console administrativo publicados na HostGator; coletor remoto ativo e worker local desativado. Primeiro acesso de leitura às 11 filiais validado em 14/11; substituição da chave confirmada em 16/11, com a anterior revogada. Console e manual revisados, MFA, concessões e auditoria preservados. Webhooks permanecem desativados. Teste assinado com a nova chave e homologação completa do consumidor/recursos adicionais continuam pendentes. Evidências: docs/validacao-publicacao-integracoes-hostgator.json, docs/validacao-acesso-integracao-filiais.json, docs/validacao-nova-chave-integracao.json e docs/validacao-console-integracoes-ux.json. Registros anteriores de recuperação e disco permanecem no histórico. Não conclui SaaS/R11/R22/R29.
- [ ] **R39 — Metas por vendedor e produto/classificação:** Pedido de 27/11: etapas posteriores à meta mensal por loja (R27). Definir vendedor por filial/código Millennium e produto/SKU ou classificação confirmada, período, reais/unidades, atribuição histórica, descontos/devoluções e dupla contagem. Não implementadas nesta primeira entrega; não dividir automaticamente metas de lojas. Plano: docs/PROCESSO_METAS.md.
- [ ] **R41 — Data de entrada e dias sem venda no estoque:** Verificação em 28/11: data de entrada não persistida; atualização ERP/consulta não a substituem. Três SKUs retornaram primeira_entrada na CONSULTAESTOQUES e última venda histórica local. Detalhe atual limita ultima_venda ao período filtrado. Próxima etapa: importar entrada confirmada por filial/SKU e apresentar dias desde entrada/última venda e dias sem vender, distinguindo produto e variante, cobertura e reposição. Sem implementação ou publicação nesta verificação. docs/IDADE_ESTOQUE.md e docs/validacao-datas-estoque.json.
- [ ] **R42 — Consistência e reconciliação do ERP:** Conciliação diária dos sete dias encerrados e reversão restrita por duas provas publicadas em 30/11 no coletor existente. Política exige dia encerrado, nota/dados/itens iguais, ERP conciliado e nenhum evento; provas separadas por dez minutos e válidas por duas horas, sem observação verdadeira intermediária ou intervenção manual. Auditoria atômica do sistema; somente marca/timestamp alterados. 137 unitários/36 integrações e consulta real de 29/11 nas 15 filiais aprovados. Pendente acompanhar a primeira reversão real, janela agendada completa, tela/alertas e auditoria histórica; causa inicial ERP e regras financeiras continuam separadas. docs/CONSISTENCIA_VENDAS.md e docs/validacao-conciliacao-diaria.json. Em 07/12, recuperada AERO-015: entradas E exclusivamente fiscais não bloqueiam vendas, com versões preservadas; 141 unitários/38 integrações e dezembro conferido por operação/itens/valores e HTTPS. docs/DUPLICADOS_ENTRADAS.md e docs/validacao-aero015-dezembro.json.
- [ ] **R43 — Comissões e premiações por cargo:** Implementado em 10/12/2026: menu Metas e Comissões com submenus; regras mensais por cargo, comissões e premiações, participantes, prévia, pendências, aprovação auditada/versionada, relatório CSV e registro de envio ao DP, pagamento e cópia de regras com prévia até doze meses posteriores. Permissões próprias inicialmente Admin. 147 unitários, 156 integrações e Chrome 1440/390/320 aprovados, metas existentes preservadas. Publicado no piloto, imagem comissoes-20261210-r2: backup/migrations/HTTPS/leitura real conferidos, cadastros vazios, dados comerciais e metas preservados, notificações sem reinício e coletor remoto retomado. Evidência docs/validacao-comissoes.json. Regras reais e critérios financeiros dependem de cadastro e homologação da empresa; sem pagamento/folha ou envio automático. Manual docs/PROCESSO_COMISSOES_PREMIACOES.md. Em 11/12, seletor de participantes melhorado: filial explícita, busca nome/código, mês com histórico opcional, limpeza ao trocar loja e proteção de vínculos/códigos. Seis integrações e Chrome 1440/390/320 aprovados; ajuste publicado na imagem filtro-funcionarios-20261211, consulta real/HTTPS e UI publicada com APIs sintéticas conferidos, outros 29 containers sem reinício. Evidência docs/validacao-filtro-funcionarios.json.

<!-- KANBAN:FIM -->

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



## Mapa de progresso — 13/09/2026

**Estamos na etapa 6: expansão de filiais e permissões. Maylon confirmou a conferência dos indicadores do piloto.**

| Etapa | Situação | Entrega / próximo passo |
| --- | --- | --- |
| 1. Importação e banco | Concluída | Histórico de ITUPEVA, cancelamentos e checkpoints |
| 2. Painel e Admin | Concluída | Vendas, PA, ticket, ranking e conferência |
| 3. Publicação Locaweb | Concluída | Domínio .com.br, HTTPS e backup diário |
| 4. Correções do piloto | Concluída | Login e movimentações mobile, fotos via API, cliente persistido junto com a venda |
| 5. Homologação ERP | Confirmada por Maylon | ITUPEVA; pergunta de referência: 01/01 a 09/09/2026 |
| 6. Outras filiais e cargos | Em andamento | 14 filiais liberadas para Admin; histórico em carga; permissões pendentes |
| 7. SaaS comercial | Planejamento futuro | Provisionamento, planos e cobrança |

Atualização de clientes em 13/09: persistência publicada e histórico de 4.031 operações preenchido, sem alterar números ou checkpoints. Detalhes leem somente o banco. 31 testes unitários, 22 de integração e validação pública em celular/desktop aprovados. Evidência: `docs/validacao-clientes.json`. Futuro envio de mensagens usará contatos locais; cadastro unificado e automações continuam pendentes.

Fluxo: importação → painel → publicação → correções → homologação → **expansão (agora)** → SaaS.

Confirmação em 13/09: Maylon respondeu “sim conferido !” à pergunta sobre homologação de ITUPEVA. Registro em `docs/validacao-homologacao.json`; relatório do painel e ficha de aceite na central pessoal. O relatório independente do ERP não foi anexado. A confirmação não altera automaticamente regras de bruto/líquido, devoluções ou filiais autorizadas.

Agrupamento confirmado por Maylon em 13/09: as 14 filiais pertencem ao mesmo ambiente Aeropostale. Admin permanece o único cargo ativo; permissões de usuários restritos ainda serão implementadas.

Expansão publicada em 13/09: 14 cadastros ERP verificados; seletor Admin e troca de filial no celular aprovados. Carga em lotes de sete dias por recurso/filial, com checkpoint persistente e indicação de histórico parcial. Validação: 32 testes unitários e 23 de integração. Ainda pendentes: conclusão e conferência dos históricos novos, além dos cargos e permissões.

Correção de apresentação em 13/09: seletor das 14 filiais passa a exibir `COD_FILIAL` conferido no ERP; IDs internos continuam nos filtros. Publicado e validado em celular, com 24 testes de integração aprovados. Evidência: `docs/validacao-codigos-filiais.json`.

## Cadastro incremental de filiais — publicado em 13/09/2026

- [x] Validar `trans_id` no ERP: a amostra retornou registros maiores que o cursor enviado.
- [x] Persistir cadastro e cursor no tenant, na mesma transação; rollback preserva ambos.
- [x] Atualizar cadastro pelo worker e ler os códigos do banco no seletor, sem consulta ERP no login.
- [x] Preservar autorização separada: novas filiais descobertas não recebem acesso automático.
- [x] Publicar carga inicial dos 14 cadastros, API e worker; primeira rodada incremental automática confirmada sem duplicação. Validação: 35 testes unitários e 27 de integração.
- [ ] Concluir e conferir os históricos das 13 novas filiais; implementar cargos e permissões.

O `trans_id` cadastral não substitui os checkpoints independentes de vendas/cancelamentos. Os incrementais releem a última transação de forma idempotente; falhas não interrompem os outros recursos. Ao alterar a lista autorizada, uma carga total garante a descoberta dos cadastros antigos recém-autorizados.

O Kanban no início deste documento e na central é gerado a partir de `config/roadmap.json`; estados históricos abaixo não alteram o quadro vigente.

Retomada: confira esta tabela, as evidências de validação e a última seção de tarefas. Não usar checklists históricos como status vigente.


## Publicação — 12/09/2026

- Piloto publicado em **https://aeropostale.joinnetwork.com.br** na Locaweb.
- Banco restaurado e conferido: 3.991 operações, 9.541 itens e 75 cancelamentos; hashes, totais e checkpoints iguais à origem antes de ativar o worker.
- HTTPS, login, indicadores, detalhes, logout e restrições de acesso verificados. Evidência: `docs/validacao-producao.json`.
- Worker remoto ativo; worker local parado e desabilitado no `.env`.
- Backup diário configurado; cópia inicial também preservada localmente. Retenção e cópia externa recorrente pendentes.
- Operação: [guia de implantação](deploy/README.md). Homologação dos números permanece pendente.

Esta publicação prevalece sobre referências históricas a implantação ou HTTPS pendentes abaixo.

## Decisão SaaS — 12/09/2026

- [x] Padrão aprovado: `cliente.joinnetwork.tech`, com identidade por cliente desde o login.
- [x] Desenho salvo para implementação futura: [planejamento SaaS](docs/PLANEJAMENTO_SAAS.md).
- [ ] Confirmar provedor DNS e preparar apontamento/HTTPS do piloto. Automação SaaS, planos e cobrança continuam futuros.

## Retomada — 11/09/2026

- [x] SSH `localweb` validado por consulta de leitura; Docker e Compose presentes.
- [x] Piloto local ativo: API e PostgreSQL saudáveis, worker em execução.
- [x] Revalidação: 26 testes unitários e 19 de integração aprovados.
- [x] Corrigir o resumo das cinco divergências conforme confirmação já registrada por Maylon.
- [x] Liberar capacidade no servidor em 12/09: painel antigo removido e limpeza autorizada de journals/cache concluída; 4,8 GB livres e 73% ocupado. Os 12 containers existentes permaneceram ativos.
- [ ] Definir domínio do piloto e concluir preparação de backup, restauração e implantação após resolver espaço.

Diagnóstico e sequência de implantação: [LOCAWEB.md](docs/LOCAWEB.md). Esta atualização prevalece sobre os registros históricos abaixo.


## Refinamentos solicitados por Maylon — 10/09/2026

- [x] Adicionar **PA (peças por atendimento)** ao ranking: peças do cabeçalho divididas pela quantidade de vendas elegíveis, exibidas com duas casas decimais.
- [x] Salvar as URLs de imagem dos itens e exibir miniatura de 40 × 40 px com botão discreto “+” para ampliar nos detalhes das movimentações. Imagens indisponíveis não impedem a consulta dos itens.
- [x] Preencher as imagens do histórico por correspondência de operação/item, sem alterar valores, quantidades, cancelamentos ou checkpoints. Nova passagem concluída sem pendências; evidência em `docs/validacao-imagens.json`.
- [ ] **Maylon:** definir em uma próxima rodada o cadastro das fotos de vendedores (upload manual ou aproveitamento do campo `foto` do ERP). Objetivo: exibir a foto ao lado do nome. Até lá, manter as iniciais.


## Estado atual — 10/09/2026

- [x] Login e painel visual disponíveis em **http://127.0.0.1:3100/**, conectados à API e ao PostgreSQL da filial piloto ITUPEVA.
- [x] Indicadores, gráfico, ranking paginado, filtros de datas, movimentações e detalhes dos itens; tela de conferência das divergências.
- [x] Estados de carregamento, vazio, erro com retentativa e dados parciais; sessão em memória, logout e retorno ao login quando revogada/expirada.
- [x] Layout próprio para desktop, tablet e celular, sem reutilizar os dashboards descartados. Maylon autorizou a criação da interface.
- [x] 25 testes unitários e 18 de integração aprovados. Verificação no Chrome: 13 cenários aprovados, sem erros JavaScript. Evidência: [validacao-interface.json](docs/validacao-interface.json).
- [x] **Maylon:** confirmar as cinco operações como erros do ERP. O painel usa os cabeçalhos preservados e identifica `erro_erp_confirmado`; evidência em [validacao-erros-erp.json](docs/validacao-erros-erp.json).
- [ ] **Maylon:** homologar os totais gerais com o relatório ERP; a confirmação dos cinco erros não substitui essa validação.
- [ ] **Maylon:** confirmar o agrupamento das demais filiais por empresa/tenant para liberar a expansão.
- [ ] **Responsável técnico:** reconsultar as datas das operações antigas após a correção no ERP; expandir a sincronização após a confirmação das filiais e preparar a implantação na Locaweb.

A homologação dos totais permanece pendente; os indicadores usam os cabeçalhos originais das vendas não canceladas. A entrega está disponível localmente. As seções abaixo preservam o histórico; este estado atual prevalece sobre pendências técnicas já resolvidas nas etapas posteriores.

Atualizado em 09/09/2026 após incorporar as respostas de Maylon e desconsiderar a pasta de ideias.

## Direção e decisões já registradas

Objetivo: disponibilizar rapidamente uma aplicação de indicadores de lojas e equipes, acessível por celular, tablet e desktop, preparada para evoluir para SaaS.

As respostas de Maylon prevalecem sobre sugestões anteriores:

- **Usuário inicial:** Admin; hierarquia e nomes de cargos configuráveis por empresa, com permissões por recurso e filial.
- **Escala desejada:** 1 a 100 filiais, conforme `COMECE_AQUI.md`. O diagnóstico anterior menciona 5 lojas atuais; a composição do piloto ainda precisa ser informada.
- **Base técnica definida:** Node.js, PostgreSQL e Docker, conforme `levantamento`.
- **Isolamento:** database por tenant (empresa), conforme resposta no diagnóstico. Filiais da mesma empresa não são tenants independentes por padrão.
- **Sincronização:** polling, buscando atualização próxima do tempo real e usando `trans_id` onde o contrato permitir. Millennium sem webhook, conforme levantamento.
- **Falhas:** preservar cursor; após três erros consecutivos, aumentar intervalo e alertar o administrador pela Talk.
- **Histórico:** retenção por tempo indeterminado solicitada; dimensionar armazenamento, backup e tratamento dos dados pessoais separadamente.
- **Credenciais:** Maylon informou que foram testadas. Não houve consulta ao ERP nesta revisão.
- **Prazo:** o mais breve possível. Datas antigas de dezembro e estimativas de equipe não são compromissos aprovados.

Pendências que exigem resposta estão centralizadas em [tarefas.md](tarefas.md). Este roadmap substitui as propostas conflitantes de sincronização diária, row-level tenancy e cinco indicadores obrigatórios presentes nos documentos antigos.

## Estado comprovado do projeto

Atualização de 09/09/2026: por orientação de Maylon, a pasta `teste` e seus dashboards são ideias inseridas por engano, fora do escopo e sem valor de implementação ou referência visual aprovada. Sua remoção será feita por Maylon. Não há aplicação, backend, banco ou autenticação implementados nesta pasta.

A preparação agora inclui [configuração do piloto](config/piloto.json), [modelo de ambiente](.env.exemple), [contrato em levantamento](docs/CONTRATO_MILLENNIUM.md) e [operações para conferência](docs/DIVERGENCIAS_VENDAS.md). O contrato ainda depende de validação com ERP; não houve chamada externa. As duas divergências anteriores foram preservadas apenas para a análise solicitada por Maylon, sem transformar a amostra descartada em fonte oficial.

## Decisões incorporadas em 09/09/2026

- Piloto interno de vendas aprovado, somente Admin, com acesso a todos os dados das filiais autorizadas. Cobrança apenas na abertura comercial.
- **14 filiais:** 30098400, 30098401, 30098409, 30098495, 30098696, 30098697, 30098704, 30098702, 30098708, 30098795, 30098802, 30098797, 30098699 e 30098297. Agrupamento por tenant ainda a confirmar.
- Carga inicial de **01/01/2026 a 09/09/2026**, seguida de sincronização contínua; intervalo pendente.
- Cada venda tem um vendedor. Operações S são vendas; evento identifica sua natureza. Exibir bruto e líquido após fechar suas definições.
- Hierarquia futura: Admin, Diretoria, Supervisão, Gerentes e Vendas, mantendo nomes configuráveis.
- Hospedagem no servidor existente da **Locaweb**, com capacidade/acesso ainda a levantar.
- SaaS **Join Network**, marca por cliente; piloto **Aeropostale**. Maylon descreverá o visual nas próximas entregas.
- Próximos módulos: **1. Aniversariantes/clientes; 2. Fila de atendimento; 3. Notificações internas; 4. Campanhas Talk**.
- Maylon providenciará fonte de custos. Não há contagem de visitantes; proposta de medição futura no contrato técnico.
- Maylon é responsável pela conferência e operação. A abrangência da retenção de dados pessoais continua pendente.

## Escopo proposto para a primeira entrega

Priorizar vendas, autenticação Admin, filtros por filial/período e consulta de produtos/estoque. Piloto de vendas aprovado em M01; produtos/estoque permanecem na sequência de expansão operacional.

| Indicador/recurso | Regra prevista | Dependência |
|---|---|---|
| Valor de vendas | Somar `valor_final` de operações elegíveis, com cancelamentos e devoluções tratados explicitamente | M04 e reconciliação dos totais |
| Quantidade de vendas | Contar operações distintas pela chave validada | Contrato ERP |
| Ticket médio | Valor de vendas / quantidade de vendas elegíveis | Mesma população no numerador e denominador |
| Peças vendidas | Somar quantidades elegíveis | Conferir cabeçalho versus itens |
| Peças por venda (PA) | Peças / quantidade de vendas elegíveis | Não dividir por clientes únicos |
| Ranking de vendedores | Valor, peças e ticket por identificador do vendedor | Regra para múltiplos vendedores, M04 |
| Produtos e estoque atual | Cadastro enriquecido e saldo por filial/SKU | Validar endpoints e significado de saldo disponível |

Divisão por zero deve produzir estado sem dados, sem inventar valor. Totais por período devem usar a data da operação, não a data atual do navegador.

**Dependentes de dados adicionais:** margem/CMV exigem custo confiável (o exemplo de saldo tem `preco_custo: null`); giro exige estoque médio histórico; sell-through exige entradas/compras; conversão exige visitantes e será compradores ÷ visitantes × 100, nunca uma estimativa baseada só em vendas. Ticket por vendedor é o valor das vendas daquele vendedor dividido pelos seus cupons, não faturamento da loja dividido por vendedores.

## Fase 0 — Fechar contrato de dados e preparar execução

Estado: em andamento documental; implementação ainda não iniciada.

- [x] Inventariar os arquivos e incorporar respostas existentes.
- [x] Registrar as operações divergentes solicitadas por Maylon, sem depender da pasta descartada.
- [x] Incorporar as respostas recebidas de M01–M10.
- [ ] Resolver somente as lacunas registradas como PEND01–PEND07 em `tarefas.md`.
- [ ] Documentar schema de respostas, tipos, campos opcionais, chaves, paginação, cancelamentos, devoluções e datas Millennium.
- [ ] Validar incremental por endpoint, limites de consulta e transporte seguro da conexão atualmente documentada em HTTP.
- [ ] Definir critérios de reconciliação usando relatório do ERP do mesmo período/filial.
- [ ] Preparar fixtures anonimizadas e registrar divergências encontradas.

**Saída:** contrato de dados utilizável, indicadores selecionados e piloto identificado. Ausência de resposta sobre uma funcionalidade bloqueia essa funcionalidade, não as tarefas independentes.

## Fase 1 — Fundação e primeira venda no dashboard

Dependência: contrato mínimo de vendas e filiais da fase 0.

- [ ] Criar repositório e estrutura de backend, frontend, banco e ambiente Docker.
- [ ] Registrar escolhas complementares de framework, fila, cache e hospedagem sem confundi-las com decisões já aprovadas.
- [ ] Modelar cadastro central de empresas e acesso ao banco de cada tenant; migrations, usuários, permissões, filiais, produtos, movimentos, itens, estoque, histórico e cursores.
- [ ] Implementar login Admin e autorização no servidor, com escopo de tenant e filial.
- [ ] Construir conector Millennium no backend, com segredos fora do frontend e dos logs.
- [ ] Importar filiais e vendas, persistir com idempotência e calcular indicadores no backend usando precisão monetária.
- [ ] Entregar dashboard com filtros reais, data da última sincronização, carregamento, vazio e erro.

**Saída:** uma filial reconciliada com ERP; reprocessar a mesma carga não duplica operações; usuário sem permissão não acessa outra empresa ou filial.

## Fase 2 — Atualização contínua e operação das lojas

Dependência: persistência e autorização da fase 1; frequência definida em M03.

- [ ] Implementar polling por tenant/filial/recurso, paginação e concorrência limitada.
- [ ] Avançar cursor apenas após persistir o lote completo com sucesso; retomar sem perda após falhas.
- [ ] Para vendas sem incremental confirmado, avaliar reconsulta de janela com deduplicação e reconciliação, incluindo cancelamentos tardios.
- [ ] Aplicar backoff após três erros consecutivos e integrar alerta Talk conforme M07, com controle de repetição.
- [ ] Incluir vendas resumidas/detalhadas, ranking, produtos e estoque por SKU.
- [ ] Implementar hierarquia configurável e permissões dos demais usuários conforme M05; vendedor limitado às próprias vendas e atendimentos, quando o módulo existir.
- [ ] Criar snapshots de estoque para possibilitar indicadores históricos futuros.

**Saída:** atualização dentro do intervalo acordado, recuperação de falha testada e totais consistentes por filial/período. Capacidade para 100 filiais depende de medição; o piloto terá 14 filiais.

## Fase 3 — Homologação e piloto

- [ ] Testar cálculos com descontos, devoluções, cancelamentos, duplicação, período vazio e mudança de data/fuso.
- [ ] Testar isolamento entre bancos/tenants, permissões, recuperação de sincronização e jornada de login/filtros.
- [ ] Medir carga de sincronização e dashboard para 14 e 100 filiais com dados representativos; registrar limites e latência observada.
- [ ] Preparar ambiente de homologação/produção, HTTPS, logs, healthcheck, backup e restauração verificada.
- [ ] Definir tratamento de dados pessoais, acessos, suporte e responsável operacional.
- [ ] Maylon validar os totais e a experiência nas lojas escolhidas (M10).
- [ ] Liberar o piloto após os critérios acima e registrar feedback.

**Saída:** piloto operacional com números homologados, falhas visíveis e recuperação comprovada.

## Fase 4 — Expansão operacional e SaaS

Prioridade a confirmar em M09; manter estes requisitos do levantamento no backlog:

- [ ] Fila de atendimento e vínculo entre atendimento, vendedor e venda.
- [ ] Clientes novos e aniversariantes por dia, semana e mês; definir novo cliente e disponibilidade dos dados.
- [ ] Notificações da hierarquia para equipes.
- [ ] Campanhas e WhatsApp via Talk, com público, permissões e regras de envio definidos.
- [ ] Comparativos históricos e entre filiais; vendas por canal quando houver origem confiável.
- [ ] Margem, giro, sell-through e conversão após obter os dados necessários.
- [ ] Billing, planos, preços, gateway, portal e onboarding comercial conforme M08.
- [ ] Exportações, BI, outros ERPs, app nativo e recursos de IA após validar a operação principal.

**Sequência aprovada:** piloto interno antes da cobrança SaaS, conforme M01/M08; a necessidade de billing no lançamento comercial permanece. Os preços e limites Free/Pro conflitantes dos documentos anteriores são sugestões não aprovadas.

## Sequência, prazo e recursos

Caminho crítico: **contrato ERP → persistência e acesso → indicadores reconciliados → polling → homologação → piloto**.

Não há data de lançamento ou orçamento fechado. Planejar datas após conhecer equipe/disponibilidade e respostas M01–M06. O orçamento deve separar desenvolvimento (pessoas/horas), hospedagem da aplicação, PostgreSQL, armazenamento/backups, monitoramento, domínio e Talk. Não reutilizar cotações antigas como valores atuais.

O refinamento do backlog podem avançar enquanto o contrato de dados é validado. Campanhas, billing e integrações futuras não devem bloquear o piloto conforme a sequência aprovada.

## Progresso em 09/09/2026 — descontos esclarecidos

Maylon confirmou as duas diferenças como descontos no cabeçalho e forneceu respostas completas com novos campos. As operações 30835456 e 30835576 conciliam com `subtotal dos itens + v_acerto = valor_final`; `acerto` é percentual informativo, sem nova aplicação do desconto.

Foi iniciado o backend com um módulo isolado de reconciliação em centavos e fixtures sem cadastros pessoais. **7 testes aprovados**. Isso atualiza o estado anterior de ausência total de código: servidor, banco, autenticação, integração e dashboard continuam pendentes. Não há dependência dos dashboards descartados.

A causa das duas diferenças está resolvida. Permanecem as regras gerais de bruto/líquido, frete/cortesia e devoluções, além de paginação/incremental e infraestrutura, conforme a seção mais recente de `tarefas.md`.

## Integração de vendas validada — 09/09/2026

Próximo marco concluído: leitura autenticada de 80 vendas de ITUPEVA, de 06 a 07/09/2026, com 100% de conciliação exata entre itens, ajuste monetário e total do ERP. Evidência em [validacao-vendas.json](docs/validacao-vendas.json). Não houve duplicidade na chave candidata neste lote.

O retorno não inclui `trans_id`. Antes da importação histórica, validar limites/paginação e mecanismo de atualização; preparar persistência por tenant e reprocessamento idempotente. A validação de dois dias não equivale à carga de janeiro em diante nem à homologação das 14 filiais.

## Chave e sequência confirmadas na análise — 09/09/2026

Maylon definiu a chave da operação como **(cod_operacao, tipo_operacao, filial)**, dentro do banco do tenant. Os scripts passam a usar essa combinação para detectar duplicidades.

Consulta de ITUPEVA de 01 a 08/09/2026: 159 operações, sendo **154 vendas S e 5 entradas E**; nenhuma chave composta repetida. Separando por tipo e filial, não houve ID de uma data posterior menor que ID de data anterior. As inversões observadas ao misturar tipos eram entre sequências S e E. A resposta da API não está ordenada por código e há saltos na numeração do conjunto.

Isso indica crescimento por data nessa amostra, mas não prova sequência global, ordem de criação nem suporte a filtro “maior que”. A chave composta identifica a operação; não substitui cursor de atualização. Alterações e cancelamentos antigos ainda exigem reconsulta/reconciliação.

- [ ] **Maylon / ERP:** confirmar se `cod_operacao` é sempre crescente dentro de tipo e filial e se existe filtro para códigos maiores que o último importado. O filtro documentado de código exato não comprova essa capacidade.

Evidência: `docs/sequencia-cod-operacao.json` (na raiz do projeto).

## Atualização — cancelamentos em fluxo separado (09/09/2026)

- [x] **Maylon:** confirmar código crescente por tipo + filial. Essa confirmação está encerrada.
- [x] **Responsável técnico:** validar `LISTAVENDASCANCELADAS` com filial e datas: HTTP 200, operação 30836007/S retornada. Filial obtida do contexto da consulta, pois não vem no corpo.
- [x] **Responsável técnico:** preparar processamento idempotente de cancelamentos e testar repetição, isolamento de chaves, cancelamento antes da venda e rejeição de lote inválido. Total: 11 testes aprovados incluindo reconciliação.
- [ ] **Maylon:** confirmar se as datas do endpoint filtram `data_cancelou`. Pergunta apresentada durante a validação.
- [ ] **Responsável técnico:** integrar jobs independentes de novas operações e cancelamentos, com checkpoint persistente, sobreposição de datas, atualização dos indicadores e recuperação após falhas. Ainda não implementados o banco e o agendador.
- [ ] **Maylon / ERP:** informar suporte/parâmetro de filtro de código maior que o último e paginação/limites. Código crescente já confirmado não precisa ser validado novamente.

Plano detalhado: `docs/SINCRONIZACAO_VENDAS.md` na raiz do projeto. A solução está adequada para o fluxo de cancelamentos, condicionada à semântica do filtro pela data do cancelamento.

## Filtros de cancelamento confirmados — 09/09/2026

- [x] **Maylon:** disponibilizar `data_caninicial` e `data_canfinal`, específicos da data de cancelamento. Esta pendência está encerrada; não usar os filtros de data da venda para o job de cancelamentos.
- [x] **Responsável técnico:** validar consulta real com ambos os filtros em 09/09/2026: HTTP 200, cancelamento 30836007/S retornado. O endpoint agora também retorna `filial = 30098297`; validar contra a filial solicitada. Evidência atualizada em `docs/validacao-cancelamentos.json`.
- [x] **Responsável técnico:** implementar conector e ciclo em `backend/src/sincronizar-cancelamentos.mjs`, com validação de período/filial, recusa de resposta explicitamente incompleta, retomada com sobreposição e checkpoint solicitado apenas depois da gravação dos eventos.
- [x] **Responsável técnico:** executar 15 testes, todos aprovados. Incluem filtros novos, retorno fora do período, paginação indicada, retomada após intervalo e ordem de gravação.
- [ ] **Responsável técnico:** implementar adaptador PostgreSQL com transação real, isolamento por tenant, bloqueio de ciclos concorrentes e agendador. O ciclo atual depende de um repositório injetado; os testes não comprovam rollback de um banco real. Nenhum polling contínuo foi ativado.
- [ ] **Maylon:** preencher `CONTROL_DATABASE_URL` e `TENANT_DATABASE_URL` no `.env` para a conexão persistente, ou indicar que o PostgreSQL deve ser provisionado localmente. As duas variáveis ainda estão vazias.

As observações anteriores sobre filtros de datas ainda indefinidos e ausência de filial no retorno foram superadas por esta validação. Limites/paginação geral e busca de novas operações por código maior continuam em aberto; uma resposta completa de um evento não comprova limites gerais.

## PostgreSQL local pronto

- [x] Criar `compose.yaml`, iniciar Docker Desktop e subir PostgreSQL 17 com volume persistente e healthcheck saudável.
- [x] Criar bancos `varejo_control` e `varejo_aeropostale`, com usuários/senhas distintos e bloqueio de conexão cruzada.
- [x] Preencher `CONTROL_DATABASE_URL` e `TENANT_DATABASE_URL` no `.env`, preservando tokens existentes. Pendência anterior de banco local encerrada.
- [x] Validar autenticação, criação/escrita/leitura em transação revertida e recusa de acesso cruzado. Serviço disponível em `127.0.0.1:55432`.
- [ ] Próxima etapa: migrations das operações/cancelamentos/checkpoints e adaptador transacional PostgreSQL. Não há carga ERP nem agendador persistente ativado nesta entrega.

Instruções de operação: `database/README.md`. Banco instalado localmente; servidor Locaweb ainda não alterado.

## Persistência PostgreSQL implementada — 09/09/2026

- [x] **Responsável técnico:** aplicar migrations versionadas no banco central e no tenant, com tabelas de operações, cancelamentos e checkpoints, identidade do tenant e view de operações ativas.
- [x] **Responsável técnico:** implementar repositório com transação real, consultas parametrizadas, bloqueio por filial e verificação da identidade do tenant. Cancelamentos e checkpoint são confirmados juntos; falha reverte ambos.
- [x] **Responsável técnico:** testar cancelamento antes/depois da venda, reimportação sem reativar cancelada, chave composta, concorrência, isolamento e rollback. **15 testes unitários + 8 testes de integração PostgreSQL aprovados**. Schemas temporários removidos ao final.
- [x] **Responsável técnico:** consultar e gravar duas vezes o cancelamento real 30836007/S de ITUPEVA em 09/09/2026. Conferência final: **1 registro**, sem duplicação; checkpoint nulo porque a execução foi uma amostra. Evidência: `docs/validacao-persistencia.json`.
- [x] **Responsável técnico:** disponibilizar `npm run db:migrate`, `npm run test:integration` e `npm run sync:cancelamentos`. Instruções em `database/README.md`.
- [ ] **Responsável técnico:** implementar importação completa de vendas/itens e carga histórica em janelas, confirmar paginação e então ativar agendamento e recuperação periódica. Não houve importação do histórico nem polling contínuo nesta entrega.
- [ ] **Maylon:** confirmar agrupamento das demais filiais por tenant. A filial ITUPEVA já validada está liberada no comando; as outras não foram importadas. Informar parâmetro de filtro por código maior e paginação quando disponível; crescimento do código e filtros de cancelamento já estão confirmados.

As pendências antigas de banco vazio e ausência de adaptador transacional estão resolvidas. O banco local é operacional; deploy na Locaweb continua separado.

## Histórico e worker periódico — 09/09/2026

- [x] Implementar importação diária de operações, itens e vendedor, com checkpoints separados de vendas/cancelamentos, persistência transacional e recuperação por janela.
- [x] Tratar duplicatas idênticas da API sem duplicar registros; recusar dados conflitantes. Encontrada cópia idêntica da chave 30808763/S/30098297 em 07/04/2026.
- [x] Executar **21 testes de regra e 10 de integração PostgreSQL**, todos aprovados.
- [x] Gravar **1.251 operações** (1.190 S e 61 E) e **2.911 itens**, com checkpoint até **10/04/2026**. Das operações importadas, 1.173 conciliadas; 78 entradas/canceladas não elegíveis. Zero chaves duplicadas no banco.
- [x] Carregar **75 cancelamentos** de janeiro até **09/09/2026** em fluxo separado.
- [x] Construir e iniciar o serviço Docker `sync-worker`, restrito a ITUPEVA, intervalo base **360 segundos**, retentativas persistentes e backoff após três falhas. `SYNC_ENABLED=true`. Não envia mensagens Talk.
- [ ] **Maylon / ERP:** corrigir HTTP 400 em LISTAVENDAS, filial 30098297, **11/04/2026**: `Error trying to write field numero at MILLENIUM!JOINNETWORK.VAREJO.ENDERECOS to N`. Maylon respondeu “ok”; o novo teste ainda falhou. Não pular a data nem avançar checkpoint. Após correção, o worker retomará automaticamente.
- [ ] Concluir a carga de vendas de 11/04 em diante e homologar os totais com o ERP. A carga histórica **não está completa**.
- [ ] Confirmar agrupamento das outras filiais antes de habilitá-las. Agendamento e persistência da filial piloto já estão ativos; deploy Locaweb e reconciliação de alterações antigas continuam pendentes.

Evidência: `docs/validacao-historico.json`. Operação: `database/README.md`.

## Correção de 11/04/2026 confirmada

- [x] **Maylon / ERP:** corrigir a serialização do campo `numero` do endereço. Nova consulta de 11/04/2026 para ITUPEVA retornou 26 operações válidas e nenhuma chave duplicada.
- A falha anterior `ERP_HTTP_400` desse dia foi resolvida; carga retomada do checkpoint preservado. O resultado final da retomada será registrado abaixo.

## Retomada concluída após correção de 11/04

- [x] Validar novamente 11/04: 26 operações e nenhuma chave repetida.
- [x] Retomar do checkpoint e concluir a carga inicial de ITUPEVA de **01/01 a 09/09/2026**, com checkpoints de vendas e cancelamentos em 09/09 e falhas consecutivas zeradas.
- [x] Conferir **3.968 operações** (3.835 S e 133 E), **9.477 itens** e **75 cancelamentos**, sem chaves duplicadas. Classificação de conciliação: 3.769 conciliadas, 194 não elegíveis (entradas/canceladas) e 5 com quantidade divergente.
- [x] Reativar o worker periódico no Docker, com intervalo base de 6 minutos.
- [ ] **Maylon / ERP:** conferir as cinco operações com diferenças de quantidade e valor dos itens: **30816297, 30817402, 30824570, 30824900 e 30826165**. Detalhes em `docs/CONFERENCIA_HISTORICO.md`. Valores originais preservados. Após corrigir, reconsultar essas datas antigas explicitamente.

O bloqueio de 11/04 está resolvido. Importação inicial concluída para a filial piloto; homologação dos números e expansão para outras filiais permanecem pendentes. Evidência: `docs/validacao-historico.json`.

## API e acesso Admin entregues — 10/09/2026

- [x] Criar Admin inicial no banco central, com hash scrypt de senha e sessão opaca de 8 horas, revogável no logout. Credenciais iniciais somente em `ADMIN_EMAIL`/`ADMIN_PASSWORD` no `.env`; não foram exibidas. Cadastro público e recuperação de senha não fazem parte desta etapa.
- [x] Implementar login, logout, usuário atual, filiais autorizadas, indicadores com série diária, vendas paginadas, ranking por vendedor e detalhe por chave composta. Tenant fixado no servidor; acesso piloto limitado a ITUPEVA.
- [x] Usar operações S não canceladas para totais, ticket e PA, com valores do cabeçalho ERP. Exibir pendências, checkpoints e último sucesso. As cinco divergências continuam sinalizadas; bruto/líquido e devoluções permanecem sujeitos à homologação.
- [x] Subir serviço `api` no Docker, saudável em **http://127.0.0.1:3100**. Porta 3000 ocupada por outro serviço; `PORT` local atualizado para 3100. Worker e banco mantidos.
- [x] Executar **24 testes de regra + 18 de integração**, todos aprovados. Verificar também no banco real: login/indicadores/ranking/vendas/detalhe/logout HTTP 200; anônimo 401; filial não autorizada 403; sessão revogada após logout.
- [x] Documentar rotas em `apis/painel.md` e contrato OpenAPI em `apis/painel.openapi.json`. Evidência em `docs/validacao-api.json`. No recorte de 01/01 a 09/09: 3.774 vendas elegíveis, cinco com pendência; listagem e indicadores com mesma contagem.
- [x] **Maylon:** autorizar a criação da interface com direção visual própria; dashboards descartados desconsiderados.
- [x] Implementar interface de login e painel conectados à API, estados de erro/vazio/dados parciais, filtros e conferência das operações. Concluído em 10/09/2026; veja o estado atual no início deste documento.

Sessões opacas persistidas substituem a sugestão histórica de JWT nesta implementação inicial, permitindo revogação imediata sem lista externa de bloqueio. Sem expansão das outras filiais e sem deploy na Locaweb nesta etapa.

Endereço definitivo informado por Maylon para o piloto: `aeropostale.joinnetwork.com.br`. Apontamento A para a Locaweb confirmado em 1.1.1.1; propagação ainda não uniforme. Publicação e HTTPS pendentes. O padrão `.tech` anterior permanece apenas referência da discussão SaaS futura.
