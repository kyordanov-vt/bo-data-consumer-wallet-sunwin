CREATE TABLE IF NOT EXISTS slot_result_primary (
  session_id                   varchar(50) NOT NULL PRIMARY KEY,
  service_id                   varchar(4) NOT NULL,
  session_timestamp            bigint,
  session_timestamp_in_date    bigint,
  session_status               varchar(50),
  user_id                      varchar(50),
  user_type                    varchar(50),
  user_brand                   varchar(50),
  bet_id                       varchar(50),
  total_bet_amount             decimal,
  total_win_amount             decimal,
  total_winloss                decimal,
  total_normal_win_amount      decimal,
  total_free_win_amount        decimal,
  total_bonus_win_amount       decimal,
  total_jp_win_amount          decimal,
  total_jp_win_ids             text[]
);

CREATE OR REPLACE FUNCTION func_slot_result_primary_insert()
RETURNS TRIGGER AS $$
DECLARE
  partition_name TEXT;
  start_of_month TEXT;
  start_of_next_month TEXT;
BEGIN
  partition_name := 'slot_result_' || to_char(to_timestamp(NEW.session_timestamp/1000) at time zone 'Etc/UTC','YYYYMM');
  start_of_month := to_char(to_timestamp(NEW.session_timestamp/1000) at time zone 'Etc/UTC', 'YYYY-MM') || '-01 00:00:00';
  start_of_next_month := to_char(to_timestamp(NEW.session_timestamp/1000) at time zone 'Etc/UTC' + interval '1 month', 'YYYY-MM') || '-01 00:00:00';

  IF NOT EXISTS
    (SELECT 1
      FROM   information_schema.tables
      WHERE  table_name = partition_name)
  THEN
    RAISE NOTICE 'A partition has been created %', partition_name;

    EXECUTE format(
      E'CREATE TABLE %I (
          CHECK ( session_timestamp >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000 AND session_timestamp < EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000)
        ) INHERITS (slot_result_primary)', partition_name, start_of_month, start_of_next_month);
    EXECUTE 'CREATE INDEX index_' || partition_name || '_service_id ON '                || partition_name || '(service_id)';
    EXECUTE 'CREATE UNIQUE INDEX index_' || partition_name || '_session_id ON '                || partition_name || '(session_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_timestamp ON '         || partition_name || '(session_timestamp)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_timestamp_in_date ON ' || partition_name || '(session_timestamp_in_date)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_status ON '            || partition_name || '(session_status)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_user_id ON '                   || partition_name || '(user_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_user_type ON '                 || partition_name || '(user_type)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_user_brand ON '                || partition_name || '(user_brand)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_bet_id ON '                    || partition_name || '(bet_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_total_winloss ON '             || partition_name || '(total_winloss)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_total_jp_win_amount ON '       || partition_name || '(total_jp_win_amount)';
  END IF;

  -- Insert or update the summary row with the new values.
  <<insert_update>>
  LOOP
    EXECUTE
      format(
        'INSERT INTO %I (service_id, session_id, session_timestamp, session_timestamp_in_date, session_status,
                        user_id, user_type, user_brand, bet_id, total_bet_amount,
                        total_win_amount, total_winloss, total_normal_win_amount,
                        total_free_win_amount, total_bonus_win_amount, total_jp_win_amount, total_jp_win_ids)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        ON CONFLICT (session_id) DO UPDATE
        SET session_status=$18,
            total_win_amount=$19,
            total_winloss=$20,
            total_normal_win_amount=$21,
            total_free_win_amount=$22,
            total_bonus_win_amount=$23,
            total_jp_win_amount=$24,
            total_jp_win_ids=$25;' , partition_name)
      using NEW.service_id, NEW.session_id, NEW.session_timestamp, NEW.session_timestamp_in_date, NEW.session_status,
            NEW.user_id, NEW.user_type, NEW.user_brand, NEW.bet_id, NEW.total_bet_amount,
            NEW.total_win_amount, NEW.total_winloss, NEW.total_normal_win_amount,
            NEW.total_free_win_amount, NEW.total_bonus_win_amount, NEW.total_jp_win_amount, NEW.total_jp_win_ids,
            NEW.session_status, NEW.total_win_amount, NEW.total_winloss,
            NEW.total_normal_win_amount, NEW.total_free_win_amount, NEW.total_bonus_win_amount,
            NEW.total_jp_win_amount, NEW.total_jp_win_ids;
    EXIT insert_update;
  END LOOP insert_update;

  RETURN NULL;
END
$$
LANGUAGE plpgsql
PARALLEL UNSAFE;

CREATE TRIGGER trigger_slot_result_primary_insert
  BEFORE INSERT ON slot_result_primary
  FOR EACH ROW EXECUTE PROCEDURE func_slot_result_primary_insert();

SET enable_partition_pruning = on;
