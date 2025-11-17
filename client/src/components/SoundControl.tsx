import { Volume2, VolumeX } from 'lucide-react';
import { Button } from './ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';

export function SoundControl() {
  const { isMuted, setMuted, play } = useSoundEffects();

  const toggleMute = () => {
    const newMuted = !isMuted;
    setMuted(newMuted);
    if (!newMuted) {
      play('click');
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleMute}
      className="hover-lift"
      title={isMuted ? 'Unmute sounds' : 'Mute sounds'}
    >
      {isMuted ? (
        <VolumeX className="w-5 h-5 text-muted-foreground" />
      ) : (
        <Volume2 className="w-5 h-5 text-neon-pink" />
      )}
    </Button>
  );
}
