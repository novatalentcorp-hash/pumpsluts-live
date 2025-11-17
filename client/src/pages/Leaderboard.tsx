import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Trophy, Medal, Crown, Zap, TrendingUp, Star, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { gsap } from "gsap";

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = trpc.xp.getLeaderboard.useQuery({ limit: 100 });
  const [filter, setFilter] = useState<"all" | "weekly">("all");

  useEffect(() => {
    if (leaderboard) {
      gsap.from(".leaderboard-row", {
        opacity: 0,
        y: 20,
        stagger: 0.05,
        duration: 0.5,
        ease: "power2.out",
      });
    }
  }, [leaderboard]);

  const getBadge = (rank: number) => {
    if (rank === 1) return { icon: Crown, color: "text-yellow-400", glow: "neon-glow-yellow" };
    if (rank === 2) return { icon: Medal, color: "text-gray-300", glow: "neon-glow-gray" };
    if (rank === 3) return { icon: Medal, color: "text-orange-400", glow: "neon-glow-orange" };
    return { icon: Trophy, color: "text-muted-foreground", glow: "" };
  };

  const getTierBadge = (xp: number) => {
    if (xp >= 10000) return { name: "Diamond", color: "text-cyan-400", bg: "bg-cyan-500/20" };
    if (xp >= 5000) return { name: "Gold", color: "text-yellow-400", bg: "bg-yellow-500/20" };
    if (xp >= 2000) return { name: "Silver", color: "text-gray-300", bg: "bg-gray-500/20" };
    return { name: "Bronze", color: "text-orange-400", bg: "bg-orange-500/20" };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-cyberpunk flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-16 h-16 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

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
            <h1 className="text-2xl font-black text-gradient">🏆 Leaderboard</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-6xl font-black mb-4 text-gradient">
              Top Players
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Compete for glory and exclusive rewards
            </p>

            {/* Filter Buttons */}
            <div className="flex justify-center gap-4">
              <Button
                variant={filter === "all" ? "default" : "outline"}
                onClick={() => setFilter("all")}
                className={filter === "all" ? "neon-glow-pink" : ""}
              >
                <Trophy className="w-4 h-4 mr-2" />
                All Time
              </Button>
              <Button
                variant={filter === "weekly" ? "default" : "outline"}
                onClick={() => setFilter("weekly")}
                className={filter === "weekly" ? "neon-glow-cyan" : ""}
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                This Week
              </Button>
            </div>
          </div>

          {/* Top 3 Podium */}
          {leaderboard && leaderboard.length >= 3 && (
            <div className="grid grid-cols-3 gap-4 mb-12">
              {/* 2nd Place */}
              <div className="pt-12">
                <Card className="glass p-6 text-center hover-lift">
                  <div className="relative mb-4">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-r from-gray-400 to-gray-600 mx-auto flex items-center justify-center text-4xl font-black">
                      2
                    </div>
                    <Medal className="absolute -top-2 -right-2 w-8 h-8 text-gray-300" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{leaderboard[1].userName}</h3>
                  <div className="text-2xl font-black text-gray-300 mb-2">
                    {leaderboard[1].totalXP.toLocaleString()} XP
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Level {leaderboard[1].level}
                  </div>
                </Card>
              </div>

              {/* 1st Place */}
              <div>
                <Card className="glass p-6 text-center hover-lift border-yellow-500/50">
                  <div className="relative mb-4">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 mx-auto flex items-center justify-center text-5xl font-black neon-glow-yellow">
                      1
                    </div>
                    <Crown className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 text-yellow-400 animate-pulse" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{leaderboard[0].userName}</h3>
                  <div className="text-3xl font-black text-yellow-400 mb-2">
                    {leaderboard[0].totalXP.toLocaleString()} XP
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Level {leaderboard[0].level}
                  </div>
                  <div className="mt-4">
                    <span className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-bold">
                      👑 CHAMPION
                    </span>
                  </div>
                </Card>
              </div>

              {/* 3rd Place */}
              <div className="pt-12">
                <Card className="glass p-6 text-center hover-lift">
                  <div className="relative mb-4">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-r from-orange-400 to-orange-600 mx-auto flex items-center justify-center text-4xl font-black">
                      3
                    </div>
                    <Medal className="absolute -top-2 -right-2 w-8 h-8 text-orange-400" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{leaderboard[2].userName}</h3>
                  <div className="text-2xl font-black text-orange-400 mb-2">
                    {leaderboard[2].totalXP.toLocaleString()} XP
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Level {leaderboard[2].level}
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* Full Leaderboard Table */}
          <Card className="glass overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left p-4 font-bold">Rank</th>
                    <th className="text-left p-4 font-bold">Player</th>
                    <th className="text-left p-4 font-bold">Level</th>
                    <th className="text-left p-4 font-bold">XP</th>
                    <th className="text-left p-4 font-bold">Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard?.map((player, index) => {
                    const badge = getBadge(index + 1);
                    const tier = getTierBadge(player.totalXP);
                    const BadgeIcon = badge.icon;

                    return (
                      <tr
                        key={player.userId}
                        className="leaderboard-row border-b border-border/30 hover:bg-muted/10 transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <BadgeIcon className={`w-5 h-5 ${badge.color} ${badge.glow}`} />
                            <span className="font-bold text-lg">#{index + 1}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-neon flex items-center justify-center font-bold">
                              {(player.userName || 'User').charAt(0).toUpperCase()}
                            </div>
                            <span className="font-bold">{player.userName || `User ${player.userId}`}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-neon-pink" />
                            <span className="font-bold">{player.level}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Zap className="w-4 h-4 text-neon-cyan" />
                            <span className="font-bold">{player.totalXP.toLocaleString()}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full ${tier.bg} ${tier.color} text-xs font-bold`}>
                            {tier.name}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Stats Footer */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="glass p-6 text-center">
              <Trophy className="w-12 h-12 mx-auto mb-3 text-neon-pink" />
              <div className="text-3xl font-black mb-2">{leaderboard?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Total Players</div>
            </Card>
            <Card className="glass p-6 text-center">
              <Zap className="w-12 h-12 mx-auto mb-3 text-neon-cyan" />
              <div className="text-3xl font-black mb-2">
                {leaderboard?.reduce((sum, p) => sum + p.totalXP, 0).toLocaleString() || 0}
              </div>
              <div className="text-sm text-muted-foreground">Total XP Earned</div>
            </Card>
            <Card className="glass p-6 text-center">
              <Star className="w-12 h-12 mx-auto mb-3 text-neon-purple" />
              <div className="text-3xl font-black mb-2">
                {Math.max(...(leaderboard?.map(p => p.level) || [0]))}
              </div>
              <div className="text-sm text-muted-foreground">Highest Level</div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
