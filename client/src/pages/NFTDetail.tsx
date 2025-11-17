import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NFTShareCard } from "@/components/NFTShareCard";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link, useParams } from "wouter";
import { APP_LOGO } from "@/const";

const RARITY_COLORS = {
  common: 'from-gray-400 to-gray-600',
  rare: 'from-blue-400 to-blue-600',
  epic: 'from-purple-400 to-purple-600',
  legendary: 'from-yellow-400 to-orange-600',
};

const RARITY_EMOJI = {
  common: '⚪',
  rare: '🔵',
  epic: '🟣',
  legendary: '🟡',
};

export default function NFTDetail() {
  const params = useParams();
  const nftId = parseInt(params.id || '0', 10);
  const { isAuthenticated } = useAuth();

  const { data: lootBox, isLoading } = trpc.lootbox.getNFTById.useQuery(
    { nftId },
    { enabled: nftId > 0 }
  );

  // Parse contents from lootbox
  const nft = lootBox && lootBox.contents ? (() => {
    try {
      const contents = JSON.parse(lootBox.contents);
      return {
        id: lootBox.id,
        modelName: contents.modelName || 'Unknown Model',
        rarity: contents.rarity || 'common',
        imageUrl: contents.imageUrl,
        contentUrl: contents.contentUrl,
        createdAt: lootBox.createdAt,
      };
    } catch {
      return null;
    }
  })() : null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-pink"></div>
      </div>
    );
  }

  if (!nft) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="glass p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">NFT Not Found</h2>
          <p className="text-muted-foreground mb-6">
            This NFT doesn't exist or has been removed.
          </p>
          <Link href="/">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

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

            <div className="flex items-center gap-4">
              <Link href="/collection">
                <Button variant="outline" size="sm">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Collection
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link href="/">
                  <Button size="sm" className="neon-glow-pink">
                    Connect Wallet
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* NFT Detail */}
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <Link href="/collection">
            <Button variant="ghost" size="sm" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Collection
            </Button>
          </Link>

          <div className="grid md:grid-cols-2 gap-8">
            {/* NFT Image & Share */}
            <div>
              <NFTShareCard
                nft={{
                  id: nft.id,
                  modelName: nft.modelName || 'Unknown Model',
                  rarity: nft.rarity as any,
                  imageUrl: nft.imageUrl,
                  mintNumber: nft.id,
                }}
              />
            </div>

            {/* NFT Details */}
            <div>
              <Card className="glass p-6">
                <div className="mb-6">
                  <h1 className="text-3xl font-black mb-2">{nft.modelName}</h1>
                  <p className="text-lg text-muted-foreground">
                    {RARITY_EMOJI[nft.rarity as keyof typeof RARITY_EMOJI]} {nft.rarity.toUpperCase()} NFT
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-border/50">
                    <span className="text-muted-foreground">Mint Number</span>
                    <span className="font-bold">#{nft.id}</span>
                  </div>

                  <div className="flex justify-between items-center py-3 border-b border-border/50">
                    <span className="text-muted-foreground">Rarity</span>
                    <span className={`font-bold bg-gradient-to-r ${RARITY_COLORS[nft.rarity as keyof typeof RARITY_COLORS] || RARITY_COLORS.common} bg-clip-text text-transparent`}>
                      {nft.rarity.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-3 border-b border-border/50">
                    <span className="text-muted-foreground">Acquired</span>
                    <span className="font-mono text-sm">
                      {new Date(nft.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {nft.contentUrl && (
                    <div className="pt-4">
                      <Button className="w-full neon-glow-pink" asChild>
                        <a href={nft.contentUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Exclusive Content
                        </a>
                      </Button>
                    </div>
                  )}
                </div>
              </Card>

              {/* Collection Info */}
              <Card className="glass p-6 mt-6">
                <h3 className="font-bold mb-3">About This Collection</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  PUMPSLUTS.LIVE NFTs are exclusive digital collectibles featuring your favorite models. 
                  Each NFT is unique and comes with special perks and content.
                </p>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-neon-pink">4</p>
                    <p className="text-xs text-muted-foreground">Rarity Tiers</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neon-cyan">∞</p>
                    <p className="text-xs text-muted-foreground">Total Supply</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
