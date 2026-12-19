CREATE TABLE eventos_operacao_auditoria (
 id uuid PRIMARY KEY,
 tenant_key text NOT NULL,
 filial bigint NOT NULL,
 tipo_operacao text NOT NULL,
 cod_operacao bigint NOT NULL,
 responsavel text NOT NULL,
 origem text NOT NULL DEFAULT 'LISTAVENDAS',
 antes jsonb NOT NULL,
 depois jsonb NOT NULL,
 criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX eventos_operacao_auditoria_chave ON eventos_operacao_auditoria(filial,tipo_operacao,cod_operacao,criado_em DESC);
