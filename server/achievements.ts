import { getDb } from './db';
import { eq, and, sql } from 'drizzle-orm';
import { achievements, userAchievements } from '../drizzle/schema';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: 'social' | 'spending' | 'collection' | 'activity' | 'special';
  condition: {
    type: string;
    target: number;
  };
  rewards: {
    xp?: number;
    credits?: number;
    badge?: string;
  };
}

// Define all achievements
export const ACHIEVEMENTS: Achievement[] = [
  // Social Achievements
  {
    id: 'first_friend',
    name: 'Making Friends',
    description: 'Add your first friend',
    icon: '👋',
    rarity: 'common',
    category: 'social',
    condition: { type: 'friends_count', target: 1 },
    rewards: { xp: 100, credits: 50 },
  },
  {
    id: 'social_butterfly',
    name: 'Social Butterfly',
    description: 'Have 10 friends',
    icon: '🦋',
    rarity: 'rare',
    category: 'social',
    condition: { type: 'friends_count', target: 10 },
    rewards: { xp: 500, credits: 200 },
  },
  {
    id: 'popular',
    name: 'Popular',
    description: 'Have 50 friends',
    icon: '⭐',
    rarity: 'epic',
    category: 'social',
    condition: { type: 'friends_count', target: 50 },
    rewards: { xp: 2000, credits: 1000 },
  },

  // Spending Achievements
  {
    id: 'first_purchase',
    name: 'First Steps',
    description: 'Make your first credit purchase',
    icon: '💳',
    rarity: 'common',
    category: 'spending',
    condition: { type: 'total_spent', target: 1 },
    rewards: { xp: 200, credits: 100 },
  },
  {
    id: 'big_spender',
    name: 'Big Spender',
    description: 'Spend 10,000 credits',
    icon: '💰',
    rarity: 'rare',
    category: 'spending',
    condition: { type: 'total_spent', target: 10000 },
    rewards: { xp: 1000, credits: 500 },
  },
  {
    id: 'whale',
    name: 'Whale Status',
    description: 'Spend 100,000 credits',
    icon: '🐋',
    rarity: 'legendary',
    category: 'spending',
    condition: { type: 'total_spent', target: 100000 },
    rewards: { xp: 10000, credits: 5000, badge: 'whale' },
  },

  // Collection Achievements
  {
    id: 'first_nft',
    name: 'Collector Begins',
    description: 'Open your first loot box',
    icon: '🎁',
    rarity: 'common',
    category: 'collection',
    condition: { type: 'lootboxes_opened', target: 1 },
    rewards: { xp: 150, credits: 75 },
  },
  {
    id: 'loot_hunter',
    name: 'Loot Hunter',
    description: 'Open 50 loot boxes',
    icon: '🏹',
    rarity: 'rare',
    category: 'collection',
    condition: { type: 'lootboxes_opened', target: 50 },
    rewards: { xp: 1500, credits: 750 },
  },
  {
    id: 'legendary_pull',
    name: 'Legendary Luck',
    description: 'Pull a legendary NFT',
    icon: '✨',
    rarity: 'epic',
    category: 'collection',
    condition: { type: 'legendary_nfts', target: 1 },
    rewards: { xp: 3000, credits: 1500 },
  },
  {
    id: 'complete_collection',
    name: 'Completionist',
    description: 'Collect 100 NFTs',
    icon: '🏆',
    rarity: 'legendary',
    category: 'collection',
    condition: { type: 'nfts_owned', target: 100 },
    rewards: { xp: 15000, credits: 10000, badge: 'completionist' },
  },

  // Activity Achievements
  {
    id: 'first_login',
    name: 'Welcome!',
    description: 'Log in for the first time',
    icon: '🎀',
    rarity: 'common',
    category: 'activity',
    condition: { type: 'login_count', target: 1 },
    rewards: { xp: 50, credits: 25 },
  },
  {
    id: 'week_streak',
    name: 'Dedicated',
    description: 'Log in 7 days in a row',
    icon: '🔥',
    rarity: 'rare',
    category: 'activity',
    condition: { type: 'login_streak', target: 7 },
    rewards: { xp: 700, credits: 350 },
  },
  {
    id: 'month_streak',
    name: 'Devoted',
    description: 'Log in 30 days in a row',
    icon: '💖',
    rarity: 'epic',
    category: 'activity',
    condition: { type: 'login_streak', target: 30 },
    rewards: { xp: 5000, credits: 2500 },
  },
  {
    id: 'watch_time_1h',
    name: 'Viewer',
    description: 'Watch streams for 1 hour total',
    icon: '👀',
    rarity: 'common',
    category: 'activity',
    condition: { type: 'watch_time_minutes', target: 60 },
    rewards: { xp: 300, credits: 150 },
  },
  {
    id: 'watch_time_10h',
    name: 'Super Fan',
    description: 'Watch streams for 10 hours total',
    icon: '💕',
    rarity: 'rare',
    category: 'activity',
    condition: { type: 'watch_time_minutes', target: 600 },
    rewards: { xp: 2000, credits: 1000 },
  },

  // Special Achievements
  {
    id: 'early_adopter',
    name: 'Early Adopter',
    description: 'Join during launch week',
    icon: '🚀',
    rarity: 'legendary',
    category: 'special',
    condition: { type: 'special', target: 1 },
    rewards: { xp: 5000, credits: 5000, badge: 'early_adopter' },
  },
  {
    id: 'referral_master',
    name: 'Referral Master',
    description: 'Refer 10 friends',
    icon: '🎯',
    rarity: 'epic',
    category: 'special',
    condition: { type: 'referrals_count', target: 10 },
    rewards: { xp: 3000, credits: 2000 },
  },
  {
    id: 'level_10',
    name: 'Rising Star',
    description: 'Reach level 10',
    icon: '⭐',
    rarity: 'rare',
    category: 'activity',
    condition: { type: 'level', target: 10 },
    rewards: { xp: 1000, credits: 500 },
  },
  {
    id: 'level_50',
    name: 'Legend',
    description: 'Reach level 50',
    icon: '👑',
    rarity: 'legendary',
    category: 'activity',
    condition: { type: 'level', target: 50 },
    rewards: { xp: 20000, credits: 15000, badge: 'legend' },
  },
];

