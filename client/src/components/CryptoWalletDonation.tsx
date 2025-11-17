import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Copy, ExternalLink } from "lucide-react";

// Wallet addresses from user requirements
const WALLET_ADDRESSES = {
  solana: "7fsrr5dax7tnJvnqeFfZJL5kgbmqDdzKLMWT2UrWKycf",
  ethereum: "0x5550edf4E8e87211a511722bD3B6bDfaA893129e",
  sui: "0x83f3cf372b081cb314c27ddea8045059ec98b37bf4c8c9188b524e5f0109d3d6",
  taproot: "bc1penk47mqvasa4gq9nkta5xfhde6wcjauc38p525fmnpwaw6kpjsaqhf8sut",
  segwit: "bc1qghvm2cc3ep5pu8rddkge2xzd6szut2ynrjh2h3",
};

interface CryptoWalletDonationProps {
  modelName: string;
}

export function CryptoWalletDonation({ modelName }: CryptoWalletDonationProps) {
  const copyToClipboard = (address: string, chain: string) => {
    navigator.clipboard.writeText(address);
    toast.success(`${chain} address copied!`);
  };

  const openWallet = (chain: string, address: string) => {
    let url = "";
    switch (chain) {
      case "solana":
        url = `https://phantom.app/ul/v1/send?recipient=${address}`;
        break;
      case "ethereum":
        url = `https://metamask.app.link/send/${address}`;
        break;
      case "sui":
        url = `https://suiwallet.com/send?to=${address}`;
        break;
      case "bitcoin":
        url = `bitcoin:${address}`;
        break;
    }
    if (url) {
      window.open(url, "_blank");
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-gradient">💰 Crypto Donations</h3>
      <p className="text-sm text-muted-foreground">
        Support {modelName} directly with crypto payments
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Solana */}
        <Card className="glass p-4 hover-lift">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                SOL
              </div>
              <span className="font-bold">Solana</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground font-mono break-all mb-3">
            {WALLET_ADDRESSES.solana}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={() => copyToClipboard(WALLET_ADDRESSES.solana, "Solana")}
            >
              <Copy className="w-3 h-3 mr-1" />
              Copy
            </Button>
            <Button
              size="sm"
              variant="default"
              className="flex-1"
              onClick={() => openWallet("solana", WALLET_ADDRESSES.solana)}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Send
            </Button>
          </div>
        </Card>

        {/* Ethereum */}
        <Card className="glass p-4 hover-lift">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                ETH
              </div>
              <span className="font-bold">Ethereum</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground font-mono break-all mb-3">
            {WALLET_ADDRESSES.ethereum}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={() => copyToClipboard(WALLET_ADDRESSES.ethereum, "Ethereum")}
            >
              <Copy className="w-3 h-3 mr-1" />
              Copy
            </Button>
            <Button
              size="sm"
              variant="default"
              className="flex-1"
              onClick={() => openWallet("ethereum", WALLET_ADDRESSES.ethereum)}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Send
            </Button>
          </div>
        </Card>

        {/* Sui */}
        <Card className="glass p-4 hover-lift">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center text-white font-bold">
                SUI
              </div>
              <span className="font-bold">Sui</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground font-mono break-all mb-3">
            {WALLET_ADDRESSES.sui}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={() => copyToClipboard(WALLET_ADDRESSES.sui, "Sui")}
            >
              <Copy className="w-3 h-3 mr-1" />
              Copy
            </Button>
            <Button
              size="sm"
              variant="default"
              className="flex-1"
              onClick={() => openWallet("sui", WALLET_ADDRESSES.sui)}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Send
            </Button>
          </div>
        </Card>

        {/* Bitcoin Taproot */}
        <Card className="glass p-4 hover-lift">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-yellow-500 flex items-center justify-center text-white font-bold">
                BTC
              </div>
              <span className="font-bold">Bitcoin (Taproot)</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground font-mono break-all mb-3">
            {WALLET_ADDRESSES.taproot}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={() => copyToClipboard(WALLET_ADDRESSES.taproot, "Bitcoin Taproot")}
            >
              <Copy className="w-3 h-3 mr-1" />
              Copy
            </Button>
            <Button
              size="sm"
              variant="default"
              className="flex-1"
              onClick={() => openWallet("bitcoin", WALLET_ADDRESSES.taproot)}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Send
            </Button>
          </div>
        </Card>

        {/* Bitcoin SegWit */}
        <Card className="glass p-4 hover-lift col-span-1 md:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center text-white font-bold">
                BTC
              </div>
              <span className="font-bold">Bitcoin (SegWit)</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground font-mono break-all mb-3">
            {WALLET_ADDRESSES.segwit}
          </div>
          <div className="flex gap-2 max-w-md">
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={() => copyToClipboard(WALLET_ADDRESSES.segwit, "Bitcoin SegWit")}
            >
              <Copy className="w-3 h-3 mr-1" />
              Copy
            </Button>
            <Button
              size="sm"
              variant="default"
              className="flex-1"
              onClick={() => openWallet("bitcoin", WALLET_ADDRESSES.segwit)}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Send
            </Button>
          </div>
        </Card>
      </div>

      <div className="text-xs text-center text-muted-foreground mt-4">
        <p>🔒 All donations go directly to the model's wallet</p>
        <p className="mt-1">⚡ Instant settlement • No middleman • 100% to creator</p>
      </div>
    </div>
  );
}
