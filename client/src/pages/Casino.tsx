import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { Link } from "wouter";

export default function Casino() {
  const { user, isAuthenticated } = useAuth();
  const sounds = useSoundEffects();
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [betAmount, setBetAmount] = useState(10);
  const [coinChoice, setCoinChoice] = useState<"heads" | "tails">("heads");
  const [isPlaying, setIsPlaying] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);

  const { data: stats } = trpc.casino.getStats.useQuery();
  const { data: credits } = trpc.credits.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: betHistory } = trpc.casino.getBetHistory.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: leaderboard } = trpc.casino.getLeaderboard.useQuery();

  const coinFlipMutation = trpc.casino.playCoinFlip.useMutation();
  const diceMutation = trpc.casino.playDice.useMutation();
  const slotsMutation = trpc.casino.playSlots.useMutation();
  const utils = trpc.useUtils();

  const playCoinFlip = async () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    setIsPlaying(true);
    sounds.play("purchase");

    try {
      const result = await coinFlipMutation.mutateAsync({
        betAmount,
        choice: coinChoice,
      });

      setLastResult(result);

      if (result.result === "win") {
        sounds.play("unlock");
        toast.success(`🎉 You won ${result.payout} credits!`, {
          description: `The coin landed on ${result.gameData.coinResult}!`,
        });
      } else {
        sounds.play("error");
        toast.error(`😢 You lost! The coin landed on ${result.gameData.coinResult}`);
      }

      utils.credits.getBalance.invalidate();
      utils.casino.getBetHistory.invalidate();
      utils.casino.getStats.invalidate();
    } catch (error: any) {
      sounds.play("error");
      toast.error(error.message || "Failed to play");
    } finally {
      setIsPlaying(false);
    }
  };

  const playDice = async () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    setIsPlaying(true);
    sounds.play("purchase");

    try {
      const result = await diceMutation.mutateAsync({ betAmount });
      setLastResult(result);

      if (result.result === "win") {
        sounds.play("unlock");
        toast.success(`🎲 You rolled ${result.gameData.diceRoll}!`, {
          description: `You won ${result.payout} credits!`,
        });
      } else {
        sounds.play("error");
        toast.error(`🎲 You rolled ${result.gameData.diceRoll}`, {
          description: "You needed 51+ to win",
        });
      }

      utils.credits.getBalance.invalidate();
      utils.casino.getBetHistory.invalidate();
      utils.casino.getStats.invalidate();
    } catch (error: any) {
      sounds.play("error");
      toast.error(error.message || "Failed to play");
    } finally {
      setIsPlaying(false);
    }
  };

  const playSlots = async () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    setIsPlaying(true);
    sounds.play("purchase");

    try {
      const result = await slotsMutation.mutateAsync({ betAmount });
      setLastResult(result);

      if (result.result === "win") {
        sounds.play("unlock");
        toast.success(`🎰 ${result.gameData.reels.join(" ")}`, {
          description: `You won ${result.payout} credits!`,
        });
      } else {
        sounds.play("error");
        toast.error(`🎰 ${result.gameData.reels.join(" ")}`, {
          description: "No match, try again!",
        });
      }

      utils.credits.getBalance.invalidate();
      utils.casino.getBetHistory.invalidate();
      utils.casino.getStats.invalidate();
    } catch (error: any) {
      sounds.play("error");
      toast.error(error.message || "Failed to play");
    } finally {
      setIsPlaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background/95 to-primary/5">
      {/* Header */}
      <div className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/">
              <Button variant="outline" size="sm">← Back</Button>
            </Link>
            <h1 className="text-5xl font-bold mt-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              💊 PUMPSLUTS CASINO
            </h1>
            <p className="text-muted-foreground mt-2">
              Provably fair games with 75% house edge
            </p>
          </div>
          {isAuthenticated && (
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Your Balance</div>
              <div className="text-3xl font-bold text-primary">
                {credits?.balance || 0} 💎
              </div>
            </div>
          )}
        </div>

        {/* Casino Stats */}
        {stats && (
          <Card className="p-6 mb-8 bg-card/50 backdrop-blur border-primary/20">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Total Bets</div>
                <div className="text-2xl font-bold">{stats.totalBets.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Total Wagered</div>
                <div className="text-2xl font-bold">{stats.totalWagered.toLocaleString()} 💎</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Total Paid Out</div>
                <div className="text-2xl font-bold">{stats.totalPaidOut.toLocaleString()} 💎</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">House Profit</div>
                <div className="text-2xl font-bold text-green-500">
                  {stats.houseProfit.toLocaleString()} 💎
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Current Edge</div>
                <div className="text-2xl font-bold">{stats.currentEdge}%</div>
              </div>
            </div>
          </Card>
        )}

        {/* Bet Amount Selector */}
        <Card className="p-6 mb-8 bg-card/50 backdrop-blur border-primary/20">
          <div className="text-lg font-bold mb-4">Select Bet Amount</div>
          <div className="flex gap-2 flex-wrap">
            {[10, 25, 50, 100, 250, 500].map((amount) => (
              <Button
                key={amount}
                variant={betAmount === amount ? "default" : "outline"}
                onClick={() => setBetAmount(amount)}
              >
                {amount} 💎
              </Button>
            ))}
          </div>
        </Card>

        {/* Games Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Coin Flip */}
          <Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 backdrop-blur border-primary/30">
            <div className="text-center">
              <div className="text-6xl mb-4">🪙</div>
              <h3 className="text-2xl font-bold mb-2">Coin Flip</h3>
              <p className="text-sm text-muted-foreground mb-4">
                2x multiplier on win
              </p>
              <div className="flex gap-2 mb-4">
                <Button
                  variant={coinChoice === "heads" ? "default" : "outline"}
                  onClick={() => setCoinChoice("heads")}
                  className="flex-1"
                >
                  Heads
                </Button>
                <Button
                  variant={coinChoice === "tails" ? "default" : "outline"}
                  onClick={() => setCoinChoice("tails")}
                  className="flex-1"
                >
                  Tails
                </Button>
              </div>
              <Button
                onClick={playCoinFlip}
                disabled={isPlaying}
                className="w-full"
                size="lg"
              >
                {isPlaying ? "Flipping..." : `Flip for ${betAmount} 💎`}
              </Button>
            </div>
          </Card>

          {/* Dice Roll */}
          <Card className="p-6 bg-gradient-to-br from-accent/10 to-primary/10 backdrop-blur border-accent/30">
            <div className="text-center">
              <div className="text-6xl mb-4">🎲</div>
              <h3 className="text-2xl font-bold mb-2">Dice Roll</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Roll 51+ to win 1.8x
              </p>
              <Button
                onClick={playDice}
                disabled={isPlaying}
                className="w-full mt-12"
                size="lg"
              >
                {isPlaying ? "Rolling..." : `Roll for ${betAmount} 💎`}
              </Button>
            </div>
          </Card>

          {/* Slots */}
          <Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 backdrop-blur border-primary/30">
            <div className="text-center">
              <div className="text-6xl mb-4">🎰</div>
              <h3 className="text-2xl font-bold mb-2">Slots</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Match 2 for 1.5x, 3 for 5x
              </p>
              <Button
                onClick={playSlots}
                disabled={isPlaying}
                className="w-full mt-12"
                size="lg"
              >
                {isPlaying ? "Spinning..." : `Spin for ${betAmount} 💎`}
              </Button>
            </div>
          </Card>
        </div>

        {/* Leaderboard & History */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Leaderboard */}
          <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
            <h3 className="text-2xl font-bold mb-4">🏆 Biggest Wins</h3>
            <div className="space-y-2">
              {leaderboard?.map((entry, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-background/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                    </div>
                    <div>
                      <div className="font-bold">{entry.userName || "Anonymous"}</div>
                      <div className="text-sm text-muted-foreground capitalize">
                        {entry.gameType}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-green-500">
                      +{entry.payout} 💎
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {entry.multiplier / 100}x
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Bet History */}
          {isAuthenticated && (
            <Card className="p-6 bg-card/50 backdrop-blur border-primary/20">
              <h3 className="text-2xl font-bold mb-4">📜 Your Bet History</h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {betHistory?.map((bet) => (
                  <div
                    key={bet.id}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      bet.result === "win"
                        ? "bg-green-500/10 border border-green-500/20"
                        : "bg-red-500/10 border border-red-500/20"
                    }`}
                  >
                    <div>
                      <div className="font-bold capitalize">{bet.gameType}</div>
                      <div className="text-sm text-muted-foreground">
                        Bet: {bet.betAmount} 💎
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`font-bold ${
                          bet.result === "win" ? "text-green-500" : "text-red-500"
                        }`}
                      >
                        {bet.result === "win" ? `+${bet.payout}` : `-${bet.betAmount}`} 💎
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {bet.result === "win" ? `${bet.multiplier / 100}x` : "Loss"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
