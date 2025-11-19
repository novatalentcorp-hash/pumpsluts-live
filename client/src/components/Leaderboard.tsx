import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Award, Crown, Medal, TrendingUp, Users, Gem } from "lucide-react";
import { Link } from "wouter";

interface LeaderboardEntry {
  userId: number;
  userName: string;
  userAvatar?: string;
  rank: number;
  value: number;
  change?: number; // rank change from previous period
}

export default function Leaderboard() {
  const { data: xpLeaderboard, isLoading: xpLoading } = trpc.leaderboard.getXPLeaderboard.useQuery();
  const { data: referralLeaderboard, isLoading: referralLoading } = trpc.leaderboard.getReferralLeaderboard.useQuery();
  const { data: nftLeaderboard, isLoading: nftLoading } = trpc.leaderboard.getNFTLeaderboard.useQuery();

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-400 neon-glow-yellow" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className="text-muted-foreground font-bold">#{rank}</span>;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-500 to-amber-500 text-white";
    if (rank === 2) return "bg-gradient-to-r from-gray-400 to-gray-500 text-white";
    if (rank === 3) return "bg-gradient-to-r from-amber-600 to-orange-600 text-white";
    return "bg-muted/50";
  };

  const renderLeaderboardEntry = (entry: LeaderboardEntry, valueLabel: string) => (
    <div
      key={entry.userId}
      className={`flex items-center gap-4 p-4 rounded-lg transition-all hover-lift ${getRankBadge(entry.rank)}`}
    >
      <div className="flex items-center justify-center w-12">
        {getRankIcon(entry.rank)}
      </div>

      <div className="flex items-center gap-3 flex-1">
        {entry.userAvatar ? (
          <img
            src={entry.userAvatar}
            alt={entry.userName}
            className="w-10 h-10 rounded-full object-cover"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-pink to-neon-purple flex items-center justify-center text-white font-bold">
            {entry.userName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex-1">
          <p className="font-bold">{entry.userName}</p>
          <p className="text-sm text-muted-foreground">
            {entry.value.toLocaleString()} {valueLabel}
          </p>
        </div>
      </div>

      {entry.change !== undefined && entry.change !== 0 && (
        <div className={`flex items-center gap-1 text-sm font-semibold ${entry.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
          <TrendingUp className={`w-4 h-4 ${entry.change < 0 ? 'rotate-180' : ''}`} />
          {Math.abs(entry.change)}
        </div>
      )}
    </div>
  );

  return (
    <Card className="glass p-6">
      <div className="flex items-center gap-3 mb-6">
        <Award className="w-8 h-8 text-neon-pink neon-glow-pink" />
        <div>
          <h2 className="text-2xl font-black">Live Leaderboard</h2>
          <p className="text-sm text-muted-foreground">Top performers updated in real-time</p>
        </div>
      </div>

      <Tabs defaultValue="xp" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="xp" className="flex items-center gap-2">
            <Award className="w-4 h-4" />
            XP
          </TabsTrigger>
          <TabsTrigger value="referrals" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Referrals
          </TabsTrigger>
          <TabsTrigger value="nft" className="flex items-center gap-2">
            <Gem className="w-4 h-4" />
            NFT Value
          </TabsTrigger>
        </TabsList>

        <TabsContent value="xp" className="space-y-3">
          {xpLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : xpLeaderboard && xpLeaderboard.length > 0 ? (
            xpLeaderboard.map((entry) => renderLeaderboardEntry(entry, "XP"))
          ) : (
            <div className="text-center py-8 text-muted-foreground">No data yet</div>
          )}
        </TabsContent>

        <TabsContent value="referrals" className="space-y-3">
          {referralLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : referralLeaderboard && referralLeaderboard.length > 0 ? (
            referralLeaderboard.map((entry) => renderLeaderboardEntry(entry, "Referrals"))
          ) : (
            <div className="text-center py-8 text-muted-foreground">No data yet</div>
          )}
        </TabsContent>

        <TabsContent value="nft" className="space-y-3">
          {nftLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : nftLeaderboard && nftLeaderboard.length > 0 ? (
            nftLeaderboard.map((entry) => renderLeaderboardEntry(entry, "Credits"))
          ) : (
            <div className="text-center py-8 text-muted-foreground">No data yet</div>
          )}
        </TabsContent>
      </Tabs>

      <Link href="/leaderboard">
        <div className="mt-6 text-center">
          <button className="text-neon-cyan hover:underline text-sm font-semibold">
            View Full Leaderboard →
          </button>
        </div>
      </Link>
    </Card>
  );
}
