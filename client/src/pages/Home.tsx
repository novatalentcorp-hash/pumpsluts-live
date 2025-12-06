import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { APP_LOGO } from "@/const";
import { useTheme } from "@/contexts/ThemeContext";
import { trpc } from "@/lib/trpc";
import { Sparkles, Zap, Trophy, Rocket, Palette, Lock, Star, Gift } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect, useRef } from "react";
import { CustomCursor } from "@/components/CustomCursor";
import { ParticleBackground } from "@/components/ParticleBackground";
import { ScrambleText } from "@/components/ScrambleText";
import { MorphingBlob } from "@/components/MorphingBlob";
import { TiltCard } from "@/components/TiltCard";
import { LiveTicker } from "@/components/LiveTicker";
import { NoiseTexture } from "@/components/NoiseTexture";
import { RippleEffect } from "@/components/RippleEffect";
import { BuyCreditsModal } from "@/components/BuyCreditsModal";
import { ActTitle } from "@/components/ActTitle";
import FloatingPills from "@/components/FloatingPills";
import { SoundControl } from "@/components/SoundControl";
import ModelSpotlight from "@/components/ModelSpotlight";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { ConnectWallet } from "@/components/ConnectWallet";
import Leaderboard from "@/components/Leaderboard";
import DailyRewardModal from "@/components/DailyRewardModal";
import KawaiiMascot from "@/components/KawaiiMascot";
import FloatingStickers from "@/components/FloatingStickers";
import ConfettiExplosion from "@/components/ConfettiExplosion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { openAuthDialog } from "@/lib/openAuthDialog";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { theme, setTheme } = useTheme();
  const { play } = useSoundEffects();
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
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Show daily reward modal on login
  useEffect(() => {
    if (isAuthenticated) {
      setShowDailyReward(true);
    }
  }, [isAuthenticated]);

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
  const act1Ref = useRef<HTMLDivElement>(null);
  const act2Ref = useRef<HTMLDivElement>(null);
  const act3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!act1Ref.current || !act2Ref.current || !act3Ref.current) return;

    // Act I parallax
    gsap.to(act1Ref.current, {
      scrollTrigger: {
        trigger: act1Ref.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
      y: 150,
      opacity: 0.7,
    });

    // Act II models stagger
    gsap.from(act2Ref.current.querySelectorAll('.model-card'), {
      scrollTrigger: {
        trigger: act2Ref.current,
        start: 'top 70%',
      },
      y: 100,
      opacity: 0,
      stagger: 0.15,
      duration: 0.9,
      ease: 'power3.out',
    });

    // Act III loot boxes reveal
    gsap.from(act3Ref.current.querySelectorAll('.loot-card'), {
      scrollTrigger: {
        trigger: act3Ref.current,
        start: 'top 70%',
      },
      scale: 0.8,
      opacity: 0,
      stagger: 0.2,
      duration: 0.8,
      ease: 'back.out(1.7)',
    });
  }, [models]);

  return (
    <div className="min-h-screen bg-gradient-cyberpunk relative overflow-x-hidden">
      <CustomCursor />
      <ParticleBackground />
      <FloatingPills />
      <NoiseTexture />
      <RippleEffect />
      <BuyCreditsModal open={showBuyCredits} onOpenChange={setShowBuyCredits} />
      <DailyRewardModal open={showDailyReward} onClose={() => setShowDailyReward(false)} />
      <FloatingStickers />
      <KawaiiMascot mood="happy" message="Welcome to PumpSluts! 🎀" />
      <ConfettiExplosion trigger={showConfetti} onComplete={() => setShowConfetti(false)} />
      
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
              {/* Sound Control */}
              <SoundControl />
              
              {/* Theme Switcher */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTheme(theme === 'cyberpunk' ? 'casino' : theme === 'casino' ? 'minimal' : 'cyberpunk')}
                className="hidden md:flex"
              >
                <Palette className="w-4 h-4 mr-2" />
                {theme === 'cyberpunk' ? 'Cyber' : theme === 'casino' ? 'Casino' : 'Minimal'}
              </Button>

              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <div className="hidden md:flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Credits:</span>
                    <span className="font-bold text-neon-pink">{credits?.balance || 0}</span>
                    <span className="text-muted-foreground">XP:</span>
                    <span className="font-bold text-neon-cyan">{xp?.totalXP || 0}</span>
                  </div>
              <Button 
                size="sm" 
                onClick={() => {
                  play('click');
                  setShowBuyCredits(true);
                }}
                className="neon-glow-pink"
              >
                <Zap className="w-4 h-4 mr-1" />
                💎 Buy Credits
              </Button>
                  <Link href="/leaderboard">
                    <Button variant="outline" size="sm">
                      <Trophy className="w-4 h-4 mr-1" />
                      Leaderboard
                    </Button>
                  </Link>
                  <Link href="/referrals">
                    <Button variant="outline" size="sm">
                      <Gift className="w-4 h-4 mr-1" />
                      Referrals
                    </Button>
                  </Link>
                  <Link href="/casino">
                    <Button variant="outline" size="sm" className="bg-gradient-to-r from-primary/20 to-accent/20">
                      🎰 Casino
                    </Button>
                  </Link>
                    <Link href="/stake">
                      <Button variant="outline" size="sm" className="border-neon-pink/40 text-neon-pink">
                        💎 Stake $SLUTS
                      </Button>
                    </Link>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <ConnectWallet />
                    <Button onClick={() => openAuthDialog()} variant="outline" size="sm">
                      <Rocket className="w-4 h-4 mr-2" />
                      Sign In
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <LiveTicker />

      {/* ========================================
          ACT I: DISCOVERY
          The Journey Begins - Enter the World
          ======================================== */}
      <section ref={act1Ref} className="pt-32 pb-20 px-4 relative min-h-screen flex items-center">
        <MorphingBlob />
        <div className="container mx-auto text-center relative z-10">
          <div className="mb-8 animate-float">
            <img 
              src="/brand/pill_logo_neon.png" 
              alt="Pill Logo" 
              className="w-40 h-40 mx-auto neon-glow-pink drop-shadow-2xl"
            />
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black mb-6 leading-tight">
            <ScrambleText text="PUMPSLUTS.LIVE 💊" className="text-gradient" />
          </h1>
          
          <p className="text-xl md:text-2xl text-foreground/80 mb-8 max-w-3xl mx-auto leading-relaxed">
            Welcome to the <span className="text-neon-pink font-bold">most immersive</span> live streaming experience.
            <br />
            <span className="text-neon-cyan font-bold">Discover</span> exclusive models. 
            <span className="text-neon-purple font-bold"> Unlock</span> premium content.
            <span className="text-gradient font-bold"> Dominate</span> the leaderboard. 💊
          </p>

          <div className="flex flex-wrap gap-4 justify-center mb-16 animate-slide-in">
            {isAuthenticated ? (
              <>
                <Link href="/lootbox">
                  <Button size="lg" className="neon-glow-pink text-xl px-10 py-7 hover-bounce">
                    <Sparkles className="w-6 h-6 mr-2" />
                    Open Loot Box
                  </Button>
                </Link>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="text-xl px-10 py-7 hover-bounce"
                  onClick={() => {
                    document.querySelector('#act-2')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <Star className="w-6 h-6 mr-2" />
                  Explore Models
                </Button>
              </>
            ) : (
                <Button 
                  size="lg" 
                  onClick={() => openAuthDialog()} 
                className="neon-glow-pink text-xl px-10 py-7 hover-bounce"
              >
                <Rocket className="w-6 h-6 mr-2" />
                Start Your Journey
              </Button>
            )}
          </div>

          {/* Live Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { label: 'Active Users', value: stats.users.toLocaleString(), icon: '👥', color: 'text-neon-cyan' },
              { label: 'Boxes Opened', value: stats.boxesOpened.toLocaleString(), icon: '📦', color: 'text-neon-purple' },
              { label: '$ Distributed', value: `$${stats.distributed.toLocaleString()}`, icon: '💰', color: 'text-neon-pink' },
            ].map((stat, i) => (
              <Card key={i} className="glass p-6 hover-glow animate-scale-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="text-4xl mb-2">{stat.icon}</div>
                <div className={`text-3xl font-black ${stat.color} mb-1`}>{stat.value}</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">{stat.label}</div>
              </Card>
            ))}
          </div>

          {/* Model Spotlight Carousel */}
          <ModelSpotlight />

          {/* Leaderboard Section */}
          <div className="mt-20">
            <Leaderboard />
          </div>
        </div>
      </section>

      {/* Act Title: Discovery → Connection */}
      <ActTitle 
        actNumber={2}
        title="Connection"
        subtitle="Meet the models who bring the energy. Every profile unlocks a new experience."
      />

      {/* ========================================
          ACT II: CONNECTION
          Meet the Models - Build Relationships
          ======================================== */}
      <section id="act-2" ref={act2Ref} className="py-20 px-4 relative">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <div className="inline-block px-6 py-3 bg-red-500/20 border-2 border-red-500 rounded-full mb-6 pulse-live">
              <span className="text-red-500 font-bold text-lg">🔴 {models?.length || 0} MODELS LIVE NOW</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-black mb-4 text-gradient">
              Your Favorite Models
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              <span className="text-neon-pink font-bold">Limited access.</span> Unlock exclusive content tier-by-tier.
            </p>
          </div>

          {modelsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <Card key={i} className="glass p-6 animate-pulse">
                  <div className="aspect-[3/4] bg-muted rounded-lg mb-4"></div>
                  <div className="h-6 bg-muted rounded mb-2"></div>
                  <div className="h-4 bg-muted rounded w-2/3"></div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {models?.map((model, index) => (
                <Link key={model.id} href={`/model/${model.slug}`}>
                  <TiltCard className="model-card">
                    <Card 
                      className="glass p-0 overflow-hidden hover-lift cursor-pointer group relative"
                    >
                      {/* Scarcity Badge */}
                      <div className="absolute top-3 left-3 z-10 px-3 py-1.5 bg-yellow-500/95 rounded-lg text-sm font-bold text-black shadow-lg">
                        ⚡ {Math.floor(Math.random() * 50) + 10} UNLOCKED
                      </div>
                      
                      {/* Model Image */}
                      <div className="relative aspect-[3/4] bg-gradient-neon overflow-hidden">
                        {model.profileImage ? (
                          <img 
                            src={model.profileImage} 
                            alt={model.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-6xl">
                            {model.emoji || '💎'}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                        
                        {/* Watching Counter */}
                        <div className="absolute bottom-3 right-3 px-3 py-1.5 bg-black/70 backdrop-blur-sm rounded-lg text-sm">
                          <span className="text-red-500">👀</span>
                          <span className="ml-1 font-bold">{Math.floor(Math.random() * 200) + 50} watching</span>
                        </div>
                      </div>

                      {/* Model Info */}
                      <div className="p-5">
                        <h3 className="text-2xl font-bold mb-2 text-gradient group-hover:text-neon-pink transition-colors">
                          {model.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {model.bio || 'Exclusive content waiting to be unlocked...'}
                        </p>
                        
                        {/* Progress Bar */}
                        <div className="mb-3">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Unlock Progress</span>
                            <span className="text-neon-pink font-bold">{Math.floor(Math.random() * 40) + 20}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-pill animate-shimmer"
                              style={{ width: `${Math.floor(Math.random() * 40) + 20}%` }}
                            ></div>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {Math.floor(Math.random() * 3) + 1} unlocks away from exclusive content
                          </p>
                        </div>

                        <Button className="w-full neon-glow-pink hover-bounce">
                          <Lock className="w-4 h-4 mr-2" />
                          Unlock Profile
                        </Button>
                      </div>
                    </Card>
                  </TiltCard>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Act Title: Connection → Unlock */}
      <ActTitle 
        actNumber={3}
        title="Unlock"
        subtitle="Open loot boxes. Discover rare rewards. Claim your place at the top."
      />

      {/* ========================================
          ACT III: UNLOCK
          Loot Boxes & Premium Content
          ======================================== */}
      <section id="act-3" ref={act3Ref} className="py-20 px-4 relative">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-5xl md:text-7xl font-black mb-4 text-gradient">
              Unlock the Experience
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Every loot box contains <span className="text-neon-pink font-bold">exclusive rewards</span>, 
              from premium content to direct model access.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { 
                title: 'Bronze Box', 
                price: 50, 
                icon: '📦', 
                color: 'from-amber-600 to-amber-800',
                rewards: ['1-3 Unlocks', 'Basic Content', '+10 XP']
              },
              { 
                title: 'Silver Box', 
                price: 150, 
                icon: '💎', 
                color: 'from-gray-400 to-gray-600',
                rewards: ['3-5 Unlocks', 'Premium Content', '+30 XP', 'Rare Items']
              },
              { 
                title: 'Gold Box', 
                price: 300, 
                icon: '👑', 
                color: 'from-yellow-400 to-yellow-600',
                rewards: ['5-10 Unlocks', 'Exclusive Content', '+100 XP', 'Legendary Items', 'VIP Access']
              },
            ].map((box, i) => (
              <Card key={i} className="loot-card glass p-8 hover-glow relative overflow-hidden group">
                <div className={`absolute inset-0 bg-gradient-to-br ${box.color} opacity-10 group-hover:opacity-20 transition-opacity`}></div>
                <div className="relative z-10">
                  <div className="text-6xl mb-4 animate-float">{box.icon}</div>
                  <h3 className="text-3xl font-black mb-2 text-gradient">{box.title}</h3>
                  <div className="text-4xl font-black text-neon-pink mb-6">{box.price} Credits</div>
                  
                  <div className="space-y-2 mb-6">
                    {box.rewards.map((reward, j) => (
                      <div key={j} className="flex items-center gap-2 text-sm">
                        <Sparkles className="w-4 h-4 text-neon-cyan" />
                        <span>{reward}</span>
                      </div>
                    ))}
                  </div>

                  <Link href="/lootbox">
                    <Button className="w-full neon-glow-pink hover-bounce text-lg py-6">
                      <Gift className="w-5 h-5 mr-2" />
                      Open Box
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>

          {/* Pump.fun Trading Board */}
          <div className="mt-20">
            <div className="text-center mb-8">
              <h3 className="text-3xl font-black text-gradient mb-2">📊 Live Trading Board</h3>
              <p className="text-muted-foreground">Watch the action unfold in real-time</p>
            </div>
            <Card className="glass p-6 max-w-4xl mx-auto">
              <div className="relative pb-[56.25%] bg-black/50 rounded-lg overflow-hidden">
                <iframe
                  src="https://pump.fun/board"
                  className="absolute inset-0 w-full h-full"
                  title="Pump.fun Trading Board"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
                <div className="absolute top-2 right-2 px-2 py-1 bg-red-500 rounded text-xs font-bold pulse-live">
                  LIVE
                </div>
              </div>
            </Card>
          </div>

          {/* How It Works */}
          <div className="mt-20">
            <h3 className="text-4xl font-black text-center mb-12 text-gradient">How It Works</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { step: 1, title: 'Buy Credits', desc: 'Purchase credits with crypto or card', icon: '💳' },
                { step: 2, title: 'Open Loot Boxes', desc: 'Spin for unlocks and exclusive content', icon: '🎰' },
                { step: 3, title: 'Unlock Content', desc: 'Reveal social media links tier-by-tier', icon: '🔓' },
                { step: 4, title: 'Earn XP', desc: 'Level up and climb the leaderboard', icon: '🏆' },
              ].map((item) => (
                <Card key={item.step} className="glass p-6 text-center hover-glow">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-pill flex items-center justify-center text-3xl font-black text-white">
                    {item.step}
                  </div>
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h4 className="text-xl font-bold mb-2 text-gradient">{item.title}</h4>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border/50 mt-20">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p className="text-2xl font-black text-gradient mb-3">PUMPSLUTS.LIVE 💊</p>
          <p className="mb-2">© 2025 PUMPSLUTS.LIVE - All rights reserved</p>
          <p className="text-neon-pink font-semibold">Ethical. Women-owned. Liberal. 🔥</p>
          <p className="mt-3 text-xs">Gamified streaming • Loot boxes • Exclusive content</p>
        </div>
      </footer>
    </div>
  );
}
