import { useState, useEffect } from 'react';

interface KawaiiMascotProps {
  mood?: 'happy' | 'excited' | 'love' | 'sleepy' | 'thinking';
  message?: string;
  position?: 'fixed' | 'inline';
}

export default function KawaiiMascot({ 
  mood = 'happy', 
  message,
  position = 'fixed'
}: KawaiiMascotProps) {
  const [currentMood, setCurrentMood] = useState(mood);
  const [showMessage, setShowMessage] = useState(false);

  useEffect(() => {
    setCurrentMood(mood);
  }, [mood]);

  useEffect(() => {
    if (message) {
      setShowMessage(true);
      const timer = setTimeout(() => setShowMessage(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const getMascotFace = () => {
    switch (currentMood) {
      case 'happy':
        return '(◕‿◕)';
      case 'excited':
        return '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧';
      case 'love':
        return '(♡°▽°♡)';
      case 'sleepy':
        return '(－ω－) zzZ';
      case 'thinking':
        return '(・_・ヾ';
      default:
        return '(◕‿◕)';
    }
  };

  const containerClass = position === 'fixed'
    ? 'fixed bottom-8 right-8 z-50'
    : 'relative inline-block';

  return (
    <div className={containerClass}>
      {/* Speech Bubble */}
      {showMessage && message && (
        <div className="absolute bottom-full right-0 mb-4 animate-bounce-cute">
          <div className="bg-white rounded-3xl px-6 py-4 shadow-soft-cute border-2 border-pink-200 relative max-w-xs">
            <p className="text-sm font-medium text-purple-900">{message}</p>
            <div className="absolute -bottom-2 right-8 w-4 h-4 bg-white border-r-2 border-b-2 border-pink-200 transform rotate-45" />
          </div>
        </div>
      )}

      {/* Mascot Pill */}
      <div 
        className="relative group cursor-pointer"
        onClick={() => setCurrentMood(currentMood === 'happy' ? 'excited' : 'happy')}
      >
        {/* Sparkles */}
        <div className="absolute -top-2 -right-2 text-2xl animate-sparkle">✨</div>
        <div className="absolute -bottom-2 -left-2 text-2xl animate-sparkle" style={{ animationDelay: '0.75s' }}>✨</div>

        {/* Pill Body */}
        <div className="relative w-32 h-20 rounded-full gradient-pastel-rainbow glow-pastel-pink animate-float-cute group-hover:animate-bounce-cute transition-all duration-300">
          {/* Face */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl select-none">{getMascotFace()}</span>
          </div>

          {/* Decorative Hearts */}
          <div className="absolute -top-1 left-4 text-pink-400 animate-heart-beat opacity-80">
            💕
          </div>
          <div className="absolute -bottom-1 right-4 text-pink-400 animate-heart-beat opacity-80" style={{ animationDelay: '0.5s' }}>
            💕
          </div>
        </div>

        {/* Hover Tooltip */}
        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="bg-white rounded-full px-4 py-2 shadow-soft-cute border-2 border-pink-200 whitespace-nowrap">
            <p className="text-xs font-semibold text-purple-900">Click me! 🎀</p>
          </div>
        </div>
      </div>
    </div>
  );
}
