import { useEffect, useState } from 'react';

interface Sticker {
  id: number;
  emoji: string;
  x: number;
  y: number;
  delay: number;
  duration: number;
  size: number;
}

export default function FloatingStickers() {
  const [stickers, setStickers] = useState<Sticker[]>([]);

  const stickerEmojis = ['🌸', '🎀', '💕', '✨', '🦋', '🌈', '🍓', '🧁', '🍬', '🌺', '💖', '⭐'];

  useEffect(() => {
    const newStickers: Sticker[] = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      emoji: stickerEmojis[Math.floor(Math.random() * stickerEmojis.length)],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 8,
      size: 1.5 + Math.random() * 2,
    }));
    setStickers(newStickers);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {stickers.map((sticker) => (
        <div
          key={sticker.id}
          className="absolute animate-float-cute opacity-30"
          style={{
            left: `${sticker.x}%`,
            top: `${sticker.y}%`,
            fontSize: `${sticker.size}rem`,
            animationDelay: `${sticker.delay}s`,
            animationDuration: `${sticker.duration}s`,
          }}
        >
          {sticker.emoji}
        </div>
      ))}
    </div>
  );
}
