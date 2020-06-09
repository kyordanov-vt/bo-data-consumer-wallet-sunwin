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

CREATE TABLE slot_result_202006 (
    CHECK (session_timestamp >= 1590969600000 AND session_timestamp <= 1593561599999)
) INHERITS (slot_result_primary);

CREATE INDEX index_slot_result_202006_service_id ON slot_result_202006(service_id);
CREATE INDEX index_slot_result_202006_session_id ON slot_result_202006(session_id);
CREATE INDEX index_slot_result_202006_session_timestamp ON slot_result_202006(session_timestamp);
CREATE INDEX index_slot_result_202006_session_timestamp_in_date ON slot_result_202006(session_timestamp_in_date);
CREATE INDEX index_slot_result_202006_session_status ON slot_result_202006(session_status);
CREATE INDEX index_slot_result_202006_user_id ON slot_result_202006(user_id);
CREATE INDEX index_slot_result_202006_user_type ON slot_result_202006(user_type);
CREATE INDEX index_slot_result_202006_user_brand ON slot_result_202006(user_brand);
CREATE INDEX index_slot_result_202006_bet_id ON slot_result_202006(bet_id);
CREATE INDEX index_slot_result_202006_total_winloss ON slot_result_202006(total_winloss);
CREATE INDEX index_slot_result_202006_total_jp_win_amount ON slot_result_202006(total_jp_win_amount);

CREATE OR REPLACE FUNCTION func_slot_result_primary_insert()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert or update the summary row with the new values.
  <<insert_update>>
  LOOP
    UPDATE slot_result_202006
      SET
      session_status=NEW.session_status,
      total_win_amount=NEW.total_win_amount,
      total_winloss=NEW.total_winloss,
      total_normal_win_amount=NEW.total_normal_win_amount,
      total_free_win_amount=NEW.total_free_win_amount,
      total_bonus_win_amount=NEW.total_bonus_win_amount,
      total_jp_win_amount=NEW.total_jp_win_amount,
      total_jp_win_ids=NEW.total_jp_win_ids
      WHERE session_id=NEW.session_id;

    EXIT insert_update WHEN found;

    BEGIN
      INSERT INTO slot_result_202006 (service_id, session_id, session_timestamp, session_timestamp_in_date, session_status,
                              user_id, user_type, user_brand, bet_id, total_bet_amount,
                              total_win_amount, total_winloss, total_normal_win_amount,
                              total_free_win_amount, total_bonus_win_amount, total_jp_win_amount, total_jp_win_ids)
        SELECT NEW.service_id, NEW.session_id, NEW.session_timestamp, NEW.session_timestamp_in_date, NEW.session_status,
                NEW.user_id, NEW.user_type, NEW.user_brand, NEW.bet_id, NEW.total_bet_amount,
                NEW.total_win_amount, NEW.total_winloss, NEW.total_normal_win_amount,
                NEW.total_free_win_amount, NEW.total_bonus_win_amount, NEW.total_jp_win_amount, NEW.total_jp_win_ids
        WHERE NOT EXISTS (SELECT 1 FROM slot_result_202006 WHERE session_id=NEW.session_id);

      EXIT insert_update;
    EXCEPTION
      WHEN UNIQUE_VIOLATION THEN
        -- do nothing
    END;
  END LOOP insert_update;

  RETURN NULL;
END;
$$
LANGUAGE plpgsql;

CREATE TRIGGER trigger_slot_result_primary_insert
  BEFORE INSERT ON slot_result_primary
  FOR EACH ROW EXECUTE PROCEDURE func_slot_result_primary_insert();

SET constraint_exclusion = on;
