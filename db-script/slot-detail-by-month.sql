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

CREATE OR REPLACE FUNCTION func_slot_result_detail_primary_insert()
RETURNS TRIGGER AS $$
DECLARE
  partition_name TEXT;
  start_of_month TEXT;
  start_of_next_month TEXT;
BEGIN
  partition_name := 'slot_result_detail_' || to_char(to_timestamp(NEW.timestamp/1000) at time zone 'Etc/UTC','YYYYMM');
  start_of_month := to_char(to_timestamp(NEW.timestamp/1000) at time zone 'Etc/UTC', 'YYYY-MM') || '-01 00:00:00';
  start_of_next_month := to_char(to_timestamp(NEW.timestamp/1000) at time zone 'Etc/UTC' + interval '1 month', 'YYYY-MM') || '-01 00:00:00';

  IF NOT EXISTS
    (SELECT 1
      FROM   information_schema.tables
      WHERE  table_name = partition_name)
  THEN
    RAISE NOTICE 'A partition has been created %', partition_name;

    EXECUTE format(
      E'CREATE TABLE %I (
          CHECK ( timestamp >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000 AND timestamp < EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000)
        ) INHERITS (slot_result_detail_primary)', partition_name, start_of_month, start_of_next_month);
    EXECUTE 'CREATE INDEX index_' || partition_name || '_service_id ON ' || partition_name || '(session_id);';
  END IF;

  EXECUTE format(
            'INSERT INTO %I(session_id, service_id, mode, timestamp,
                            matrix_format, matrix_name, matrix_result, matrix,
                            total_win_amount, win_amount,
                            remaining_free_spins, remaining_bonus_spins, extra_data)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)'
            , partition_name)
          using NEW.session_id, NEW.service_id, NEW.mode, NEW.timestamp,
                NEW.matrix_format, NEW.matrix_name, NEW.matrix_result, NEW.matrix,
                NEW.total_win_amount, NEW.win_amount,
                NEW.remaining_free_spins, NEW.remaining_bonus_spins, NEW.extra_data;
  RETURN NULL;
END
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_slot_result_detail_primary_insert
    BEFORE INSERT ON slot_result_detail_primary
    FOR EACH ROW EXECUTE PROCEDURE func_slot_result_detail_primary_insert();

SET enable_partition_pruning = on;
