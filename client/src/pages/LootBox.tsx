import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { openAuthDialog } from "@/lib/openAuthDialog";
import { trpc } from "@/lib/trpc";
import { Sparkles, Zap, Crown, ArrowLeft, Gift } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { useSoundEffects } from "@/hooks/useSoundEffects";

export default function LootBox() {
  const { isAuthenticated } = useAuth();
  const { play, playSequence } = useSoundEffects();
  const { data: credits } = trpc.credits.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: wallet } = trpc.credits.getWallet.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const basicPrice = trpc.lootbox.getPrice.useQuery({ boxType: "basic" });
  const premiumPrice = trpc.lootbox.getPrice.useQuery({ boxType: "premium" });
  const legendaryPrice = trpc.lootbox.getPrice.useQuery({ boxType: "legendary" });

  const [isOpening, setIsOpening] = useState(false);
  const [rewards, setRewards] = useState<any>(null);
  const [showRewards, setShowRewards] = useState(false);

  const trpcUtils = trpc.useUtils();
  const purchaseLootBox = trpc.lootbox.purchase.useMutation();
  const openLootBox = trpc.lootbox.open.useMutation();

  const boxes = [
    {
      type: "basic" as const,
      name: "Basic Box",
      cost: 50,
      icon: Gift,
      color: "text-blue-400",
      glow: "neon-glow-cyan",
      description: "Common rewards, great for starting out",
      chances: "60% Common, 30% Rare, 9% Epic, 1% Legendary",
    },
    {
      type: "premium" as const,
      name: "Premium Box",
      cost: 150,
      icon: Sparkles,
      color: "text-purple-400",
      glow: "neon-glow-purple",
      description: "Better odds, higher rewards",
      chances: "40% Common, 35% Rare, 20% Epic, 5% Legendary",
    },
    {
      type: "legendary" as const,
      name: "Legendary Box",
      cost: 500,
      icon: Crown,
      color: "text-yellow-400",
      glow: "neon-glow-pink",
      description: "Best odds, maximum rewards",
      chances: "20% Common, 30% Rare, 35% Epic, 15% Legendary",
    },
  ];

  const creditsBalance = credits?.balance ?? 0;
  const slutsBalance = wallet?.tokens?.slutsBalance ?? 0;

  const handlePurchaseAndOpen = async (
    boxType: "basic" | "premium" | "legendary",
    priceCredits: number,
    priceSluts: number,
    currency: "credits" | "sluts"
  ) => {
      if (!isAuthenticated) {
        openAuthDialog();
        return;
      }

    const targetPrice = currency === "sluts" ? priceSluts : priceCredits;

    if (currency === "sluts") {
      if (slutsBalance < targetPrice) {
        toast.error("Insufficient $SLUTS!");
        return;
      }
    } else {
      if (creditsBalance < targetPrice) {
        toast.error("Insufficient credits!");
        return;
      }
    }

    try {
      setIsOpening(true);
      setShowRewards(false);
      setRewards(null);

      // Play purchase sound
      play('purchase');

      // Purchase the box
      const purchaseResult = await purchaseLootBox.mutateAsync({ boxType, currency });
      
      // Play spinning sound
      play('boxSpin');
      
      // Wait for animation (3 seconds)
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Play box open sound
      play('boxOpen');

      // Open the box
      const openResult = await openLootBox.mutateAsync({ boxId: purchaseResult.boxId as any });
      
      setRewards(openResult);
      setShowRewards(true);
      
      // Play reward sound based on highest rarity
      const rarities = openResult.rewards.map((r: any) => r.rarity);
      if (rarities.includes('legendary')) {
        play('rewardLegendary');
      } else if (rarities.includes('epic')) {
        play('rewardRare');
      } else {
        play('rewardCommon');
      }
      
      // Invalidate queries to update balances
      trpcUtils.credits.getBalance.invalidate();
        trpcUtils.xp.getMyXP.invalidate();
        trpcUtils.credits.getWallet.invalidate();

      toast.success("🎉 Loot box opened!");
    } catch (error: any) {
      play('error');
      toast.error(error.message || "Failed to open loot box");
    } finally {
      setIsOpening(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "legendary": return "text-yellow-400 border-yellow-400 bg-yellow-400/10";
      case "epic": return "text-purple-400 border-purple-400 bg-purple-400/10";
      case "rare": return "text-blue-400 border-blue-400 bg-blue-400/10";
      default: return "text-gray-400 border-gray-400 bg-gray-400/10";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-cyberpunk">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            {isAuthenticated && (
              <div className="glass px-4 py-2 rounded-lg">
                <div className="text-xs text-muted-foreground">Credits</div>
                <div className="text-lg font-bold text-neon-cyan">{credits?.balance || 0}</div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Opening Animation Overlay */}
      {isOpening && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-lg">
          <div className="text-center">
            <div className="mb-8 animate-float">
              <img 
                src="/brand/lootbox_icon.png" 
                alt="Opening..." 
                className="w-48 h-48 mx-auto neon-glow-pink animate-spin"
                style={{ animationDuration: "2s" }}
              />
            </div>
            <h2 className="text-4xl font-black mb-4 text-gradient animate-pulse">
              Opening Loot Box...
            </h2>
            <p className="text-xl text-muted-foreground">
              Your rewards are being revealed! 🎁
            </p>
          </div>
        </div>
      )}

      {/* Rewards Reveal Modal */}
      {showRewards && rewards && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-lg p-4">
          <Card className="glass p-8 max-w-2xl w-full">
            <div className="text-center mb-6">
              <div className={`inline-block px-6 py-3 rounded-full border-2 mb-4 ${getRarityColor(rewards.rarity)}`}>
                <span className="text-2xl font-black uppercase">{rewards.rarity}</span>
              </div>
              <h2 className="text-4xl font-black mb-2 text-gradient">
                🎉 Congratulations!
              </h2>
              <p className="text-muted-foreground">You won amazing rewards!</p>
            </div>

            <div className="space-y-4 mb-6">
              {rewards.credits && (
                <div className="glass p-6 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <Zap className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="font-bold">Bonus Credits</div>
                      <div className="text-sm text-muted-foreground">Added to your balance</div>
                    </div>
                  </div>
                  <div className="text-3xl font-black text-neon-cyan">
                    +{rewards.credits}
                  </div>
                </div>
              )}

              {rewards.imageUnlock && (
                <div className="glass p-6 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-secondary" />
                    </div>
                    <div>
                      <div className="font-bold">Image Unlock</div>
                      <div className="text-sm text-muted-foreground">Exclusive model photo</div>
                    </div>
                  </div>
                  <div className="text-3xl font-black text-neon-pink">
                    #{rewards.imageUnlock}
                  </div>
                </div>
              )}

              <div className="glass p-4 rounded-lg text-center">
                <div className="text-sm text-muted-foreground mb-1">XP Earned</div>
                <div className="text-2xl font-black text-neon-purple">+10 XP</div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button 
                className="flex-1 neon-glow-pink"
                onClick={() => {
                  setShowRewards(false);
                  setRewards(null);
                }}
              >
                Open Another Box
              </Button>
              <Link href="/">
                <Button variant="outline" className="flex-1">
                  Back to Home
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <section className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-7xl font-black mb-4 text-gradient">
              🎁 Loot Boxes
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Open loot boxes to win credits, exclusive content, and rare rewards. 
              The higher the tier, the better your chances!
            </p>
          </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {boxes.map((box) => {
                const Icon = box.icon;
                const pricing =
                  box.type === "basic"
                    ? basicPrice.data
                    : box.type === "premium"
                    ? premiumPrice.data
                    : legendaryPrice.data;
                const currentPrice = pricing?.currentPrice ?? box.cost;
                const slutsPrice = pricing?.slutsPrice ?? currentPrice;
                const nextPrice = pricing?.nextPrice;
                const canAffordCredits = creditsBalance >= currentPrice;
                const canAffordSluts = slutsBalance >= slutsPrice;
  
                return (
                  <Card 
                    key={box.type}
                    className={`glass p-6 hover-lift`}
                  >
                    <div className="text-center mb-6">
                      <div className={`inline-block p-6 rounded-2xl bg-gradient-neon mb-4 ${box.glow}`}>
                        <Icon className={`w-16 h-16 ${box.color}`} />
                      </div>
                      <h3 className="text-2xl font-black mb-2">{box.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{box.description}</p>
                      <div className="text-3xl font-black text-neon-cyan">
                        {currentPrice} Credits
                      </div>
                      <div className="text-sm text-neon-pink">
                        {slutsPrice} $SLUTS with whale discount
                      </div>
                      {nextPrice && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Next price: {nextPrice} credits
                        </div>
                      )}
                    </div>
  
                    <div className="glass p-4 rounded-lg mb-4">
                      <div className="text-xs text-muted-foreground mb-2 uppercase font-bold">
                        Drop Rates
                      </div>
                      <div className="text-xs">
                        {box.chances}
                      </div>
                    </div>
  
                    <div className="space-y-3">
                      <Button
                        className={`w-full ${box.glow}`}
                        size="lg"
                        onClick={() => handlePurchaseAndOpen(box.type, currentPrice, slutsPrice, "credits")}
                        disabled={!canAffordCredits || isOpening || purchaseLootBox.isPending}
                      >
                        {purchaseLootBox.isPending ? (
                          "Opening..."
                        ) : !canAffordCredits ? (
                          "Insufficient Credits"
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5 mr-2" />
                            Open with Credits
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full"
                        size="lg"
                        onClick={() => handlePurchaseAndOpen(box.type, currentPrice, slutsPrice, "sluts")}
                        disabled={!isAuthenticated || !canAffordSluts || isOpening || purchaseLootBox.isPending}
                      >
                        {purchaseLootBox.isPending ? (
                          "Processing..."
                        ) : !isAuthenticated ? (
                          "Login for $SLUTS"
                        ) : !canAffordSluts ? (
                          "Insufficient $SLUTS"
                        ) : (
                          <>
                            <Crown className="w-5 h-5 mr-2" />
                            Open with $SLUTS
                          </>
                        )}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>

          {/* Info Section */}
          <Card className="glass p-8">
            <h3 className="text-2xl font-black mb-4 text-center">How Loot Boxes Work</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold mb-2 text-neon-pink">🎲 Random Rewards</h4>
                <p className="text-sm text-muted-foreground">
                  Each box contains random rewards based on rarity. Higher tier boxes have better odds!
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-2 text-neon-cyan">💎 Exclusive Content</h4>
                <p className="text-sm text-muted-foreground">
                  Win exclusive model photos, bonus credits, and special unlocks!
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-2 text-neon-purple">⚡ Instant XP</h4>
                <p className="text-sm text-muted-foreground">
                  Every box opened earns you XP to level up and climb the leaderboard!
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-2 text-neon-pink">🏆 Rarity Tiers</h4>
                <p className="text-sm text-muted-foreground">
                  Common, Rare, Epic, and Legendary rewards with increasing value!
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
