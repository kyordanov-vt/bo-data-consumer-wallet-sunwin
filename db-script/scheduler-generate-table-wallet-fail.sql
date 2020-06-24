DROP FUNCTION IF EXISTS generate_table_wallet_ticket_fail();
DROP FUNCTION IF EXISTS create_table_wallet_ticket_fail_primary();
DROP FUNCTION IF EXISTS create_table_wallet_ticket_fail_partition(TEXT);

-- Create table primary
CREATE FUNCTION create_table_wallet_ticket_fail_primary() RETURNS void AS $$
    BEGIN
        CREATE TABLE IF NOT EXISTS wallet_ticket_fail_primary (
            id                      SERIAL PRIMARY KEY,
            service_id              varchar(8),
            service_category        varchar(20),
            ticket_id               varchar(50),
            game_round_id           varchar(50),
            transaction_id          varchar(50),
            ref_id                  varchar(50),
            session_timestamp       bigint,
            user_id                 varchar(50),
            user_type               varchar(50),
            user_brand              varchar(50),
            game_your_bet           text,
            amount                  decimal,
            game_stake              decimal,
            winloss                 decimal,
            game_gain               decimal,
            tax                     decimal,
            action                  varchar(20),
            action_option           varchar(20),
            game_reserve            decimal,
            net_turnover            decimal,
            current_result          text,
            game_ticket_status      text,
            is_add_on_game          boolean,
            response                json
        );

        SET enable_partition_pruning = on;
    END;
$$ LANGUAGE plpgsql;

-- Create table partition
CREATE FUNCTION create_table_wallet_ticket_fail_partition(create_date TEXT) RETURNS void AS $$
    #variable_conflict use_variable
    DECLARE
        partition_name TEXT;
        start_of_week TEXT;
        start_of_next_week TEXT;
    BEGIN
        partition_name := 'wallet_ticket_fail_' || to_char(create_date::date, 'YYYYIW');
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
                    CHECK ( session_timestamp >= EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000 AND session_timestamp < EXTRACT(EPOCH FROM TIMESTAMP ''%s'')::bigint * 1000)
                ) INHERITS (wallet_ticket_fail_primary)', partition_name, start_of_week, start_of_next_week);
            EXECUTE 'CREATE INDEX index_' || partition_name || '_service_id ON '          || partition_name || '(service_id)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_game_round_id ON '       || partition_name || '(game_round_id)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_session_timestamp ON '   || partition_name || '(session_timestamp)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_user_id ON '             || partition_name || '(user_id)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_user_type ON '           || partition_name || '(user_type)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_user_brand ON '          || partition_name || '(user_brand)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_ticket_id ON '           || partition_name || '(ticket_id)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_ref_id ON '              || partition_name || '(ref_id)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_transaction_id ON '      || partition_name || '(transaction_id)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_game_ticket_status ON '  || partition_name || '(game_ticket_status)';
            EXECUTE 'CREATE INDEX index_' || partition_name || '_winloss ON '             || partition_name || '(winloss)';
        END IF;
    END;
$$ LANGUAGE plpgsql;

-- Wrapper function to execute create table primary/partition
CREATE FUNCTION generate_table_wallet_ticket_fail() RETURNS void AS $$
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

        PERFORM create_table_wallet_ticket_fail_primary();
        PERFORM create_table_wallet_ticket_fail_partition(current_week);
        PERFORM create_table_wallet_ticket_fail_partition(next_week);
        PERFORM create_table_wallet_ticket_fail_partition(last_week);
        PERFORM create_table_wallet_ticket_fail_partition(last_2_week);
        PERFORM create_table_wallet_ticket_fail_partition(last_3_week);
    END;
$$ LANGUAGE plpgsql;
