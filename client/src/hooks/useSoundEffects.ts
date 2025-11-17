import { useCallback, useRef, useState, useEffect } from 'react';

// Sound effect URLs (using free sound libraries)
const SOUNDS = {
  // UI Sounds
  click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  hover: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
  
  // Loot Box Sounds
  boxOpen: 'https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3',
  boxSpin: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
  
  // Reward Sounds
  rewardCommon: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
  rewardRare: 'https://assets.mixkit.co/active_storage/sfx/2001/2001-preview.mp3',
  rewardLegendary: 'https://assets.mixkit.co/active_storage/sfx/2002/2002-preview.mp3',
  
  // Achievement Sounds
  unlock: 'https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3',
  levelUp: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
  
  // Transaction Sounds
  purchase: 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3',
  coinDrop: 'https://assets.mixkit.co/active_storage/sfx/2004/2004-preview.mp3',
  
  // Notification Sounds
  notification: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
  success: 'https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3',
  error: 'https://assets.mixkit.co/active_storage/sfx/2955/2955-preview.mp3',
};

export type SoundEffect = keyof typeof SOUNDS;

interface UseSoundEffectsReturn {
  play: (sound: SoundEffect, volume?: number) => void;
  playSequence: (sounds: { sound: SoundEffect; delay: number; volume?: number }[]) => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  isMuted: boolean;
  volume: number;
}

export function useSoundEffects(): UseSoundEffectsReturn {
  const audioCache = useRef<Map<SoundEffect, HTMLAudioElement>>(new Map());
  const [isMuted, setIsMuted] = useState(() => {
    const stored = localStorage.getItem('soundMuted');
    return stored ? JSON.parse(stored) : false;
  });
  const [volume, setVolumeState] = useState(() => {
    const stored = localStorage.getItem('soundVolume');
    return stored ? parseFloat(stored) : 0.5;
  });

  // Preload all sounds
  useEffect(() => {
    Object.entries(SOUNDS).forEach(([key, url]) => {
      const audio = new Audio(url);
      audio.preload = 'auto';
      audio.volume = volume;
      audioCache.current.set(key as SoundEffect, audio);
    });

    return () => {
      audioCache.current.forEach(audio => {
        audio.pause();
        audio.src = '';
      });
      audioCache.current.clear();
    };
  }, []);

  // Update volume for all cached audio
  useEffect(() => {
    audioCache.current.forEach(audio => {
      audio.volume = volume;
    });
  }, [volume]);

  const play = useCallback(
    (sound: SoundEffect, customVolume?: number) => {
      if (isMuted) return;

      const audio = audioCache.current.get(sound);
      if (!audio) return;

      try {
        // Clone the audio to allow overlapping plays
        const audioClone = audio.cloneNode() as HTMLAudioElement;
        audioClone.volume = customVolume !== undefined ? customVolume : volume;
        
        audioClone.play().catch(err => {
          console.warn('Audio play failed:', err);
        });

        // Clean up after playing
        audioClone.addEventListener('ended', () => {
          audioClone.remove();
        });
      } catch (err) {
        console.warn('Audio play error:', err);
      }
    },
    [isMuted, volume]
  );

  const playSequence = useCallback(
    (sounds: { sound: SoundEffect; delay: number; volume?: number }[]) => {
      sounds.forEach(({ sound, delay, volume: customVolume }) => {
        setTimeout(() => {
          play(sound, customVolume);
        }, delay);
      });
    },
    [play]
  );

  const setMuted = useCallback((muted: boolean) => {
    setIsMuted(muted);
    localStorage.setItem('soundMuted', JSON.stringify(muted));
  }, []);

  const setVolume = useCallback((newVolume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, newVolume));
    setVolumeState(clampedVolume);
    localStorage.setItem('soundVolume', clampedVolume.toString());
  }, []);

  return {
    play,
    playSequence,
    setMuted,
    setVolume,
    isMuted,
    volume,
  };
}
