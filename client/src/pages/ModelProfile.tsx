import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { APP_LOGO, getLoginUrl } from "@/const";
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

export default function ModelProfile() {
  const { slug } = useParams<{ slug: string }>();
  const { user, isAuthenticated } = useAuth();
  const { theme } = useTheme();
  
  const { data: model, isLoading } = trpc.models.getBySlug.useQuery({ slug: slug! });
  const { data: credits } = trpc.credits.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: unlocks } = trpc.unlocks.getMyUnlocks.useQuery(
    { modelId: model?.id },
    { enabled: isAuthenticated && !!model }
  );

  const incrementViews = trpc.models.incrementViews.useMutation();
  const unlockSocial = trpc.unlocks.unlockSocial.useMutation({
    onSuccess: () => {
      toast.success("🎉 Social media unlocked!");
      trpcUtils.unlocks.getMyUnlocks.invalidate();
      trpcUtils.credits.getBalance.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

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

  const socialLinks = model.socialLinks ? JSON.parse(model.socialLinks) : {};
  const unlockedKeys = new Set(unlocks?.map(u => u.unlockKey) || []);

  const handleUnlock = async (socialKey: string, cost: number) => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    if ((credits?.balance || 0) < cost) {
      toast.error("Insufficient credits!");
      return;
    }

    unlockSocial.mutate({
      modelId: model.id,
      socialKey,
      cost,
    });
  };

  const getSocialIcon = (key: string) => {
    switch (key.toLowerCase()) {
      case "instagram": return <Instagram className="w-5 h-5" />;
      case "twitter": return <Twitter className="w-5 h-5" />;
      case "tiktok": return <Youtube className="w-5 h-5" />;
      case "youtube": return <Youtube className="w-5 h-5" />;
      default: return <ExternalLink className="w-5 h-5" />;
    }
  };

  const getTierColor = (tier: number) => {
    if (tier === 1) return "text-green-400 border-green-400";
    if (tier === 2) return "text-blue-400 border-blue-400";
    if (tier === 3) return "text-purple-400 border-purple-400";
    if (tier === 4) return "text-pink-400 border-pink-400";
    return "text-yellow-400 border-yellow-400";
  };

  const getTierCost = (tier: number) => {
    const costs = [0, 0, 50, 150, 300, 500];
    return costs[tier] || 0;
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

              <div className="grid grid-cols-3 gap-4 mb-6">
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

      {/* Social Media Unlocks */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="mb-8">
            <h2 className="text-3xl font-black mb-2 text-gradient">
              🔓 Unlock Social Media
            </h2>
            <p className="text-muted-foreground">
              Spend credits to reveal exclusive social media links tier by tier
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(socialLinks).map(([key, data]: [string, any]) => {
              const isUnlocked = data.unlocked || unlockedKeys.has(key);
              const cost = getTierCost(data.tier);
              const tierColor = getTierColor(data.tier);

              return (
                <Card 
                  key={key}
                  className={`glass p-6 hover-lift ${isUnlocked ? 'border-green-500/50' : ''}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-lg ${isUnlocked ? 'bg-green-500/20' : 'bg-muted'}`}>
                        {getSocialIcon(key)}
                      </div>
                      <div>
                        <h3 className="font-bold capitalize">{key}</h3>
                        <p className={`text-xs px-2 py-1 rounded-full border inline-block ${tierColor}`}>
                          Tier {data.tier}
                        </p>
                      </div>
                    </div>
                    {isUnlocked ? (
                      <Unlock className="w-5 h-5 text-green-500" />
                    ) : (
                      <Lock className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>

                  {isUnlocked ? (
                    <a 
                      href={data.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <Button className="w-full neon-glow-cyan">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Visit {key}
                      </Button>
                    </a>
                  ) : (
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => handleUnlock(key, cost)}
                      disabled={unlockSocial.isPending}
                    >
                      {unlockSocial.isPending ? (
                        "Unlocking..."
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Unlock for {cost} Credits
                        </>
                      )}
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Donation Section */}
      <section className="py-12 px-4 bg-gradient-neon">
        <div className="container mx-auto max-w-4xl">
          <Card className="glass p-8">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-black mb-2">
                💰 Support {model.name}
              </h2>
              <p className="text-muted-foreground">
                Send donations directly to support your favorite model
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button className="neon-glow-pink" size="lg">
                <DollarSign className="w-5 h-5 mr-2" />
                Donate with Stripe
              </Button>
              <Button variant="outline" size="lg">
                <img src="/brand/coin_currency.png" className="w-5 h-5 mr-2" alt="Crypto" />
                Donate Crypto
              </Button>
            </div>

            <div className="mt-6 text-xs text-center text-muted-foreground">
              <p>Wallet addresses available after donation</p>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
