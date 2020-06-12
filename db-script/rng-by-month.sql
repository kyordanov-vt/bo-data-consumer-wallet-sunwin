CREATE TABLE IF NOT EXISTS rng_result_primary (
  id                      SERIAL PRIMARY KEY,
  service_category        varchar(20),
  service_id              varchar(4) NOT NULL,
  session_id              varchar(50) NOT NULL,
  session_start_time      bigint,
  session_end_time        bigint,
  session_result          json,
  session_status          varchar(50),
  game_num                varchar(50),
  user_id                 varchar(50),
  user_type               varchar(50),
  user_brand              varchar(50),
  total_bet_amount        decimal,
  total_win_amount        decimal,
  total_winloss           decimal,
  total_normal_win_amount decimal,
  total_jp_win_amount     decimal,
  total_jp_win_ids        text[],
  total_jp_win_gate_ids   text[],
  bet_info                json,
  metadata                json
);

CREATE TABLE rng_result_202006 (
    CHECK (session_end_time >= 1590969600000 AND session_end_time <= 1593561599999)
) INHERITS (rng_result_primary);

CREATE INDEX index_rng_result_202006_service_id ON rng_result_202006(service_id);
CREATE INDEX index_rng_result_202006_session_id ON rng_result_202006(session_id);
CREATE INDEX index_rng_result_202006_session_start_time ON rng_result_202006(session_start_time);
CREATE INDEX index_rng_result_202006_session_end_time ON rng_result_202006(session_end_time);
CREATE INDEX index_rng_result_202006_session_status ON rng_result_202006(session_status);
CREATE INDEX index_rng_result_202006_game_num ON rng_result_202006(game_num);
CREATE INDEX index_rng_result_202006_user_id ON rng_result_202006(user_id);
CREATE INDEX index_rng_result_202006_user_type ON rng_result_202006(user_type);
CREATE INDEX index_rng_result_202006_user_brand ON rng_result_202006(user_brand);
CREATE INDEX index_rng_result_202006_total_winloss ON rng_result_202006(total_winloss);
CREATE INDEX index_rng_result_202006_total_jp_win_amount ON rng_result_202006(total_jp_win_amount);

CREATE OR REPLACE FUNCTION func_rng_result_primary_insert()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO rng_result_202006 VALUES (NEW.*);
    RETURN NULL;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_rng_result_primary_insert
    BEFORE INSERT ON rng_result_primary
    FOR EACH ROW EXECUTE PROCEDURE func_rng_result_primary_insert();

SET constraint_exclusion = on;
