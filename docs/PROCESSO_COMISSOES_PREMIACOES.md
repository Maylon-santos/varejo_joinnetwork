# Comissões e premiações por cargo

**Implementação de 10/12/2026, validada em ambiente isolado.** Cadastros mensais por loja e cargo, prévia, aprovação, relatório para o DP e registro de pagamento. Publicado no piloto, com cadastros vazios. Não foram cadastradas regras comerciais reais.

## Como utilizar

1. Abra **Metas e Comissões → Comissões** e selecione loja e competência.
2. Em **Regras por cargo**, cadastre comissão percentual ou premiação fixa. Escolha explicitamente o cargo e a base (loja ou vendas próprias), as condições e a situação da regra. Não há percentuais comerciais predefinidos.
3. Em **Participantes**, clique em **Vincular participante**. Confira a **Loja / filial** e a competência; busque o funcionário pelo nome ou código. A lista inicial mostra quem teve vendas não canceladas no mês. Marque **Incluir funcionários do histórico desta filial** para localizar outros nomes. Se trocar de loja no novo cadastro, selecione novamente o funcionário; a seleção anterior é limpa. Na edição, a filial permanece fixa. Quem já está vinculado fica identificado e indisponível para novo vínculo duplicado. Para quem não possui código, escolha **Sem código Millennium · cadastro manual**. Informe cargo, participação e eventual ajuste justificado.
4. Em **Apuração e fechamento**, confira os valores e abra a memória de cálculo de cada pessoa. Resolva as pendências de vendas, metas, regras e códigos. A competência precisa estar encerrada e os checkpoints de vendas/cancelamentos precisam alcançar o fim do mês.
5. Clique em **Aprovar fechamento**. Confirme a conferência integral com o ERP e o critério comercial, informando uma referência. Uma prévia alterada exige nova consulta antes da aprovação.
6. Baixe o relatório CSV aprovado, encaminhe pelo canal da empresa e use **Registrar envio ao DP** para informar destinatário, canal e referência. O painel não envia e-mails automaticamente. Se o relatório substituir outro, confirme que a correção foi comunicada ao DP.
7. Depois do pagamento, use **Registrar pagamento** com data e referência. Esta ação registra o total do fechamento; não executa transferência nem integra a folha.

**Meses posteriores:** em Regras por cargo, use **Aplicar aos próximos meses**, escolha até qual mês (até doze posteriores), gere a prévia e selecione os destinos. Meses com regras existentes ficam desmarcados; selecioná-los confirma a substituição. Meses fechados ficam protegidos. Apenas as regras são copiadas; participantes e ajustes de cada mês são preservados.

**Acesso inicial:** somente o perfil administrativo recebe as cinco permissões novas. Diretoria e Supervisão podem receber autorizações explícitas e separadas de consulta, cadastro, aprovação/reabertura, envio ao DP e pagamento, sempre com filiais atribuídas. O acesso a Metas não libera remuneração. Não há consulta individual pelo vendedor nesta entrega. O cadastro manual sem código Millennium é mensal; não há associação automática da pessoa entre meses ou lojas pelo nome.

**Limites desta entrega:** uma comissão por cargo/loja/mês; prêmios distintos acumulam e faixas do mesmo grupo concedem somente a maior faixa elegível, com condições e valores crescentes. Não há rateio por pessoa/dias, cálculo automático de devoluções, pagamento parcial, envio automático ao DP ou ajuste automático de diferenças após pagamento. O fechamento pago é preservado; diferenças exigem lançamento manual justificado em outra competência, com referência ao fechamento original na justificativa. Não há baixa bancária automática.

A aprovação utiliza os cabeçalhos de vendas S não canceladas, por data da operação, e não subtrai entradas E. A empresa confirma esse critério para o fechamento depois de conferir descontos, frete e devoluções. Cobertura por checkpoint não substitui essa conferência. Os detalhes abaixo registram o processo e os critérios comerciais a configurar em cada implantação.

## O que foi solicitado

- Comissões definidas por cargo: **Gerente, Subgerente, Vendedor responsável e Vendedor**.
- Premiações também configuradas por cargo.
- Cadastros no mesmo padrão de Metas: loja, mês, formulário, acompanhamento, edição e histórico.
- Envio do fechamento aprovado ao Departamento Pessoal (DP), antes do registro do pagamento.

