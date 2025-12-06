ALTER TABLE `users`
  ADD COLUMN `passwordHash` varchar(255) NULL AFTER `email`,
  ADD UNIQUE INDEX `users_email_unique` (`email`);

ALTER TABLE `models`
  ADD COLUMN `slutsTreasury` int NOT NULL DEFAULT 0 AFTER `tokenLastSync`,
  ADD COLUMN `slutsEarnings` int NOT NULL DEFAULT 0 AFTER `slutsTreasury`,
  ADD COLUMN `isTopSlutsEarner` int NOT NULL DEFAULT 0 AFTER `slutsEarnings`;

CREATE TABLE `userTokenBalances` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `slutsBalance` int NOT NULL DEFAULT 0,
  `stakedBalance` int NOT NULL DEFAULT 0,
  `lifetimeEarned` int NOT NULL DEFAULT 0,
  `lifetimeSpent` int NOT NULL DEFAULT 0,
  `lastUpdated` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `userTokenBalances_userId_unique` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `modelTokenStats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `modelId` int NOT NULL,
  `slutsBalance` int NOT NULL DEFAULT 0,
  `totalEarnings` int NOT NULL DEFAULT 0,
  `topEarnerSince` timestamp NULL DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `modelTokenStats_modelId_unique` (`modelId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `userSessions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `sessionId` varchar(255) NOT NULL,
  `ipAddress` varchar(45) NOT NULL,
  `userAgent` text NULL,
  `isActive` int NOT NULL DEFAULT 1,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastSeenAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `expiresAt` timestamp NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `userSessions_sessionId_unique` (`sessionId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `tokenStakes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `amount` int NOT NULL,
  `durationDays` int NOT NULL,
  `xpMultiplier` int NOT NULL DEFAULT 100,
  `status` enum('active','completed','cancelled') NOT NULL DEFAULT 'active',
  `startedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `endsAt` timestamp NOT NULL,
  `claimedRewards` int NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `tips`
  ADD COLUMN `currency` enum('credits','sluts') NOT NULL DEFAULT 'credits' AFTER `amount`;
