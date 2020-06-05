CREATE TABLE IF NOT EXISTS slot_result_detail_primary (
  id                    SERIAL PRIMARY KEY,
  session_id            varchar(50) NOT NULL,
  service_id            varchar(4) NOT NULL,
  mode                  varchar(50),
  timestamp             bigint,
  matrix_format         text[],
  matrix_name           text[],
  matrix_result         text[],
  matrix                text[],
  total_win_amount      decimal,
  win_amount            decimal,
  remaining_free_spins  int,
  remaining_bonus_spins int,
  extra_data            json
);

CREATE TABLE slot_result_detail_202006 (
    CHECK (timestamp >= 1590969600000 AND timestamp <= 1593561599999)
) INHERITS (slot_result_detail_primary);

CREATE INDEX index_slot_result_detail_202006_service_id ON slot_result_detail_202006(session_id);

CREATE OR REPLACE FUNCTION func_slot_result_detail_primary_insert()
RETURNS TRIGGER AS $$
BEGIN
	INSERT INTO slot_result_detail_202006 VALUES (NEW.*);
    RETURN NULL;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_slot_result_detail_primary_insert
    BEFORE INSERT ON slot_result_detail_primary
    FOR EACH ROW EXECUTE PROCEDURE func_slot_result_detail_primary_insert();

SET constraint_exclusion = on;
