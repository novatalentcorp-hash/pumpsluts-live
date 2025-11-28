// ============================================================================
// ROUTER TEMPLATES FOR CURSOR DEVELOPMENT
// Copy these into separate files in server/routers/
// ============================================================================

// ============================================================================
// 1. MODELS ROUTER - server/routers/models.ts
// ============================================================================

import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { models } from '../../drizzle/schema';
import { eq, desc, and } from 'drizzle-orm';

export const modelsRouter = router({
  // List all models with optional filters
  list: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
      isLive: z.boolean().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      let query = db.select().from(models);
      
      if (input.isLive !== undefined) {
        query = query.where(eq(models.isLive, input.isLive));
      }

      const results = await query
        .orderBy(desc(models.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return results;
    }),

  // Get model by ID
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const result = await db
        .select()
        .from(models)
        .where(eq(models.id, input.id))
        .limit(1);

      if (result.length === 0) {
        throw new Error('Model not found');
      }

      return result[0];
    }),

  // Get live models
  getLive: publicProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      return await db
        .select()
        .from(models)
        .where(eq(models.isLive, true))
        .orderBy(desc(models.createdAt));
    }),

  // Update model live status (protected - admin only)
  updateLiveStatus: protectedProcedure
    .input(z.object({
      modelId: z.number(),
      isLive: z.boolean(),
      streamUrl: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      // TODO: Add admin check
      // if (!ctx.user.isAdmin) throw new Error('Unauthorized');

      await db
        .update(models)
        .set({
          isLive: input.isLive,
          streamUrl: input.streamUrl,
          updatedAt: new Date(),
        })
        .where(eq(models.id, input.modelId));

      return { success: true };
    }),
});

// ============================================================================
// 2. LOOT BOX ROUTER - server/routers/lootbox.ts
// ============================================================================

import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { lootBoxes, userCredits, xpTransactions, leaderboard } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

// Rarity probabilities
const RARITY_WEIGHTS = {
  common: 60,
  rare: 25,
  epic: 12,
  legendary: 3,
};

// XP rewards
const XP_REWARDS = {
  LOOT_BOX_OPEN: 10,
  UNLOCK_SOCIAL: 25,
  DAILY_LOGIN: 5,
  WATCH_STREAM_PER_MINUTE: 2,
  DONATION_PER_10_USD: 50,
};

function calculateRarity(): string {
  const random = Math.random() * 100;
  let cumulative = 0;
  
  for (const [rarity, weight] of Object.entries(RARITY_WEIGHTS)) {
    cumulative += weight;
    if (random <= cumulative) {
      return rarity;
    }
  }
  
  return 'common';
}

function generateLootBoxContents(rarity: string) {
  // TODO: Implement proper reward generation based on rarity
  const rewards = [];
  
  switch (rarity) {
    case 'legendary':
      rewards.push({ type: 'credits', value: 500 });
      rewards.push({ type: 'xp_multiplier', value: 2.0 });
      rewards.push({ type: 'badge', value: 'legendary_opener' });
      break;
    case 'epic':
      rewards.push({ type: 'credits', value: 200 });
      rewards.push({ type: 'photo', value: 'epic_photo_id' });
      break;
    case 'rare':
      rewards.push({ type: 'credits', value: 50 });
      rewards.push({ type: 'social_link', value: 'tier2' });
      break;
    case 'common':
      rewards.push({ type: 'credits', value: 10 });
      break;
  }
  
  return rewards;
}

