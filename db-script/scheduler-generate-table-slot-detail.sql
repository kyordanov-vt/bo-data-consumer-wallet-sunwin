DROP FUNCTION IF EXISTS generate_table_slot_result_detail();
DROP FUNCTION IF EXISTS create_table_slot_detail_result_primary();
DROP FUNCTION IF EXISTS create_table_slot_detail_result_partition(TEXT);

-- Create table primary
CREATE FUNCTION create_table_slot_detail_result_primary() RETURNS void AS $$
    BEGIN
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

        SET enable_partition_pruning = on;
    END;
$$ LANGUAGE plpgsql;

-- Create table partition
CREATE FUNCTION create_table_slot_detail_result_partition(create_date TEXT) RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_month TEXT;
        start_of_next_month TEXT;
    BEGIN
        partition_name := 'slot_result_detail_' || to_char(create_date::date, 'YYYYMM');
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
                CHECK ( timestamp >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000 AND timestamp < EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000)
              ) INHERITS (slot_result_detail_primary)', partition_name, start_of_month, start_of_next_month);
          EXECUTE 'CREATE INDEX index_' || partition_name || '_service_id ON ' || partition_name || '(session_id);';
        END IF;
    END;
$$ LANGUAGE plpgsql;

-- Wrapper function to execute create table primary/partition
CREATE FUNCTION generate_table_slot_result_detail() RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        current_month TEXT;
        next_month TEXT;
        last_month TEXT;
    BEGIN
        current_month := CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh';
        next_month := CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + interval '1 month';
        last_month := CURRENT_TIMESTAMP at time zone 'Asia/Ho_Chi_Minh' + interval '-1 month';

        PERFORM create_table_slot_detail_result_primary();
        PERFORM create_table_slot_detail_result_partition(current_month);
        PERFORM create_table_slot_detail_result_partition(next_month);
        PERFORM create_table_slot_detail_result_partition(last_month);
    END;
$$ LANGUAGE plpgsql;
