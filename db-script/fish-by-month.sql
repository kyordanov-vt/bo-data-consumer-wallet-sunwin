CREATE TABLE IF NOT EXISTS fish_result_primary (
  id                      SERIAL PRIMARY KEY,
  service_id              varchar(4),
  session_id              varchar(50),
  session_timestamp       bigint,
  session_status          varchar(50),
  session_type            varchar(50),
  user_id                 varchar(50),
  user_type               varchar(50),
  user_brand              varchar(50),
  table_id                varchar(50),
  table_type              varchar(50),
  ticket_id               varchar(50),
  bet_ids                 text[],
  fish_ids                text[],
  win_fish_ids            text[],
  bullet_ids              text[],
  total_bet_amount        decimal,
  total_win_amount        decimal,
  total_winloss           decimal,
  total_jp_win_amount     decimal,
  total_jp_win_ids        text[]
);

CREATE OR REPLACE FUNCTION func_fish_result_primary_insert()
RETURNS TRIGGER AS $$
DECLARE
  partition_name TEXT;
  start_of_month TEXT;
  start_of_next_month TEXT;
BEGIN
  partition_name := 'fish_result_' || to_char(to_timestamp(NEW.session_timestamp/1000) at time zone 'Etc/UTC','YYYYMM');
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
          CHECK ( session_timestamp >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'') * 1000 AND session_timestamp < EXTRACT(EPOCH FROM TIMESTAMP ''%s'') * 1000)
        ) INHERITS (fish_result_primary)', partition_name, start_of_month, start_of_next_month);
    EXECUTE 'CREATE INDEX index_' || partition_name || '_service_id ON '          || partition_name || '(service_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_id ON '          || partition_name || '(session_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_timestamp ON '   || partition_name || '(session_timestamp)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_session_status ON '      || partition_name || '(session_status)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_user_id ON '             || partition_name || '(user_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_user_type ON '           || partition_name || '(user_type)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_user_brand ON '          || partition_name || '(user_brand)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_table_type ON '          || partition_name || '(table_type)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_ticket_id ON '           || partition_name || '(ticket_id)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_bet_ids ON '             || partition_name || '(bet_ids)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_fish_ids ON '            || partition_name || '(fish_ids)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_total_winloss ON '       || partition_name || '(total_winloss)';
    EXECUTE 'CREATE INDEX index_' || partition_name || '_total_jp_win_amount ON ' || partition_name || '(total_jp_win_amount)';
  END IF;

  EXECUTE format(
            'INSERT INTO %I(service_id, session_id, session_timestamp, session_status, session_type,
                            user_id, user_type, user_brand,
                            table_id, table_type,
                            ticket_id, bet_ids, fish_ids, bullet_ids,
                            total_bet_amount, total_win_amount, total_winloss, win_fish_ids, total_jp_win_amount, total_jp_win_ids)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)'
            , partition_name)
          using NEW.service_id, NEW.session_id, NEW.session_timestamp, NEW.session_status, NEW.session_type,
                NEW.user_id, NEW.user_type, NEW.user_brand,
                NEW.table_id, NEW.table_type,
                NEW.ticket_id, NEW.bet_ids, NEW.fish_ids, NEW.bullet_ids,
                NEW.total_bet_amount, NEW.total_win_amount, NEW.total_winloss, NEW.win_fish_ids, NEW.total_jp_win_amount, NEW.total_jp_win_ids;
  RETURN NULL;
END
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_fish_result_primary_insert
  BEFORE INSERT ON fish_result_primary
  FOR EACH ROW EXECUTE PROCEDURE func_fish_result_primary_insert();

SET enable_partition_pruning = on;
