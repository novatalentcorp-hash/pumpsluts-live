/**
 * Bonding Curve Pricing System
 * 
 * Implements dynamic pricing that increases with each purchase.
 * Formula: newPrice = basePrice * (multiplier/100) ^ totalPurchases
 * 
 * Example with 110% multiplier (10% increase per purchase):
 * - Purchase 1: 50 credits
 * - Purchase 2: 55 credits
 * - Purchase 3: 60.5 credits
 * - Purchase 10: 117.5 credits
 * - Purchase 50: 5,847 credits
 */

export function calculateBondingCurvePrice(
  basePrice: number,
  totalPurchases: number,
  multiplier: number = 110 // 110 = 1.10x per purchase
): number {
  const multiplierDecimal = multiplier / 100;
  const newPrice = basePrice * Math.pow(multiplierDecimal, totalPurchases);
  return Math.floor(newPrice);
}

export function getPriceHistory(
  basePrice: number,
  totalPurchases: number,
  multiplier: number = 110,
  historyLength: number = 10
): Array<{ purchase: number; price: number }> {
  const history = [];
  const startPurchase = Math.max(0, totalPurchases - historyLength);
  
  for (let i = startPurchase; i <= totalPurchases; i++) {
    history.push({
      purchase: i,
      price: calculateBondingCurvePrice(basePrice, i, multiplier)
    });
  }
  
  return history;
}

export function getNextPricePreview(
  basePrice: number,
  totalPurchases: number,
  multiplier: number = 110,
  previewCount: number = 5
): Array<{ purchase: number; price: number }> {
  const preview = [];
  
  for (let i = 1; i <= previewCount; i++) {
    preview.push({
      purchase: totalPurchases + i,
      price: calculateBondingCurvePrice(basePrice, totalPurchases + i, multiplier)
    });
  }
  
  return preview;
}

/**
 * Calculate time remaining in a 25-minute unlock session
 */
export function getSessionTimeRemaining(expiresAt: Date): number {
  const now = new Date();
  const remaining = expiresAt.getTime() - now.getTime();
  return Math.max(0, remaining);
}

/**
 * Check if a session is still active
 */
export function isSessionActive(expiresAt: Date): boolean {
  return getSessionTimeRemaining(expiresAt) > 0;
}

/**
 * Create a new session expiration time (25 minutes from now)
 */
export function createSessionExpiration(): Date {
  const now = new Date();
  return new Date(now.getTime() + 25 * 60 * 1000); // 25 minutes
}

/**
 * Tier-specific bonding curve configuration
 */
const TIER_CONFIG = {
  instagram: { basePrice: 100, multiplier: 110 },
  tiktok: { basePrice: 200, multiplier: 112 },
  chaturbate: { basePrice: 500, multiplier: 115 },
  onlyfans: { basePrice: 1000, multiplier: 118 },
  fansly: { basePrice: 2000, multiplier: 120 },
} as const;

export type TierType = keyof typeof TIER_CONFIG;

/**
 * Get current bonding curve price for a model/tier combination
 */
export async function getBondingCurvePrice(
  modelId: number,
  tier: TierType
): Promise<{
  currentPrice: number;
  nextPrice: number;
  totalUnlocks: number;
  basePrice: number;
  multiplier: number;
}> {
  const db = await import("./db");
  const config = TIER_CONFIG[tier];
  
  // Get current unlock count for this model/tier
  const curveData = await db.getBondingCurveData(modelId, tier);
  const totalUnlocks = curveData?.totalUnlocks || 0;
  
  const currentPrice = calculateBondingCurvePrice(
    config.basePrice,
    totalUnlocks,
    config.multiplier
  );
  
  const nextPrice = calculateBondingCurvePrice(
    config.basePrice,
    totalUnlocks + 1,
    config.multiplier
  );
  
  return {
    currentPrice,
    nextPrice,
    totalUnlocks,
    basePrice: config.basePrice,
    multiplier: config.multiplier,
  };
}

/**
 * Increment bonding curve after successful purchase
 */
export async function incrementBondingCurve(
  modelId: number,
  tier: TierType
): Promise<void> {
  const db = await import("./db");
  await db.incrementBondingCurveUnlocks(modelId, tier);
}

/**
 * Get price history for a model/tier
 */
export async function getPriceHistoryForTier(
  modelId: number,
  tier: TierType,
  historyLength: number = 10
): Promise<Array<{ purchase: number; price: number }>> {
  const db = await import("./db");
  const config = TIER_CONFIG[tier];
  const curveData = await db.getBondingCurveData(modelId, tier);
  const totalUnlocks = curveData?.totalUnlocks || 0;
  
  return getPriceHistory(
    config.basePrice,
    totalUnlocks,
    config.multiplier,
    historyLength
  );
}
