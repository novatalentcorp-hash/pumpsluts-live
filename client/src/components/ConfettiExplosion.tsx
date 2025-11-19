import { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  color: string;
  rotation: number;
  velocity: { x: number; y: number };
  size: number;
}

interface ConfettiExplosionProps {
  trigger: boolean;
  onComplete?: () => void;
}

export default function ConfettiExplosion({ trigger, onComplete }: ConfettiExplosionProps) {
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [isExploding, setIsExploding] = useState(false);

  const colors = [
    'rgb(255, 182, 193)', // pastel pink
    'rgb(230, 230, 250)', // lavender
    'rgb(189, 252, 201)', // mint
    'rgb(255, 218, 185)', // peach
    'rgb(173, 216, 230)', // baby blue
    'rgb(255, 192, 203)', // rose
  ];

  useEffect(() => {
    if (trigger && !isExploding) {
      setIsExploding(true);
      
      // Create confetti pieces
      const pieces: ConfettiPiece[] = Array.from({ length: 50 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 50;
        const velocity = 5 + Math.random() * 5;
        
        return {
          id: i,
          x: 50,
          y: 50,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 360,
          velocity: {
            x: Math.cos(angle) * velocity,
            y: Math.sin(angle) * velocity,
          },
          size: 8 + Math.random() * 8,
        };
      });

      setConfetti(pieces);

      // Clear after animation
      setTimeout(() => {
        setConfetti([]);
        setIsExploding(false);
        onComplete?.();
      }, 3000);
    }
  }, [trigger]);

  if (!isExploding) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="absolute"
          style={{
            left: `${piece.x}%`,
            top: `${piece.y}%`,
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            backgroundColor: piece.color,
            borderRadius: '50%',
            animation: `confetti-fall 3s ease-out forwards`,
            transform: `rotate(${piece.rotation}deg)`,
            '--velocity-x': `${piece.velocity.x}vw`,
            '--velocity-y': `${piece.velocity.y}vh`,
          } as React.CSSProperties}
        />
      ))}
      
      <style>{`
        @keyframes confetti-fall {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate(var(--velocity-x), calc(var(--velocity-y) + 100vh)) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
