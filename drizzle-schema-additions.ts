// Add these table definitions to drizzle/schema.ts
// This file contains the Drizzle ORM schema definitions for the new tables

import { mysqlTable, serial, varchar, text, boolean, timestamp, int, json, decimal, date, index, unique } from 'drizzle-orm/mysql-core';
import { users } from './schema'; // Import existing users table

// ============================================================================
// MODELS TABLE - Streamer/Model Information
// ============================================================================

export const models = mysqlTable('models', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  displayName: varchar('display_name', { length: 255 }),
  emoji: varchar('emoji', { length: 10 }),
  profileImage: text('profile_image'),
  coverImage: text('cover_image'),
  bio: text('bio'),
  stats: json('stats').$type<{
    followers: number;
    views: number;
  }>(),
  socialLinks: json('social_links').$type<{
    tier1?: Array<{ platform: string; url: string; unlocked: boolean }>;
    tier2?: Array<{ platform: string; url: string; unlocked: boolean }>;
    tier3?: Array<{ platform: string; url: string; unlocked: boolean }>;
    tier4?: Array<{ platform: string; url: string; unlocked: boolean }>;
    tier5?: Array<{ platform: string; url: string; unlocked: boolean }>;
  }>(),
  isLive: boolean('is_live').default(false),
  streamUrl: text('stream_url'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
  isLiveIdx: index('idx_is_live').on(table.isLive),
  createdAtIdx: index('idx_created_at').on(table.createdAt),
  nameIdx: index('idx_models_name').on(table.name),
}));

// ============================================================================
// LOOT BOXES TABLE - User Loot Box Inventory
// ============================================================================

export const lootBoxes = mysqlTable('loot_boxes', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  boxType: varchar('box_type', { length: 50 }).notNull(), // basic, premium, legendary
  rarity: varchar('rarity', { length: 50 }).notNull(), // common, rare, epic, legendary
  contents: json('contents').$type<{
    type: string; // photo, social_link, credits, xp_multiplier, badge
    value: any;
    modelId?: number;
  }[]>(),
  isOpened: boolean('is_opened').default(false),
  openedAt: timestamp('opened_at'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('idx_user_id').on(table.userId),
  isOpenedIdx: index('idx_is_opened').on(table.isOpened),
  rarityIdx: index('idx_rarity').on(table.rarity),
}));

// ============================================================================
// UNLOCKS TABLE - User Content Unlocks
// ============================================================================

export const unlocks = mysqlTable('unlocks', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  modelId: int('model_id').notNull().references(() => models.id, { onDelete: 'cascade' }),
  unlockType: varchar('unlock_type', { length: 100 }).notNull(), // tier1, tier2, tier3, photo_1, etc.
  creditsCost: int('credits_cost').notNull(),
  unlockedAt: timestamp('unlocked_at').defaultNow(),
}, (table) => ({
  userModelIdx: index('idx_user_model').on(table.userId, table.modelId),
  unlockTypeIdx: index('idx_unlock_type').on(table.unlockType),
  uniqueUnlock: unique('unique_user_model_unlock').on(table.userId, table.modelId, table.unlockType),
}));

// ============================================================================
// LEADERBOARD TABLE - User Rankings and XP
// ============================================================================

export const leaderboard = mysqlTable('leaderboard', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  xp: int('xp').default(0),
  level: int('level').default(1),
  rank: int('rank'),
  weeklyXP: int('weekly_xp').default(0),
  weeklyRank: int('weekly_rank'),
  badges: json('badges').$type<string[]>(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
  xpIdx: index('idx_xp').on(table.xp),
  weeklyXpIdx: index('idx_weekly_xp').on(table.weeklyXP),
  rankIdx: index('idx_rank').on(table.rank),
  levelIdx: index('idx_leaderboard_level').on(table.level),
}));

// ============================================================================
// DONATIONS TABLE - Live Stream Donations
// ============================================================================

