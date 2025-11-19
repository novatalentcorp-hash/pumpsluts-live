import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Gift, Flame, Star, Zap } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface DailyRewardModalProps {
  open: boolean;
  onClose: () => void;
}

export default function DailyRewardModal({ open, onClose }: DailyRewardModalProps) {
  const { data: rewardStatus, refetch } = trpc.rewards.checkDaily.useQuery(undefined, {
    enabled: open,
  });
  const claimMutation = trpc.rewards.claimDaily.useMutation();

  const handleClaim = async () => {
    try {
      const result = await claimMutation.mutateAsync();
      if (result.success) {
        toast.success(result.message, {
          description: `Day ${result.streakDays} reward claimed!`,
        });
        refetch();
        setTimeout(() => onClose(), 2000);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Failed to claim reward");
    }
  };

  if (!rewardStatus) return null;

  const { canClaim, streakDays, reward, alreadyClaimed } = rewardStatus;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Gift className="w-6 h-6 text-neon-pink neon-glow-pink" />
            Daily Reward
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Streak Counter */}
          <div className="flex items-center justify-center gap-2 p-4 rounded-lg bg-gradient-to-r from-neon-pink/20 to-neon-purple/20">
            <Flame className="w-6 h-6 text-orange-500" />
            <span className="text-2xl font-black">{streakDays} Day Streak!</span>
          </div>

          {/* Reward Display */}
          {reward && (
            <div className="p-6 rounded-lg bg-gradient-to-br from-purple-900/50 to-pink-900/50 border-2 border-neon-pink/30">
              <div className="flex flex-col items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-neon-pink to-neon-purple flex items-center justify-center">
                  {reward.type === 'loot_fragment' && <Star className="w-10 h-10 text-white" />}
                  {reward.type === 'xp_boost' && <Zap className="w-10 h-10 text-white" />}
                  {reward.type === 'bonus_credits' && <Gift className="w-10 h-10 text-white" />}
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-neon-pink">{reward.description}</p>
                  {reward.type === 'loot_fragment' && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Collect 10 fragments for a free loot box!
                    </p>
                  )}
                  {reward.type === 'xp_boost' && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Earn {reward.amount / 100}x XP for 1 hour!
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 7-Day Calendar */}
          <div className="grid grid-cols-7 gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <div
                key={day}
                className={`aspect-square rounded-lg flex items-center justify-center text-sm font-bold ${
                  day < streakDays
                    ? 'bg-green-500/20 text-green-400'
                    : day === streakDays
                    ? 'bg-neon-pink/30 text-neon-pink border-2 border-neon-pink'
                    : 'bg-muted/20 text-muted-foreground'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Action Button */}
          {alreadyClaimed ? (
            <div className="text-center p-4 rounded-lg bg-green-500/20 text-green-400">
              ✓ Reward already claimed today!
              <p className="text-sm text-muted-foreground mt-1">Come back tomorrow for more rewards</p>
            </div>
          ) : canClaim ? (
            <Button
              onClick={handleClaim}
              disabled={claimMutation.isPending}
              className="w-full bg-gradient-to-r from-neon-pink to-neon-purple hover:opacity-90"
              size="lg"
            >
              {claimMutation.isPending ? 'Claiming...' : 'Claim Reward'}
            </Button>
          ) : (
            <div className="text-center p-4 rounded-lg bg-muted/20 text-muted-foreground">
              No reward available
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
