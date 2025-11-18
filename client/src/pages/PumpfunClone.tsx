import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Copy, ExternalLink, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { APP_LOGO } from "@/const";
import { toast } from "sonner";

export default function PumpfunClone() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [contractAddress, setContractAddress] = useState("");
  const [isCloning, setIsCloning] = useState(false);
  const [clonedModel, setClonedModel] = useState<any>(null);

  const cloneMutation = trpc.admin.cloneToken.useMutation({
    onSuccess: (data) => {
      setClonedModel(data);
      toast.success(`Token cloned successfully! Model: ${data.name}`);
      setIsCloning(false);
    },
    onError: (error) => {
      toast.error(`Failed to clone token: ${error.message}`);
      setIsCloning(false);
    },
  });

  const handleClone = async () => {
    if (!contractAddress.trim()) {
      toast.error("Please enter a contract address");
      return;
    }

    setIsCloning(true);
    cloneMutation.mutate({ contractAddress: contractAddress.trim() });
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="glass p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Admin Access Required</h2>
          <p className="text-muted-foreground mb-6">
            This page is only accessible to administrators.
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
              <Link href="/admin">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Admin
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-8">
            <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
              <Sparkles className="w-10 h-10 text-neon-pink" />
              Pump.fun Token Cloner
            </h1>
            <p className="text-muted-foreground">
              Automatically import token metadata and create model profiles from Pump.fun contracts
            </p>
          </div>

          {/* Clone Form */}
          <Card className="glass p-8 mb-8">
            <div className="space-y-6">
              <div>
                <Label htmlFor="contract">Solana Contract Address</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    id="contract"
                    placeholder="e.g., 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU"
                    value={contractAddress}
                    onChange={(e) => setContractAddress(e.target.value)}
                    disabled={isCloning}
                    className="font-mono text-sm"
                  />
                  <Button
                    onClick={handleClone}
                    disabled={isCloning || !contractAddress.trim()}
                    className="neon-glow-pink whitespace-nowrap"
                  >
                    {isCloning ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Cloning...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Clone Token
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Enter a Solana token contract address from Pump.fun to automatically import metadata
                </p>
              </div>

              <div className="p-4 rounded-lg bg-muted/50 border border-border/50">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <ExternalLink className="w-4 h-4" />
                  What gets imported:
                </h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>✓ Token name, symbol, and logo</li>
                  <li>✓ Description and bio</li>
                  <li>✓ Social media links (Twitter, Telegram, Website)</li>
                  <li>✓ Token supply and holder count</li>
                  <li>✓ Current price (if available)</li>
                  <li>✓ Auto-generated model profile and slug</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Cloned Model Preview */}
          {clonedModel && (
            <Card className="glass p-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-start gap-6">
                {clonedModel.profileImage && (
                  <img
                    src={clonedModel.profileImage}
                    alt={clonedModel.name}
                    className="w-32 h-32 rounded-lg object-cover neon-glow-pink"
                  />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-3xl font-black">{clonedModel.name}</h2>
                    {clonedModel.tokenSymbol && (
                      <span className="px-3 py-1 rounded-full bg-neon-pink/20 text-neon-pink font-mono text-sm">
                        ${clonedModel.tokenSymbol}
                      </span>
                    )}
                  </div>
                  <p className="text-muted-foreground mb-4">{clonedModel.bio || 'No description'}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    {clonedModel.tokenPrice && (
                      <div>
                        <p className="text-xs text-muted-foreground">Price</p>
                        <p className="font-bold">${clonedModel.tokenPrice}</p>
                      </div>
                    )}
                    {clonedModel.tokenHolders && (
                      <div>
                        <p className="text-xs text-muted-foreground">Holders</p>
                        <p className="font-bold">{clonedModel.tokenHolders.toLocaleString()}</p>
                      </div>
                    )}
                    {clonedModel.tokenSupply && (
                      <div>
                        <p className="text-xs text-muted-foreground">Supply</p>
                        <p className="font-bold">{clonedModel.tokenSupply.toLocaleString()}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-muted-foreground">Slug</p>
                      <p className="font-mono text-sm">{clonedModel.slug}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/model/${clonedModel.slug}`}>
                      <Button size="sm" className="neon-glow-pink">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Profile
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(clonedModel.tokenContract);
                        toast.success("Contract address copied!");
                      }}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Contract
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Instructions */}
          <Card className="glass p-6 mt-8">
            <h3 className="font-bold mb-3">How to use:</h3>
            <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
              <li>Find a token on <a href="https://pump.fun" target="_blank" rel="noopener noreferrer" className="text-neon-cyan hover:underline">Pump.fun</a></li>
              <li>Copy the Solana contract address</li>
              <li>Paste it into the input field above</li>
              <li>Click "Clone Token" to automatically import all metadata</li>
              <li>The system will create a model profile with token branding</li>
              <li>Token price and holder count will sync automatically every 5 minutes</li>
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
