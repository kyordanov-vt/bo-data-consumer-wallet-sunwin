CREATE TABLE IF NOT EXISTS slot_result_primary (
  session_id                   varchar(50) NOT NULL PRIMARY KEY,
  service_id                   varchar(4) NOT NULL,
  session_timestamp            bigint,
  session_timestamp_in_date    bigint,
  session_status               varchar(50),
  user_id                      varchar(50) NOT NULL,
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

CREATE TABLE slot_result_20200528 (
    CHECK (session_timestamp >= 1590624000000 AND session_timestamp <= 1590710399999)
) INHERITS (slot_result_primary);

CREATE TABLE slot_result_20200529 (
    CHECK (session_timestamp >= 1590710400000 AND session_timestamp <= 1590796799999)
) INHERITS (slot_result_primary);

CREATE TABLE slot_result_20200530 (
    CHECK (session_timestamp >= 1590796800000 AND session_timestamp <= 1590883199999)
) INHERITS (slot_result_primary);

CREATE TABLE slot_result_20200531 (
    CHECK (session_timestamp >= 1590883200000 AND session_timestamp <= 1590969599999)
) INHERITS (slot_result_primary);

CREATE TABLE slot_result_20200601 (
    CHECK (session_timestamp >= 1590969600000 AND session_timestamp <= 1591055999999)
) INHERITS (slot_result_primary);

CREATE INDEX index_slot_result_20200601_service_id ON slot_result_20200601(service_id);
CREATE INDEX index_slot_result_20200601_session_id ON slot_result_20200601(session_id);
CREATE INDEX index_slot_result_20200601_session_timestamp ON slot_result_20200601(session_timestamp);
CREATE INDEX index_slot_result_20200601_session_timestamp_in_date ON slot_result_20200601(session_timestamp_in_date);
CREATE INDEX index_slot_result_20200601_session_status ON slot_result_20200601(session_status);
CREATE INDEX index_slot_result_20200601_user_id ON slot_result_20200601(user_id);
CREATE INDEX index_slot_result_20200601_user_type ON slot_result_20200601(user_type);
CREATE INDEX index_slot_result_20200601_user_brand ON slot_result_20200601(user_brand);
CREATE INDEX index_slot_result_20200601_bet_id ON slot_result_20200601(bet_id);
CREATE INDEX index_slot_result_20200601_total_winloss ON slot_result_20200601(total_winloss);
CREATE INDEX index_slot_result_20200601_total_jp_win_amount ON slot_result_20200601(total_jp_win_amount);

CREATE OR REPLACE FUNCTION func_slot_result_primary_insert()
RETURNS TRIGGER AS $$
BEGIN
	IF (NEW.session_timestamp >= 1590624000000 AND NEW.session_timestamp <= 1590710399999) THEN INSERT INTO slot_result_20200528 VALUES (NEW.*);
    ELSIF (NEW.session_timestamp >= 1590710400000 AND NEW.session_timestamp <= 1590796799999) THEN INSERT INTO slot_result_20200529 VALUES (NEW.*);
    ELSIF (NEW.session_timestamp >= 1590796800000 AND NEW.session_timestamp <= 1590883199999) THEN INSERT INTO slot_result_20200530 VALUES (NEW.*);
    ELSIF (NEW.session_timestamp >= 1590883200000 AND NEW.session_timestamp <= 1590969599999) THEN INSERT INTO slot_result_20200531 VALUES (NEW.*);
    ELSIF (NEW.session_timestamp >= 1590969600000 AND NEW.session_timestamp <= 1591055999999) THEN INSERT INTO slot_result_20200601 VALUES (NEW.*);
    ELSE RAISE EXCEPTION 'Date out of range.  Fix the func_slot_result_primary_insert() function!';
    END IF;
    RETURN NULL;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_slot_result_primary_insert
    BEFORE INSERT ON slot_result_primary
    FOR EACH ROW EXECUTE PROCEDURE func_slot_result_primary_insert();

SET constraint_exclusion = on;
