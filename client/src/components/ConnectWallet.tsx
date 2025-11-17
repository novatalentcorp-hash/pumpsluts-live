import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wallet, LogOut, Copy, Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useAccount, useConnect, useDisconnect, useBalance, useEnsName } from "wagmi";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ConnectWallet() {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { data: balance } = useBalance({ address });
  const { data: ensName } = useEnsName({ address });
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      toast.success("Address copied!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (!isConnected) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="neon-glow-cyan" disabled={isPending}>
            <Wallet className="w-4 h-4 mr-2" />
            {isPending ? "Connecting..." : "Connect Wallet"}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="glass w-64">
          <div className="p-2">
            <p className="text-sm font-bold mb-3">Connect a Wallet</p>
            {connectors.map((connector) => (
              <Button
                key={connector.id}
                variant="outline"
                className="w-full mb-2 justify-start"
                onClick={() => {
                  connect({ connector });
                  toast.info(`Connecting to ${connector.name}...`);
                }}
                disabled={isPending}
              >
                <Wallet className="w-4 h-4 mr-2" />
                {connector.name}
              </Button>
            ))}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="font-mono">
            {ensName || formatAddress(address!)}
          </span>
          <ChevronDown className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="glass w-80">
        <div className="p-4">
          {/* Wallet Info */}
          <div className="mb-4">
            <div className="text-xs text-muted-foreground mb-1">Wallet Address</div>
            <div className="flex items-center gap-2">
              <code className="text-sm font-mono flex-1">{formatAddress(address!)}</code>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCopy}
                className="h-8 w-8"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Balance */}
          {balance && (
            <div className="mb-4">
              <div className="text-xs text-muted-foreground mb-1">Balance</div>
              <div className="text-2xl font-bold text-neon-cyan">
                {parseFloat(balance.formatted).toFixed(4)} {balance.symbol}
              </div>
            </div>
          )}

          {/* Network */}
          {chain && (
            <div className="mb-4">
              <div className="text-xs text-muted-foreground mb-1">Network</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">{chain.name}</span>
              </div>
            </div>
          )}
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={() => {
            disconnect();
            toast.success("Wallet disconnected");
          }}
          className="text-red-500 cursor-pointer"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Wallet connection modal for protected actions
export function WalletRequiredModal({ onClose }: { onClose: () => void }) {
  const { connect, connectors } = useConnect();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm">
      <Card className="glass p-8 max-w-md w-full mx-4">
        <div className="text-center mb-6">
          <Wallet className="w-16 h-16 mx-auto mb-4 text-neon-cyan" />
          <h2 className="text-2xl font-black mb-2">Connect Your Wallet</h2>
          <p className="text-muted-foreground">
            You need to connect a Web3 wallet to access this feature
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {connectors.map((connector) => (
            <Button
              key={connector.id}
              variant="outline"
              className="w-full justify-start"
              onClick={() => {
                connect({ connector });
                onClose();
              }}
            >
              <Wallet className="w-4 h-4 mr-2" />
              Connect with {connector.name}
            </Button>
          ))}
        </div>

        <Button variant="ghost" className="w-full" onClick={onClose}>
          Cancel
        </Button>
      </Card>
    </div>
  );
}
