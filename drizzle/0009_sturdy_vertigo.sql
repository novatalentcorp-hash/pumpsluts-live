CREATE TABLE `dailyLogins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`loginDate` timestamp NOT NULL DEFAULT (now()),
	`streakDays` int NOT NULL DEFAULT 1,
	`rewardClaimed` int NOT NULL DEFAULT 0,
	`rewardType` varchar(50),
	`rewardAmount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `dailyLogins_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lootBoxFragments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fragmentCount` int NOT NULL DEFAULT 0,
	`totalCollected` int NOT NULL DEFAULT 0,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lootBoxFragments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `watchSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`streamId` int NOT NULL,
	`modelId` int NOT NULL,
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`endedAt` timestamp,
	`durationSeconds` int NOT NULL DEFAULT 0,
	`xpEarned` int NOT NULL DEFAULT 0,
	`xpMultiplier` int NOT NULL DEFAULT 100,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `watchSessions_id` PRIMARY KEY(`id`)
);
