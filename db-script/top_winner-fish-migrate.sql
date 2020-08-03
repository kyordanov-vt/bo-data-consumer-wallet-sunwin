CREATE TABLE `top_winner_fish_migrate` (
  `userId` varchar(100) NOT NULL,
  `totalWin` decimal(20,0) DEFAULT NULL,
  `totalBet` decimal(20,0) DEFAULT NULL,
  `userType` varchar(15) DEFAULT NULL,
  `serviceId` varchar(15) NOT NULL,
  `dt` timestamp NOT NULL,
  `bulletCount` decimal(20,0) DEFAULT NULL,
  `dragonBulletCount` decimal(20,0) DEFAULT NULL,
  `roomType` varchar(15) NOT NULL,
  PRIMARY KEY (`serviceId`,`roomType`,`dt`,`userId`),
  KEY `serviceId` (`serviceId`),
  KEY `userId` (`userId`),
  KEY `dt` (`dt`),
  KEY `roomType` (`roomType`)
)