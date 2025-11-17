import { InfiniteMarquee } from './InfiniteMarquee';

const updates = [
  '🔥 Sarah just unlocked exclusive content!',
  '💎 Mike earned 500 XP!',
  '⚡ 23 users online now',
  '💰 $1,234 distributed today',
  '🎁 New loot box available!',
  '🏆 Top spender: CryptoKing',
  '✨ 156 boxes opened this hour',
  '🔓 Premium tier unlocked by 5 users',
];

export function LiveTicker() {
  return (
    <div className="bg-gradient-to-r from-neon-pink/20 via-neon-purple/20 to-neon-cyan/20 py-3 border-y border-border/50">
      <InfiniteMarquee speed={30}>
        {updates.map((update, i) => (
          <span
            key={i}
            className="text-sm font-bold text-foreground/80 whitespace-nowrap"
          >
            {update}
          </span>
        ))}
      </InfiniteMarquee>
    </div>
  );
}
