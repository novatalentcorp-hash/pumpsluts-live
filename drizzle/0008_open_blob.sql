ALTER TABLE `models` ADD `tokenContract` varchar(100);--> statement-breakpoint
ALTER TABLE `models` ADD `tokenSymbol` varchar(20);--> statement-breakpoint
ALTER TABLE `models` ADD `tokenPrice` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `models` ADD `tokenHolders` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `models` ADD `tokenSupply` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `models` ADD `tokenLastSync` timestamp;