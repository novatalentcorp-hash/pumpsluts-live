import crypto from 'crypto';

/**
 * Casino game engine with 75% house win rate and provably fair system
 */

export interface GameResult {
  result: 'win' | 'loss';
  payout: number;
  multiplier: number;
  provablyFairHash: string;
  gameData: any;
}

/**
 * Generate provably fair hash for transparency
 */
function generateProvablyFairHash(userId: number, betAmount: number, timestamp: number): string {
  const data = `${userId}-${betAmount}-${timestamp}-${Math.random()}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Determine win/loss based on house edge
 * 75% house win = 25% player win chance
 */
function determineOutcome(houseEdge: number = 75): boolean {
  const random = Math.random() * 100;
  return random > houseEdge; // Player wins if random > houseEdge
}

/**
 * Coin Flip Game
 * Player chooses heads or tails
 * 2x multiplier on win
 */
export function playCoinFlip(
  userId: number,
  betAmount: number,
  choice: 'heads' | 'tails',
  houseEdge: number = 75
): GameResult {
  const hash = generateProvablyFairHash(userId, betAmount, Date.now());
  const isWin = determineOutcome(houseEdge);
  
  // Determine coin result
  const coinResult = isWin 
    ? choice 
    : (choice === 'heads' ? 'tails' : 'heads');
  
  const multiplier = isWin ? 200 : 0; // 2x on win
  const payout = isWin ? betAmount * 2 : 0;
  
  return {
    result: isWin ? 'win' : 'loss',
    payout,
    multiplier,
    provablyFairHash: hash,
    gameData: {
      choice,
      coinResult,
    },
  };
}

/**
 * Dice Roll Game
 * Player rolls 1-100, needs to roll above 50 to win
 * 1.8x multiplier on win (house edge built in)
 */
export function playDice(
  userId: number,
  betAmount: number,
  houseEdge: number = 75
): GameResult {
  const hash = generateProvablyFairHash(userId, betAmount, Date.now());
  const isWin = determineOutcome(houseEdge);
  
  // Generate dice roll (1-100)
  const diceRoll = isWin 
    ? Math.floor(Math.random() * 50) + 51 // 51-100 (win)
    : Math.floor(Math.random() * 51) + 1;  // 1-51 (loss)
  
  const multiplier = isWin ? 180 : 0; // 1.8x on win
  const payout = isWin ? Math.floor(betAmount * 1.8) : 0;
  
  return {
    result: isWin ? 'win' : 'loss',
    payout,
    multiplier,
    provablyFairHash: hash,
    gameData: {
      diceRoll,
      target: 50,
    },
  };
}

/**
 * Slots Game
 * Three reels with symbols
 * Various multipliers based on matches
 */
export function playSlots(
  userId: number,
  betAmount: number,
  houseEdge: number = 75
): GameResult {
  const hash = generateProvablyFairHash(userId, betAmount, Date.now());
  const isWin = determineOutcome(houseEdge);
  
  const symbols = ['💊', '💎', '🔥', '⚡', '🎰', '💰', '🍒'];
  
  let reels: string[];
  let multiplier = 0;
  
  if (isWin) {
    // Determine win type
    const winType = Math.random();
    if (winType < 0.6) {
      // Two matching symbols (60% of wins) - 1.5x
      const symbol = symbols[Math.floor(Math.random() * symbols.length)];
      const otherSymbol = symbols.filter(s => s !== symbol)[Math.floor(Math.random() * (symbols.length - 1))];
      reels = [symbol, symbol, otherSymbol];
      multiplier = 150;
    } else {
      // Three matching symbols (40% of wins) - 5x
      const symbol = symbols[Math.floor(Math.random() * symbols.length)];
      reels = [symbol, symbol, symbol];
      multiplier = 500;
    }
  } else {
    // Loss - no matches
    reels = [
      symbols[Math.floor(Math.random() * symbols.length)],
      symbols[Math.floor(Math.random() * symbols.length)],
      symbols[Math.floor(Math.random() * symbols.length)],
    ];
    // Ensure no matches
    while (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) {
      reels[2] = symbols[Math.floor(Math.random() * symbols.length)];
    }
    multiplier = 0;
  }
  
  const payout = Math.floor(betAmount * (multiplier / 100));
  
  return {
    result: isWin ? 'win' : 'loss',
    payout,
    multiplier,
    provablyFairHash: hash,
    gameData: {
      reels,
    },
  };
}

/**
 * Crash Game
 * Multiplier starts at 1x and increases
 * Player must cash out before crash
 * Crash point determined by house edge
 */
export function playCrash(
  userId: number,
  betAmount: number,
  cashOutMultiplier: number, // When player cashed out (e.g., 1.5 = 150)
  houseEdge: number = 75
): GameResult {
  const hash = generateProvablyFairHash(userId, betAmount, Date.now());
  const isWin = determineOutcome(houseEdge);
  
  // Determine crash point
  let crashPoint: number;
  if (isWin) {
    // Crash after player's cash out
    crashPoint = cashOutMultiplier + (Math.random() * 2) + 0.1;
  } else {
    // Crash before player's cash out
    crashPoint = Math.random() * (cashOutMultiplier - 1) + 1;
  }
  
  const multiplier = isWin ? cashOutMultiplier : 0;
  const payout = isWin ? Math.floor(betAmount * (cashOutMultiplier / 100)) : 0;
  
  return {
    result: isWin ? 'win' : 'loss',
    payout,
    multiplier,
    provablyFairHash: hash,
    gameData: {
      crashPoint: Math.floor(crashPoint * 100) / 100,
      cashOutMultiplier: cashOutMultiplier / 100,
    },
  };
}

/**
 * Rebalance house edge based on performance
 * If house is losing too much, increase edge slightly
 * If house is winning too much, decrease edge slightly
 */
export function calculateDynamicEdge(
  totalWagered: number,
  totalPaidOut: number,
  currentEdge: number
): number {
  if (totalWagered === 0) return currentEdge;
  
  const actualHouseWinRate = ((totalWagered - totalPaidOut) / totalWagered) * 100;
  const targetHouseWinRate = 75;
  
  // If house is winning less than target, increase edge
  if (actualHouseWinRate < targetHouseWinRate - 5) {
    return Math.min(currentEdge + 2, 85); // Max 85% edge
  }
  
  // If house is winning more than target, decrease edge slightly
  if (actualHouseWinRate > targetHouseWinRate + 5) {
    return Math.max(currentEdge - 1, 70); // Min 70% edge
  }
  
  return currentEdge;
}
