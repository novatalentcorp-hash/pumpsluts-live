import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { APP_LOGO, getLoginUrl } from "@/const";
import { useTheme } from "@/contexts/ThemeContext";
import { trpc } from "@/lib/trpc";
import { Sparkles, Zap, Trophy, Rocket, Palette } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect, useRef } from "react";
import { CustomCursor } from "@/components/CustomCursor";
import { ParticleBackground } from "@/components/ParticleBackground";
import { ScrambleText } from "@/components/ScrambleText";
import { MorphingBlob } from "@/components/MorphingBlob";
import { TiltCard } from "@/components/TiltCard";
import { InfiniteMarquee } from "@/components/InfiniteMarquee";
import { LiveTicker } from "@/components/LiveTicker";
import { GlitchText } from "@/components/GlitchText";
import { NoiseTexture } from "@/components/NoiseTexture";
import { RippleEffect } from "@/components/RippleEffect";
import { BuyCreditsModal } from "@/components/BuyCreditsModal";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { theme, setTheme } = useTheme();
  const { data: models, isLoading: modelsLoading } = trpc.models.list.useQuery();
  const { data: credits } = trpc.credits.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: xp } = trpc.xp.getMyXP.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const [stats, setStats] = useState({
    users: 1247,
    boxesOpened: 8934,
    distributed: 156789,
  });
  const [showBuyCredits, setShowBuyCredits] = useState(false);

  // Animate stats on mount
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        users: prev.users + Math.floor(Math.random() * 3),
        boxesOpened: prev.boxesOpened + Math.floor(Math.random() * 5),
        distributed: prev.distributed + Math.floor(Math.random() * 100),
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // GSAP scroll animations
  const heroRef = useRef<HTMLDivElement>(null);
  const modelsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!heroRef.current || !modelsRef.current) return;

    // Hero parallax
    gsap.to(heroRef.current, {
      scrollTrigger: {
        trigger: heroRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
      y: 200,
      opacity: 0.5,
    });

    // Models stagger reveal
    gsap.from(modelsRef.current.querySelectorAll('.model-card'), {
      scrollTrigger: {
        trigger: modelsRef.current,
        start: 'top 80%',
      },
      y: 100,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power3.out',
    });
  }, [models]);

  return (
    <div className="min-h-screen bg-gradient-cyberpunk relative overflow-x-hidden">
      <CustomCursor />
      <ParticleBackground />
      <NoiseTexture />
      <RippleEffect />
      <BuyCreditsModal open={showBuyCredits} onOpenChange={setShowBuyCredits} />
      {/* Navigation Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer hover-lift">
                <img src={APP_LOGO} alt="PumpSluts" className="w-12 h-12 neon-glow-pink rounded-lg" />
                <h1 className="text-2xl font-bold text-gradient">PUMPSLUTS.LIVE</h1>
              </div>
            </Link>

            <div className="flex items-center gap-4">
              {/* Theme Switcher */}
              <div className="flex gap-2 glass rounded-lg p-1">
                <Button
                  size="sm"
                  variant={theme === "cyberpunk" ? "default" : "ghost"}
                  onClick={() => setTheme("cyberpunk")}
                  className="text-xs"
                >
                  <Zap className="w-4 h-4 mr-1" />
                  Cyber
                </Button>
                <Button
                  size="sm"
                  variant={theme === "casino" ? "default" : "ghost"}
                  onClick={() => setTheme("casino")}
                  className="text-xs"
                >
                  <Trophy className="w-4 h-4 mr-1" />
                  Casino
                </Button>
                <Button
                  size="sm"
                  variant={theme === "minimal" ? "default" : "ghost"}
                  onClick={() => setTheme("minimal")}
                  className="text-xs"
                >
                  <Palette className="w-4 h-4 mr-1" />
                  Minimal
                </Button>
              </div>

              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <div className="glass px-4 py-2 rounded-lg cursor-pointer hover-lift" onClick={() => setShowBuyCredits(true)}>
                    <div className="text-xs text-muted-foreground">Credits</div>
                    <div className="text-lg font-bold text-neon-cyan">{credits?.balance || 0}</div>
                  </div>
                  <div className="glass px-4 py-2 rounded-lg">
                    <div className="text-xs text-muted-foreground">Level</div>
                    <div className="text-lg font-bold text-neon-pink">{xp?.level || 1}</div>
                  </div>
                  <Button onClick={() => setShowBuyCredits(true)} variant="default" size="sm" className="neon-glow-pink">
                    💎 Buy Credits
                  </Button>
                  <Link href="/leaderboard">
                    <Button variant="outline" size="sm">
                      <Trophy className="w-4 h-4 mr-1" />
                      Leaderboard
                    </Button>
                  </Link>
                </div>
              ) : (
                <Button onClick={() => window.location.href = getLoginUrl()} className="neon-glow-pink">
                  <Rocket className="w-4 h-4 mr-2" />
                  Launch App
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <LiveTicker />

      {/* Hero Section */}
      <section ref={heroRef} className="pt-32 pb-20 px-4 relative">
        <MorphingBlob />
        <div className="container mx-auto text-center relative z-10">
          <div className="mb-8 animate-float">
            <img 
              src="/brand/pill_logo_neon.png" 
              alt="Pill Logo" 
              className="w-32 h-32 mx-auto neon-glow-pink"
            />
          </div>
          

          
          <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight">
            <ScrambleText text="PUMPSLUTS.LIVE 💊" className="text-gradient" />
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
            <span className="text-neon-pink font-bold">Unlock exclusive access</span> to the hottest models. 
            <span className="text-neon-cyan font-bold">Every click reveals more.</span> 
            <span className="text-neon-purple font-bold">Don't miss out.</span> 💊
          </p>

          <div className="flex flex-wrap gap-4 justify-center mb-12 animate-slide-in">
            <Link href="/lootbox">
              <Button size="lg" className="neon-glow-pink text-lg px-8 py-6">
                <Sparkles className="w-5 h-5 mr-2" />
                Open Loot Box
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6">
              <Trophy className="w-5 h-5 mr-2" />
              View Leaderboard
            </Button>
          </div>


        </div>
      </section>

      {/* Featured Models - PRIMARY FOCUS */}
      <section ref={modelsRef} className="py-12 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-8">
            <div className="inline-block px-4 py-2 bg-red-500/20 border border-red-500 rounded-full mb-4 pulse-live">
              <span className="text-red-500 font-bold">🔥 {models?.length || 0} MODELS LIVE NOW</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black mb-3 text-gradient">
              Your Favorite Models
            </h2>
            <p className="text-lg text-muted-foreground">
              <span className="text-neon-pink">Limited access.</span> Unlock exclusive content before it's gone.
            </p>
          </div>

          {modelsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <Card key={i} className="glass p-6 animate-pulse">
                  <div className="aspect-square bg-muted rounded-lg mb-4"></div>
                  <div className="h-6 bg-muted rounded mb-2"></div>
                  <div className="h-4 bg-muted rounded w-2/3"></div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {models?.map((model, index) => (
                <Link key={model.id} href={`/model/${model.slug}`}>
                  <TiltCard className="model-card">
                    <Card 
                      className="glass p-0 overflow-hidden hover-lift cursor-pointer group relative"
                    >
                    {/* Scarcity Badge */}
                    <div className="absolute top-2 left-2 z-10 px-2 py-1 bg-yellow-500/90 rounded-md text-xs font-bold text-black">
                      ⚡ {Math.floor(Math.random() * 50) + 10} UNLOCKED
                    </div>
                    <div className="relative aspect-[3/4] bg-gradient-neon">
                      {model.profileImage ? (
                        <img 
                          src={model.profileImage} 
                          alt={model.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-6xl">
                          {model.emoji || "✨"}
                        </div>
                      )}
                      {model.isLive === 1 && (
                        <div className="absolute top-4 right-4 px-3 py-1 bg-red-500 rounded-full text-xs font-bold pulse-live">
                          🔴 LIVE
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="absolute bottom-4 left-4 right-4">
                          <Button className="w-full neon-glow-pink">
                            View Profile
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-bold">{model.name}</h3>
                        <span className="text-2xl">{model.emoji}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3 line-clamp-1">
                        {model.bio || "Exclusive content available"}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-neon-cyan">👀 {model.totalViews} watching</span>
                          <span className="px-2 py-1 bg-primary/20 text-primary rounded-full font-bold">
                            {model.tier}
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-1.5">
                          <div 
                            className="bg-gradient-to-r from-neon-pink to-neon-cyan h-1.5 rounded-full"
                            style={{ width: `${Math.floor(Math.random() * 40) + 60}%` }}
                          />
                        </div>
                        <p className="text-xs text-neon-pink font-bold">
                          🔥 {Math.floor(Math.random() * 20) + 5} unlocks away from exclusive content
                        </p>
                      </div>
                    </div>
                  </Card>
                  </TiltCard>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Live Stats */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="glass p-6 hover-lift text-center">
              <div className="text-4xl font-black text-neon-cyan mb-2">
                {stats.users.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider">
                Active Users
              </div>
            </Card>
            <Card className="glass p-6 hover-lift text-center">
              <div className="text-4xl font-black text-neon-pink mb-2">
                {stats.boxesOpened.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider">
                Content Unlocked
              </div>
            </Card>
            <Card className="glass p-6 hover-lift text-center">
              <div className="text-4xl font-black text-neon-purple mb-2">
                ${stats.distributed.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground uppercase tracking-wider">
                Paid to Models
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Pump.fun Live Board */}
      <section className="py-12 px-4 bg-gradient-neon">
        <div className="container mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-black mb-2">
              📊 Live Trading Board
            </h2>
            <p className="text-muted-foreground">Watch the action in real-time</p>
          </div>
          <div className="max-w-6xl mx-auto">
            <Card className="glass p-2 overflow-hidden">
              <div className="relative aspect-video bg-background rounded-lg overflow-hidden">
                <iframe
                  src="https://pump.fun/board"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Pump.fun Live"
                />
                <div className="absolute top-4 right-4 px-3 py-1 bg-red-500 rounded-full text-xs font-bold pulse-live">
                  🔴 LIVE
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <Card className="glass p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-3xl font-black text-primary">1</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Buy Credits</h3>
              <p className="text-sm text-muted-foreground">
                Purchase credits with crypto or card
              </p>
            </Card>

            <Card className="glass p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary/20 flex items-center justify-center">
                <span className="text-3xl font-black text-secondary">2</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Open Loot Boxes</h3>
              <p className="text-sm text-muted-foreground">
                Win exclusive content and rewards
              </p>
            </Card>

            <Card className="glass p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent/20 flex items-center justify-center">
                <span className="text-3xl font-black text-accent">3</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Unlock Content</h3>
              <p className="text-sm text-muted-foreground">
                Reveal social media links tier by tier
              </p>
            </Card>

            <Card className="glass p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-3xl font-black text-primary">4</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Earn XP</h3>
              <p className="text-sm text-muted-foreground">
                Level up and climb the leaderboard
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border/50">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p className="text-lg font-bold text-gradient mb-2">PUMPSLUTS.LIVE 💊</p>
          <p>© 2025 PUMPSLUTS.LIVE - All rights reserved</p>
          <p className="mt-2">Ethical. Women-owned. Liberal. 🔥</p>
          <p className="mt-2 text-xs">Gamified streaming • Loot boxes • Exclusive content</p>
        </div>
      </footer>
    </div>
  );
}
