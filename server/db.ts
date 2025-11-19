import { eq, sql, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../drizzle/schema";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.googleId && !user.walletAddress) {
    throw new Error("User googleId or walletAddress is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {};
    
    if (user.googleId) {
      values.googleId = user.googleId;
    }
    if (user.walletAddress) {
      values.walletAddress = user.walletAddress;
    }
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.role === 'admin') {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByGoogleId(googleId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.googleId, googleId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByWalletAddress(walletAddress: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const normalized = walletAddress.toLowerCase();
  const result = await db
    .select()
    .from(users)
    .where(eq(users.walletAddress, normalized))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;

  const normalized = email.trim().toLowerCase();
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, normalized))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createEmailUser(email: string, passwordHash: string, name?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const normalized = email.trim().toLowerCase();

  await db.insert(users).values({
    email: normalized,
    passwordHash,
    name: name || normalized.split("@")[0],
    loginMethod: "email",
    lastSignedIn: new Date(),
  });

  const user = await getUserByEmail(normalized);
  if (user) {
    await ensureUserTokenBalance(user.id);
    await createUserCredits(user.id);
    await createUserXP(user.id);
    await createUserPreferences(user.id);
  }
  return user;
}

export async function updateUserPassword(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(users)
    .set({
      passwordHash,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

export async function createUserSession(
  userId: number,
  sessionId: string,
  ipAddress: string,
  userAgent: string | undefined,
  expiresAt: Date
) {
  const db = await getDb();
  if (!db) return;

  await db.insert(schema.userSessions).values({
    userId,
    sessionId,
    ipAddress,
    userAgent: userAgent ?? null,
    expiresAt,
    isActive: 1,
  });
}

export async function getSessionById(sessionId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(schema.userSessions)
    .where(eq(schema.userSessions.sessionId, sessionId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function touchSession(sessionId: string, ipAddress?: string) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(schema.userSessions)
    .set({
      lastSeenAt: new Date(),
      ipAddress: ipAddress ?? sql`${schema.userSessions.ipAddress}`,
    })
    .where(eq(schema.userSessions.sessionId, sessionId));
}

export async function invalidateSession(sessionId: string) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(schema.userSessions)
    .set({ isActive: 0 })
    .where(eq(schema.userSessions.sessionId, sessionId));
}

// ========== MODELS ==========

export async function getAllModels() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(schema.models);
}

export async function getModelBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(schema.models).where(eq(schema.models.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getModelById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(schema.models).where(eq(schema.models.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateModelViews(modelId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(schema.models)
    .set({ totalViews: sql`${schema.models.totalViews} + 1` })
    .where(eq(schema.models.id, modelId));
}

export async function addModelSlutsEarnings(modelId: number, amount: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(schema.models)
    .set({
      slutsTreasury: sql`${schema.models.slutsTreasury} + ${amount}`,
      slutsEarnings: sql`${schema.models.slutsEarnings} + ${amount}`,
      totalUnlocks: sql`${schema.models.totalUnlocks} + 0`,
    })
    .where(eq(schema.models.id, modelId));

  const existing = await db
    .select()
    .from(schema.modelTokenStats)
    .where(eq(schema.modelTokenStats.modelId, modelId))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(schema.modelTokenStats).values({
      modelId,
      slutsBalance: amount,
      totalEarnings: amount,
      topEarnerSince: null,
    });
  } else {
    await db
      .update(schema.modelTokenStats)
      .set({
        slutsBalance: sql`${schema.modelTokenStats.slutsBalance} + ${amount}`,
        totalEarnings: sql`${schema.modelTokenStats.totalEarnings} + ${amount}`,
        updatedAt: new Date(),
      })
      .where(eq(schema.modelTokenStats.modelId, modelId));
  }
}

export async function getModelTokenStats(modelId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(schema.modelTokenStats)
    .where(eq(schema.modelTokenStats.modelId, modelId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

// ========== USER CREDITS ==========

export async function getUserCredits(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(schema.userCredits).where(eq(schema.userCredits.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUserCredits(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.insert(schema.userCredits).values({
    userId,
    balance: 100, // Starting bonus
    totalEarned: 100,
  });
}

export async function addCredits(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(schema.userCredits)
    .set({
      balance: sql`${schema.userCredits.balance} + ${amount}`,
      totalEarned: sql`${schema.userCredits.totalEarned} + ${amount}`,
    })
    .where(eq(schema.userCredits.userId, userId));
}

export async function spendCredits(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return false;
  
  const credits = await getUserCredits(userId);
  if (!credits || credits.balance < amount) return false;
  
  await db.update(schema.userCredits)
    .set({
      balance: sql`${schema.userCredits.balance} - ${amount}`,
      totalSpent: sql`${schema.userCredits.totalSpent} + ${amount}`,
    })
    .where(eq(schema.userCredits.userId, userId));
  return true;
}

// Alias for spendCredits
export const deductCredits = spendCredits;

// ========== USER $SLUTS TOKENS ==========

export async function ensureUserTokenBalance(userId: number) {
  const db = await getDb();
  if (!db) return;

  const existing = await db
    .select()
    .from(schema.userTokenBalances)
    .where(eq(schema.userTokenBalances.userId, userId))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(schema.userTokenBalances).values({
      userId,
      slutsBalance: 0,
      stakedBalance: 0,
    });
  }
}

export async function getUserTokenBalance(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  await ensureUserTokenBalance(userId);

  const result = await db
    .select()
    .from(schema.userTokenBalances)
    .where(eq(schema.userTokenBalances.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function addSlutsTokens(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return;

  await ensureUserTokenBalance(userId);

  await db
    .update(schema.userTokenBalances)
    .set({
      slutsBalance: sql`${schema.userTokenBalances.slutsBalance} + ${amount}`,
      lifetimeEarned: sql`${schema.userTokenBalances.lifetimeEarned} + ${amount}`,
      lastUpdated: new Date(),
    })
    .where(eq(schema.userTokenBalances.userId, userId));
}

export async function spendSlutsTokens(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return false;

  await ensureUserTokenBalance(userId);
  const balance = await getUserTokenBalance(userId);
  if (!balance || balance.slutsBalance < amount) return false;

  await db
    .update(schema.userTokenBalances)
    .set({
      slutsBalance: sql`${schema.userTokenBalances.slutsBalance} - ${amount}`,
      lifetimeSpent: sql`${schema.userTokenBalances.lifetimeSpent} + ${amount}`,
      lastUpdated: new Date(),
    })
    .where(eq(schema.userTokenBalances.userId, userId));

  return true;
}

export async function lockSlutsTokens(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return false;

  const success = await spendSlutsTokens(userId, amount);
  if (!success) return false;

  await db
    .update(schema.userTokenBalances)
    .set({
      stakedBalance: sql`${schema.userTokenBalances.stakedBalance} + ${amount}`,
      lastUpdated: new Date(),
    })
    .where(eq(schema.userTokenBalances.userId, userId));

  return true;
}

export async function releaseStakedTokens(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return;

  await ensureUserTokenBalance(userId);

  await db
    .update(schema.userTokenBalances)
    .set({
      stakedBalance: sql`${schema.userTokenBalances.stakedBalance} - ${amount}`,
      slutsBalance: sql`${schema.userTokenBalances.slutsBalance} + ${amount}`,
      lastUpdated: new Date(),
    })
    .where(eq(schema.userTokenBalances.userId, userId));
}

// ========== USER XP ==========

export async function getUserXP(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(schema.userXP).where(eq(schema.userXP.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUserXP(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.insert(schema.userXP).values({ userId });
}

export async function addXP(userId: number, xp: number) {
  const db = await getDb();
  if (!db) return;
  
  const currentXP = await getUserXP(userId);
  if (!currentXP) {
    await createUserXP(userId);
  }

  const multiplier = await getActiveStakeMultiplier(userId);
  const adjustedXP = Math.max(1, Math.floor(xp * multiplier));
  
  const newTotalXP = (currentXP?.totalXP || 0) + adjustedXP;
  const newLevel = Math.floor(newTotalXP / 100) + 1; // Level up every 100 XP
  
  await db.update(schema.userXP)
    .set({
      totalXP: newTotalXP,
      level: newLevel,
      weeklyXP: sql`${schema.userXP.weeklyXP} + ${adjustedXP}`,
      lastActionAt: new Date(),
    })
    .where(eq(schema.userXP.userId, userId));
}

export async function getLeaderboard(limit: number = 100) {
  const db = await getDb();
  if (!db) return [];
  
  const { sql: rawSql } = await import("drizzle-orm");
  return await db.select({
    userId: schema.userXP.userId,
    userName: schema.users.name,
    totalXP: schema.userXP.totalXP,
    level: schema.userXP.level,
    badges: schema.userXP.badges,
  })
  .from(schema.userXP)
  .leftJoin(schema.users, eq(schema.userXP.userId, schema.users.id))
  .orderBy(sql`${schema.userXP.totalXP} DESC`)
  .limit(limit);
}

// ========== UNLOCKS ==========

export async function getUserUnlocks(userId: number, modelId?: number) {
  const db = await getDb();
  if (!db) return [];
  
  if (modelId) {
    return await db.select().from(schema.unlocks)
      .where(sql`${schema.unlocks.userId} = ${userId} AND ${schema.unlocks.modelId} = ${modelId}`);
  }
  return await db.select().from(schema.unlocks).where(eq(schema.unlocks.userId, userId));
}

export async function createUnlock(userId: number, modelId: number, unlockType: string, unlockKey: string, cost: number) {
  const db = await getDb();
  if (!db) return false;
  
  // Check if already unlocked
  const existing = await db.select().from(schema.unlocks)
    .where(sql`${schema.unlocks.userId} = ${userId} AND ${schema.unlocks.modelId} = ${modelId} AND ${schema.unlocks.unlockKey} = ${unlockKey}`)
    .limit(1);
  
  if (existing.length > 0) return false;
  
  // Spend credits
  const success = await spendCredits(userId, cost);
  if (!success) return false;
  
  // Create unlock
  await db.insert(schema.unlocks).values({
    userId,
    modelId,
    unlockType: unlockType as any,
    unlockKey,
    creditsCost: cost,
  });
  
  // Add XP
  await addXP(userId, 25);
  
  return true;
}

// ========== LOOT BOXES ==========

export async function createLootBox(userId: number, boxType: string, cost: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  // Note: Credits already deducted in router, don't deduct again
  await db.insert(schema.lootBoxes).values({
    userId,
    boxType: boxType as any,
    cost,
  });
  
  // Get the last inserted box for this user
  const boxes = await db
    .select()
    .from(schema.lootBoxes)
    .where(eq(schema.lootBoxes.userId, userId))
    .orderBy(sql`${schema.lootBoxes.createdAt} DESC`)
    .limit(1);
  
  return boxes.length > 0 ? boxes[0].id : undefined;
}

export async function getUserLootBoxes(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(schema.lootBoxes)
    .where(eq(schema.lootBoxes.userId, userId))
    .orderBy(sql`${schema.lootBoxes.createdAt} DESC`);
}

export async function openLootBox(boxId: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const box = await db.select().from(schema.lootBoxes)
    .where(sql`${schema.lootBoxes.id} = ${boxId} AND ${schema.lootBoxes.userId} = ${userId}`)
    .limit(1);
  
  if (box.length === 0 || box[0].isOpened) return undefined;
  
  // Generate random rewards
  const rewards = generateLootBoxRewards(box[0].boxType);
  
  await db.update(schema.lootBoxes)
    .set({
      isOpened: 1,
      contents: JSON.stringify(rewards),
      openedAt: new Date(),
    })
    .where(eq(schema.lootBoxes.id, boxId));
  
  // Add XP
  await addXP(userId, 10);
  
  // Apply rewards
  if (rewards.credits) {
    await addCredits(userId, rewards.credits);
  }
  
  return rewards;
}

function generateLootBoxRewards(boxType: string) {
  const rand = Math.random();
  let rarity: string;
  
  if (rand < 0.03) rarity = "legendary";
  else if (rand < 0.15) rarity = "epic";
  else if (rand < 0.40) rarity = "rare";
  else rarity = "common";
  
  const rewards: any = { rarity };
  
  // Credit rewards based on rarity
  if (rarity === "legendary") rewards.credits = 500;
  else if (rarity === "epic") rewards.credits = 200;
  else if (rarity === "rare") rewards.credits = 50;
  else rewards.credits = 10;
  
  // Random model image unlock
  rewards.imageUnlock = Math.floor(Math.random() * 5) + 1;
  
  return rewards;
}

// ========== TRANSACTIONS ==========

export async function createTransaction(userId: number, type: string, amount: number, currency: string, paymentMethod?: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(schema.transactions).values({
    userId,
    type: type as any,
    amount,
    currency,
    paymentMethod,
    status: "pending",
  });
}

export async function getUserTransactions(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  const { sql: rawSql } = await import("drizzle-orm");
  return await db.select().from(schema.transactions)
    .where(eq(schema.transactions.userId, userId))
    .orderBy(sql`${schema.transactions.createdAt} DESC`)
    .limit(limit);
}

// ========== USER PREFERENCES ==========

export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(schema.userPreferences).where(eq(schema.userPreferences.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.insert(schema.userPreferences).values({ userId });
}

export async function updateUserTheme(userId: number, theme: string) {
  const db = await getDb();
  if (!db) return;
  
  const prefs = await getUserPreferences(userId);
  if (!prefs) {
    await createUserPreferences(userId);
  }
  
  await db.update(schema.userPreferences)
    .set({ theme: theme as any })
    .where(eq(schema.userPreferences.userId, userId));
}

// ========== CHAT & TIPS ==========

export async function getChatMessages(streamId: number, limit: number = 100) {
  const db = await getDb();
  if (!db) return [];
  
  const { sql: rawSql } = await import("drizzle-orm");
  return await db.select().from(schema.chatMessages)
    .where(eq(schema.chatMessages.streamId, streamId))
    .orderBy(sql`${schema.chatMessages.createdAt} ASC`)
    .limit(limit);
}

export async function createChatMessage(streamId: number, userId: number, userName: string, message: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(schema.chatMessages).values({
    streamId,
    userId,
    userName,
    message,
  });
}

export async function getRecentTips(streamId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  
  const { sql: rawSql } = await import("drizzle-orm");
  return await db.select().from(schema.tips)
    .where(eq(schema.tips.streamId, streamId))
    .orderBy(sql`${schema.tips.createdAt} DESC`)
    .limit(limit);
}

export async function createTip(
  streamId: number,
  modelId: number,
  userId: number,
  userName: string,
  amount: number,
  currency: "credits" | "sluts" = "credits",
  message?: string
) {
  const db = await getDb();
  if (!db) return false;
  
  // Spend currency
  const success =
    currency === "sluts"
      ? await spendSlutsTokens(userId, amount)
      : await spendCredits(userId, amount);
  if (!success) return false;
  if (currency === "sluts") {
    await addModelSlutsEarnings(modelId, amount);
  }
  
  // Create tip
  await db.insert(schema.tips).values({
    streamId,
    modelId,
    userId,
    userName,
    amount,
    currency,
    message,
    isHighlighted: amount >= 100 ? 1 : 0,
  });
  
  // Add XP for tipping
  await addXP(userId, Math.floor(amount / 10));
  
  return true;
}

export async function getActiveStream(modelId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(schema.liveStreams)
    .where(sql`${schema.liveStreams.modelId} = ${modelId} AND ${schema.liveStreams.isLive} = 1`)
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function incrementStreamViewers(streamId: number) {
  const db = await getDb();
  if (!db) return;
  
  const { sql: rawSql } = await import("drizzle-orm");
  await db.update(schema.liveStreams)
    .set({ viewerCount: sql`${schema.liveStreams.viewerCount} + 1` })
    .where(eq(schema.liveStreams.id, streamId));
}


// ========== REFERRALS ==========

export async function generateReferralCode(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  // Check if user already has a code
  const existing = await db.select().from(schema.referralCodes)
    .where(eq(schema.referralCodes.userId, userId))
    .limit(1);
  
  if (existing.length > 0) return existing[0].code;
  
  // Generate unique code (6 characters)
  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  
  await db.insert(schema.referralCodes).values({
    userId,
    code,
  });
  
  return code;
}

export async function getReferralCode(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(schema.referralCodes)
    .where(eq(schema.referralCodes.userId, userId))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function trackReferral(referralCode: string, refereeId: number) {
  const db = await getDb();
  if (!db) return false;
  
  // Find referrer by code
  const codeRecord = await db.select().from(schema.referralCodes)
    .where(eq(schema.referralCodes.code, referralCode))
    .limit(1);
  
  if (codeRecord.length === 0) return false;
  
  const referrerId = codeRecord[0].userId;
  
  // Don't allow self-referral
  if (referrerId === refereeId) return false;
  
  // Check if referee already has a referrer
  const existingReferral = await db.select().from(schema.referrals)
    .where(eq(schema.referrals.refereeId, refereeId))
    .limit(1);
  
  if (existingReferral.length > 0) return false;
  
  // Create referral record
  await db.insert(schema.referrals).values({
    referrerId,
    refereeId,
    referralCode,
    status: "pending",
  });
  
  return true;
}

export async function completeReferral(refereeId: number, purchaseAmount: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const { sql: rawSql } = await import("drizzle-orm");
  
  // Find pending referral
  const referral = await db.select().from(schema.referrals)
    .where(sql`${schema.referrals.refereeId} = ${refereeId} AND ${schema.referrals.status} = 'pending'`)
    .limit(1);
  
  if (referral.length === 0) return undefined;
  
  const ref = referral[0];
  
  // Update referral status
  await db.update(schema.referrals)
    .set({
      status: "completed",
      purchaseAmount,
      completedAt: new Date(),
    })
    .where(eq(schema.referrals.id, ref.id));
  
  return ref.referrerId;
}

export async function grantReferralReward(referrerId: number, referralId: number) {
  const db = await getDb();
  if (!db) return false;
  
  // Create a free Basic loot box for the referrer
  await db.insert(schema.lootBoxes).values({
    userId: referrerId,
    boxType: "basic" as any,
    cost: 0, // Free reward
  });
  
  // Update referral record
  await db.update(schema.referrals)
    .set({
      status: "rewarded",
      rewardGranted: 1,
      rewardedAt: new Date(),
    })
    .where(eq(schema.referrals.id, referralId));
  
  // Update referral code stats
  const { sql: rawSql } = await import("drizzle-orm");
  await db.update(schema.referralCodes)
    .set({
      totalReferrals: sql`${schema.referralCodes.totalReferrals} + 1`,
      totalRewards: sql`${schema.referralCodes.totalRewards} + 1`,
    })
    .where(eq(schema.referralCodes.userId, referrerId));
  
  // Add XP for successful referral
  await addXP(referrerId, 50);
  
  return true;
}

export async function getUserReferrals(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const { sql: rawSql } = await import("drizzle-orm");
  return await db.select({
    id: schema.referrals.id,
    refereeId: schema.referrals.refereeId,
    refereeName: schema.users.name,
    status: schema.referrals.status,
    purchaseAmount: schema.referrals.purchaseAmount,
    createdAt: schema.referrals.createdAt,
    completedAt: schema.referrals.completedAt,
  })
  .from(schema.referrals)
  .leftJoin(schema.users, eq(schema.referrals.refereeId, schema.users.id))
  .where(eq(schema.referrals.referrerId, userId))
  .orderBy(sql`${schema.referrals.createdAt} DESC`);
}

export async function getTopReferrers(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  
  const { sql: rawSql } = await import("drizzle-orm");
  return await db.select({
    userId: schema.referralCodes.userId,
    userName: schema.users.name,
    totalReferrals: schema.referralCodes.totalReferrals,
    totalRewards: schema.referralCodes.totalRewards,
  })
  .from(schema.referralCodes)
  .leftJoin(schema.users, eq(schema.referralCodes.userId, schema.users.id))
  .where(sql`${schema.referralCodes.totalReferrals} > 0`)
  .orderBy(sql`${schema.referralCodes.totalReferrals} DESC`)
  .limit(limit);
}


// ========== CASINO ==========

export async function recordCasinoBet(bet: schema.InsertCasinoBet) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(schema.casinoBets).values(bet);
  return result;
}

export async function getCasinoStats() {
  const db = await getDb();
  if (!db) return null;
  
  const stats = await db.select().from(schema.casinoStats).limit(1);
  
  if (stats.length === 0) {
    await db.insert(schema.casinoStats).values({
      totalBets: 0,
      totalWagered: 0,
      totalPaidOut: 0,
      houseProfit: 0,
      currentEdge: 75,
    });
    return (await db.select().from(schema.casinoStats).limit(1))[0];
  }
  
  return stats[0];
}

export async function updateCasinoStats(
  betAmount: number,
  payout: number,
  newEdge?: number
) {
  const db = await getDb();
  if (!db) return null;
  
  const stats = await getCasinoStats();
  if (!stats) return null;
  
  const updates: any = {
    totalBets: stats.totalBets + 1,
    totalWagered: stats.totalWagered + betAmount,
    totalPaidOut: stats.totalPaidOut + payout,
    houseProfit: stats.houseProfit + (betAmount - payout),
    updatedAt: new Date(),
  };
  
  if (newEdge !== undefined) {
    updates.currentEdge = newEdge;
    updates.lastRebalance = new Date();
  }
  
  await db.update(schema.casinoStats).set(updates).where(eq(schema.casinoStats.id, stats.id));
  return updates;
}

export async function getCasinoBetHistory(userId: number, limit: number = 20) {
  const db = await getDb();
  if (!db) return [];
  
  const { sql: rawSql } = await import("drizzle-orm");
  return db
    .select()
    .from(schema.casinoBets)
    .where(eq(schema.casinoBets.userId, userId))
    .orderBy(sql`${schema.casinoBets.createdAt} DESC`)
    .limit(limit);
}

export async function getCasinoLeaderboard(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  
  const { sql: rawSql } = await import("drizzle-orm");
  return db
    .select({
      userId: schema.casinoBets.userId,
      userName: schema.users.name,
      gameType: schema.casinoBets.gameType,
      betAmount: schema.casinoBets.betAmount,
      payout: schema.casinoBets.payout,
      multiplier: schema.casinoBets.multiplier,
      createdAt: schema.casinoBets.createdAt,
    })
    .from(schema.casinoBets)
    .leftJoin(schema.users, eq(schema.casinoBets.userId, schema.users.id))
    .where(eq(schema.casinoBets.result, 'win'))
    .orderBy(sql`${schema.casinoBets.payout} DESC`)
    .limit(limit);
}


// ========== BONDING CURVE ==========

export async function getBondingCurveData(modelId: number, tier: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(schema.bondingCurve)
    .where(
      and(
        eq(schema.bondingCurve.modelId, modelId),
        eq(schema.bondingCurve.tier, tier)
      )
    )
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function initializeBondingCurve(modelId: number, tier: string, basePrice: number, growthRate: number) {
  const db = await getDb();
  if (!db) return;
  
  const existing = await getBondingCurveData(modelId, tier);
  if (existing) return existing;
  
  await db.insert(schema.bondingCurve).values({
    modelId,
    tier,
    basePrice,
    growthRate,
    totalUnlocks: 0,
  });
  
  return await getBondingCurveData(modelId, tier);
}

export async function incrementBondingCurveUnlocks(modelId: number, tier: string) {
  const db = await getDb();
  if (!db) return;
  
  // Initialize if doesn't exist
  const existing = await getBondingCurveData(modelId, tier);
  if (!existing) {
    // Default base prices and growth rates
    const tierConfig: Record<string, { basePrice: number; growthRate: number }> = {
      instagram: { basePrice: 100, growthRate: 0.10 },
      tiktok: { basePrice: 200, growthRate: 0.12 },
      chaturbate: { basePrice: 500, growthRate: 0.15 },
      onlyfans: { basePrice: 1000, growthRate: 0.18 },
      fansly: { basePrice: 2000, growthRate: 0.20 },
    };
    
    const config = tierConfig[tier] || { basePrice: 100, growthRate: 0.10 };
    await initializeBondingCurve(modelId, tier, config.basePrice, config.growthRate);
  }
  
  await db
    .update(schema.bondingCurve)
    .set({
      totalUnlocks: sql`${schema.bondingCurve.totalUnlocks} + 1`,
      lastUnlockAt: new Date(),
    })
    .where(
      and(
        eq(schema.bondingCurve.modelId, modelId),
        eq(schema.bondingCurve.tier, tier)
      )
    );
}

// ========== TIME-GATED UNLOCKS ==========

export async function createTimeGatedUnlock(
  userId: number,
  modelId: number,
  tier: string,
  pricePaid: number,
  expiresAt: Date
) {
  const db = await getDb();
  if (!db) return;
  
  // Check if active session already exists
  const existing = await db
    .select()
    .from(schema.unlockSessions)
    .where(
      and(
        eq(schema.unlockSessions.userId, userId),
        eq(schema.unlockSessions.modelId, modelId),
        eq(schema.unlockSessions.unlockType, tier),
        sql`${schema.unlockSessions.expiresAt} > CURRENT_TIMESTAMP`
      )
    )
    .limit(1);
  
  if (existing.length > 0) {
    // Extend existing session
    await db
      .update(schema.unlockSessions)
      .set({ expiresAt, isActive: 1 })
      .where(eq(schema.unlockSessions.id, existing[0].id));
    return existing[0].id;
  }
  
  // Create new session
  await db
    .insert(schema.unlockSessions)
    .values({
      userId,
      modelId,
      unlockType: tier,
      expiresAt,
      isActive: 1,
    });
  
  return true;
}

export async function extendTimeGatedUnlock(
  userId: number,
  modelId: number,
  tier: string,
  newExpiresAt: Date
) {
  const db = await getDb();
  if (!db) return;
  
  await db
    .update(schema.unlockSessions)
    .set({ expiresAt: newExpiresAt, isActive: 1 })
    .where(
      and(
        eq(schema.unlockSessions.userId, userId),
        eq(schema.unlockSessions.modelId, modelId),
        eq(schema.unlockSessions.unlockType, tier)
      )
    );
}

export async function getActiveTimeGatedUnlock(userId: number, modelId: number, tier: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(schema.unlockSessions)
    .where(
      and(
        eq(schema.unlockSessions.userId, userId),
        eq(schema.unlockSessions.modelId, modelId),
        eq(schema.unlockSessions.unlockType, tier),
        sql`${schema.unlockSessions.expiresAt} > CURRENT_TIMESTAMP`,
        eq(schema.unlockSessions.isActive, 1)
      )
    )
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserActiveUnlocks(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(schema.unlockSessions)
    .where(
      and(
        eq(schema.unlockSessions.userId, userId),
        sql`${schema.unlockSessions.expiresAt} > CURRENT_TIMESTAMP`,
        eq(schema.unlockSessions.isActive, 1)
      )
    );
}

// ========== TOKEN STAKING ==========

export async function settleExpiredStakes(userId?: number) {
  const db = await getDb();
  if (!db) return;

  const conditions = [
    eq(schema.tokenStakes.status, "active" as any),
    sql`${schema.tokenStakes.endsAt} <= CURRENT_TIMESTAMP`,
  ];

  if (userId) {
    conditions.push(eq(schema.tokenStakes.userId, userId));
  }

  const expired = await db
    .select()
    .from(schema.tokenStakes)
    .where(and(...conditions))
    .limit(100);

  if (expired.length === 0) return;

  for (const stake of expired) {
    await releaseStakedTokens(stake.userId, stake.amount);
  }

  await db
    .update(schema.tokenStakes)
    .set({ status: "completed" })
    .where(
      and(
        eq(schema.tokenStakes.status, "active" as any),
        sql`${schema.tokenStakes.endsAt} <= CURRENT_TIMESTAMP`
      )
    );
}

export async function createTokenStake(
  userId: number,
  amount: number,
  durationDays: 30 | 60 | 90
) {
  const durationToMultiplier: Record<number, number> = {
    30: 200,
    60: 300,
    90: 500,
  };
  const xpMultiplier = durationToMultiplier[durationDays] ?? 200;

  const locked = await lockSlutsTokens(userId, amount);
  if (!locked) {
    throw new Error("Insufficient $SLUTS to stake");
  }

  const db = await getDb();
  if (!db) return undefined;

  const endsAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);

  await db.insert(schema.tokenStakes).values({
    userId,
    amount,
    durationDays,
    xpMultiplier,
    status: "active",
    endsAt,
  });

  const stakes = await getUserTokenStakes(userId);
  return stakes[0];
}

export async function getUserTokenStakes(userId: number) {
  const db = await getDb();
  if (!db) return [];

  await settleExpiredStakes(userId);

  return await db
    .select()
    .from(schema.tokenStakes)
    .where(eq(schema.tokenStakes.userId, userId))
    .orderBy(sql`${schema.tokenStakes.startedAt} DESC`);
}

export async function getActiveStakeMultiplier(userId: number) {
  const db = await getDb();
  if (!db) return 1;

  await settleExpiredStakes(userId);

  const activeStakes = await db
    .select()
    .from(schema.tokenStakes)
    .where(
      and(
        eq(schema.tokenStakes.userId, userId),
        eq(schema.tokenStakes.status, "active" as any),
        sql`${schema.tokenStakes.endsAt} > CURRENT_TIMESTAMP`
      )
    );

  if (activeStakes.length === 0) return 1;
  const maxMultiplier = activeStakes.reduce(
    (max, stake) => Math.max(max, stake.xpMultiplier),
    100
  );
  return maxMultiplier / 100;
}


// ========== WEB3 WALLET AUTH ==========

export async function upsertWalletUser(walletAddress: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert wallet user: database not available");
    return undefined;
  }

  try {
    const normalized = walletAddress.toLowerCase();
    
    // Check if user exists
    const existing = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.walletAddress, normalized))
      .limit(1);

    if (existing.length > 0) {
      // Update last signed in
      await db
        .update(schema.users)
        .set({ lastSignedIn: new Date() })
        .where(eq(schema.users.walletAddress, normalized));
      
      return existing[0];
    }

    // Create new user
    await db.insert(schema.users).values({
      walletAddress: normalized,
      loginMethod: "web3",
      lastSignedIn: new Date(),
    });

    const newUser = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.walletAddress, normalized))
      .limit(1);

    return newUser.length > 0 ? newUser[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to upsert wallet user:", error);
    throw error;
  }
}


export async function getReferralStats(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const code = await getReferralCode(userId);
  if (!code) return { totalReferrals: 0, totalRewards: 0 };

  return {
    totalReferrals: code.totalReferrals,
    totalRewards: code.totalRewards,
  };
}
