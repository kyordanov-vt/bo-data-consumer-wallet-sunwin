CREATE TABLE IF NOT EXISTS `rtp_rng_report` (
  `service_id` varchar(10) NOT NULL,
  `ex_service_id` varchar(20) DEFAULT NULL,
  `user_type` varchar(50) NOT NULL,
  `gate_id` int(10) NOT NULL,
  `total_bet` decimal DEFAULT NULL,
  `total_win` decimal DEFAULT NULL,
  `users` bigint(20) DEFAULT NULL,
  `user_win` bigint(20) DEFAULT NULL,
  `user_lost` bigint(20) DEFAULT NULL,
  PRIMARY KEY (`service_id`,`user_type`,`gate_id`)
) ENGINE=InnoDB;