As bases de cálculo, percentuais, condições e valores abaixo são propostas para aprovação. Nenhuma taxa ou premiação real foi definida.

## Organização no painel

Acessar **Menu → Metas e Comissões**, com os submenus **Metas** e **Comissões**. Em Comissões há três abas:

| Aba | Finalidade |
| --- | --- |
| Regras por cargo | Definir comissões percentuais, premiações fixas, bases e condições |
| Participantes | Vincular cada pessoa à loja e ao cargo do mês |
| Apuração | Consultar a prévia, conferir pendências, aprovar, enviar ao DP e registrar o pagamento |

Usar os mesmos componentes de Metas: seletor de loja por código e nome, competência mensal, filtros, cartões de resumo, tabelas e formulário em janela adaptada ao celular. A competência é independente dos filtros de outros dashboards.

O mês completo define a regra. Um intervalo parcial acompanha o resultado até aquela data: a comissão prevista usa a base vendida no intervalo, mantendo o percentual cadastrado. O filtro não rateia a meta mensal nem o valor fixo do prêmio.

## Comissão e premiação

**Comissão** é o percentual aplicado à base de vendas escolhida para o cargo. **Premiação** é um valor adicional condicionado a um resultado, como atingir a meta de vendas, PA ou ticket médio.

Proposta inicial: permitir comissão e premiação no mesmo mês. O relatório apresenta os dois valores separadamente e mostra o total previsto por pessoa. O fechamento aprovado registra valores a pagar e segue para o DP. O processo inclui esse encaminhamento e o registro posterior do pagamento; execução bancária e integração direta com a folha ficam fora desta primeira etapa.

## Bases sugeridas por cargo

| Cargo | Base de comissão sugerida | Referência de meta para premiação |
| --- | --- | --- |
| Gerente | Vendas válidas da loja | Meta mensal da loja |
| Subgerente | Vendas válidas da loja | Meta mensal da loja |
| Vendedor responsável | Vendas próprias como proposta inicial; confirmar se sua função deve usar o resultado da loja | Meta individual ou da loja, conforme a escolha |
| Vendedor | Vendas próprias na filial | Metas individuais de vendas, PA e ticket médio |

O formulário permite escolher **Vendas da loja** ou **Vendas próprias**; a tabela acima orienta o preenchimento e não substitui a decisão comercial. Para um cargo baseado na loja, cada participante elegível recebe o cálculo da regra. Não há divisão automática entre pessoas do mesmo cargo. Se a intenção for um valor coletivo a repartir, a regra de rateio precisa ser definida antes da implementação.

As vendas próprias usam filial e código do vendedor no Millennium. O nome exibido serve para consulta, não para associar vendas entre pessoas ou filiais.

## Cadastro da comissão por cargo

1. Selecionar a loja e o mês em **Comissões por cargo**.
2. Clicar em **Definir comissão** e escolher um dos quatro cargos.
3. Escolher a base: **Vendas da loja** ou **Vendas próprias**.
4. Informar o percentual de comissão.
5. Definir se a comissão é independente da meta ou depende de atingir a meta associada à base.
6. Conferir os participantes alcançados pela regra e a simulação do mês.
7. Clicar em **Salvar regra**.

| Campo | Comportamento proposto |
| --- | --- |
| Loja e mês | Obrigatórios e explícitos, como no cadastro de Metas |
| Cargo | Gerente, Subgerente, Vendedor responsável ou Vendedor |
| Base de vendas | Loja ou próprias; obrigatória |
| Percentual | Informado com até duas casas decimais; campo vazio não significa zero |
| Condição | Sem condição de meta ou atingir a meta mensal associada |
| Situação | Ativa ou desativada para aquela competência |

Haverá uma regra de comissão por loja, mês e cargo. O percentual pode variar entre cargos, lojas e meses. Percentual zero é uma configuração explícita; ausência de regra aparece como **Sem regra**, sem presumir percentual zero.

Proposta de cálculo: **comissão = base válida × percentual**. Somar a base em centavos e arredondar o resultado final para centavos por pessoa, regra e competência, sem somar arredondamentos por venda.

Quando houver condição de meta, a referência será a meta mensal já cadastrada em Metas. Meta ausente ou igual a zero deixa essa condição pendente; não equivale a 100% de atingimento. Na opção sem condição de meta, a ausência de meta não impede calcular a comissão.

## Cadastro da premiação por cargo

