ALTER TABLE conferencias_cancelamento ADD COLUMN primeira_prova jsonb;

CREATE TABLE reversoes_cancelamento_auditoria (
 id uuid PRIMARY KEY,
 filial bigint NOT NULL,
 tipo_operacao text NOT NULL CHECK(tipo_operacao='S'),
 cod_operacao bigint NOT NULL,
 politica text NOT NULL,
 responsavel text NOT NULL CHECK(responsavel='sistema'),
 criado_em timestamptz NOT NULL DEFAULT clock_timestamp(),
 antes jsonb NOT NULL,
 depois jsonb NOT NULL,
 provas jsonb NOT NULL CHECK(jsonb_array_length(provas)=2)
);
CREATE INDEX reversoes_cancelamento_chave ON reversoes_cancelamento_auditoria(filial,tipo_operacao,cod_operacao,criado_em DESC);

CREATE TABLE conciliacoes_diarias (
 filial bigint NOT NULL,
 dia date NOT NULL,
 situacao text NOT NULL CHECK(situacao IN ('conferido','divergente','falha','aguardando_sincronizacao')),
 tentativas integer NOT NULL DEFAULT 1,
 iniciado_em timestamptz NOT NULL,
 conferido_em timestamptz NOT NULL DEFAULT clock_timestamp(),
 proxima_tentativa timestamptz NOT NULL,
 erro_codigo text,
 resultado jsonb NOT NULL,
 PRIMARY KEY(filial,dia)
);
CREATE INDEX conciliacoes_diarias_agenda ON conciliacoes_diarias(proxima_tentativa,dia,filial);