export const donations = mysqlTable('donations', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  modelId: int('model_id').notNull().references(() => models.id, { onDelete: 'cascade' }),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 10 }).default('USD'),
  message: text('message'),
  isAnonymous: boolean('is_anonymous').default(false),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('idx_user_id').on(table.userId),
  modelIdIdx: index('idx_model_id').on(table.modelId),
  createdAtIdx: index('idx_created_at').on(table.createdAt),
  amountIdx: index('idx_donations_amount').on(table.amount),
}));

// ============================================================================
// WATCH HISTORY TABLE - User Viewing Activity
// ============================================================================

export const watchHistory = mysqlTable('watch_history', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  modelId: int('model_id').notNull().references(() => models.id, { onDelete: 'cascade' }),
  watchDuration: int('watch_duration').notNull(), // in seconds
  xpEarned: int('xp_earned').default(0),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('idx_user_id').on(table.userId),
  modelIdIdx: index('idx_model_id').on(table.modelId),
  createdAtIdx: index('idx_created_at').on(table.createdAt),
}));

// ============================================================================
// LOGIN STREAKS TABLE - Daily Login Tracking
// ============================================================================

export const loginStreaks = mysqlTable('login_streaks', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  currentStreak: int('current_streak').default(0),
  longestStreak: int('longest_streak').default(0),
  lastLoginDate: date('last_login_date'),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// ============================================================================
// XP TRANSACTIONS TABLE - Detailed XP Gain Log
// ============================================================================

export const xpTransactions = mysqlTable('xp_transactions', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: int('amount').notNull(),
  source: varchar('source', { length: 100 }).notNull(), // lootbox_open, unlock, daily_login, watch_stream, donation
  metadata: json('metadata').$type<{
    modelId?: number;
    lootBoxId?: number;
    unlockId?: number;
    [key: string]: any;
  }>(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('idx_user_id').on(table.userId),
  sourceIdx: index('idx_source').on(table.source),
  createdAtIdx: index('idx_created_at').on(table.createdAt),
}));

// ============================================================================
// MODEL PHOTOS TABLE - Unlockable Photo Content
// ============================================================================

export const modelPhotos = mysqlTable('model_photos', {
  id: serial('id').primaryKey(),
  modelId: int('model_id').notNull().references(() => models.id, { onDelete: 'cascade' }),
  photoUrl: text('photo_url').notNull(),
  thumbnailUrl: text('thumbnail_url'),
  rarity: varchar('rarity', { length: 50 }), // common, rare, epic, legendary
  unlockCost: int('unlock_cost').default(0), // credits required, 0 for free
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  modelIdIdx: index('idx_model_id').on(table.modelId),
  rarityIdx: index('idx_rarity').on(table.rarity),
}));

// ============================================================================
// TYPE EXPORTS FOR TYPESCRIPT
// ============================================================================

export type Model = typeof models.$inferSelect;
export type NewModel = typeof models.$inferInsert;

export type LootBox = typeof lootBoxes.$inferSelect;
export type NewLootBox = typeof lootBoxes.$inferInsert;

export type Unlock = typeof unlocks.$inferSelect;
export type NewUnlock = typeof unlocks.$inferInsert;

export type LeaderboardEntry = typeof leaderboard.$inferSelect;
export type NewLeaderboardEntry = typeof leaderboard.$inferInsert;

export type Donation = typeof donations.$inferSelect;
export type NewDonation = typeof donations.$inferInsert;

export type WatchHistory = typeof watchHistory.$inferSelect;
export type NewWatchHistory = typeof watchHistory.$inferInsert;

export type LoginStreak = typeof loginStreaks.$inferSelect;
export type NewLoginStreak = typeof loginStreaks.$inferInsert;

export type XPTransaction = typeof xpTransactions.$inferSelect;
export type NewXPTransaction = typeof xpTransactions.$inferInsert;

export type ModelPhoto = typeof modelPhotos.$inferSelect;
export type NewModelPhoto = typeof modelPhotos.$inferInsert;
