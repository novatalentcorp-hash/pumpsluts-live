import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Share2, Twitter, MessageCircle, Copy, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NFTShareCardProps {
  nft: {
    id: number;
    modelName: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    imageUrl?: string;
    mintNumber?: number;
  };
}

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

export function NFTShareCard({ nft }: NFTShareCardProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/nft/${nft.id}`;
  const shareText = `I just pulled a ${nft.rarity.toUpperCase()} ${nft.modelName} NFT ${RARITY_EMOJI[nft.rarity]} on PUMPSLUTS.LIVE! ${nft.mintNumber ? `#${nft.mintNumber}` : ''}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twitterUrl, '_blank', 'width=550,height=420');
  };

  const handleShareDiscord = () => {
    // Discord doesn't have a direct share URL, so we copy a formatted message
    const discordMessage = `${shareText}\n${shareUrl}`;
    navigator.clipboard.writeText(discordMessage);
    toast.success("Discord message copied! Paste it in your server.");
  };

  return (
    <div className="relative">
      {/* Share Button */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            className="absolute top-2 right-2 z-10 glass"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="glass w-56">
          <DropdownMenuItem onClick={handleShareTwitter} className="cursor-pointer">
            <Twitter className="w-4 h-4 mr-2" />
            Share on Twitter
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleShareDiscord} className="cursor-pointer">
            <MessageCircle className="w-4 h-4 mr-2" />
            Share on Discord
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCopyLink} className="cursor-pointer">
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-2 text-green-500" />
                Link Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-2" />
                Copy Link
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* NFT Preview Card */}
      <Card className={`glass overflow-hidden border-2 bg-gradient-to-br ${RARITY_COLORS[nft.rarity]}`}>
        <div className="p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-black">{nft.modelName}</h3>
              <p className="text-sm opacity-90">
                {RARITY_EMOJI[nft.rarity]} {nft.rarity.toUpperCase()}
              </p>
            </div>
            {nft.mintNumber && (
              <div className="text-right">
                <p className="text-xs opacity-75">Mint #</p>
                <p className="text-xl font-bold">{nft.mintNumber}</p>
              </div>
            )}
          </div>

          {nft.imageUrl && (
            <div className="aspect-square rounded-lg overflow-hidden mb-4">
              <img
                src={nft.imageUrl}
                alt={nft.modelName}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="text-center">
            <p className="text-sm font-bold">PUMPSLUTS.LIVE</p>
            <p className="text-xs opacity-75">Exclusive NFT Collection</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Meta tags component for server-side rendering / static generation
export function generateNFTMetaTags(nft: {
  id: number;
  modelName: string;
  rarity: string;
  imageUrl?: string;
  mintNumber?: number;
}) {
  const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/nft/${nft.id}`;
  const title = `${nft.rarity.toUpperCase()} ${nft.modelName} NFT | PUMPSLUTS.LIVE`;
  const description = `Check out this ${nft.rarity} ${nft.modelName} NFT${nft.mintNumber ? ` #${nft.mintNumber}` : ''} from PUMPSLUTS.LIVE!`;

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      images: nft.imageUrl ? [
        {
          url: nft.imageUrl,
          width: 1200,
          height: 630,
          alt: `${nft.modelName} NFT`,
        },
      ] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: nft.imageUrl ? [nft.imageUrl] : [],
    },
  };
}
