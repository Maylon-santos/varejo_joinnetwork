-- Evidência mínima de mudanças de estado, sem clientes, vendedores ou payload bruto.
CREATE TABLE venda_estado_observacoes (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 filial bigint NOT NULL,
 tipo_operacao text NOT NULL CHECK (tipo_operacao ~ '^[A-Z]+$'),
 cod_operacao bigint NOT NULL,
 data_operacao date NOT NULL,
 quantidade integer NOT NULL CHECK (quantidade >= 0),
 valor_final_centavos bigint NOT NULL,
 nota_numero text,
 cancelada_recebida boolean NOT NULL,
 cancelada_local boolean NOT NULL,
 evento_confirmado boolean NOT NULL,
 origem text NOT NULL CHECK (origem IN ('continua','historica','reprocessamento','conferencia')),
 observado_em timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX venda_estado_observacoes_chave ON venda_estado_observacoes(filial,tipo_operacao,cod_operacao,id DESC);

CREATE TABLE conferencias_cancelamento (
 filial bigint NOT NULL,
 tipo_operacao text NOT NULL CHECK (tipo_operacao='S'),
 cod_operacao bigint NOT NULL,
 situacao text NOT NULL CHECK (situacao IN ('divergente','confirmado_evento','confirmado_cabecalho','sem_divergencia','dados_alterados','ausente','falha')),
 tentativas integer NOT NULL DEFAULT 1 CHECK (tentativas > 0),
 conferido_em timestamptz NOT NULL DEFAULT clock_timestamp(),
 proxima_tentativa timestamptz NOT NULL,
 erro_codigo text,
 prova jsonb NOT NULL DEFAULT '{}'::jsonb,
 PRIMARY KEY(filial,tipo_operacao,cod_operacao)
);
CREATE INDEX conferencias_cancelamento_agenda ON conferencias_cancelamento(proxima_tentativa,filial,cod_operacao);
