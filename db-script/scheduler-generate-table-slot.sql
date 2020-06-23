DROP FUNCTION IF EXISTS generate_table_slot_result();
DROP FUNCTION IF EXISTS create_table_slot_result_primary();
DROP FUNCTION IF EXISTS create_table_slot_result_partition(TEXT);

-- Create table primary
CREATE FUNCTION create_table_slot_result_primary() RETURNS void AS $$
    BEGIN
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

        SET enable_partition_pruning = on;
    END;
$$ LANGUAGE plpgsql;

-- Create table partition
CREATE FUNCTION create_table_slot_result_partition(create_date TEXT) RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_month TEXT;
        start_of_next_month TEXT;
    BEGIN
        partition_name := 'slot_result_' || to_char(create_date::date,'YYYYMM');
        start_of_month := to_char(create_date::date , 'YYYY-MM') || '-01 00:00:00';
        start_of_next_month := to_char(create_date::date + interval '1 month', 'YYYY-MM') || '-01 00:00:00';

        IF NOT EXISTS
          (SELECT 1
            FROM   information_schema.tables
            WHERE  table_name = partition_name)
        THEN
          RAISE NOTICE 'A partition has been created %', partition_name;
          RAISE NOTICE 'start_of_month %', start_of_month;
          RAISE NOTICE 'start_of_next_month %', start_of_next_month;

          EXECUTE format(
            E'CREATE TABLE IF NOT EXISTS %I (
                CHECK ( session_timestamp >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'') * 1000 AND session_timestamp < EXTRACT(EPOCH FROM TIMESTAMP ''%s'') * 1000)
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
    END;
$$ LANGUAGE plpgsql;

-- Wrapper function to execute create table primary/partition
CREATE FUNCTION generate_table_slot_result() RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        current_month TEXT;
        next_month TEXT;
        last_month TEXT;
    BEGIN
        current_month := CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh';
        next_month := CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + interval '1 month';
        last_month := CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + interval '-1 month';

        PERFORM create_table_slot_result_primary();
        PERFORM create_table_slot_result_partition(current_month);
        PERFORM create_table_slot_result_partition(next_month);
        PERFORM create_table_slot_result_partition(last_month);
    END;
$$ LANGUAGE plpgsql;
