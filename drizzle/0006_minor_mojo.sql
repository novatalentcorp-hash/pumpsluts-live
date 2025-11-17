CREATE TABLE `bondingCurve` (
	`id` int AUTO_INCREMENT NOT NULL,
	`modelId` int NOT NULL,
	`tier` varchar(50) NOT NULL,
	`basePrice` int NOT NULL,
	`growthRate` int NOT NULL,
	`totalUnlocks` int NOT NULL DEFAULT 0,
	`lastUnlockAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bondingCurve_id` PRIMARY KEY(`id`)
);
