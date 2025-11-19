import { getDb } from './db';
import { watchSessions, userXP, InsertWatchSession } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

const XP_PER_MINUTE = 1;
const activeWatchSessions = new Map<string, { userId: number; streamId: number; modelId: number; startTime: number; xpMultiplier: number }>();

/**
 * Start tracking a watch session
 */
export async function startWatchSession(userId: number, streamId: number, modelId: number, xpMultiplier: number = 100) {
  const sessionKey = `${userId}-${streamId}`;
  
  // Store in memory for real-time tracking
  activeWatchSessions.set(sessionKey, {
    userId,
    streamId,
    modelId,
    startTime: Date.now(),
    xpMultiplier,
  });

  // Create database record
  const db = await getDb();
  if (!db) return null;

  const session: InsertWatchSession = {
    userId,
    streamId,
    modelId,
    startedAt: new Date(),
    xpMultiplier,
  };

  await db.insert(watchSessions).values(session);
  
  return sessionKey;
}

/**
 * End a watch session and award XP
 */
export async function endWatchSession(userId: number, streamId: number) {
  const sessionKey = `${userId}-${streamId}`;
  const session = activeWatchSessions.get(sessionKey);
  
  if (!session) return null;

  const endTime = Date.now();
  const durationSeconds = Math.floor((endTime - session.startTime) / 1000);
  const durationMinutes = Math.floor(durationSeconds / 60);
  
  // Calculate XP earned (1 XP per minute, with multiplier)
  const baseXP = durationMinutes * XP_PER_MINUTE;
  const xpEarned = Math.floor(baseXP * (session.xpMultiplier / 100));

  // Update database
  const db = await getDb();
  if (!db) return null;

  // Update watch session record (find the most recent unclosed session)
  const { and } = await import('drizzle-orm');
  await db
    .update(watchSessions)
    .set({
      endedAt: new Date(),
      durationSeconds,
      xpEarned,
    })
    .where(
      and(
        eq(watchSessions.userId, userId),
        eq(watchSessions.streamId, streamId)
      )
    );

  // Award XP to user
  await awardXP(userId, xpEarned);

  // Remove from active sessions
  activeWatchSessions.delete(sessionKey);

  return {
    durationSeconds,
    xpEarned,
    xpMultiplier: session.xpMultiplier,
  };
}

/**
 * Get current watch session progress
 */
export function getWatchSessionProgress(userId: number, streamId: number) {
  const sessionKey = `${userId}-${streamId}`;
  const session = activeWatchSessions.get(sessionKey);
  
  if (!session) return null;

  const currentTime = Date.now();
  const durationSeconds = Math.floor((currentTime - session.startTime) / 1000);
  const durationMinutes = Math.floor(durationSeconds / 60);
  const baseXP = durationMinutes * XP_PER_MINUTE;
  const xpEarned = Math.floor(baseXP * (session.xpMultiplier / 100));

  return {
    durationSeconds,
    xpEarned,
    xpMultiplier: session.xpMultiplier,
  };
}

/**
 * Award XP to a user and update their level
 */
export async function awardXP(userId: number, xpAmount: number) {
  const db = await getDb();
  if (!db) return;

  // Get current XP
  const currentXP = await db
    .select()
    .from(userXP)
    .where(eq(userXP.userId, userId))
    .limit(1);

  if (currentXP.length === 0) {
    // Create new XP record
    await db.insert(userXP).values({
      userId,
      totalXP: xpAmount,
      level: calculateLevel(xpAmount),
      weeklyXP: xpAmount,
    });
  } else {
    // Update existing XP
    const newTotalXP = currentXP[0].totalXP + xpAmount;
    const newLevel = calculateLevel(newTotalXP);
    
    await db
      .update(userXP)
      .set({
        totalXP: newTotalXP,
        level: newLevel,
        weeklyXP: currentXP[0].weeklyXP + xpAmount,
        lastActionAt: new Date(),
      })
      .where(eq(userXP.userId, userId));
  }
}

/**
 * Calculate user level based on total XP
 * Level formula: level = floor(sqrt(totalXP / 100))
 */
function calculateLevel(totalXP: number): number {
  return Math.floor(Math.sqrt(totalXP / 100)) + 1;
}

/**
 * Get XP required for next level
 */
export function getXPForNextLevel(currentLevel: number): number {
  return (currentLevel * currentLevel) * 100;
}

/**
 * Heartbeat function to update active watch sessions
 * Call this every minute to award XP incrementally
 */
export async function updateActiveWatchSessions() {
  const entries = Array.from(activeWatchSessions.entries());
  for (const [sessionKey, session] of entries) {
    const currentTime = Date.now();
    const durationMinutes = Math.floor((currentTime - session.startTime) / 1000 / 60);
    
    // Award XP every minute
    if (durationMinutes > 0 && durationMinutes % 1 === 0) {
      const xpToAward = Math.floor(XP_PER_MINUTE * (session.xpMultiplier / 100));
      await awardXP(session.userId, xpToAward);
    }
  }
}

// Start heartbeat interval (every 60 seconds)
setInterval(updateActiveWatchSessions, 60000);
