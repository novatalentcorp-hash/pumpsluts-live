import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Lock, Gift, Zap, ShieldCheck, Clock, Sparkles } from "lucide-react";
import { openAuthDialog } from "@/lib/openAuthDialog";
import { Link } from "wouter";

export default function Staking() {
  const { isAuthenticated, loading } = useAuth();
  const [amount, setAmount] = useState(1000);
  const utils = trpc.useUtils();

  const { data: wallet } = trpc.credits.getWallet.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: plans } = trpc.staking.getPlans.useQuery();
  const { data: stakes } = trpc.staking.getMyStakes.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createStake = trpc.staking.create.useMutation({
    onSuccess: async () => {
      toast.success("Stake locked! Enjoy boosted XP.");
      await utils.staking.getMyStakes.invalidate();
      await utils.credits.getWallet.invalidate();
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-t-2 border-neon-pink rounded-full"></div>
      </div>
    );
  }

  const slutsBalance = wallet?.tokens?.slutsBalance ?? 0;

  const handleStake = (durationDays: 30 | 60 | 90) => {
    if (!isAuthenticated) {
      openAuthDialog();
      return;
    }
    if (amount <= 0) {
      toast.error("Enter a positive amount");
      return;
    }
    if (slutsBalance < amount) {
      toast.error("Insufficient $SLUTS balance");
      return;
    }
    createStake.mutate({ amount, durationDays });
  };

  return (
    <div className="min-h-screen bg-gradient-cyberpunk pb-16">
      <nav className="sticky top-0 z-30 glass border-b border-border/40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm">
              ← Back
            </Button>
          </Link>
          <div className="text-right">
            <div className="text-xs text-muted-foreground">Available $SLUTS</div>
            <div className="text-2xl font-black text-neon-pink">{slutsBalance.toLocaleString()}</div>
            {wallet?.xpMultiplier && (
              <div className="text-xs text-neon-cyan">
                Active XP Multiplier: {wallet.xpMultiplier.toFixed(1)}x
              </div>
            )}
          </div>
        </div>
      </nav>

      <header className="container mx-auto px-4 pt-16 pb-10 text-center space-y-3">
        <h1 className="text-5xl md:text-6xl font-black text-gradient">💎 $SLUTS Staking Sanctum</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Lock your $SLUTS bags for boosted XP, guaranteed NFT airdrops, and early access to new models.
          Choose your ritual, set your amount, and let the dopamine drip.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-neon-pink" />
            <span className="text-sm text-muted-foreground">
              Longer locks = higher multipliers
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-neon-cyan" />
            <span className="text-sm text-muted-foreground">
              NFT airdrops for every stake
            </span>
          </div>
        </div>
      </header>

      <section className="container mx-auto px-4 grid lg:grid-cols-[350px,1fr] gap-8">
        <Card className="glass p-6 space-y-4">
          <div>
            <div className="text-sm text-muted-foreground mb-1">Stake Amount ($SLUTS)</div>
            <Input
              type="number"
              min={100}
              value={amount}
              onChange={e => setAmount(parseInt(e.target.value, 10))}
              className="text-lg font-semibold"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Minimum 100 $SLUTS. You have {slutsBalance.toLocaleString()}.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-neon-cyan" />
              Funds auto-return to your wallet at the end of each lock.
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Gift className="w-4 h-4 text-neon-pink" />
              Legendary NFT airdrops on 60d & 90d stakes.
            </div>
          </div>
        </Card>

        <div className="grid md:grid-cols-3 gap-4">
          {(plans || []).map(plan => (
            <Card key={plan.durationDays} className="glass p-6 flex flex-col justify-between border border-border/40">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase text-muted-foreground">Lock Duration</p>
                    <p className="text-3xl font-black text-gradient">{plan.durationDays} Days</p>
                  </div>
                  <Clock className="w-8 h-8 text-neon-cyan" />
                </div>
                <div>
                  <p className="text-xs uppercase text-muted-foreground">XP Multiplier</p>
                  <p className="text-2xl font-black text-neon-cyan">{plan.xpMultiplier}x</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-muted-foreground">Perks</p>
                  <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                    {plan.perks.map(perk => (
                      <li key={perk}>{perk}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <Button
                className="mt-4"
                disabled={createStake.isPending || !isAuthenticated || slutsBalance < amount}
                onClick={() => handleStake(plan.durationDays as 30 | 60 | 90)}
              >
                {createStake.isPending ? "Locking..." : `Stake ${amount.toLocaleString()} $SLUTS`}
              </Button>
            </Card>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 mt-12">
        <Card className="glass p-6">
          <div className="flex items-center gap-3 mb-4">
            <Zap className="w-6 h-6 text-neon-yellow" />
            <h2 className="text-2xl font-bold">Active Stakes</h2>
          </div>
          {(!stakes || stakes.length === 0) && (
            <p className="text-muted-foreground text-sm">
              You have no active locks. Stake $SLUTS to start earning multipliers.
            </p>
          )}
          <div className="space-y-3">
            {(stakes || []).map(stake => (
              <div key={stake.id} className="flex flex-col md:flex-row md:items-center md:justify-between glass p-4 rounded-lg border border-border/30">
                <div>
                  <p className="text-lg font-bold">{stake.amount.toLocaleString()} $SLUTS</p>
                  <p className="text-sm text-muted-foreground">
                    {stake.durationDays} days • Ends {new Date(stake.endsAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-sm text-neon-cyan font-semibold">
                  XP Boost: {(stake.xpMultiplier / 100).toFixed(1)}x
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
