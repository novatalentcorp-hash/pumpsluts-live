CREATE TABLE `liveStreams` (
	`id` int AUTO_INCREMENT NOT NULL,
	`modelId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`streamUrl` text NOT NULL,
	`thumbnailUrl` text,
	`viewerCount` int NOT NULL DEFAULT 0,
	`isLive` int NOT NULL DEFAULT 1,
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`endedAt` timestamp,
	CONSTRAINT `liveStreams_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lootBoxes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`boxType` enum('basic','premium','legendary') NOT NULL DEFAULT 'basic',
	`cost` int NOT NULL,
	`isOpened` int NOT NULL DEFAULT 0,
	`contents` text,
	`openedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lootBoxes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `modelImages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`modelId` int NOT NULL,
	`imageUrl` text NOT NULL,
	`rarity` enum('common','rare','epic','legendary') NOT NULL DEFAULT 'common',
	`isUnlocked` int NOT NULL DEFAULT 0,
	`unlockCost` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `modelImages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `models` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`displayName` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`emoji` varchar(10),
	`profileImage` text,
	`coverImage` text,
	`bio` text,
	`tier` enum('standard','premium','legendary') NOT NULL DEFAULT 'standard',
	`baseUnlockCost` int NOT NULL DEFAULT 50,
	`totalViews` int NOT NULL DEFAULT 0,
	`totalUnlocks` int NOT NULL DEFAULT 0,
	`isLive` int NOT NULL DEFAULT 0,
	`liveStreamUrl` text,
	`socialLinks` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `models_id` PRIMARY KEY(`id`),
	CONSTRAINT `models_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('purchase','donation','reward','refund') NOT NULL,
	`amount` int NOT NULL,
	`currency` varchar(20) NOT NULL,
	`paymentMethod` varchar(50),
	`status` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `unlocks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`modelId` int NOT NULL,
	`unlockType` enum('social','image','premium') NOT NULL,
	`unlockKey` varchar(255) NOT NULL,
	`creditsCost` int NOT NULL,
	`unlockedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `unlocks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userCredits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`balance` int NOT NULL DEFAULT 0,
	`totalEarned` int NOT NULL DEFAULT 0,
	`totalSpent` int NOT NULL DEFAULT 0,
	`lastPurchaseAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userCredits_id` PRIMARY KEY(`id`),
	CONSTRAINT `userCredits_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `userPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`theme` enum('cyberpunk','casino','minimal') NOT NULL DEFAULT 'cyberpunk',
	`soundEnabled` int NOT NULL DEFAULT 1,
	`notificationsEnabled` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `userPreferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `userXP` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalXP` int NOT NULL DEFAULT 0,
	`level` int NOT NULL DEFAULT 1,
	`weeklyXP` int NOT NULL DEFAULT 0,
	`globalRank` int DEFAULT 0,
	`weeklyRank` int DEFAULT 0,
	`badges` text,
	`lastActionAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userXP_id` PRIMARY KEY(`id`),
	CONSTRAINT `userXP_userId_unique` UNIQUE(`userId`)
);
