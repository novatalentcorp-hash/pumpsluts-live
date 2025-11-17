CREATE TABLE `nftLootBoxes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`modelId` int NOT NULL,
	`contentType` enum('image','video','document') NOT NULL,
	`contentUrl` text NOT NULL,
	`rarity` enum('common','rare','epic','legendary') NOT NULL DEFAULT 'common',
	`basePrice` int NOT NULL DEFAULT 100,
	`currentPrice` int NOT NULL DEFAULT 100,
	`priceMultiplier` int NOT NULL DEFAULT 105,
	`totalMinted` int NOT NULL DEFAULT 0,
	`maxSupply` int NOT NULL DEFAULT 1000,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `nftLootBoxes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `unlockSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`modelId` int NOT NULL,
	`unlockType` varchar(50) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`isActive` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `unlockSessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userNfts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`nftId` int NOT NULL,
	`purchasePrice` int NOT NULL,
	`mintNumber` int NOT NULL,
	`acquiredAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userNfts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `models` ADD `instagramHandle` varchar(100);--> statement-breakpoint
ALTER TABLE `models` ADD `tiktokHandle` varchar(100);--> statement-breakpoint
ALTER TABLE `models` ADD `chaturbateHandle` varchar(100);--> statement-breakpoint
ALTER TABLE `models` ADD `onlyfansHandle` varchar(100);--> statement-breakpoint
ALTER TABLE `models` ADD `fanslyHandle` varchar(100);--> statement-breakpoint
ALTER TABLE `models` ADD `baseUnlockPrice` int DEFAULT 50 NOT NULL;--> statement-breakpoint
ALTER TABLE `models` ADD `currentUnlockPrice` int DEFAULT 50 NOT NULL;--> statement-breakpoint
ALTER TABLE `models` ADD `priceMultiplier` int DEFAULT 110 NOT NULL;