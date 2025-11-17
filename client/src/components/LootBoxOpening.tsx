import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Sparkles, Gift, Zap, Crown, Star, X } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useSoundEffects } from "@/hooks/useSoundEffects";

interface LootBoxOpeningProps {
  boxId: number;
  boxType: "basic" | "premium" | "legendary";
  onClose: () => void;
}

const BOX_COLORS = {
  basic: "from-gray-500 to-gray-700",
  premium: "from-purple-500 to-purple-700",
  legendary: "from-yellow-500 to-orange-600",
};

const BOX_ICONS = {
  basic: Gift,
  premium: Sparkles,
  legendary: Crown,
};

const RARITY_COLORS = {
  common: "text-gray-400",
  rare: "text-blue-400",
  epic: "text-purple-400",
  legendary: "text-yellow-400",
};

const RARITY_GLOW = {
  common: "drop-shadow-[0_0_20px_rgba(156,163,175,0.5)]",
  rare: "drop-shadow-[0_0_30px_rgba(96,165,250,0.7)]",
  epic: "drop-shadow-[0_0_40px_rgba(192,132,252,0.8)]",
  legendary: "drop-shadow-[0_0_50px_rgba(250,204,21,1)]",
};

export function LootBoxOpening({ boxId, boxType, onClose }: LootBoxOpeningProps) {
  const { play } = useSoundEffects();
  const [stage, setStage] = useState<"closed" | "opening" | "revealed">("closed");
  const [rewards, setRewards] = useState<any>(null);
  const trpcUtils = trpc.useUtils();

  const openBox = trpc.lootbox.open.useMutation({
    onSuccess: (data) => {
      setRewards(data);
      play("unlock");
      
      // Invalidate queries to refresh balance and boxes
      trpcUtils.credits.getBalance.invalidate();
      trpcUtils.lootbox.getMyBoxes.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
      onClose();
    },
  });

  const handleOpen = () => {
    setStage("opening");
    play("boxSpin");
    
    // Wait for animation then open
    setTimeout(() => {
      openBox.mutate({ boxId });
    }, 2000);
  };

  useEffect(() => {
    if (rewards) {
      // Wait for suspense then reveal
      setTimeout(() => {
        setStage("revealed");
        
        // Play rarity-specific sound
        if (rewards.rarity === "legendary") {
          play("rewardLegendary");
        } else if (rewards.rarity === "epic" || rewards.rarity === "rare") {
          play("rewardRare");
        } else {
          play("rewardCommon");
        }
      }, 1500);
    }
  }, [rewards]);

  const Icon = BOX_ICONS[boxType];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl p-8">
        {/* Close button */}
        {stage === "revealed" && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4"
            onClick={onClose}
          >
            <X className="w-6 h-6" />
          </Button>
        )}

        {/* Closed State */}
        {stage === "closed" && (
          <Card className="glass p-12 text-center">
            <div className={`w-48 h-48 mx-auto mb-8 bg-gradient-to-br ${BOX_COLORS[boxType]} rounded-3xl flex items-center justify-center transform hover:scale-105 transition-transform`}>
              <Icon className="w-24 h-24 text-white" />
            </div>
            
            <h2 className="text-4xl font-black mb-4 text-gradient capitalize">
              {boxType} Loot Box
            </h2>
            
            <p className="text-muted-foreground mb-8">
              Ready to discover what's inside?
            </p>
            
            <Button
              className="neon-glow-pink text-lg py-6 px-12"
              onClick={handleOpen}
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Open Box
            </Button>
          </Card>
        )}

        {/* Opening Animation */}
        {stage === "opening" && (
          <div className="text-center">
            <div className={`w-64 h-64 mx-auto mb-8 bg-gradient-to-br ${BOX_COLORS[boxType]} rounded-3xl flex items-center justify-center animate-bounce`}>
              <Icon className="w-32 h-32 text-white animate-spin" />
            </div>
            
            <h2 className="text-4xl font-black mb-4 text-gradient animate-pulse">
              Opening...
            </h2>
            
            <div className="flex justify-center gap-2">
              <div className="w-3 h-3 bg-neon-cyan rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
              <div className="w-3 h-3 bg-neon-pink rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
              <div className="w-3 h-3 bg-neon-purple rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
            </div>
          </div>
        )}

        {/* Revealed State */}
        {stage === "revealed" && rewards && (
          <Card className="glass p-12 text-center overflow-hidden relative">
            {/* Particle effects */}
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className={`absolute w-2 h-2 ${RARITY_COLORS[rewards.rarity as keyof typeof RARITY_COLORS]} rounded-full animate-ping`}
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 2}s`,
                    animationDuration: `${1 + Math.random() * 2}s`,
                  }}
                />
              ))}
            </div>

            {/* Rarity badge */}
            <div className="mb-6">
              <div className={`inline-block px-6 py-3 rounded-full bg-gradient-neon ${RARITY_COLORS[rewards.rarity as keyof typeof RARITY_COLORS]} font-black text-2xl uppercase tracking-wider ${RARITY_GLOW[rewards.rarity as keyof typeof RARITY_GLOW]} animate-pulse`}>
                {rewards.rarity}
              </div>
            </div>

            {/* Rewards display */}
            <div className="space-y-6 relative z-10">
              {/* Credits reward */}
              {rewards.credits && (
                <div className="bg-gradient-neon p-8 rounded-2xl">
                  <div className="flex items-center justify-center gap-4 mb-2">
                    <Zap className={`w-12 h-12 ${RARITY_COLORS[rewards.rarity as keyof typeof RARITY_COLORS]}`} />
                    <div className={`text-6xl font-black ${RARITY_COLORS[rewards.rarity as keyof typeof RARITY_COLORS]}`}>
                      +{rewards.credits}
                    </div>
                  </div>
                  <div className="text-muted-foreground">Credits Added</div>
                </div>
              )}

              {/* Image unlock */}
              {rewards.imageUnlock && (
                <div className="bg-muted/50 p-6 rounded-xl">
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <Star className="w-8 h-8 text-neon-pink" />
                    <div className="text-2xl font-bold">Exclusive Content Unlocked!</div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Check your collection to view
                  </div>
                </div>
              )}
            </div>

            {/* Close button */}
            <Button
              className="mt-8 neon-glow-cyan"
              onClick={onClose}
            >
              Awesome!
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
