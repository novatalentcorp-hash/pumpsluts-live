import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { 
  ArrowLeft, Filter, Grid3x3, List, Sparkles, 
  Crown, Star, Gem, Image as ImageIcon
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { LootBoxOpening } from "@/components/LootBoxOpening";

const RARITY_COLORS = {
  common: "border-gray-400 bg-gray-400/10",
  rare: "border-blue-400 bg-blue-400/10",
  epic: "border-purple-400 bg-purple-400/10",
  legendary: "border-yellow-400 bg-yellow-400/10",
};

const RARITY_ICONS = {
  common: Sparkles,
  rare: Star,
  epic: Gem,
  legendary: Crown,
};

export default function NFTCollection() {
  const { user, isAuthenticated } = useAuth();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [rarityFilter, setRarityFilter] = useState<string | null>(null);
  const [openingBox, setOpeningBox] = useState<{ id: number; type: "basic" | "premium" | "legendary" } | null>(null);

  const { data: lootBoxes, isLoading } = trpc.lootbox.getMyBoxes.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-cyberpunk flex items-center justify-center">
        <Card className="glass p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold mb-4">Login Required</h2>
          <p className="text-muted-foreground mb-6">
            You need to be logged in to view your NFT collection.
          </p>
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-cyberpunk flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-16 h-16 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading collection...</p>
        </div>
      </div>
    );
  }

  const unopenedBoxes = lootBoxes?.filter(box => !box.isOpened) || [];
  const openedBoxes = lootBoxes?.filter(box => box.isOpened) || [];

  // Parse rewards from opened boxes
  const nfts = openedBoxes.map(box => ({
    id: box.id,
    boxType: box.boxType,
    rarity: box.contents ? JSON.parse(box.contents).rarity : "common",
    credits: box.contents ? JSON.parse(box.contents).credits : 0,
    imageUnlock: box.contents ? JSON.parse(box.contents).imageUnlock : null,
    openedAt: box.openedAt,
    cost: box.cost,
  }));

  // Filter by rarity
  const filteredNFTs = rarityFilter 
    ? nfts.filter(nft => nft.rarity === rarityFilter)
    : nfts;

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
            <h1 className="text-xl font-black text-gradient">My Collection</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="glass p-6 text-center">
              <div className="text-3xl font-black text-neon-cyan mb-2">
                {nfts.length}
              </div>
              <div className="text-sm text-muted-foreground">Total NFTs</div>
            </Card>
            <Card className="glass p-6 text-center">
              <div className="text-3xl font-black text-neon-pink mb-2">
                {unopenedBoxes.length}
              </div>
              <div className="text-sm text-muted-foreground">Unopened Boxes</div>
            </Card>
            <Card className="glass p-6 text-center">
              <div className="text-3xl font-black text-neon-purple mb-2">
                {nfts.filter(n => n.rarity === "legendary" || n.rarity === "epic").length}
              </div>
              <div className="text-sm text-muted-foreground">Rare+ Items</div>
            </Card>
            <Card className="glass p-6 text-center">
              <div className="text-3xl font-black text-neon-yellow mb-2">
                {nfts.reduce((sum, n) => sum + n.credits, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Total Credits Won</div>
            </Card>
          </div>

          {/* Unopened Boxes */}
          {unopenedBoxes.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-black mb-4 text-gradient">
                🎁 Unopened Loot Boxes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {unopenedBoxes.map(box => (
                  <Card key={box.id} className="glass p-6">
                    <div className="text-center">
                      <div className="text-6xl mb-4">
                        {box.boxType === "legendary" ? "👑" : box.boxType === "premium" ? "✨" : "🎁"}
                      </div>
                      <h3 className="text-xl font-bold mb-2 capitalize">{box.boxType} Box</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Purchased for {box.cost} credits
                      </p>
                      <Button
                        className="w-full neon-glow-pink"
                        onClick={() => setOpeningBox({ id: box.id, type: box.boxType as any })}
                      >
                        Open Now
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Filters and View Controls */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Button
                variant={rarityFilter === null ? "default" : "outline"}
                size="sm"
                onClick={() => setRarityFilter(null)}
              >
                All
              </Button>
              <Button
                variant={rarityFilter === "common" ? "default" : "outline"}
                size="sm"
                onClick={() => setRarityFilter("common")}
              >
                Common
              </Button>
              <Button
                variant={rarityFilter === "rare" ? "default" : "outline"}
                size="sm"
                onClick={() => setRarityFilter("rare")}
              >
                Rare
              </Button>
              <Button
                variant={rarityFilter === "epic" ? "default" : "outline"}
                size="sm"
                onClick={() => setRarityFilter("epic")}
              >
                Epic
              </Button>
              <Button
                variant={rarityFilter === "legendary" ? "default" : "outline"}
                size="sm"
                onClick={() => setRarityFilter("legendary")}
              >
                Legendary
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* NFT Grid/List */}
          {filteredNFTs.length === 0 ? (
            <Card className="glass p-12 text-center">
              <ImageIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-bold mb-2">No NFTs Yet</h3>
              <p className="text-muted-foreground mb-6">
                {rarityFilter 
                  ? `No ${rarityFilter} NFTs in your collection.`
                  : "Purchase and open loot boxes to start your collection!"}
              </p>
              <Link href="/">
                <Button className="neon-glow-pink">
                  Browse Loot Boxes
                </Button>
              </Link>
            </Card>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredNFTs.map(nft => {
                const RarityIcon = RARITY_ICONS[nft.rarity as keyof typeof RARITY_ICONS];
                return (
                  <Card key={nft.id} className={`glass p-4 border-2 ${RARITY_COLORS[nft.rarity as keyof typeof RARITY_COLORS]}`}>
                    <div className="aspect-square bg-gradient-neon rounded-lg mb-4 flex items-center justify-center text-6xl">
                      {nft.boxType === "legendary" ? "👑" : nft.boxType === "premium" ? "✨" : "🎁"}
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <RarityIcon className="w-4 h-4" />
                      <span className="text-sm font-bold uppercase">{nft.rarity}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mb-2">
                      +{nft.credits} Credits
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Opened {new Date(nft.openedAt!).toLocaleDateString()}
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNFTs.map(nft => {
                const RarityIcon = RARITY_ICONS[nft.rarity as keyof typeof RARITY_ICONS];
                return (
                  <Card key={nft.id} className={`glass p-6 border-l-4 ${RARITY_COLORS[nft.rarity as keyof typeof RARITY_COLORS]}`}>
                    <div className="flex items-center gap-6">
                      <div className="w-24 h-24 bg-gradient-neon rounded-lg flex items-center justify-center text-4xl flex-shrink-0">
                        {nft.boxType === "legendary" ? "👑" : nft.boxType === "premium" ? "✨" : "🎁"}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <RarityIcon className="w-5 h-5" />
                          <span className="text-lg font-bold uppercase">{nft.rarity}</span>
                        </div>
                        <div className="text-sm text-muted-foreground mb-1">
                          Reward: +{nft.credits} Credits
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Opened {new Date(nft.openedAt!).toLocaleDateString()} • Cost: {nft.cost} credits
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Opening Modal */}
      {openingBox && (
        <LootBoxOpening
          boxId={openingBox.id}
          boxType={openingBox.type}
          onClose={() => setOpeningBox(null)}
        />
      )}
    </div>
  );
}
