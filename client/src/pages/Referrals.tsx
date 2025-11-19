import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, Check, Share2, Gift, Users, Trophy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { APP_TITLE } from '@/const';
import { Link } from 'wouter';
import { openAuthDialog } from '@/lib/openAuthDialog';

export default function Referrals() {
  const { user, isAuthenticated, loading } = useAuth();
  const { play } = useSoundEffects();
  const [copied, setCopied] = useState(false);

  const { data: myCode } = trpc.referrals.getMyCode.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: myReferrals } = trpc.referrals.getMyReferrals.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: topReferrers } = trpc.referrals.getTopReferrers.useQuery();

  const referralUrl = myCode?.code
    ? `${window.location.origin}?ref=${myCode.code}`
    : '';

  const copyToClipboard = () => {
    if (!referralUrl) return;
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    toast.success('Referral link copied!');
    play('notification');
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnTwitter = () => {
    const text = `Join me on ${APP_TITLE}! 💊✨ Use my referral link and we both get rewards!`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(referralUrl)}`;
    window.open(url, '_blank');
    play('click');
  };

  const shareOnTelegram = () => {
    const text = `Join me on ${APP_TITLE}! 💊✨`;
    const url = `https://t.me/share/url?url=${encodeURIComponent(referralUrl)}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    play('click');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-6xl">💊</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="glass p-8 max-w-md text-center">
          <div className="text-6xl mb-4">🎁</div>
          <h2 className="text-2xl font-bold mb-4">Referral Program</h2>
          <p className="text-muted-foreground mb-6">
            Login to get your unique referral link and start earning free loot boxes!
          </p>
            <Button className="hover-lift" onClick={() => openAuthDialog()}>
              Login to Continue
            </Button>
        </Card>
      </div>
    );
  }

  const completedReferrals = myReferrals?.filter((r: any) => r.status === 'completed' || r.status === 'rewarded') || [];
  const pendingReferrals = myReferrals?.filter((r: any) => r.status === 'pending') || [];

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <Link href="/">
          <Button variant="ghost" className="mb-4 hover-lift">
            ← Back to Home
          </Button>
        </Link>
        <h1 className="text-4xl md:text-6xl font-bold mb-4 gradient-text">
          🎁 Referral Program
        </h1>
        <p className="text-xl text-muted-foreground">
          Invite friends and earn free loot boxes! 💊✨
        </p>
      </div>

      <div className="max-w-6xl mx-auto grid gap-6 md:grid-cols-2">
        {/* Your Referral Link */}
        <Card className="glass p-6 hover-lift">
          <div className="flex items-center gap-3 mb-4">
            <Share2 className="w-6 h-6 text-neon-pink" />
            <h2 className="text-2xl font-bold">Your Referral Link</h2>
          </div>

          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={referralUrl}
                readOnly
                className="glass font-mono text-sm"
              />
              <Button
                onClick={copyToClipboard}
                className="hover-lift"
                variant={copied ? 'default' : 'outline'}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={shareOnTwitter}
                className="flex-1 hover-lift bg-[#1DA1F2]"
              >
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
                </svg>
                Twitter
              </Button>
              <Button
                onClick={shareOnTelegram}
                className="flex-1 hover-lift bg-[#0088cc]"
              >
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z" />
                </svg>
                Telegram
              </Button>
            </div>

            <div className="bg-gradient-to-r from-neon-pink/20 to-neon-purple/20 p-4 rounded-lg border border-neon-pink/30">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <Gift className="w-5 h-5 text-neon-pink" />
                How It Works
              </h3>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Share your unique referral link</li>
                <li>• When someone signs up and makes their first purchase</li>
                <li>• You get a FREE loot box! 🎁</li>
                <li>• Plus 50 XP for your leaderboard rank</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Your Stats */}
        <Card className="glass p-6 hover-lift">
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-6 h-6 text-neon-cyan" />
            <h2 className="text-2xl font-bold">Your Stats</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gradient-to-br from-neon-pink/20 to-transparent p-4 rounded-lg border border-neon-pink/30">
              <div className="text-3xl font-bold text-neon-pink">
                {myCode?.totalReferrals || 0}
              </div>
              <div className="text-sm text-muted-foreground">Total Referrals</div>
            </div>

            <div className="bg-gradient-to-br from-neon-cyan/20 to-transparent p-4 rounded-lg border border-neon-cyan/30">
              <div className="text-3xl font-bold text-neon-cyan">
                {myCode?.totalRewards || 0}
              </div>
              <div className="text-sm text-muted-foreground">Loot Boxes Earned</div>
            </div>

            <div className="bg-gradient-to-br from-yellow-500/20 to-transparent p-4 rounded-lg border border-yellow-500/30">
              <div className="text-3xl font-bold text-yellow-400">
                {completedReferrals.length}
              </div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </div>

            <div className="bg-gradient-to-br from-purple-500/20 to-transparent p-4 rounded-lg border border-purple-500/30">
              <div className="text-3xl font-bold text-purple-400">
                {pendingReferrals.length}
              </div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
          </div>

          {myCode?.code && (
            <div className="text-center p-4 bg-gradient-to-r from-neon-pink/10 to-neon-purple/10 rounded-lg border border-neon-pink/20">
              <div className="text-sm text-muted-foreground mb-1">Your Referral Code</div>
              <div className="text-3xl font-bold font-mono tracking-wider gradient-text">
                {myCode.code}
              </div>
            </div>
          )}
        </Card>

        {/* Your Referrals */}
        <Card className="glass p-6 md:col-span-2">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Users className="w-6 h-6 text-neon-purple" />
            Your Referrals
          </h2>

          {myReferrals && myReferrals.length > 0 ? (
            <div className="space-y-2">
              {myReferrals.map((ref: any) => (
                <div
                  key={ref.id}
                  className="flex items-center justify-between p-4 bg-background/50 rounded-lg border border-border/50 hover:border-neon-pink/50 transition-all"
                >
                  <div>
                    <div className="font-bold">{ref.refereeName || 'Anonymous'}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(ref.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {ref.status === 'completed' || ref.status === 'rewarded' ? (
                      <>
                        <div className="text-sm text-green-400">
                          ✓ Purchased {ref.purchaseAmount}💎
                        </div>
                        {ref.status === 'rewarded' && (
                          <div className="text-sm text-yellow-400">
                            🎁 Rewarded
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-sm text-yellow-400">
                        ⏳ Pending purchase
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No referrals yet. Share your link to get started!</p>
            </div>
          )}
        </Card>

        {/* Top Referrers Leaderboard */}
        <Card className="glass p-6 md:col-span-2">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-400" />
            Top Referrers
          </h2>

          {topReferrers && topReferrers.length > 0 ? (
            <div className="space-y-2">
              {topReferrers.map((ref: any, index: number) => (
                <div
                  key={ref.userId}
                  className="flex items-center justify-between p-4 bg-background/50 rounded-lg border border-border/50 hover:border-yellow-500/50 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold w-8 text-center">
                      {index === 0 && '🥇'}
                      {index === 1 && '🥈'}
                      {index === 2 && '🥉'}
                      {index > 2 && `#${index + 1}`}
                    </div>
                    <div>
                      <div className="font-bold">{ref.userName || 'Anonymous'}</div>
                      <div className="text-sm text-muted-foreground">
                        {ref.totalReferrals} referrals • {ref.totalRewards} rewards
                      </div>
                    </div>
                  </div>
                  {ref.userId === user?.id && (
                    <div className="text-sm font-bold text-neon-pink">
                      That's you! 🎉
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No referrers yet. Be the first!</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
