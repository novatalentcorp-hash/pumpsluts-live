import { getDb } from './db';
import { dailyLogins, lootBoxFragments, userXP, InsertDailyLogin } from '../drizzle/schema';
import { eq, desc, and, gte } from 'drizzle-orm';

interface DailyReward {
  day: number;
  type: 'loot_fragment' | 'xp_boost' | 'bonus_credits';
  amount: number;
  description: string;
}

// 7-day reward cycle
const DAILY_REWARDS: DailyReward[] = [
  { day: 1, type: 'loot_fragment', amount: 2, description: '2 Loot Box Fragments' },
  { day: 2, type: 'loot_fragment', amount: 3, description: '3 Loot Box Fragments' },
  { day: 3, type: 'xp_boost', amount: 150, description: '1.5x XP Boost (1 hour)' },
  { day: 4, type: 'loot_fragment', amount: 4, description: '4 Loot Box Fragments' },
  { day: 5, type: 'xp_boost', amount: 200, description: '2x XP Boost (1 hour)' },
  { day: 6, type: 'loot_fragment', amount: 5, description: '5 Loot Box Fragments' },
  { day: 7, type: 'bonus_credits', amount: 100, description: 'Bonus: 100 Credits + Free Loot Box!' },
];

/**
 * Check if user can claim daily reward
 */
export async function checkDailyReward(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get most recent login
  const recentLogins = await db
    .select()
    .from(dailyLogins)
    .where(eq(dailyLogins.userId, userId))
    .orderBy(desc(dailyLogins.loginDate))
    .limit(1);

  if (recentLogins.length === 0) {
    // First time login
    return {
      canClaim: true,
      streakDays: 1,
      reward: DAILY_REWARDS[0],
      isNewStreak: true,
    };
  }

  const lastLogin = recentLogins[0];
  const lastLoginDate = new Date(lastLogin.loginDate);
  lastLoginDate.setHours(0, 0, 0, 0);

  // Check if already claimed today
  if (lastLoginDate.getTime() === today.getTime()) {
    return {
      canClaim: false,
      streakDays: lastLogin.streakDays,
      reward: null,
      alreadyClaimed: true,
    };
  }

  // Check if streak continues (logged in yesterday)
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let newStreakDays: number;
  let isNewStreak = false;

  if (lastLoginDate.getTime() === yesterday.getTime()) {
    // Streak continues
    newStreakDays = (lastLogin.streakDays % 7) + 1;
  } else {
    // Streak broken, start over
    newStreakDays = 1;
    isNewStreak = true;
  }

  const rewardIndex = (newStreakDays - 1) % 7;
  const reward = DAILY_REWARDS[rewardIndex];

  return {
    canClaim: true,
    streakDays: newStreakDays,
    reward,
    isNewStreak,
  };
}

/**
 * Claim daily reward
 */
export async function claimDailyReward(userId: number) {
  const rewardStatus = await checkDailyReward(userId);
  
  if (!rewardStatus || !rewardStatus.canClaim) {
    return { success: false, message: 'No reward available' };
  }

  const db = await getDb();
  if (!db) return { success: false, message: 'Database error' };

  const { reward, streakDays } = rewardStatus;

  if (!reward) {
    return { success: false, message: 'No reward available' };
  }

  // Record login
  const loginRecord: InsertDailyLogin = {
    userId,
    loginDate: new Date(),
    streakDays,
    rewardClaimed: 1,
    rewardType: reward.type,
    rewardAmount: reward.amount,
  };

  await db.insert(dailyLogins).values(loginRecord);

  // Grant reward based on type
  if (reward.type === 'loot_fragment') {
    await addLootBoxFragments(userId, reward.amount);
  } else if (reward.type === 'xp_boost') {
    await activateXPBoost(userId, reward.amount, 3600); // 1 hour
  } else if (reward.type === 'bonus_credits') {
    // Award credits
    const { addCredits } = await import('./db');
    await addCredits(userId, reward.amount);
    
    // Also award a free loot box on day 7
    await addLootBoxFragments(userId, 10); // 10 fragments = 1 free loot box
  }

  return {
    success: true,
    reward,
    streakDays,
    message: `Claimed: ${reward.description}`,
  };
}

