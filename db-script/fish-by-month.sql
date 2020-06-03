CREATE TABLE IF NOT EXISTS fish_result_primary (
  id                      SERIAL PRIMARY KEY,
  service_id              varchar(4) NOT NULL,
  session_id              varchar(50),
  session_timestamp       bigint,
  session_status          varchar(50),
  session_type            varchar(50),
  user_id                 varchar(50) NOT NULL,
  user_type               varchar(50),
  user_brand              varchar(50),
  table_id                varchar(50),
  table_type              varchar(50),
  ticket_id               varchar(50),
  bet_ids                 text[],
  fish_ids                text[],
  bullet_ids              text[],
  total_bet_amount        decimal,
  total_win_amount        decimal,
  total_winloss           decimal,
  total_jp_win_amount     decimal,
  total_jp_win_ids        text[]
);

CREATE TABLE fish_result_202006 (
    CHECK (session_timestamp >= 1590969600000 AND session_timestamp <= 1593561599999)
) INHERITS (fish_result_primary);

CREATE INDEX index_fish_result_202006_service_id ON fish_result_202006(service_id);
CREATE INDEX index_fish_result_202006_session_id ON fish_result_202006(session_id);
CREATE INDEX index_fish_result_202006_session_timestamp ON fish_result_202006(session_timestamp);
CREATE INDEX index_fish_result_202006_session_status ON fish_result_202006(session_status);
CREATE INDEX index_fish_result_202006_user_id ON fish_result_202006(user_id);
CREATE INDEX index_fish_result_202006_user_type ON fish_result_202006(user_type);
CREATE INDEX index_fish_result_202006_user_brand ON fish_result_202006(user_brand);
CREATE INDEX index_fish_result_202006_table_type ON fish_result_202006(table_type);
CREATE INDEX index_fish_result_202006_ticket_id ON fish_result_202006(ticket_id);
CREATE INDEX index_fish_result_202006_bet_ids ON fish_result_202006(bet_ids);
CREATE INDEX index_fish_result_202006_fish_ids ON fish_result_202006(fish_ids);
CREATE INDEX index_fish_result_202006_total_winloss ON fish_result_202006(total_winloss);
CREATE INDEX index_fish_result_202006_total_jp_win_amount ON fish_result_202006(total_jp_win_amount);

CREATE OR REPLACE FUNCTION func_fish_result_primary_insert()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO fish_result_202006 VALUES (NEW.*);
    RETURN NULL;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_fish_result_primary_insert
    BEFORE INSERT ON fish_result_primary
    FOR EACH ROW EXECUTE PROCEDURE func_fish_result_primary_insert();

SET constraint_exclusion = on;
