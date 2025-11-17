import { useAccount, useSignMessage } from "wagmi";
import { trpc } from "@/lib/trpc";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export function useWalletAuth() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const trpcUtils = trpc.useUtils();

  // Verify wallet signature mutation
  const verifyWallet = trpc.auth.verifyWallet.useMutation({
    onSuccess: () => {
      setIsAuthenticated(true);
      toast.success("Wallet authenticated!");
      trpcUtils.auth.me.invalidate();
      trpcUtils.credits.getBalance.invalidate();
    },
    onError: (error) => {
      setIsAuthenticated(false);
      toast.error(`Authentication failed: ${error.message}`);
    },
  });

  // Auto-authenticate when wallet connects
  useEffect(() => {
    if (isConnected && address && !isAuthenticated && !isAuthenticating) {
      authenticateWallet();
    }
  }, [isConnected, address]);

  const authenticateWallet = async () => {
    if (!address) {
      toast.error("No wallet connected");
      return;
    }

    setIsAuthenticating(true);

    try {
      // Create message to sign
      const message = `Sign this message to authenticate with PUMPSLUTS.LIVE\n\nWallet: ${address}\nTimestamp: ${Date.now()}`;

      // Request signature
      const signature = await signMessageAsync({ message });

      // Verify signature on backend
      await verifyWallet.mutateAsync({
        address,
        message,
        signature,
      });
    } catch (error: any) {
      console.error("Wallet authentication error:", error);
      if (error.message?.includes("User rejected")) {
        toast.error("Signature rejected");
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  return {
    address,
    isConnected,
    isAuthenticated,
    isAuthenticating,
    authenticateWallet,
  };
}
