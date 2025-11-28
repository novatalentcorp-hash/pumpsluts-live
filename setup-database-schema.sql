-- PumpSluts Database Schema Setup
-- Run this script to create the necessary tables for the platform

-- Models table - stores streamer/model information
CREATE TABLE IF NOT EXISTS models (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  display_name VARCHAR(255),
  emoji VARCHAR(10),
  profile_image TEXT,
  cover_image TEXT,
  bio TEXT,
  stats JSON COMMENT 'JSON object with followers, views, etc.',
  social_links JSON COMMENT 'JSON object with social media links and unlock tiers',
  is_live BOOLEAN DEFAULT FALSE,
  stream_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_is_live (is_live),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Loot boxes table - tracks user loot box inventory
CREATE TABLE IF NOT EXISTS loot_boxes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  box_type VARCHAR(50) NOT NULL COMMENT 'basic, premium, legendary, etc.',
  rarity VARCHAR(50) NOT NULL COMMENT 'common, rare, epic, legendary',
  contents JSON COMMENT 'JSON object with rewards',
  is_opened BOOLEAN DEFAULT FALSE,
  opened_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_is_opened (is_opened),
  INDEX idx_rarity (rarity),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Unlocks table - tracks what content users have unlocked
CREATE TABLE IF NOT EXISTS unlocks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  model_id INT NOT NULL,
  unlock_type VARCHAR(100) NOT NULL COMMENT 'tier1, tier2, tier3, tier4, tier5, photo_1, etc.',
  credits_cost INT NOT NULL,
  unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_model (user_id, model_id),
  INDEX idx_unlock_type (unlock_type),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_model_unlock (user_id, model_id, unlock_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Leaderboard table - tracks user rankings and XP
CREATE TABLE IF NOT EXISTS leaderboard (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  xp INT DEFAULT 0,
  level INT DEFAULT 1,
  rank INT,
  weekly_xp INT DEFAULT 0,
  weekly_rank INT,
  badges JSON COMMENT 'Array of badge IDs or names',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_xp (xp DESC),
  INDEX idx_weekly_xp (weekly_xp DESC),
  INDEX idx_rank (rank),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Donations table - tracks live stream donations
CREATE TABLE IF NOT EXISTS donations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  model_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD',
  message TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_model_id (model_id),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Watch history table - tracks user viewing activity
CREATE TABLE IF NOT EXISTS watch_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  model_id INT NOT NULL,
  watch_duration INT NOT NULL COMMENT 'Duration in seconds',
  xp_earned INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_model_id (model_id),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Daily login streaks table - tracks consecutive logins
CREATE TABLE IF NOT EXISTS login_streaks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_login_date DATE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- XP transactions table - detailed log of all XP gains
CREATE TABLE IF NOT EXISTS xp_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  amount INT NOT NULL,
  source VARCHAR(100) NOT NULL COMMENT 'lootbox_open, unlock, daily_login, watch_stream, donation, etc.',
  metadata JSON COMMENT 'Additional context about the XP gain',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_source (source),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Model photos table - stores unlockable photo content
CREATE TABLE IF NOT EXISTS model_photos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  model_id INT NOT NULL,
  photo_url TEXT NOT NULL,
  thumbnail_url TEXT,
  rarity VARCHAR(50) COMMENT 'common, rare, epic, legendary',
  unlock_cost INT DEFAULT 0 COMMENT 'Credits required to unlock, 0 for free',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_model_id (model_id),
  INDEX idx_rarity (rarity),
  FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data for testing (optional)
-- Uncomment to add sample models

/*
INSERT INTO models (name, display_name, emoji, bio, is_live, stats, social_links) VALUES
('bella_rose', 'Bella Rose', '🌹', 'Your favorite streaming queen', FALSE, 
 JSON_OBJECT('followers', 15420, 'views', 234567),
 JSON_OBJECT(
   'tier1', JSON_ARRAY(
     JSON_OBJECT('platform', 'instagram', 'url', 'https://instagram.com/bellarose', 'unlocked', true),
     JSON_OBJECT('platform', 'tiktok', 'url', 'https://tiktok.com/@bellarose', 'unlocked', true)
   ),
   'tier2', JSON_ARRAY(
     JSON_OBJECT('platform', 'snapchat', 'url', 'https://snapchat.com/add/bellarose', 'unlocked', false),
     JSON_OBJECT('platform', 'twitter', 'url', 'https://twitter.com/bellarose', 'unlocked', false)
   ),
   'tier3', JSON_ARRAY(
     JSON_OBJECT('platform', 'onlyfans', 'url', 'https://onlyfans.com/bellarose', 'unlocked', false)
   )
 )),
('luna_star', 'Luna Star', '⭐', 'Streaming live every night', TRUE,
 JSON_OBJECT('followers', 28930, 'views', 567890),
 JSON_OBJECT(
   'tier1', JSON_ARRAY(
     JSON_OBJECT('platform', 'instagram', 'url', 'https://instagram.com/lunastar', 'unlocked', true),
     JSON_OBJECT('platform', 'tiktok', 'url', 'https://tiktok.com/@lunastar', 'unlocked', true)
   ),
   'tier2', JSON_ARRAY(
     JSON_OBJECT('platform', 'snapchat', 'url', 'https://snapchat.com/add/lunastar', 'unlocked', false),
     JSON_OBJECT('platform', 'twitter', 'url', 'https://twitter.com/lunastar', 'unlocked', false)
   ),
   'tier3', JSON_ARRAY(
     JSON_OBJECT('platform', 'onlyfans', 'url', 'https://onlyfans.com/lunastar', 'unlocked', false)
   )
 ));
*/

-- Create stored procedure to calculate level from XP
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS CalculateLevel(IN user_xp INT, OUT user_level INT)
BEGIN
  -- Simple level calculation: level = floor(sqrt(xp / 100)) + 1
  -- Adjust this formula to match your desired progression curve
  SET user_level = FLOOR(SQRT(user_xp / 100)) + 1;
END //
DELIMITER ;

-- Create stored procedure to update weekly leaderboard ranks
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS UpdateWeeklyRanks()
BEGIN
  SET @rank = 0;
  UPDATE leaderboard
  SET weekly_rank = (@rank := @rank + 1)
  ORDER BY weekly_xp DESC;
END //
DELIMITER ;

-- Create stored procedure to reset weekly leaderboard (run every Monday)
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS ResetWeeklyLeaderboard()
BEGIN
  UPDATE leaderboard
  SET weekly_xp = 0,
      weekly_rank = NULL;
END //
DELIMITER ;

-- Create event to reset weekly leaderboard every Monday at midnight
-- Note: Requires EVENT_SCHEDULER to be enabled
-- SET GLOBAL event_scheduler = ON;

/*
CREATE EVENT IF NOT EXISTS reset_weekly_leaderboard
ON SCHEDULE EVERY 1 WEEK
STARTS (TIMESTAMP(CURRENT_DATE) + INTERVAL (1 - WEEKDAY(CURRENT_DATE)) DAY)
DO
  CALL ResetWeeklyLeaderboard();
*/

-- Indexes for performance optimization
CREATE INDEX idx_models_name ON models(name);
CREATE INDEX idx_leaderboard_level ON leaderboard(level);
CREATE INDEX idx_donations_amount ON donations(amount);

-- Views for common queries
CREATE OR REPLACE VIEW top_global_leaderboard AS
SELECT 
  l.user_id,
  l.xp,
  l.level,
  l.rank,
  l.badges,
  u.email,
  u.name
FROM leaderboard l
JOIN users u ON l.user_id = u.id
ORDER BY l.xp DESC
LIMIT 100;

CREATE OR REPLACE VIEW top_weekly_leaderboard AS
SELECT 
  l.user_id,
  l.weekly_xp,
  l.weekly_rank,
  u.email,
  u.name
FROM leaderboard l
JOIN users u ON l.user_id = u.id
ORDER BY l.weekly_xp DESC
LIMIT 100;

CREATE OR REPLACE VIEW live_models AS
SELECT 
  id,
  name,
  display_name,
  emoji,
  profile_image,
  cover_image,
  bio,
  stats,
  stream_url,
  created_at
FROM models
WHERE is_live = TRUE
ORDER BY created_at DESC;

-- Success message
SELECT 'Database schema setup complete!' AS status;
