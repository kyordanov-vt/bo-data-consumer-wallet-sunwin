CREATE TABLE IF NOT EXISTS rng_result_primary (
  id                      SERIAL PRIMARY KEY,
  service_category        varchar(20),
  service_id              varchar(4),
  session_id              varchar(50),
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

CREATE OR REPLACE FUNCTION func_rng_result_primary_insert()
RETURNS TRIGGER AS $$
DECLARE
  partition_name TEXT;
  start_of_month TEXT;
  start_of_next_month TEXT;
BEGIN
  partition_name := 'rng_result_' || to_char(to_timestamp(NEW.session_end_time/1000) at time zone 'Etc/UTC','YYYYMM');
  start_of_month := to_char(to_timestamp(NEW.session_end_time/1000) at time zone 'Etc/UTC', 'YYYY-MM') || '-01 00:00:00';
  start_of_next_month := to_char(to_timestamp(NEW.session_end_time/1000) at time zone 'Etc/UTC' + interval '1 month', 'YYYY-MM') || '-01 00:00:00';

  IF NOT EXISTS
    (SELECT 1
      FROM   information_schema.tables
      WHERE  table_name = partition_name)
  THEN
    RAISE NOTICE 'A partition has been created %', partition_name;

    EXECUTE format(
      E'CREATE TABLE %I (
          CHECK ( session_end_time >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000 AND session_end_time < EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000)
        ) INHERITS (rng_result_primary)', partition_name, start_of_month, start_of_next_month);
    EXECUTE 'CREATE INDEX index_' || partition_name || '_service_id ON '          || partition_name || '(service_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_id ON '          || partition_name || '(session_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_start_time ON '  || partition_name || '(session_start_time)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_end_time ON '    || partition_name || '(session_end_time)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_status ON '      || partition_name || '(session_status)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_game_num ON '            || partition_name || '(game_num)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_user_id ON '             || partition_name || '(user_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_user_type ON '           || partition_name || '(user_type)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_user_brand ON '          || partition_name || '(user_brand)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_total_winloss ON '       || partition_name || '(total_winloss)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_total_jp_win_amount ON ' || partition_name || '(total_jp_win_amount)';
  END IF;

  EXECUTE format(
            'INSERT INTO %I(service_category, service_id, session_id,
                            session_start_time, session_end_time, session_result, session_status, game_num,
                            user_id, user_type, user_brand,
                            total_bet_amount, total_win_amount, total_winloss, total_normal_win_amount,
                            total_jp_win_amount, total_jp_win_ids, total_jp_win_gate_ids,
                            bet_info, metadata)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)'
            , partition_name)
          using NEW.service_category, NEW.service_id, NEW.session_id,
                NEW.session_start_time, NEW.session_end_time, NEW.session_result, NEW.session_status, NEW.game_num,
                NEW.user_id, NEW.user_type, NEW.user_brand,
                NEW.total_bet_amount, NEW.total_win_amount, NEW.total_winloss, NEW.total_normal_win_amount,
                NEW.total_jp_win_amount, NEW.total_jp_win_ids, NEW.total_jp_win_gate_ids,
                NEW.bet_info, NEW.metadata;
  RETURN NULL;
END
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_rng_result_primary_insert
  BEFORE INSERT ON rng_result_primary
  FOR EACH ROW EXECUTE PROCEDURE func_rng_result_primary_insert();

SET enable_partition_pruning = on;