1. Selecionar loja e mês em **Premiações por cargo**.
2. Clicar em **Cadastrar premiação**, informar seu nome e escolher o cargo.
3. Escolher o resultado avaliado: loja ou vendedor.
4. Escolher as condições e o percentual de atingimento exigido para cada meta aplicável.
5. Informar o valor do prêmio em reais.
6. Conferir participantes, referências e prévia; clicar em **Salvar premiação**.

| Campo | Exemplo ilustrativo |
| --- | --- |
| Nome | Resultado mensal |
| Cargo | Vendedor |
| Resultado avaliado | Individual |
| Condição de vendas | Atingir pelo menos 100% da meta individual |
| Condições adicionais | PA e/ou ticket médio, quando escolhidos e com metas cadastradas |
| Valor do prêmio | Valor em reais informado no cadastro |
| Acumular com outros prêmios | Sim ou não, com a combinação explicitada na prévia |

Proposta inicial: **valor fixo por participante elegível**, com condições ligadas às metas já existentes. Metas de PA e ticket são individuais no painel atual; uma premiação por loja usará a meta de vendas da loja nesta etapa.

Quando uma premiação exigir vários indicadores, **todos deverão ser atingidos**. Meta ausente, zero ou indicador indisponível deixa a condição pendente; não libera nem reprova automaticamente o participante. PA e ticket usam as somas do período, sem média de médias.

Prêmios diferentes poderão ser acumuláveis se isso estiver definido no cadastro. Se houver faixas da mesma premiação, como 100% e 110% da meta, a proposta é considerar somente a maior faixa atingida. Configurações sobrepostas sem regra de acumulação deverão ser resolvidas antes de salvar ou fechar a apuração.

## Participantes e cargo do mês

O **cargo comercial para comissão** será um vínculo próprio, separado do perfil de acesso ao painel. Ser gerente na regra de comissão não concede permissões de administração. A função em texto livre hoje informada nas metas individuais não será convertida automaticamente em um desses cargos.

O cadastro mensal do participante terá loja, identificação da pessoa, cargo e situação de participação. O código Millennium será obrigatório para bases individuais. Quem recebe pelo resultado da loja poderá ser cadastrado mesmo sem vendas próprias ou usuário de login; será necessário um identificador interno estável.

O painel lista vendedores a partir do histórico de operações da filial. O filtro inicial considera vendas válidas da competência; o histórico opcional continua disponível para quem não vendeu no mês. Isso não confirma vínculo ativo, férias ou desligamento no RH. Por isso, incorporar gerentes sem vendas exige esse cadastro complementar; não basta usar a lista de quem vendeu no mês.

Proposta inicial: um cargo por participante, loja e mês. Troca de cargo durante o mês, admissão, férias, afastamento ou transferência exigem revisão da participação e ajuste manual justificado. **Não haverá rateio automático por dias** nem inferência da admissão a partir das vendas. Uma troca no mês não poderá gerar duas comissões sobre a mesma base sem tratamento explícito.

Um mesmo código de vendedor em filiais diferentes continuará sendo tratado no escopo de cada filial. Associação de uma mesma pessoa entre lojas exigirá confirmação; não haverá união por nome.

## Cadastro para meses posteriores

Seguir a experiência das metas em lote: escolher **Aplicar até**, gerar uma prévia por mês e confirmar apenas os meses selecionados, até doze competências.

A cópia repete a configuração da regra, sem aumentar percentuais, copiar resultados ou renovar pagamentos. Meses com regra existente ficam desmarcados; substituir exige confirmação explícita. Competências aprovadas ou pagas não serão sobrescritas. Cada mês usa suas próprias metas e participantes; faltas de configuração aparecem na prévia. Não haverá renovação agendada.

## Apuração e fechamento

Fluxo definido para o processo: **cadastrar regras → vincular participantes → consultar prévia → conferir pendências → aprovar fechamento → enviar para o DP → registrar pagamento**.

| Situação | O que representa |
| --- | --- |
| Em apuração | Prévia do mês aberto, sujeita a sincronizações e alterações de regras |
| Aguardando conferência | Há regra, vínculo, meta ou informação comercial que impede aprovar |
| Aprovada | Base, metas, regras, participantes e valores registrados para o fechamento |
| Enviada ao DP | Encaminhamento da versão aprovada registrado com responsável, data, destinatário e referência do envio |
| Pagamento registrado | Responsável informou data e referência do pagamento, preservando o fechamento |

