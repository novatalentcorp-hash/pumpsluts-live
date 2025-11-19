import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CryptoWalletDonation } from "@/components/CryptoWalletDonation";
import { BondingCurveUnlock } from "@/components/BondingCurveUnlock";
import { APP_LOGO } from "@/const";
import { useTheme } from "@/contexts/ThemeContext";
import { trpc } from "@/lib/trpc";
import { 
  Lock, Unlock, ExternalLink, Heart, Share2, 
  Instagram, Twitter, Youtube, DollarSign,
  Sparkles, TrendingUp, Eye, ArrowLeft
} from "lucide-react";
import { useParams, Link } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { useSoundEffects } from "@/hooks/useSoundEffects";

export default function ModelProfile() {
  const { slug } = useParams<{ slug: string }>();
  const { user, isAuthenticated } = useAuth();
  const { theme } = useTheme();
  const { play } = useSoundEffects();
  
    const { data: model, isLoading } = trpc.models.getBySlug.useQuery({ slug: slug! });
    const { data: tokenStats } = trpc.models.tokenStats.useQuery(
      { modelId: model?.id ?? 0 },
      { enabled: Boolean(model) }
    );
  const { data: credits } = trpc.credits.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: activeSessions } = trpc.unlocks.getActiveUnlockSessions.useQuery(
    { modelId: model?.id! },
    { enabled: isAuthenticated && !!model }
  );

  const incrementViews = trpc.models.incrementViews.useMutation();
  const trpcUtils = trpc.useUtils();

  // Increment views on mount
  useState(() => {
    if (model?.id) {
      incrementViews.mutate({ modelId: model.id });
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-cyberpunk flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-16 h-16 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading model...</p>
        </div>
      </div>
    );
  }

  if (!model) {
    return (
      <div className="min-h-screen bg-gradient-cyberpunk flex items-center justify-center">
        <Card className="glass p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Model Not Found</h2>
          <p className="text-muted-foreground mb-6">The model you're looking for doesn't exist.</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

  // Check which tiers have active sessions
  const activeSessionMap = new Map(
    activeSessions?.map(s => [s.unlockType, s]) || []
  );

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

      {/* Hero Section */}
      <section className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Profile Image */}
            <div className="relative">
              <Card className="glass overflow-hidden">
                <div className="aspect-square bg-gradient-neon relative">
                  {model.profileImage ? (
                    <img 
                      src={model.profileImage} 
                      alt={model.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-9xl">
                      {model.emoji || "✨"}
                    </div>
                  )}
                  {model.isLive === 1 && (
                    <div className="absolute top-6 right-6 px-4 py-2 bg-red-500 rounded-full text-sm font-bold pulse-live">
                      🔴 LIVE NOW
                    </div>
                  )}
                </div>
              </Card>
            </div>

            {/* Profile Info */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-5xl font-black mb-2 text-gradient">
                    {model.name}
                  </h1>
                  <p className="text-xl text-muted-foreground mb-4">
                    @{model.displayName}
                  </p>
                </div>
                <span className="text-6xl">{model.emoji}</span>
              </div>

              <p className="text-lg mb-6">{model.bio}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="glass p-4 text-center">
                  <div className="text-2xl font-bold text-neon-cyan mb-1">
                    {model.totalViews}
                  </div>
                  <div className="text-xs text-muted-foreground uppercase">
                    Views
                  </div>
                </Card>
                <Card className="glass p-4 text-center">
                  <div className="text-2xl font-bold text-neon-pink mb-1">
                    {model.totalUnlocks}
                  </div>
                  <div className="text-xs text-muted-foreground uppercase">
                    Unlocks
                  </div>
                </Card>
                <Card className="glass p-4 text-center">
                  <div className="text-2xl font-bold text-neon-purple mb-1">
                    {model.tier}
                  </div>
                  <div className="text-xs text-muted-foreground uppercase">
                    Tier
                  </div>
                </Card>
                  {tokenStats && (
                    <Card className="glass p-4 text-center border border-neon-pink/40 relative overflow-hidden">
                      {tokenStats.isTopSlutsEarner && (
                        <div className="absolute top-3 right-3 text-[10px] px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-300 font-semibold">
                          🏆 Top $SLUTS Earner
                        </div>
                      )}
                      <div className="text-sm text-muted-foreground uppercase mb-1">
                        $SLUTS Treasury
                      </div>
                      <div className="text-2xl font-black text-neon-pink">
                        {tokenStats.slutsTreasury.toLocaleString()} 💲
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Lifetime: {tokenStats.slutsEarnings.toLocaleString()} 💲
                      </div>
                    </Card>
                  )}
              </div>

              <div className="flex gap-3">
                <Button className="flex-1 neon-glow-pink">
                  <Heart className="w-4 h-4 mr-2" />
                  Support
                </Button>
                <Button variant="outline">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bonding Curve Unlocks */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="mb-8">
            <h2 className="text-3xl font-black mb-2 text-gradient">
              💎 Progressive Social Media Unlocks
            </h2>
            <p className="text-muted-foreground">
              Unlock social media handles with dynamic bonding curve pricing. Prices increase as more users unlock!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Instagram */}
            {model.instagramHandle && (
              <BondingCurveUnlock
                modelId={model.id}
                modelName={model.name}
                tier="instagram"
                handle={model.instagramHandle}
                isUnlocked={activeSessionMap.has('instagram')}
                sessionExpiresAt={activeSessionMap.get('instagram')?.expiresAt}
              />
            )}

            {/* TikTok */}
            {model.tiktokHandle && (
              <BondingCurveUnlock
                modelId={model.id}
                modelName={model.name}
                tier="tiktok"
                handle={model.tiktokHandle}
                isUnlocked={activeSessionMap.has('tiktok')}
                sessionExpiresAt={activeSessionMap.get('tiktok')?.expiresAt}
              />
            )}

            {/* Chaturbate */}
            {model.chaturbateHandle && (
              <BondingCurveUnlock
                modelId={model.id}
                modelName={model.name}
                tier="chaturbate"
                handle={model.chaturbateHandle}
                isUnlocked={activeSessionMap.has('chaturbate')}
                sessionExpiresAt={activeSessionMap.get('chaturbate')?.expiresAt}
              />
            )}

            {/* OnlyFans */}
            {model.onlyfansHandle && (
              <BondingCurveUnlock
                modelId={model.id}
                modelName={model.name}
                tier="onlyfans"
                handle={model.onlyfansHandle}
                isUnlocked={activeSessionMap.has('onlyfans')}
                sessionExpiresAt={activeSessionMap.get('onlyfans')?.expiresAt}
              />
            )}

            {/* Fansly */}
            {model.fanslyHandle && (
              <BondingCurveUnlock
                modelId={model.id}
                modelName={model.name}
                tier="fansly"
                handle={model.fanslyHandle}
                isUnlocked={activeSessionMap.has('fansly')}
                sessionExpiresAt={activeSessionMap.get('fansly')?.expiresAt}
              />
            )}
          </div>
        </div>
      </section>

      {/* Donation Section */}
      <section className="py-12 px-4 bg-gradient-neon">
        <div className="container mx-auto max-w-4xl">
          <Card className="glass p-8">
            <CryptoWalletDonation modelName={model.name} />
          </Card>
        </div>
      </section>
    </div>
  );
}
