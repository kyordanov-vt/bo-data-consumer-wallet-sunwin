DROP FUNCTION generate_table_fish_result();
DROP FUNCTION generate_table_rngrng_result();
DROP FUNCTION generate_table_slot_result();
DROP FUNCTION generate_table_slot_result_detail();

CREATE OR REPLACE FUNCTION generate_table_fish_result() RETURNS boolean AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_month TEXT;
        start_of_next_month TEXT;
    BEGIN
        partition_name := 'fish_result_' || to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC','YYYYMM');
        start_of_month := to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC', 'YYYY-MM') || '-01 00:00:00';
        start_of_next_month := to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC' + interval '1 month', 'YYYY-MM') || '-01 00:00:00';

        IF NOT EXISTS
          (SELECT 1
            FROM   information_schema.tables
            WHERE  table_name = partition_name)
        THEN
          RAISE NOTICE 'A partition has been created %', partition_name;
          RAISE NOTICE 'start_of_month %', start_of_month;
          RAISE NOTICE 'start_of_next_month %', start_of_next_month;
          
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

          RETURN TRUE;
        END IF;
        RETURN FALSE;
    END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_table_rngrng_result() RETURNS boolean AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_month TEXT;
        start_of_next_month TEXT;
    BEGIN
        partition_name := 'rng_result_' || to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC','YYYYMM');
        start_of_month := to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC', 'YYYY-MM') || '-01 00:00:00';
        start_of_next_month := to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC' + interval '1 month', 'YYYY-MM') || '-01 00:00:00';

        IF NOT EXISTS
          (SELECT 1
            FROM   information_schema.tables
            WHERE  table_name = partition_name)
        THEN
          RAISE NOTICE 'A partition has been created %', partition_name;
          RAISE NOTICE 'start_of_month %', start_of_month;
          RAISE NOTICE 'start_of_next_month %', start_of_next_month;
          
          EXECUTE format(
            E'CREATE TABLE %I (
                CHECK ( session_end_time >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'') * 1000 AND session_end_time < EXTRACT(EPOCH FROM TIMESTAMP ''%s'') * 1000)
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

          RETURN TRUE;
        END IF;
        RETURN FALSE;
    END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_table_slot_result() RETURNS boolean AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_month TEXT;
        start_of_next_month TEXT;
    BEGIN
        partition_name := 'slot_result_' || to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC','YYYYMM');
        start_of_month := to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC', 'YYYY-MM') || '-01 00:00:00';
        start_of_next_month := to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC' + interval '1 month', 'YYYY-MM') || '-01 00:00:00';

        IF NOT EXISTS
          (SELECT 1
            FROM   information_schema.tables
            WHERE  table_name = partition_name)
        THEN
          RAISE NOTICE 'A partition has been created %', partition_name;
          RAISE NOTICE 'start_of_month %', start_of_month;
          RAISE NOTICE 'start_of_next_month %', start_of_next_month;
          
          EXECUTE format(
            E'CREATE TABLE %I (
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

          RETURN TRUE;
        END IF;
        RETURN FALSE;
    END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_table_slot_result_detail() RETURNS boolean AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_month TEXT;
        start_of_next_month TEXT;
    BEGIN
        partition_name := 'slot_result_detail_' || to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC','YYYYMM');
        start_of_month := to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC', 'YYYY-MM') || '-01 00:00:00';
        start_of_next_month := to_char(CURRENT_TIMESTAMP at time zone 'Etc/UTC' + interval '1 month', 'YYYY-MM') || '-01 00:00:00';

        IF NOT EXISTS
          (SELECT 1
            FROM   information_schema.tables
            WHERE  table_name = partition_name)
        THEN
          RAISE NOTICE 'A partition has been created %', partition_name;
          RAISE NOTICE 'start_of_month %', start_of_month;
          RAISE NOTICE 'start_of_next_month %', start_of_next_month;
          
          EXECUTE format(
            E'CREATE TABLE %I (
                CHECK ( timestamp >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'') * 1000 AND timestamp < EXTRACT(EPOCH FROM TIMESTAMP ''%s'') * 1000)
              ) INHERITS (slot_result_detail_primary)', partition_name, start_of_month, start_of_next_month);
          EXECUTE 'CREATE INDEX index_' || partition_name || '_service_id ON ' || partition_name || '(session_id);';

          RETURN TRUE;
        END IF;
        RETURN FALSE;
    END;
$$ LANGUAGE plpgsql;