Salvar uma regra de um mês aberto torna a configuração vigente para a prévia, como ocorre nas metas. Aprovar o fechamento é uma ação separada: ela exige competência encerrada e pendências resolvidas. O sistema mostrará a última sincronização e o período efetivamente coberto. Checkpoints atualizados, sozinhos, não comprovam que as vendas coincidem com o ERP.

O fechamento guardará a versão das regras e metas, as operações consideradas, os participantes, ajustes e os valores finais, com responsável e horário. Alterar uma regra ou meta durante o mês recalcula a prévia e exige nova revisão. Depois da aprovação, mudanças não recalculam silenciosamente o valor fechado.

Uma competência aprovada poderá ser reaberta por pessoa autorizada, com motivo e nova versão. Se já houver pagamento registrado, uma diferença será apresentada como ajuste separado para aprovação em competência aberta, com referência ao fechamento original. Não haverá desconto ou cobrança automática.

### Envio ao Departamento Pessoal

A ação **Enviar para o DP** estará disponível somente para uma versão aprovada do fechamento. O relatório identificará loja, competência, versão, participantes e cargos, com comissão, premiação, ajustes, total por pessoa e total do fechamento. Os dados de identificação necessários ao DP e o formato do relatório serão definidos antes da implementação.

O encaminhamento terá responsável, data e hora, destinatário, canal, versão do relatório e referência ou comprovante do envio. Gerar ou baixar o arquivo não marcará o fechamento como enviado. Se houver envio pelo sistema, uma falha manterá a situação **Aprovada** e permitirá nova tentativa sem duplicar o registro. Se o encaminhamento for externo, a pessoa autorizada registrará sua realização e a referência correspondente. O canal de envio ainda precisa ser escolhido; não está definido um disparo automático por e-mail.

Depois do encaminhamento, o fechamento ficará na situação **Enviada ao DP**. Isso não representa pagamento. O registro do pagamento será uma ação separada, posterior ao envio, com responsável, data e referência, vinculada à versão aprovada encaminhada.

Reabrir um fechamento já enviado preservará o relatório e o histórico do envio anterior. A nova versão precisará ser conferida, aprovada e encaminhada novamente, identificada como substituição da anterior. O painel destacará a necessidade de comunicar a correção ao DP; não reutilizará o status de envio de uma versão anterior.

## Origem das vendas e cuidados na apuração

Proposta de competência: usar a **data da operação recebida do Millennium**, dentro do mês e da filial selecionados. Usar data de faturamento, recebimento ou emissão fiscal será outra regra, caso a empresa prefira esses critérios.

- Vendas canceladas, inclusive por evento recebido separadamente, ficam fora da base.
- Vendas sem código de vendedor ficam destacadas: podem compor a base da loja quando válidas, mas não serão atribuídas a uma pessoa fictícia.
- A prévia mostra pendências de conferência da base utilizada. Não excluir silenciosamente operações para fazer o resultado parecer conciliado. Divergências relevantes e ausência de cobertura impedem aprovar o fechamento até sua resolução.
- Bruto/líquido, descontos, frete e devoluções precisam de critério comercial aprovado para comissão. O painel atual usa valores dos cabeçalhos de vendas S não canceladas e não subtrai entradas E como devoluções. Esse comportamento não define automaticamente a base final de remuneração.
- Cancelamento ou devolução identificado depois de um fechamento gera uma diferença para revisão. Entradas E não produzirão estorno de comissão sem identificação e vínculo válidos com a operação original.
- Ajustes manuais serão lançamentos separados, com valor, justificativa e autoria; não modificarão as vendas do ERP para alterar uma comissão.

## Informações para acompanhar

Cartões por seleção: **base de vendas, comissão prevista, premiação prevista, total previsto e participantes com pendência**. Resultados provisórios e aprovados serão apresentados separadamente.

| Participante | Cargo | Base de cálculo | Comissão | Premiação | Ajustes | Total | Situação |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pessoa identificada na loja | Cargo do mês | Valor considerado e origem loja/próprias | Percentual e valor | Condições e valor | Valor e justificativa | Soma das parcelas | Prévia, pendente, aprovada, enviada ao DP ou pagamento registrado |

