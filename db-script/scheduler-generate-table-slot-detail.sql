DROP FUNCTION IF EXISTS generate_table_slot_result_detail();
DROP FUNCTION IF EXISTS create_table_slot_detail_result_primary();
DROP FUNCTION IF EXISTS create_table_slot_detail_result_partition(TEXT);

-- Create table primary
CREATE FUNCTION create_table_slot_detail_result_primary() RETURNS void AS $$
    BEGIN
        CREATE TABLE IF NOT EXISTS slot_result_detail_primary (
            id                    SERIAL PRIMARY KEY,
            session_id            varchar(50),
            service_id            varchar(8),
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

        SET enable_partition_pruning = on;
    END;
$$ LANGUAGE plpgsql;

-- Create table partition
CREATE FUNCTION create_table_slot_detail_result_partition(create_date TEXT) RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_day TEXT;
        start_of_next_day TEXT;
    BEGIN
        partition_name := 'slot_result_detail_' || to_char(create_date::date, 'YYYYMMDD');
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
                CHECK ( timestamp >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000 AND timestamp < EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000)
              ) INHERITS (slot_result_detail_primary)', partition_name, start_of_day, start_of_next_day);
          EXECUTE 'CREATE INDEX index_' || partition_name || '_service_id ON ' || partition_name || '(session_id);';
          EXECUTE 'CREATE INDEX index_' || partition_name || '_timestamp ON '  || partition_name || '(timestamp)';
        END IF;
    END;
$$ LANGUAGE plpgsql;

-- Wrapper function to execute create table primary/partition
CREATE FUNCTION generate_table_slot_result_detail() RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        create_date TEXT;
    BEGIN
        PERFORM create_table_slot_detail_result_primary();

        FOR iterator in -7 .. 21
        LOOP
            RAISE NOTICE 'iterator %', iterator;
            create_date := CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + -iterator * interval '1 day';
            RAISE NOTICE 'create_date %', create_date;
            PERFORM create_table_slot_detail_result_partition(create_date);
        END LOOP;
    END;
$$ LANGUAGE plpgsql;
