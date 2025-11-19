import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Google OAuth identifier */
  googleId: varchar("googleId", { length: 255 }).unique(),
  /** Web3 wallet address for wallet-based authentication */
  walletAddress: varchar("walletAddress", { length: 42 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Models table - stores all model/creator information
export const models = mysqlTable("models", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  displayName: varchar("displayName", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  emoji: varchar("emoji", { length: 10 }),
  profileImage: text("profileImage"),
  coverImage: text("coverImage"),
  bio: text("bio"),
  tier: mysqlEnum("tier", ["standard", "premium", "legendary"]).default("standard").notNull(),
  baseUnlockCost: int("baseUnlockCost").default(50).notNull(),
  totalViews: int("totalViews").default(0).notNull(),
  totalUnlocks: int("totalUnlocks").default(0).notNull(),
  instagramHandle: varchar("instagramHandle", { length: 100 }),
  tiktokHandle: varchar("tiktokHandle", { length: 100 }),
  chaturbateHandle: varchar("chaturbateHandle", { length: 100 }),
  onlyfansHandle: varchar("onlyfansHandle", { length: 100 }),
  fanslyHandle: varchar("fanslyHandle", { length: 100 }),
  baseUnlockPrice: int("baseUnlockPrice").default(50).notNull(),
  currentUnlockPrice: int("currentUnlockPrice").default(50).notNull(),
  priceMultiplier: int("priceMultiplier").default(110).notNull(),
  isLive: int("isLive").default(0).notNull(), // 0 or 1 for boolean
  liveStreamUrl: text("liveStreamUrl"),
  socialLinks: text("socialLinks"), // JSON string
  tokenContract: varchar("tokenContract", { length: 100 }),
  tokenSymbol: varchar("tokenSymbol", { length: 20 }),
  tokenPrice: int("tokenPrice").default(0),
  tokenHolders: int("tokenHolders").default(0),
  tokenSupply: int("tokenSupply").default(0),
  tokenLastSync: timestamp("tokenLastSync"),
  slutsTreasury: int("slutsTreasury").default(0).notNull(),
  slutsEarnings: int("slutsEarnings").default(0).notNull(),
  isTopSlutsEarner: int("isTopSlutsEarner").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Model = typeof models.$inferSelect;
export type InsertModel = typeof models.$inferInsert;

// Aggregated token stats per model
export const modelTokenStats = mysqlTable("modelTokenStats", {
  id: int("id").autoincrement().primaryKey(),
  modelId: int("modelId").notNull().unique(),
  slutsBalance: int("slutsBalance").default(0).notNull(),
  totalEarnings: int("totalEarnings").default(0).notNull(),
  topEarnerSince: timestamp("topEarnerSince"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ModelTokenStat = typeof modelTokenStats.$inferSelect;
export type InsertModelTokenStat = typeof modelTokenStats.$inferInsert;

// Model images table - stores multiple images per model for loot boxes
export const modelImages = mysqlTable("modelImages", {
  id: int("id").autoincrement().primaryKey(),
  modelId: int("modelId").notNull(),
  imageUrl: text("imageUrl").notNull(),
  rarity: mysqlEnum("rarity", ["common", "rare", "epic", "legendary"]).default("common").notNull(),
  isUnlocked: int("isUnlocked").default(0).notNull(), // 0 or 1
  unlockCost: int("unlockCost").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ModelImage = typeof modelImages.$inferSelect;
export type InsertModelImage = typeof modelImages.$inferInsert;

// User credits table - tracks user currency balance
export const userCredits = mysqlTable("userCredits", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  balance: int("balance").default(0).notNull(),
  totalEarned: int("totalEarned").default(0).notNull(),
  totalSpent: int("totalSpent").default(0).notNull(),
  lastPurchaseAt: timestamp("lastPurchaseAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserCredits = typeof userCredits.$inferSelect;
export type InsertUserCredits = typeof userCredits.$inferInsert;

// User token balances - tracks $SLUTS holdings per user
export const userTokenBalances = mysqlTable("userTokenBalances", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  slutsBalance: int("slutsBalance").default(0).notNull(),
  stakedBalance: int("stakedBalance").default(0).notNull(),
  lifetimeEarned: int("lifetimeEarned").default(0).notNull(),
  lifetimeSpent: int("lifetimeSpent").default(0).notNull(),
  lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserTokenBalance = typeof userTokenBalances.$inferSelect;
export type InsertUserTokenBalance = typeof userTokenBalances.$inferInsert;

// Loot boxes table - tracks loot box purchases and openings
export const lootBoxes = mysqlTable("lootBoxes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  boxType: mysqlEnum("boxType", ["basic", "premium", "legendary"]).default("basic").notNull(),
  cost: int("cost").notNull(),
  isOpened: int("isOpened").default(0).notNull(),
  contents: text("contents"), // JSON string of rewards
  openedAt: timestamp("openedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LootBox = typeof lootBoxes.$inferSelect;
export type InsertLootBox = typeof lootBoxes.$inferInsert;

// Unlocks table - tracks what content users have unlocked
export const unlocks = mysqlTable("unlocks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  modelId: int("modelId").notNull(),
  unlockType: mysqlEnum("unlockType", ["social", "image", "premium"]).notNull(),
  unlockKey: varchar("unlockKey", { length: 255 }).notNull(), // e.g., "instagram", "image_123"
  creditsCost: int("creditsCost").notNull(),
  unlockedAt: timestamp("unlockedAt").defaultNow().notNull(),
});

export type Unlock = typeof unlocks.$inferSelect;
export type InsertUnlock = typeof unlocks.$inferInsert;

// User XP and leveling system
export const userXP = mysqlTable("userXP", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  totalXP: int("totalXP").default(0).notNull(),
  level: int("level").default(1).notNull(),
  weeklyXP: int("weeklyXP").default(0).notNull(),
  globalRank: int("globalRank").default(0),
  weeklyRank: int("weeklyRank").default(0),
  badges: text("badges"), // JSON array of badge IDs
  lastActionAt: timestamp("lastActionAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserXP = typeof userXP.$inferSelect;
export type InsertUserXP = typeof userXP.$inferInsert;

// Daily login rewards table
export const dailyLogins = mysqlTable("dailyLogins", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  loginDate: timestamp("loginDate").defaultNow().notNull(),
  streakDays: int("streakDays").default(1).notNull(),
  rewardClaimed: int("rewardClaimed").default(0).notNull(),
  rewardType: varchar("rewardType", { length: 50 }), // "loot_fragment", "xp_boost", "bonus"
  rewardAmount: int("rewardAmount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DailyLogin = typeof dailyLogins.$inferSelect;
export type InsertDailyLogin = typeof dailyLogins.$inferInsert;

// Achievements table - defines all achievements
export const achievements = mysqlTable("achievements", {
  id: varchar("id", { length: 100 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  icon: varchar("icon", { length: 10 }).notNull(),
  rarity: mysqlEnum("rarity", ["common", "rare", "epic", "legendary"]).notNull(),
  category: mysqlEnum("category", ["social", "spending", "collection", "activity", "special"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;

// User achievements table - tracks which achievements users have unlocked
export const userAchievements = mysqlTable("userAchievements", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  achievementId: varchar("achievementId", { length: 100 }).notNull(),
  unlockedAt: timestamp("unlockedAt").defaultNow().notNull(),
});

export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = typeof userAchievements.$inferInsert;

// IP sessions table - tracks anonymous users by IP address
export const ipSessions = mysqlTable("ipSessions", {
  id: int("id").autoincrement().primaryKey(),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull(), // IPv6 max length
  sessionData: text("sessionData"), // JSON string for session state
  lastActivity: timestamp("lastActivity").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
});

export type IpSession = typeof ipSessions.$inferSelect;
export type InsertIpSession = typeof ipSessions.$inferInsert;

// User login sessions with device fingerprinting
export const userSessions = mysqlTable("userSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sessionId: varchar("sessionId", { length: 255 }).notNull().unique(),
  ipAddress: varchar("ipAddress", { length: 45 }).notNull(),
  userAgent: text("userAgent"),
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  lastSeenAt: timestamp("lastSeenAt").defaultNow().onUpdateNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
});

export type UserSession = typeof userSessions.$inferSelect;
export type InsertUserSession = typeof userSessions.$inferInsert;

// Stream watching sessions table
export const watchSessions = mysqlTable("watchSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  streamId: int("streamId").notNull(),
  modelId: int("modelId").notNull(),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  endedAt: timestamp("endedAt"),
  durationSeconds: int("durationSeconds").default(0).notNull(),
  xpEarned: int("xpEarned").default(0).notNull(),
  xpMultiplier: int("xpMultiplier").default(100).notNull(), // 100 = 1x, 200 = 2x
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WatchSession = typeof watchSessions.$inferSelect;
export type InsertWatchSession = typeof watchSessions.$inferInsert;

// Token staking table
export const tokenStakes = mysqlTable("tokenStakes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  amount: int("amount").notNull(),
  durationDays: int("durationDays").notNull(),
  xpMultiplier: int("xpMultiplier").default(100).notNull(), // 100 = 1x, 200 = 2x
  status: mysqlEnum("status", ["active", "completed", "cancelled"]).default("active").notNull(),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  endsAt: timestamp("endsAt").notNull(),
  claimedRewards: int("claimedRewards").default(0).notNull(),
});

export type TokenStake = typeof tokenStakes.$inferSelect;
export type InsertTokenStake = typeof tokenStakes.$inferInsert;

// Loot box fragments table
export const lootBoxFragments = mysqlTable("lootBoxFragments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fragmentCount: int("fragmentCount").default(0).notNull(),
  totalCollected: int("totalCollected").default(0).notNull(),
  lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LootBoxFragment = typeof lootBoxFragments.$inferSelect;
export type InsertLootBoxFragment = typeof lootBoxFragments.$inferInsert;

// Transactions table - tracks all financial transactions
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["purchase", "donation", "reward", "refund"]).notNull(),
  amount: int("amount").notNull(), // in credits or cents
  currency: varchar("currency", { length: 20 }).notNull(), // "credits", "usd", "sol", "eth", etc.
  paymentMethod: varchar("paymentMethod", { length: 50 }), // "stripe", "solana", "ethereum", etc.
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  metadata: text("metadata"), // JSON string for additional data
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

// Live streams table - tracks streaming sessions
export const liveStreams = mysqlTable("liveStreams", {
  id: int("id").autoincrement().primaryKey(),
  modelId: int("modelId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  streamUrl: text("streamUrl").notNull(),
  thumbnailUrl: text("thumbnailUrl"),
  viewerCount: int("viewerCount").default(0).notNull(),
  isLive: int("isLive").default(1).notNull(),
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  endedAt: timestamp("endedAt"),
});

export type LiveStream = typeof liveStreams.$inferSelect;
export type InsertLiveStream = typeof liveStreams.$inferInsert;

// User preferences table - stores theme and settings
export const userPreferences = mysqlTable("userPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  theme: mysqlEnum("theme", ["cyberpunk", "casino", "minimal"]).default("cyberpunk").notNull(),
  soundEnabled: int("soundEnabled").default(1).notNull(),
  notificationsEnabled: int("notificationsEnabled").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;

// Chat messages table - stores live chat messages
export const chatMessages = mysqlTable("chatMessages", {
  id: int("id").autoincrement().primaryKey(),
  streamId: int("streamId").notNull(),
  userId: int("userId").notNull(),
  userName: varchar("userName", { length: 255 }).notNull(),
  message: text("message").notNull(),
  isModerated: int("isModerated").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

// Tips table - stores tips sent during streams
export const tips = mysqlTable("tips", {
  id: int("id").autoincrement().primaryKey(),
  streamId: int("streamId").notNull(),
  modelId: int("modelId").notNull(),
  userId: int("userId").notNull(),
  userName: varchar("userName", { length: 255 }).notNull(),
  amount: int("amount").notNull(), // in credits
  currency: mysqlEnum("currency", ["credits", "sluts"]).default("credits").notNull(),
  message: text("message"),
  isHighlighted: int("isHighlighted").default(0).notNull(), // for large tips
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Tip = typeof tips.$inferSelect;
export type InsertTip = typeof tips.$inferInsert;

// Referral codes table - stores unique referral codes for each user
export const referralCodes = mysqlTable("referralCodes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  totalReferrals: int("totalReferrals").default(0).notNull(),
  totalRewards: int("totalRewards").default(0).notNull(), // total loot boxes earned
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReferralCode = typeof referralCodes.$inferSelect;
export type InsertReferralCode = typeof referralCodes.$inferInsert;

// Referrals table - tracks individual referral relationships
export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  referrerId: int("referrerId").notNull(), // user who referred
  refereeId: int("refereeId").notNull(), // user who was referred
  referralCode: varchar("referralCode", { length: 20 }).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "rewarded"]).default("pending").notNull(),
  purchaseAmount: int("purchaseAmount").default(0), // amount of first purchase in credits
  rewardGranted: int("rewardGranted").default(0).notNull(), // 1 if loot box was granted
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"), // when referee made first purchase
  rewardedAt: timestamp("rewardedAt"), // when referrer got loot box
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;


// Casino games table - tracks all casino bets and results
export const casinoBets = mysqlTable("casinoBets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  gameType: mysqlEnum("gameType", ["coinflip", "dice", "slots", "crash"]).notNull(),
  betAmount: int("betAmount").notNull(),
  multiplier: int("multiplier").default(0).notNull(), // 100 = 1x, 200 = 2x
  result: mysqlEnum("result", ["win", "loss"]).notNull(),
  payout: int("payout").default(0).notNull(),
  houseEdge: int("houseEdge").default(75).notNull(), // percentage
  provablyFairHash: varchar("provablyFairHash", { length: 64 }),
  gameData: text("gameData"), // JSON with game-specific data
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CasinoBet = typeof casinoBets.$inferSelect;
export type InsertCasinoBet = typeof casinoBets.$inferInsert;

// Casino stats table - tracks house performance and rebalancing
export const casinoStats = mysqlTable("casinoStats", {
  id: int("id").autoincrement().primaryKey(),
  totalBets: int("totalBets").default(0).notNull(),
  totalWagered: int("totalWagered").default(0).notNull(),
  totalPaidOut: int("totalPaidOut").default(0).notNull(),
  houseProfit: int("houseProfit").default(0).notNull(),
  currentEdge: int("currentEdge").default(75).notNull(), // dynamic edge
  lastRebalance: timestamp("lastRebalance").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CasinoStats = typeof casinoStats.$inferSelect;
export type InsertCasinoStats = typeof casinoStats.$inferInsert;

// Time-gated unlock sessions - tracks 25-minute access windows
export const unlockSessions = mysqlTable("unlockSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  modelId: int("modelId").notNull(),
  unlockType: varchar("unlockType", { length: 50 }).notNull(), // "instagram", "tiktok", etc.
  expiresAt: timestamp("expiresAt").notNull(), // 25 minutes from unlock
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UnlockSession = typeof unlockSessions.$inferSelect;
export type InsertUnlockSession = typeof unlockSessions.$inferInsert;

// Bonding curve tracking - stores unlock counts per model/tier for dynamic pricing
export const bondingCurve = mysqlTable("bondingCurve", {
  id: int("id").autoincrement().primaryKey(),
  modelId: int("modelId").notNull(),
  tier: varchar("tier", { length: 50 }).notNull(), // "instagram", "tiktok", "chaturbate", "onlyfans", "fansly"
  basePrice: int("basePrice").notNull(),
  growthRate: int("growthRate").notNull(), // stored as percentage * 100 (e.g., 10% = 1000)
  totalUnlocks: int("totalUnlocks").default(0).notNull(),
  lastUnlockAt: timestamp("lastUnlockAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BondingCurve = typeof bondingCurve.$inferSelect;
export type InsertBondingCurve = typeof bondingCurve.$inferInsert;

// NFT loot boxes - stores NFT content from uploaded files
export const nftLootBoxes = mysqlTable("nftLootBoxes", {
  id: int("id").autoincrement().primaryKey(),
  modelId: int("modelId").notNull(),
  contentType: mysqlEnum("contentType", ["image", "video", "document"]).notNull(),
  contentUrl: text("contentUrl").notNull(),
  rarity: mysqlEnum("rarity", ["common", "rare", "epic", "legendary"]).default("common").notNull(),
  basePrice: int("basePrice").default(100).notNull(),
  currentPrice: int("currentPrice").default(100).notNull(),
  priceMultiplier: int("priceMultiplier").default(105).notNull(), // 105 = 1.05x per purchase
  totalMinted: int("totalMinted").default(0).notNull(),
  maxSupply: int("maxSupply").default(1000).notNull(),
  metadata: text("metadata"), // JSON with additional NFT data
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NftLootBox = typeof nftLootBoxes.$inferSelect;
export type InsertNftLootBox = typeof nftLootBoxes.$inferInsert;

// User NFT collection - tracks which NFTs users own
export const userNfts = mysqlTable("userNfts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  nftId: int("nftId").notNull(),
  purchasePrice: int("purchasePrice").notNull(),
  mintNumber: int("mintNumber").notNull(), // e.g., #42 of 1000
  acquiredAt: timestamp("acquiredAt").defaultNow().notNull(),
});

export type UserNft = typeof userNfts.$inferSelect;
export type InsertUserNft = typeof userNfts.$inferInsert;