/**
 * Add loot box fragments to user
 */
async function addLootBoxFragments(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return;

  // Get current fragments
  const current = await db
    .select()
    .from(lootBoxFragments)
    .where(eq(lootBoxFragments.userId, userId))
    .limit(1);

  if (current.length === 0) {
    // Create new record
    await db.insert(lootBoxFragments).values({
      userId,
      fragmentCount: amount,
      totalCollected: amount,
    });
  } else {
    // Update existing
    const newCount = current[0].fragmentCount + amount;
    const newTotal = current[0].totalCollected + amount;
    
    await db
      .update(lootBoxFragments)
      .set({
        fragmentCount: newCount,
        totalCollected: newTotal,
        lastUpdated: new Date(),
      })
      .where(eq(lootBoxFragments.userId, userId));

    // Check if user has enough fragments for a free loot box (10 fragments = 1 box)
    if (newCount >= 10) {
      await convertFragmentsToLootBox(userId);
    }
  }
}

/**
 * Convert 10 fragments into a free loot box
 */
async function convertFragmentsToLootBox(userId: number) {
  const db = await getDb();
  if (!db) return;

  // Get current fragment count
  const current = await db
    .select()
    .from(lootBoxFragments)
    .where(eq(lootBoxFragments.userId, userId))
    .limit(1);

  if (current.length === 0 || current[0].fragmentCount < 10) return;

  // Deduct 10 fragments
  await db
    .update(lootBoxFragments)
    .set({
      fragmentCount: current[0].fragmentCount - 10,
      lastUpdated: new Date(),
    })
    .where(eq(lootBoxFragments.userId, userId));

  // Create a free loot box
  const { lootBoxes } = await import('../drizzle/schema');
  await db.insert(lootBoxes).values({
    userId,
    boxType: 'basic',
    cost: 0, // Free!
    isOpened: 0,
  });
}

/**
 * Activate XP boost for user
 */
async function activateXPBoost(userId: number, multiplier: number, durationSeconds: number) {
  const db = await getDb();
  if (!db) return;

  // Store XP boost in userXP table (or create a separate xpBoosts table)
  // For now, we'll just update the user's XP record with a boost expiry time
  const expiresAt = new Date(Date.now() + durationSeconds * 1000);
  
  await db
    .update(userXP)
    .set({
      // Store boost info in badges JSON for now (can be refactored to separate table)
      badges: JSON.stringify({
        xpBoost: {
          multiplier,
          expiresAt: expiresAt.toISOString(),
        },
      }),
    })
    .where(eq(userXP.userId, userId));
}

/**
 * Get user's current XP boost status
 */
export async function getXPBoostStatus(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const xpData = await db
    .select()
    .from(userXP)
    .where(eq(userXP.userId, userId))
    .limit(1);

  if (xpData.length === 0 || !xpData[0].badges) {
    return { active: false, multiplier: 100 };
  }

  try {
    const badges = JSON.parse(xpData[0].badges);
    if (badges.xpBoost) {
      const expiresAt = new Date(badges.xpBoost.expiresAt);
      if (expiresAt > new Date()) {
        return {
          active: true,
          multiplier: badges.xpBoost.multiplier,
          expiresAt,
        };
      }
    }
  } catch (e) {
    // Invalid JSON, ignore
  }

  return { active: false, multiplier: 100 };
}

/**
 * Get user's loot box fragment count
 */
export async function getLootBoxFragments(userId: number) {
  const db = await getDb();
  if (!db) return 0;

  const fragments = await db
    .select()
    .from(lootBoxFragments)
    .where(eq(lootBoxFragments.userId, userId))
    .limit(1);

  return fragments.length > 0 ? fragments[0].fragmentCount : 0;
}
