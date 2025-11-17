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
