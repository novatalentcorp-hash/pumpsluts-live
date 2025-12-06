import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { 
    Wallet, 
    TrendingUp, 
    Gift, 
    Trophy, 
    ArrowLeft,
    ExternalLink,
    Filter,
    Sparkles
  } from "lucide-react";
import { Link, useLocation } from "wouter";
import { APP_LOGO } from "@/const";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { openAuthDialog } from "@/lib/openAuthDialog";

const TRANSACTION_TYPES = {
  purchase: { label: 'Purchase', color: 'text-green-500', icon: '💳' },
  unlock: { label: 'Unlock', color: 'text-blue-500', icon: '🔓' },
  loot_box: { label: 'Loot Box', color: 'text-purple-500', icon: '🎁' },
  tip: { label: 'Tip', color: 'text-pink-500', icon: '💝' },
  referral: { label: 'Referral', color: 'text-yellow-500', icon: '🎯' },
  daily: { label: 'Daily Bonus', color: 'text-cyan-500', icon: '⭐' },
};

export default function Profile() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [filterType, setFilterType] = useState<string>('all');

  const { data: credits } = trpc.credits.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: wallet } = trpc.credits.getWallet.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: xp } = trpc.xp.getMyXP.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: transactions } = trpc.credits.getTransactionHistory.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: referralStats } = trpc.referrals.getMyStats.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: nfts } = trpc.lootbox.getMyBoxes.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-pink"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="glass p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Login Required</h2>
          <p className="text-muted-foreground mb-6">
            Please login to view your profile.
          </p>
            <Button onClick={() => openAuthDialog()} className="neon-glow-pink">
            Login
          </Button>
        </Card>
      </div>
    );
  }

  const filteredTransactions = transactions?.filter(tx => 
    filterType === 'all' || tx.type === filterType
  ) || [];

  const openedNFTs = nfts?.filter(box => box.isOpened) || [];
  const rarityBreakdown = openedNFTs.reduce((acc, box) => {
    try {
      const contents = JSON.parse(box.contents || '{}');
      const rarity = contents.rarity || 'common';
      acc[rarity] = (acc[rarity] || 0) + 1;
    } catch {}
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer hover-lift">
                <img src={APP_LOGO} alt="PumpSluts" className="w-12 h-12 neon-glow-pink rounded-lg" />
                <h1 className="text-2xl font-bold text-gradient">PUMPSLUTS.LIVE</h1>
              </div>
            </Link>

            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Profile Content */}
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="mb-8">
            <h1 className="text-4xl font-black mb-2">My Profile</h1>
            <p className="text-muted-foreground">
              {user?.name || user?.email || 'Anonymous User'}
            </p>
          </div>

          {/* Stats Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <Card className="glass p-6">
              <div className="flex items-center gap-3 mb-2">
                <Wallet className="w-5 h-5 text-neon-pink" />
                <span className="text-sm text-muted-foreground">Credits</span>
              </div>
              <p className="text-3xl font-black text-neon-pink">
                {credits?.balance || 0}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Total earned: {credits?.totalEarned || 0}
              </p>
            </Card>
              <Card className="glass p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Sparkles className="w-5 h-5 text-neon-cyan" />
                  <span className="text-sm text-muted-foreground">$SLUTS Balance</span>
                </div>
                <p className="text-3xl font-black text-neon-cyan">
                  {wallet?.tokens?.slutsBalance?.toLocaleString() || "0"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Staked: {wallet?.tokens?.stakedBalance?.toLocaleString() || "0"}
                </p>
                {wallet?.tierLabel && (
                  <p className="text-[11px] text-neon-pink font-semibold mt-1">
                    {wallet.tierLabel}
                  </p>
                )}
              </Card>

            <Card className="glass p-6">
              <div className="flex items-center gap-3 mb-2">
                <Trophy className="w-5 h-5 text-neon-cyan" />
                <span className="text-sm text-muted-foreground">XP Level</span>
              </div>
              <p className="text-3xl font-black text-neon-cyan">
                {xp?.level || 1}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {xp?.totalXP || 0} XP
              </p>
            </Card>

            <Card className="glass p-6">
              <div className="flex items-center gap-3 mb-2">
                <Gift className="w-5 h-5 text-purple-500" />
                <span className="text-sm text-muted-foreground">NFTs</span>
              </div>
              <p className="text-3xl font-black text-purple-500">
                {openedNFTs.length}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {rarityBreakdown.legendary || 0} legendary
              </p>
            </Card>

            <Card className="glass p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <span className="text-sm text-muted-foreground">Referrals</span>
              </div>
              <p className="text-3xl font-black text-green-500">
                {referralStats?.totalReferrals || 0}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {referralStats?.totalRewards || 0} credits earned
              </p>
            </Card>
          </div>

          {/* Transaction History */}
          <Card className="glass p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Transaction History</h2>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="purchase">Purchases</SelectItem>
                    <SelectItem value="unlock">Unlocks</SelectItem>
                    <SelectItem value="loot_box">Loot Boxes</SelectItem>
                    <SelectItem value="tip">Tips</SelectItem>
                    <SelectItem value="referral">Referrals</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No transactions yet</p>
                <Link href="/">
                  <Button className="neon-glow-pink">
                    Start Exploring
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTransactions.map((tx) => {
                  const txType = TRANSACTION_TYPES[tx.type as keyof typeof TRANSACTION_TYPES] || TRANSACTION_TYPES.purchase;
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-4 rounded-lg glass border border-border/50 hover:border-border transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-2xl">{txType.icon}</span>
                        <div>
                          <p className="font-semibold">{txType.label}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(tx.createdAt).toLocaleDateString()} at{' '}
                            {new Date(tx.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${txType.color}`}>
                          {tx.amount > 0 ? '+' : ''}{tx.amount} credits
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tx.paymentMethod || 'credits'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            <Link href="/collection">
              <Card className="glass p-6 hover:border-neon-pink cursor-pointer transition-colors">
                <Gift className="w-8 h-8 text-purple-500 mb-3" />
                <h3 className="font-bold mb-2">My NFT Collection</h3>
                <p className="text-sm text-muted-foreground">
                  View all your collected NFTs
                </p>
              </Card>
            </Link>

            <Link href="/referrals">
              <Card className="glass p-6 hover:border-neon-cyan cursor-pointer transition-colors">
                <TrendingUp className="w-8 h-8 text-green-500 mb-3" />
                <h3 className="font-bold mb-2">Referral Program</h3>
                <p className="text-sm text-muted-foreground">
                  Earn credits by inviting friends
                </p>
              </Card>
            </Link>

            <Link href="/leaderboard">
              <Card className="glass p-6 hover:border-neon-pink cursor-pointer transition-colors">
                <Trophy className="w-8 h-8 text-yellow-500 mb-3" />
                <h3 className="font-bold mb-2">Leaderboard</h3>
                <p className="text-sm text-muted-foreground">
                  See how you rank against others
                </p>
              </Card>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
