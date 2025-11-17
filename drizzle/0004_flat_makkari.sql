CREATE TABLE `casinoBets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`gameType` enum('coinflip','dice','slots','crash') NOT NULL,
	`betAmount` int NOT NULL,
	`multiplier` int NOT NULL DEFAULT 0,
	`result` enum('win','loss') NOT NULL,
	`payout` int NOT NULL DEFAULT 0,
	`houseEdge` int NOT NULL DEFAULT 75,
	`provablyFairHash` varchar(64),
	`gameData` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `casinoBets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `casinoStats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`totalBets` int NOT NULL DEFAULT 0,
	`totalWagered` int NOT NULL DEFAULT 0,
	`totalPaidOut` int NOT NULL DEFAULT 0,
	`houseProfit` int NOT NULL DEFAULT 0,
	`currentEdge` int NOT NULL DEFAULT 75,
	`lastRebalance` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `casinoStats_id` PRIMARY KEY(`id`)
);
