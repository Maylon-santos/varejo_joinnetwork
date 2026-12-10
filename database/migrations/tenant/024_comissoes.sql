-- Cadastros e fechamentos independentes das vendas e das metas existentes.
CREATE TABLE comissoes_meses (
 filial bigint NOT NULL,
 competencia date NOT NULL CHECK(extract(day FROM competencia)=1),
 versao integer NOT NULL DEFAULT 0 CHECK(versao>=0),
 configuracao jsonb NOT NULL DEFAULT '{"regras":[],"participantes":[]}'::jsonb,
 situacao text NOT NULL DEFAULT 'aberta' CHECK(situacao IN ('aberta','aprovada','enviada_dp','pagamento_registrado')),
 fechamento jsonb,
 envio jsonb,
 pagamento jsonb,
 atualizado_por uuid NOT NULL,
 atualizado_em timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(filial,competencia)
);
CREATE TABLE comissoes_historico (
 requisicao uuid PRIMARY KEY,
 filial bigint NOT NULL,
 competencia date NOT NULL,
 ator_id uuid NOT NULL,
 acao text NOT NULL,
 pedido_hash text NOT NULL,
 antes jsonb,
 depois jsonb NOT NULL,
 criado_em timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(filial,competencia) REFERENCES comissoes_meses(filial,competencia)
);
CREATE INDEX comissoes_historico_mes ON comissoes_historico(filial,competencia,criado_em DESC);
