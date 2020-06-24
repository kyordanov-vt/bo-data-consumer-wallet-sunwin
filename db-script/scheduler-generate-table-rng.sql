DROP FUNCTION IF EXISTS generate_table_rng_result();
DROP FUNCTION IF EXISTS create_table_rng_result_primary();
DROP FUNCTION IF EXISTS create_table_rng_result_partition(TEXT);

-- Create table primary
CREATE FUNCTION create_table_rng_result_primary() RETURNS void AS $$
    BEGIN
        CREATE TABLE IF NOT EXISTS rng_result_primary (
            id                      SERIAL PRIMARY KEY,
            service_category        varchar(20),
            service_id              varchar(8),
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

        SET enable_partition_pruning = on;
    END;
$$ LANGUAGE plpgsql;

-- Create table partition
CREATE FUNCTION create_table_rng_result_partition(create_date TEXT) RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_week TEXT;
        start_of_next_week TEXT;
    BEGIN
        partition_name := 'rng_result_' || to_char(create_date::date, 'YYYYIW');
        start_of_week := to_char(create_date::date + interval '-7 hour', 'YYYY-MM-DD HH24:MI:SS');
        start_of_next_week := to_char(create_date::date + interval '1 week -7 hour', 'YYYY-MM-DD HH24:MI:SS');

        IF NOT EXISTS
            (SELECT 1
                FROM   information_schema.tables
                WHERE  table_name = partition_name)
        THEN
            RAISE NOTICE 'A partition has been created %', partition_name;
            RAISE NOTICE 'start_of_week %', start_of_week;
            RAISE NOTICE 'start_of_next_week %', start_of_next_week;

          EXECUTE format(
            E'CREATE TABLE IF NOT EXISTS %I (
                CHECK ( session_end_time >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000 AND session_end_time < EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000)
            ) INHERITS (rng_result_primary)', partition_name, start_of_week, start_of_next_week);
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
    END;
$$ LANGUAGE plpgsql;

-- Wrapper function to execute create table primary/partition
CREATE FUNCTION generate_table_rng_result() RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        current_week TEXT;
        next_week TEXT;
        last_week TEXT;
        last_2_week TEXT;
        last_3_week TEXT;
    BEGIN
        current_week := date_trunc('week', CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh');
        next_week := date_trunc('week', CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + interval '1 week');
        last_week := date_trunc('week', CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + interval '-1 week');
        last_2_week := date_trunc('week', CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + interval '-2 week');
        last_3_week := date_trunc('week', CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + interval '-3 week');

        PERFORM create_table_rng_result_primary();
        PERFORM create_table_rng_result_partition(current_week);
        PERFORM create_table_rng_result_partition(next_week);
        PERFORM create_table_rng_result_partition(last_week);
        PERFORM create_table_rng_result_partition(last_2_week);
        PERFORM create_table_rng_result_partition(last_3_week);
    END;
$$ LANGUAGE plpgsql;
