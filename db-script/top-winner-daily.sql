-- RNG
CREATE TABLE IF NOT EXISTS `top_winner_daily_rng` (
  `userId` varchar(100) NOT NULL,
  `totalWin` decimal(15,0) DEFAULT NULL,
  `totalBet` decimal(15,0) DEFAULT NULL,
  `totalWinLose` decimal(15,0) NOT NULL,
  `userType` varchar(10) DEFAULT NULL,
  `serviceId` varchar(10) NOT NULL,
  `dt` date NOT NULL,
  `gateId` varchar(100) NOT NULL,
  `count` decimal(10,0) DEFAULT NULL,
  `countWin` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`userId`,`serviceId`,`dt`,`gateId`),
  KEY `totalWinLose` (`totalWinLose`),
  KEY `serviceId` (`serviceId`),
  KEY `userId` (`userId`),
  KEY `dt` (`dt`)
)
-- Card
CREATE TABLE `top_winner_daily_card` (
  `userId` varchar(100) NOT NULL,
  `totalWin` decimal(15,0) DEFAULT NULL,
  `totalBet` decimal(15,0) DEFAULT NULL,
  `totalWinLose` decimal(15,0) NOT NULL,
  `userType` varchar(10) DEFAULT NULL,
  `serviceId` varchar(10) NOT NULL,
  `dt` date NOT NULL,
  `gateId` decimal(10,0) NOT NULL,
  `count` decimal(10,0) DEFAULT NULL,
  `countWin` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`userId`,`serviceId`,`dt`,`gateId`),
  KEY `totalWinLose` (`totalWinLose`),
  KEY `serviceId` (`serviceId`),
  KEY `userId` (`userId`),
  KEY `dt` (`dt`)
)
-- Slot
CREATE TABLE `top_winner_daily_slot` (
  `userId` varchar(100) NOT NULL,
  `totalWin` decimal(15,0) DEFAULT NULL,
  `totalBet` decimal(15,0) DEFAULT NULL,
  `totalWinLose` decimal(15,0) NOT NULL,
  `userType` varchar(10) DEFAULT NULL,
  `serviceId` varchar(10) NOT NULL,
  `dt` date NOT NULL,
  `betId` varchar(5) NOT NULL,
  `count` decimal(10,0) DEFAULT NULL,
  `countWin` decimal(10,0) DEFAULT NULL,
  `countDraw` decimal(10,0) DEFAULT NULL,
  `countLose` decimal(10,0) DEFAULT NULL,
  `countDeficit` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`userId`,`serviceId`,`dt`,`betId`),
  KEY `totalWinLose` (`totalWinLose`),
  KEY `serviceId` (`serviceId`),
  KEY `userId` (`userId`),
  KEY `dt` (`dt`)
)
-- Fish
CREATE TABLE `top_winner_daily_fish` (
  `userId` varchar(100) NOT NULL,
  `totalWin` decimal(15,0) DEFAULT NULL,
  `totalBet` decimal(15,0) DEFAULT NULL,
  `totalWinLose` decimal(15,0) NOT NULL,
  `userType` varchar(10) DEFAULT NULL,
  `roomType` varchar(10) NOT NULL,
  `serviceId` varchar(10) NOT NULL,
  `dt` date NOT NULL,
  `betId` varchar(10) NOT NULL,
  `fishId` varchar(50) NOT NULL,
  `count` decimal(10,0) DEFAULT NULL,
  `countWin` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`userId`,`serviceId`,`dt`,`betId`,`fishId`,`roomType`),
  KEY `totalWinLose` (`totalWinLose`),
  KEY `serviceId` (`serviceId`),
  KEY `userId` (`userId`),
  KEY `dt` (`dt`)
)