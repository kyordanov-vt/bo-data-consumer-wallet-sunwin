DROP FUNCTION IF EXISTS generate_table_fish_result();
DROP FUNCTION IF EXISTS create_table_fish_result_primary();
DROP FUNCTION IF EXISTS create_table_fish_result_partition(TEXT);

-- Create table primary
CREATE FUNCTION create_table_fish_result_primary() RETURNS void AS $$
    BEGIN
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

        SET enable_partition_pruning = on;
    END;
$$ LANGUAGE plpgsql;

-- Create table partition
CREATE FUNCTION create_table_fish_result_partition(create_date TEXT) RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_day TEXT;
        start_of_next_day TEXT;
    BEGIN
        partition_name := 'fish_result_' || to_char(create_date::date, 'YYYYMMDD');
        start_of_day := to_char(create_date::date + interval '-7 hour', 'YYYY-MM-DD HH24:MI:SS');
        start_of_next_day := to_char(create_date::date + interval '1 day -7 hour', 'YYYY-MM-DD HH24:MI:SS');

        IF NOT EXISTS
          (SELECT 1
            FROM   information_schema.tables
            WHERE  table_name = partition_name)
        THEN
          RAISE NOTICE 'A partition has been created %', partition_name;
          RAISE NOTICE 'start_of_day %', start_of_day;
          RAISE NOTICE 'start_of_next_day %', start_of_next_day;

          EXECUTE format(
            E'CREATE TABLE IF NOT EXISTS %I (
                CHECK ( session_timestamp >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000 AND session_timestamp < EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000)
              ) INHERITS (fish_result_primary)', partition_name, start_of_day, start_of_next_day);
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
    END;
$$ LANGUAGE plpgsql;

-- Wrapper function to execute create table primary/partition
CREATE FUNCTION generate_table_fish_result() RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        create_date TEXT;
    BEGIN
        PERFORM create_table_fish_result_primary();

        FOR iterator in -14 .. 14
        LOOP
            RAISE NOTICE 'iterator %', iterator;
            create_date := CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + -iterator * interval '1 day';
            RAISE NOTICE 'create_date %', create_date;
            PERFORM create_table_fish_result_partition(create_date);
        END LOOP;
    END;
$$ LANGUAGE plpgsql;