export const lootBoxRouter = router({
  // Purchase a loot box
  purchase: protectedProcedure
    .input(z.object({
      boxType: z.enum(['basic', 'premium', 'legendary']),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      // Define costs
      const costs = {
        basic: 50,
        premium: 150,
        legendary: 500,
      };

      const cost = costs[input.boxType];

      // Check user balance
      const credits = await db
        .select()
        .from(userCredits)
        .where(eq(userCredits.userId, ctx.user.id))
        .limit(1);

      if (credits.length === 0 || credits[0].balance < cost) {
        throw new Error('Insufficient credits');
      }

      // Deduct credits
      await db
        .update(userCredits)
        .set({
          balance: credits[0].balance - cost,
          totalSpent: credits[0].totalSpent + cost,
          updatedAt: new Date(),
        })
        .where(eq(userCredits.userId, ctx.user.id));

      // Calculate rarity
      const rarity = calculateRarity();

      // Create loot box
      const [lootBox] = await db
        .insert(lootBoxes)
        .values({
          userId: ctx.user.id,
          boxType: input.boxType,
          rarity,
          contents: generateLootBoxContents(rarity),
          isOpened: false,
        });

      return {
        id: lootBox.insertId,
        rarity,
        cost,
      };
    }),

  // Open a loot box
  open: protectedProcedure
    .input(z.object({
      lootBoxId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      // Get loot box
      const boxes = await db
        .select()
        .from(lootBoxes)
        .where(
          and(
            eq(lootBoxes.id, input.lootBoxId),
            eq(lootBoxes.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (boxes.length === 0) {
        throw new Error('Loot box not found');
      }

      const box = boxes[0];

      if (box.isOpened) {
        throw new Error('Loot box already opened');
      }

      // Mark as opened
      await db
        .update(lootBoxes)
        .set({
          isOpened: true,
          openedAt: new Date(),
        })
        .where(eq(lootBoxes.id, input.lootBoxId));

      // Grant rewards (simplified - expand this)
      const contents = box.contents as any[];
      for (const reward of contents) {
        if (reward.type === 'credits') {
          const credits = await db
            .select()
            .from(userCredits)
            .where(eq(userCredits.userId, ctx.user.id))
            .limit(1);

          if (credits.length > 0) {
            await db
              .update(userCredits)
              .set({
                balance: credits[0].balance + reward.value,
                totalEarned: credits[0].totalEarned + reward.value,
                updatedAt: new Date(),
              })
              .where(eq(userCredits.userId, ctx.user.id));
          }
        }
      }

      // Grant XP
      await db.insert(xpTransactions).values({
        userId: ctx.user.id,
        amount: XP_REWARDS.LOOT_BOX_OPEN,
        source: 'lootbox_open',
        metadata: { lootBoxId: input.lootBoxId, rarity: box.rarity },
      });

      // Update leaderboard
      const leaderboardEntry = await db
        .select()
        .from(leaderboard)
        .where(eq(leaderboard.userId, ctx.user.id))
        .limit(1);

      if (leaderboardEntry.length > 0) {
        const newXP = leaderboardEntry[0].xp + XP_REWARDS.LOOT_BOX_OPEN;
        const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;

        await db
          .update(leaderboard)
          .set({
            xp: newXP,
            level: newLevel,
            weeklyXP: leaderboardEntry[0].weeklyXP + XP_REWARDS.LOOT_BOX_OPEN,
            updatedAt: new Date(),
          })
          .where(eq(leaderboard.userId, ctx.user.id));
      } else {
        await db.insert(leaderboard).values({
          userId: ctx.user.id,
          xp: XP_REWARDS.LOOT_BOX_OPEN,
          level: 1,
          weeklyXP: XP_REWARDS.LOOT_BOX_OPEN,
        });
      }

      return {
        contents: box.contents,
        rarity: box.rarity,
        xpEarned: XP_REWARDS.LOOT_BOX_OPEN,
      };
    }),

  // Get user's loot boxes
  getUserBoxes: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      return await db
        .select()
        .from(lootBoxes)
        .where(eq(lootBoxes.userId, ctx.user.id))
        .orderBy(desc(lootBoxes.createdAt));
    }),
});

// ============================================================================
// 3. UNLOCKS ROUTER - server/routers/unlocks.ts
// ============================================================================

import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { unlocks, userCredits, models, xpTransactions, leaderboard } from '../../drizzle/schema';
import { eq, and } from 'drizzle-orm';

// Unlock tier costs
const UNLOCK_COSTS = {
  tier1: 0, // Free
  tier2: 50,
  tier3: 150,
  tier4: 300,
  tier5: 500,
};

export const unlocksRouter = router({
  // Unlock a tier for a model
  unlockTier: protectedProcedure
    .input(z.object({
      modelId: z.number(),
      tier: z.enum(['tier1', 'tier2', 'tier3', 'tier4', 'tier5']),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const cost = UNLOCK_COSTS[input.tier];

      // Check if already unlocked
      const existing = await db
        .select()
        .from(unlocks)
        .where(
          and(
            eq(unlocks.userId, ctx.user.id),
            eq(unlocks.modelId, input.modelId),
            eq(unlocks.unlockType, input.tier)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        throw new Error('Already unlocked');
      }

      // Check balance
      if (cost > 0) {
        const credits = await db
          .select()
          .from(userCredits)
          .where(eq(userCredits.userId, ctx.user.id))
          .limit(1);

        if (credits.length === 0 || credits[0].balance < cost) {
          throw new Error('Insufficient credits');
        }

        // Deduct credits
        await db
          .update(userCredits)
          .set({
            balance: credits[0].balance - cost,
            totalSpent: credits[0].totalSpent + cost,
            updatedAt: new Date(),
          })
          .where(eq(userCredits.userId, ctx.user.id));
      }

      // Create unlock
      await db.insert(unlocks).values({
        userId: ctx.user.id,
        modelId: input.modelId,
        unlockType: input.tier,
        creditsCost: cost,
      });

      // Grant XP
      await db.insert(xpTransactions).values({
        userId: ctx.user.id,
        amount: 25,
        source: 'unlock',
        metadata: { modelId: input.modelId, tier: input.tier },
      });

      // Update leaderboard XP
      const leaderboardEntry = await db
        .select()
        .from(leaderboard)
        .where(eq(leaderboard.userId, ctx.user.id))
        .limit(1);

      if (leaderboardEntry.length > 0) {
        const newXP = leaderboardEntry[0].xp + 25;
        const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;

        await db
          .update(leaderboard)
          .set({
            xp: newXP,
            level: newLevel,
            weeklyXP: leaderboardEntry[0].weeklyXP + 25,
            updatedAt: new Date(),
          })
          .where(eq(leaderboard.userId, ctx.user.id));
      }

      return { success: true, xpEarned: 25 };
    }),

  // Get user's unlocks for a model
  getModelUnlocks: protectedProcedure
    .input(z.object({ modelId: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      return await db
        .select()
        .from(unlocks)
        .where(
          and(
            eq(unlocks.userId, ctx.user.id),
            eq(unlocks.modelId, input.modelId)
          )
        );
    }),

  // Check if user has unlocked a specific tier
  checkUnlock: protectedProcedure
    .input(z.object({
      modelId: z.number(),
      tier: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const result = await db
        .select()
        .from(unlocks)
        .where(
          and(
            eq(unlocks.userId, ctx.user.id),
            eq(unlocks.modelId, input.modelId),
            eq(unlocks.unlockType, input.tier)
          )
        )
        .limit(1);

      return { unlocked: result.length > 0 };
    }),
});

// ============================================================================
// 4. LEADERBOARD ROUTER - server/routers/leaderboard.ts
// ============================================================================

import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { leaderboard, users } from '../../drizzle/schema';
import { eq, desc } from 'drizzle-orm';

export const leaderboardRouter = router({
  // Get global leaderboard
  getGlobal: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(100),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      return await db
        .select({
          userId: leaderboard.userId,
          xp: leaderboard.xp,
          level: leaderboard.level,
          rank: leaderboard.rank,
          badges: leaderboard.badges,
          userName: users.name,
          userEmail: users.email,
        })
        .from(leaderboard)
        .leftJoin(users, eq(leaderboard.userId, users.id))
        .orderBy(desc(leaderboard.xp))
        .limit(input.limit);
    }),

  // Get weekly leaderboard
  getWeekly: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(100),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      return await db
        .select({
          userId: leaderboard.userId,
          weeklyXP: leaderboard.weeklyXP,
          weeklyRank: leaderboard.weeklyRank,
          userName: users.name,
          userEmail: users.email,
        })
        .from(leaderboard)
        .leftJoin(users, eq(leaderboard.userId, users.id))
        .orderBy(desc(leaderboard.weeklyXP))
        .limit(input.limit);
    }),

  // Get user's leaderboard position
  getUserPosition: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const result = await db
        .select()
        .from(leaderboard)
        .where(eq(leaderboard.userId, ctx.user.id))
        .limit(1);

      if (result.length === 0) {
        return null;
      }

      return result[0];
    }),
});

// ============================================================================
// 5. ENGAGEMENT ROUTER - server/routers/engagement.ts
// ============================================================================

import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { loginStreaks, xpTransactions, leaderboard, watchHistory } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

export const engagementRouter = router({
  // Record daily login
  recordLogin: protectedProcedure
    .mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const today = new Date().toISOString().split('T')[0];

      // Get or create streak
      const streaks = await db
        .select()
        .from(loginStreaks)
        .where(eq(loginStreaks.userId, ctx.user.id))
        .limit(1);

      let xpEarned = 5;

      if (streaks.length === 0) {
        // First login
        await db.insert(loginStreaks).values({
          userId: ctx.user.id,
          currentStreak: 1,
          longestStreak: 1,
          lastLoginDate: today,
        });
      } else {
        const streak = streaks[0];
        const lastLogin = streak.lastLoginDate;

        if (lastLogin === today) {
          // Already logged in today
          return { alreadyLoggedIn: true };
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        let newStreak = streak.currentStreak;

        if (lastLogin === yesterdayStr) {
          // Consecutive day
          newStreak += 1;
          xpEarned += Math.min(newStreak, 10); // Bonus XP for streaks
        } else {
          // Streak broken
          newStreak = 1;
        }

        await db
          .update(loginStreaks)
          .set({
            currentStreak: newStreak,
            longestStreak: Math.max(newStreak, streak.longestStreak),
            lastLoginDate: today,
            updatedAt: new Date(),
          })
          .where(eq(loginStreaks.userId, ctx.user.id));
      }

      // Grant XP
      await db.insert(xpTransactions).values({
        userId: ctx.user.id,
        amount: xpEarned,
        source: 'daily_login',
      });

      // Update leaderboard
      const leaderboardEntry = await db
        .select()
        .from(leaderboard)
        .where(eq(leaderboard.userId, ctx.user.id))
        .limit(1);

      if (leaderboardEntry.length > 0) {
        const newXP = leaderboardEntry[0].xp + xpEarned;
        const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;

        await db
          .update(leaderboard)
          .set({
            xp: newXP,
            level: newLevel,
            weeklyXP: leaderboardEntry[0].weeklyXP + xpEarned,
            updatedAt: new Date(),
          })
          .where(eq(leaderboard.userId, ctx.user.id));
      }

      return { xpEarned, success: true };
    }),

  // Record watch time
  recordWatchTime: protectedProcedure
    .input(z.object({
      modelId: z.number(),
      durationSeconds: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const xpEarned = Math.floor(input.durationSeconds / 60) * 2; // 2 XP per minute

      // Record watch history
      await db.insert(watchHistory).values({
        userId: ctx.user.id,
        modelId: input.modelId,
        watchDuration: input.durationSeconds,
        xpEarned,
      });

      // Grant XP
      if (xpEarned > 0) {
        await db.insert(xpTransactions).values({
          userId: ctx.user.id,
          amount: xpEarned,
          source: 'watch_stream',
          metadata: { modelId: input.modelId, duration: input.durationSeconds },
        });

        // Update leaderboard
        const leaderboardEntry = await db
          .select()
          .from(leaderboard)
          .where(eq(leaderboard.userId, ctx.user.id))
          .limit(1);

        if (leaderboardEntry.length > 0) {
          const newXP = leaderboardEntry[0].xp + xpEarned;
          const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;

          await db
            .update(leaderboard)
            .set({
              xp: newXP,
              level: newLevel,
              weeklyXP: leaderboardEntry[0].weeklyXP + xpEarned,
              updatedAt: new Date(),
            })
            .where(eq(leaderboard.userId, ctx.user.id));
        }
      }

      return { xpEarned, success: true };
    }),
});