Ao abrir uma linha, consultar a memória de cálculo por regra, com base de vendas, condições atingidas ou pendentes e valor. A conferência individual das operações utiliza as áreas Movimentações e Conferência do painel. O fechamento preserva as identificações e os dados utilizados no cálculo, incluindo operações excluídas, metas e versões; não depende de recalcular as vendas atuais.

## Exemplo de cálculo

**Valores e percentuais fictícios, apenas para avaliar o processo.**

Uma pessoa no cargo Vendedor teve R$ 50.000,00 em vendas próprias válidas. Com uma comissão de 1%, o valor previsto é R$ 500,00. Se houver prêmio de R$ 300,00 por atingir a meta individual e a condição for cumprida, o total previsto será R$ 800,00, antes de ajustes.

Uma pessoa no cargo Gerente, com base nas vendas da loja de R$ 200.000,00 e comissão ilustrativa de 0,20%, teria R$ 400,00 previstos. Isso não depende do código do gerente nas vendas da equipe. Se duas pessoas tiverem a mesma regra com participação integral, a prévia mostrará R$ 400,00 para cada uma; um rateio coletivo exigirá outra definição.

## Acesso e histórico

Proposta: manter a experiência de administração das Metas e os vínculos de filiais, com autorizações específicas para consultar valores, editar regras, aprovar fechamentos, enviar ao DP e registrar pagamentos. Permissão de cadastrar metas não deverá liberar remuneração automaticamente. Relatórios de remuneração e comprovantes de envio seguirão essas mesmas restrições de acesso.

O acesso será conferido no servidor em cada consulta e gravação. A eventual consulta de resultados pelo próprio vendedor dependerá de permissão específica e ficará limitada à pessoa corretamente vinculada, sem expor remuneração da equipe.

Edição concorrente deve ser recusada quando outra pessoa já salvou uma versão mais recente. Repetir a mesma confirmação após falha de conexão não duplicará regras ou lançamentos. Desativar ou remover uma configuração preservará o histórico; não apagará fechamentos ou pagamentos.

## Definições comerciais para cada implantação

1. **Base por cargo:** gerente e subgerente sobre a loja; vendedor responsável e vendedor sobre vendas próprias, ou outra combinação?
2. **Taxas:** quais percentuais por cargo e se dependem de atingir meta?
3. **Premiações:** valores fixos por pessoa, condições de vendas/PA/ticket, faixas e possibilidade de acumulação?
4. **Pessoas do mesmo cargo:** cada uma recebe integralmente a regra ou existe divisão de um valor coletivo?
5. **Base comercial:** qual valor usar para descontos, frete, cancelamentos e devoluções, incluindo eventos após fechamento?
6. **Participação parcial:** confirmar ajuste manual para mudança de cargo, admissão, férias e afastamento, sem proporcionalidade automática.
7. **Fechamento e acesso:** quem consulta, configura, aprova, reabre, envia ao DP e registra pagamento?
8. **Encaminhamento ao DP:** qual destinatário, canal e formato de relatório serão utilizados, e quais identificadores dos participantes são necessários?

## Critérios para a implementação

- Conferir a experiência em computador e celular contra o padrão de Metas.
- Testar independência entre lojas, cargos, pessoas e competências, incluindo bases da loja e individuais.
- Validar valores exatos, arredondamento, ausência de regra, percentual zero, meta ausente/zero e combinação de prêmios.
- Impedir pagamento duplicado, associação por nome, soma de cargos sobrepostos e alteração silenciosa de fechamento.
- Conferir que somente versões aprovadas podem seguir ao DP, que falhas ou downloads não marcam envio e que novas tentativas não duplicam o registro.
- Validar substituição de relatório após reabertura, vínculo entre envio e versão e separação entre encaminhamento ao DP e registro de pagamento.
- Testar cancelamento tardio, falha de sincronização, pendências financeiras, revisão de metas/regras e ajustes auditados.
- Validar permissões próprias e restrição por filial antes de utilizar dados reais ou registrar pagamentos.

Referências do padrão existente: [Metas por loja](PROCESSO_METAS.md), [Metas por vendedor](METAS_VENDEDORES.md) e [Consistência das vendas](CONSISTENCIA_VENDAS.md). As regras reais, os participantes e os critérios de remuneração precisam ser definidos pela empresa antes do primeiro fechamento. A publicação técnica não homologa critérios financeiros, folha ou novas implantações SaaS.
