import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Lock, Unlock, TrendingUp, Users, Clock, Sparkles, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { useAuth } from "@/_core/hooks/useAuth";
import { PriceHistoryChart } from "@/components/PriceHistoryChart";
import { openAuthDialog } from "@/lib/openAuthDialog";
import { getSlutsPrice } from "@shared/sluts";

interface BondingCurveUnlockProps {
  modelId: number;
  modelName: string;
  tier: "instagram" | "tiktok" | "chaturbate" | "onlyfans" | "fansly";
  handle: string;
  isUnlocked: boolean;
  sessionExpiresAt?: Date;
}

export function BondingCurveUnlock({
  modelId,
  modelName,
  tier,
  handle,
  isUnlocked: initialUnlocked,
  sessionExpiresAt: initialExpiry,
}: BondingCurveUnlockProps) {
    const { user, isAuthenticated } = useAuth();
  const { play } = useSoundEffects();
  const trpcUtils = trpc.useUtils();
  
    const [currency, setCurrency] = useState<"credits" | "sluts">("credits");
    const [isUnlocked, setIsUnlocked] = useState(initialUnlocked);
  const [sessionExpiresAt, setSessionExpiresAt] = useState(initialExpiry);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  
  // Fetch bonding curve data
    const { data: bondingData } = trpc.unlocks.getBondingCurvePrice.useQuery({
      modelId,
      tier,
    });
    
    // Fetch user currencies
    const { data: credits } = trpc.credits.getBalance.useQuery(undefined, {
      enabled: isAuthenticated,
    });
    const { data: wallet } = trpc.credits.getWallet.useQuery(undefined, {
      enabled: isAuthenticated,
    });

    const creditsBalance = credits?.balance ?? 0;
    const slutsBalance = wallet?.tokens?.slutsBalance ?? 0;
    const currentPrice = bondingData?.currentPrice ?? 0;
    const baseSlutsPrice = bondingData ? (bondingData as any).slutsPrice ?? getSlutsPrice(currentPrice, slutsBalance) : 0;
    const activePrice = currency === "sluts" ? baseSlutsPrice : currentPrice;
    const extendBasePrice = Math.floor(currentPrice * 0.5);
    const extendSlutsPrice = getSlutsPrice(extendBasePrice, slutsBalance);
    const activeExtendPrice = currency === "sluts" ? extendSlutsPrice : extendBasePrice;
    const canAfford = currency === "sluts" ? slutsBalance >= baseSlutsPrice : creditsBalance >= currentPrice;
    const canExtend = currency === "sluts" ? slutsBalance >= activeExtendPrice : creditsBalance >= extendBasePrice;
    const canUseSluts = slutsBalance > 0;

    useEffect(() => {
      if (!canUseSluts && currency === "sluts") {
        setCurrency("credits");
      }
    }, [canUseSluts, currency]);
  
  // Purchase unlock mutation
  const purchaseUnlock = trpc.unlocks.purchaseBondingCurveUnlock.useMutation({
    onSuccess: (data) => {
      play('unlock');
      toast.success(`🎉 ${tier.toUpperCase()} unlocked for 25 minutes!`);
      setIsUnlocked(true);
      setSessionExpiresAt(data.expiresAt);
      trpcUtils.unlocks.getBondingCurvePrice.invalidate();
      trpcUtils.credits.getBalance.invalidate();
        trpcUtils.credits.getWallet.invalidate();
    },
    onError: (error) => {
      play('error');
      toast.error(error.message);
    },
  });
  
  // Extend session mutation
  const extendSession = trpc.unlocks.extendSession.useMutation({
    onSuccess: (data) => {
      play('unlock');
      toast.success("⏰ Session extended for 25 minutes!");
      setSessionExpiresAt(data.expiresAt);
      trpcUtils.credits.getBalance.invalidate();
        trpcUtils.credits.getWallet.invalidate();
    },
    onError: (error) => {
      play('error');
      toast.error(error.message);
    },
  });
  
  // Countdown timer
  useEffect(() => {
    if (!sessionExpiresAt) return;
    
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const expiry = new Date(sessionExpiresAt).getTime();
      const remaining = Math.max(0, expiry - now);
      
      setTimeRemaining(remaining);
      
      if (remaining === 0) {
        setIsUnlocked(false);
        setSessionExpiresAt(undefined);
        toast.error(`⏰ ${tier.toUpperCase()} session expired!`);
        play('error');
      }
      
      // Warning at 5 minutes
      if (remaining > 0 && remaining <= 5 * 60 * 1000 && remaining > 5 * 60 * 1000 - 1000) {
        toast.warning(`⚠️ ${tier.toUpperCase()} expires in 5 minutes!`);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [sessionExpiresAt, tier, play]);
  
    const handlePurchase = () => {
      if (!isAuthenticated) {
        openAuthDialog();
        return;
      }
      if (!bondingData) return;
      
      if (currency === "sluts") {
        if (slutsBalance < baseSlutsPrice) {
          toast.error("Insufficient $SLUTS balance!");
          return;
        }
      } else {
        if (creditsBalance < currentPrice) {
          toast.error("Insufficient credits! Purchase more to unlock.");
          return;
        }
      }
      
      purchaseUnlock.mutate({
        modelId,
        tier,
        currency,
      });
    };
    
    const handleExtend = () => {
      if (!bondingData) return;
      
      if (currency === "sluts") {
        if (slutsBalance < activeExtendPrice) {
          toast.error("Insufficient $SLUTS to extend session!");
          return;
        }
      } else {
        if (creditsBalance < extendBasePrice) {
          toast.error("Insufficient credits to extend session!");
          return;
        }
      }
      
      extendSession.mutate({
        modelId,
        tier,
        currency,
      });
    };
  
  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  
  const getTierColor = () => {
    switch (tier) {
      case "instagram": return "text-pink-400 border-pink-400 bg-pink-500/10";
      case "tiktok": return "text-cyan-400 border-cyan-400 bg-cyan-500/10";
      case "chaturbate": return "text-orange-400 border-orange-400 bg-orange-500/10";
      case "onlyfans": return "text-blue-400 border-blue-400 bg-blue-500/10";
      case "fansly": return "text-purple-400 border-purple-400 bg-purple-500/10";
      default: return "text-gray-400 border-gray-400 bg-gray-500/10";
    }
  };
  
  const getTierIcon = () => {
    switch (tier) {
      case "instagram": return "📸";
      case "tiktok": return "🎵";
      case "chaturbate": return "🔞";
      case "onlyfans": return "💎";
      case "fansly": return "⭐";
      default: return "🔗";
    }
  };
  
  if (!bondingData) {
    return (
      <Card className="glass p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-muted rounded mb-4"></div>
          <div className="h-20 bg-muted rounded"></div>
        </div>
      </Card>
    );
  }
  
  const priceIncrease = bondingData.nextPrice - bondingData.currentPrice;
  const priceIncreasePercent = ((priceIncrease / bondingData.currentPrice) * 100).toFixed(0);
  const extendPrice = Math.floor(bondingData.currentPrice * 0.5);
  
  return (
    <Card className={`glass p-6 border-2 ${isUnlocked ? 'border-green-500/50' : 'border-border'} hover-lift`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`text-3xl`}>{getTierIcon()}</div>
          <div>
            <h3 className="font-bold text-lg capitalize">{tier}</h3>
            <p className={`text-xs px-2 py-1 rounded-full border inline-block ${getTierColor()}`}>
              {tier === "instagram" ? "Tier 1" : tier === "tiktok" ? "Tier 2" : tier === "chaturbate" ? "Tier 3" : tier === "onlyfans" ? "Tier 4" : "Tier 5"}
            </p>
          </div>
        </div>
        {isUnlocked ? (
          <Unlock className="w-6 h-6 text-green-500" />
        ) : (
          <Lock className="w-6 h-6 text-muted-foreground" />
        )}
      </div>
      
        {isAuthenticated && (
          <div className="mb-4 space-y-3">
            <div className="flex gap-2">
              <Button
                variant={currency === "credits" ? "default" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => setCurrency("credits")}
                disabled={purchaseUnlock.isPending || extendSession.isPending}
              >
                Credits
              </Button>
              <Button
                variant={currency === "sluts" ? "default" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => setCurrency("sluts")}
                disabled={!canUseSluts || purchaseUnlock.isPending || extendSession.isPending}
              >
                $SLUTS
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-muted/40 rounded-lg p-3">
                <p className="text-muted-foreground text-xs uppercase">Credits</p>
                <p className="font-bold text-lg">{creditsBalance.toLocaleString()}</p>
              </div>
              <div className="bg-muted/40 rounded-lg p-3">
                <p className="text-muted-foreground text-xs uppercase">$SLUTS</p>
                <p className="font-bold text-lg">{slutsBalance.toLocaleString()}</p>
                <p className="text-[11px] text-muted-foreground">{wallet?.tierLabel ?? "Rookie Tier"}</p>
              </div>
            </div>
          </div>
        )}
      
        {/* Unlocked State */}
      {isUnlocked && timeRemaining !== null ? (
        <div className="space-y-4">
          {/* Countdown Timer */}
          <div className="bg-gradient-neon p-4 rounded-lg text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-neon-cyan" />
              <span className="text-sm text-muted-foreground">Session Expires In</span>
            </div>
            <div className={`text-4xl font-black ${timeRemaining < 5 * 60 * 1000 ? 'text-red-500 animate-pulse' : 'text-neon-cyan'}`}>
              {formatTime(timeRemaining)}
            </div>
          </div>
          
          {/* Handle Display */}
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="text-xs text-muted-foreground mb-1 uppercase">Handle</div>
            <div className="flex items-center justify-between">
              <code className="text-lg font-mono text-neon-pink">@{handle}</code>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  navigator.clipboard.writeText(handle);
                  toast.success("Handle copied!");
                }}
              >
                Copy
              </Button>
            </div>
          </div>
          
          {/* Extend Session */}
          {timeRemaining < 10 * 60 * 1000 && (
            <div className="bg-yellow-500/10 border border-yellow-500/50 p-4 rounded-lg">
              <div className="flex items-start gap-3 mb-3">
                <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                <div>
                  <div className="font-bold text-yellow-500">Session Expiring Soon!</div>
                  <div className="text-sm text-muted-foreground">
                    Extend for 50% off current price
                  </div>
                </div>
              </div>
              <Button
                className="w-full neon-glow-yellow"
                onClick={handleExtend}
                  disabled={extendSession.isPending || (isAuthenticated && !canExtend)}
              >
                <Clock className="w-4 h-4 mr-2" />
                  Extend for {activeExtendPrice} {currency === "sluts" ? "$SLUTS" : "Credits"} (50% OFF)
              </Button>
            </div>
          )}
        </div>
      ) : (
        /* Locked State */
        <div className="space-y-4">
          {/* Bonding Curve Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted/50 p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-4 h-4 text-neon-cyan" />
                <span className="text-xs text-muted-foreground">Unlocks</span>
              </div>
              <div className="text-2xl font-bold text-neon-cyan">
                {bondingData.totalUnlocks}
              </div>
            </div>
            
            <div className="bg-muted/50 p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-neon-pink" />
                <span className="text-xs text-muted-foreground">Next Price</span>
              </div>
              <div className="text-2xl font-bold text-neon-pink">
                {bondingData.nextPrice}
              </div>
            </div>
          </div>
          
            {/* Current Price Display */}
            <div className="bg-gradient-neon p-6 rounded-lg text-center space-y-2">
              <div className="text-sm text-muted-foreground">CURRENT PRICE</div>
              <div className="text-5xl font-black text-neon-cyan">
                {activePrice}
                <span className="text-2xl ml-2">
                  {currency === "sluts" ? "$SLUTS" : "Credits"}
                </span>
              </div>
              {currency === "sluts" ? (
                <div className="text-sm text-neon-pink font-semibold">
                  Whale discount active ({wallet?.tierLabel ?? "Rookie Tier"})
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">
                  ≈ ${(bondingData.currentPrice / 100).toFixed(2)} USD
                </div>
              )}
            </div>
          
          {/* Price Increase Warning */}
          <div className="bg-red-500/10 border border-red-500/50 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-red-500 text-sm">
              <TrendingUp className="w-4 h-4" />
              <span>
                Price increases by <strong>{priceIncrease} credits (+{priceIncreasePercent}%)</strong> after next unlock
              </span>
            </div>
          </div>
          
          {/* Price History Chart */}
          <PriceHistoryChart
            basePrice={bondingData.basePrice}
            currentPrice={bondingData.currentPrice}
            nextPrice={bondingData.nextPrice}
            totalUnlocks={bondingData.totalUnlocks}
            multiplier={bondingData.multiplier}
            tier={tier}
          />
          
          {/* Social Proof */}
          <div className="text-center text-sm text-muted-foreground">
            <Users className="w-4 h-4 inline mr-1" />
            <strong className="text-neon-pink">{bondingData.totalUnlocks} users</strong> have unlocked {modelName}'s {tier}
          </div>
          
          {/* Purchase Button */}
          <Button
            className="w-full neon-glow-pink text-lg py-6"
            onClick={handlePurchase}
              disabled={purchaseUnlock.isPending || (isAuthenticated && !canAfford)}
          >
            {purchaseUnlock.isPending ? (
              "Unlocking..."
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                  Unlock for {activePrice} {currency === "sluts" ? "$SLUTS" : "Credits"} (25 min)
              </>
            )}
          </Button>
          
            {isAuthenticated && !canAfford && (
            <div className="text-center text-sm text-red-500">
                {currency === "sluts"
                  ? `Insufficient $SLUTS. You have ${slutsBalance.toLocaleString()}, need ${baseSlutsPrice.toLocaleString()}.`
                  : `Insufficient credits. You have ${creditsBalance.toLocaleString()}, need ${currentPrice.toLocaleString()}.`}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