export async function checkAndUnlockAchievements(userId: number, eventType: string, value: number = 1) {
  const db = await getDb();
  if (!db) return [];

  const unlockedAchievements: Achievement[] = [];

  for (const achievement of ACHIEVEMENTS) {
    // Check if already unlocked
    const existing = await db
      .select()
      .from(userAchievements)
      .where(
        and(
          eq(userAchievements.userId, userId),
          eq(userAchievements.achievementId, achievement.id)
        )
      )
      .limit(1);

    if (existing.length > 0) continue;

    // Check if condition is met
    const conditionMet = await checkAchievementCondition(userId, achievement);
    
    if (conditionMet) {
      // Unlock achievement
      await db.insert(userAchievements).values({
        userId,
        achievementId: achievement.id,
        unlockedAt: new Date(),
      });

      // Grant rewards
      if (achievement.rewards.xp) {
        await grantXP(userId, achievement.rewards.xp);
      }
      if (achievement.rewards.credits) {
        await grantCredits(userId, achievement.rewards.credits);
      }

      unlockedAchievements.push(achievement);
    }
  }

  return unlockedAchievements;
}

async function checkAchievementCondition(userId: number, achievement: Achievement): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const { type, target } = achievement.condition;

  // Import tables as needed
  const { users, lootBoxes, watchSessions, referrals } = await import('../drizzle/schema');

  switch (type) {
    case 'friends_count':
      // TODO: Implement friends system
      return false;

    case 'total_spent':
      const { transactions: transactionsTable } = await import('../drizzle/schema');
      const spentResult = await db
        .select({ total: sql<number>`COALESCE(SUM(${transactionsTable.amount}), 0)` })
        .from(transactionsTable)
        .where(
          eq(transactionsTable.userId, userId)
        );
      return (spentResult[0]?.total || 0) >= target;

    case 'lootboxes_opened':
      const boxesResult = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(lootBoxes)
        .where(
          and(
            eq(lootBoxes.userId, userId),
            eq(lootBoxes.isOpened, 1)
          )
        );
      return (boxesResult[0]?.count || 0) >= target;

    case 'legendary_nfts':
      const legendaryResult = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(lootBoxes)
        .where(
          and(
            eq(lootBoxes.userId, userId),
            eq(lootBoxes.boxType, 'legendary')
          )
        );
      return (legendaryResult[0]?.count || 0) >= target;

    case 'nfts_owned':
      const nftsResult = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(lootBoxes)
        .where(eq(lootBoxes.userId, userId));
      return (nftsResult[0]?.count || 0) >= target;

    case 'login_count':
      const loginResult = await db
        .select({ count: sql<number>`COUNT(DISTINCT DATE(loginDate))` })
        .from(await import('../drizzle/schema').then(m => m.dailyLogins))
        .where(eq((await import('../drizzle/schema').then(m => m.dailyLogins)).userId, userId));
      return (loginResult[0]?.count || 0) >= target;

    case 'login_streak':
      const streakResult = await db
        .select({ maxStreak: sql<number>`MAX(streakDays)` })
        .from(await import('../drizzle/schema').then(m => m.dailyLogins))
        .where(eq((await import('../drizzle/schema').then(m => m.dailyLogins)).userId, userId));
      return (streakResult[0]?.maxStreak || 0) >= target;

    case 'watch_time_minutes':
      const watchResult = await db
        .select({ total: sql<number>`COALESCE(SUM(duration), 0)` })
        .from(watchSessions)
        .where(eq(watchSessions.userId, userId));
      return (watchResult[0]?.total || 0) >= target;

    case 'referrals_count':
      const referralResult = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(referrals)
        .where(eq(referrals.referrerId, userId));
      return (referralResult[0]?.count || 0) >= target;

    case 'level':
      const userResult = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
      if (userResult.length === 0) return false;
      const xp = await getUserXP(userId);
      const level = calculateLevel(xp);
      return level >= target;

    default:
      return false;
  }
}

