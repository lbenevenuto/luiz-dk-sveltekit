DROP INDEX `rate_limits_ip_window_idx`;--> statement-breakpoint
CREATE UNIQUE INDEX `rate_limits_ip_hash_unique` ON `rate_limits` (`ip_hash`);