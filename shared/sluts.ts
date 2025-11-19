const DISCOUNT_TIERS = [
  { threshold: 200_000, multiplier: 0.5 },
  { threshold: 100_000, multiplier: 0.6 },
  { threshold: 50_000, multiplier: 0.75 },
  { threshold: 10_000, multiplier: 0.85 },
  { threshold: 1_000, multiplier: 0.95 },
];

export function getSlutsPrice(basePrice: number, slutsBalance: number) {
  const tier =
    DISCOUNT_TIERS.find(t => slutsBalance >= t.threshold) ?? {
      multiplier: 1,
    };
  return Math.max(1, Math.floor(basePrice * tier.multiplier));
}

export function describeSlutsTier(balance: number) {
  if (balance >= 200_000) return "Mythic Whale (50% off)";
  if (balance >= 100_000) return "Diamond Whale (40% off)";
  if (balance >= 50_000) return "Gold Whale (25% off)";
  if (balance >= 10_000) return "Silver Whale (15% off)";
  if (balance >= 1_000) return "Bronze Whale (5% off)";
  return "Rookie";
}