async function grantXP(userId: number, amount: number) {
  const { addXP } = await import('./db');
  await addXP(userId, amount);
}

async function grantCredits(userId: number, amount: number) {
  const { addCredits } = await import('./db');
  await addCredits(userId, amount);
}

async function getUserXP(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const { userXP } = await import('../drizzle/schema');
  const result = await db
    .select()
    .from(userXP)
    .where(eq(userXP.userId, userId))
    .limit(1);

  return result[0]?.totalXP || 0;
}

function calculateLevel(xp: number): number {
  // Level formula: level = floor(sqrt(xp / 100))
  return Math.floor(Math.sqrt(xp / 100));
}

export async function getUserAchievements(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const unlocked = await db
    .select()
    .from(userAchievements)
    .where(eq(userAchievements.userId, userId));

  return unlocked.map(ua => {
    const achievement = ACHIEVEMENTS.find(a => a.id === ua.achievementId);
    return {
      ...achievement,
      unlockedAt: ua.unlockedAt,
    };
  });
}

export async function getAchievementProgress(userId: number) {
  const total = ACHIEVEMENTS.length;
  const unlocked = await getUserAchievements(userId);
  
  return {
    total,
    unlocked: unlocked.length,
    percentage: Math.round((unlocked.length / total) * 100),
    byRarity: {
      common: unlocked.filter(a => a?.rarity === 'common').length,
      rare: unlocked.filter(a => a?.rarity === 'rare').length,
      epic: unlocked.filter(a => a?.rarity === 'epic').length,
      legendary: unlocked.filter(a => a?.rarity === 'legendary').length,
    },
  };
}
