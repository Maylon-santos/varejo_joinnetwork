# Join Network — Gestão comercial

Plataforma de indicadores e operação comercial, com piloto em produção na Aeropostale. Aplicação em Node.js, PostgreSQL e Docker; evolução para atendimento de outras empresas ainda depende das etapas de consistência, isolamento e provisionamento.

O piloto reúne vendas, comparativos anuais, metas por filial e vendedor, produtos/estoque, clientes, gestão de acessos e Lista da Vez. Interface responsiva, instalação como aplicativo e resumo diário por notificações disponíveis para as contas liberadas. API de integrações publicada, com concessões explícitas por aplicação, escopo e filial; webhooks permanecem desativados.

## Estado atual e referências

- [Comece aqui](COMECE_AQUI.md): estado vigente. As atualizações mais recentes prevalecem sobre o histórico.
- [Roadmap](ROADMAP_MVP.md): entregas, pendências e critérios de validação.
- [Consistência de vendas](docs/CONSISTENCIA_VENDAS.md): observações da origem, monitoramento dos cancelamentos e limites da reconciliação.
- [Implantação e recuperação](deploy/README.md): operação atual na HostGator e procedimentos de publicação/retorno.
- [API do painel](apis/painel.md) e [banco/sincronização](database/README.md).
- [Guia para integradores](docs/integracoes/index.html) e [contrato externo](apis/integracoes.openapi.json).
- [Planejamento da expansão](docs/PLANEJAMENTO_SAAS.md): banco por empresa, isolamento e entrada assistida; não representa SaaS comercial já homologado.

## Desenvolvimento

Use Node.js 22 ou superior e PostgreSQL isolado para os testes. O Compose fornece PostgreSQL 17. Copie `.env.exemple` para `.env` e preencha somente os parâmetros locais. Credenciais, backups e dados comerciais ficam fora do Git.

```sh
npm ci
docker compose up -d --wait postgres
npm run db:migrate
npm run admin:create
docker compose up -d --build --wait api
npm test
npm run test:integration
```

Mantenha `SYNC_ENABLED=false` localmente enquanto o coletor remoto estiver ativo. Iniciar o banco/API não exige habilitar a sincronização com o ERP. Testes de integração devem usar bancos descartáveis, nunca a conexão de produção.

A configuração vigente do piloto autoriza 15 filiais da mesma empresa. Novas empresas exigem configuração, credenciais e banco próprios, com isolamento e capacidade verificados antes da ativação. A conciliação financeira integral e as definições de bruto/líquido/devoluções continuam pendentes; recursos publicados não equivalem à homologação de todos os períodos.
