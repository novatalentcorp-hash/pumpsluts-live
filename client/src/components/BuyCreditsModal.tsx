import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Sparkles, Zap, Crown, Gem } from "lucide-react";
import { useSoundEffects } from "@/hooks/useSoundEffects";

interface BuyCreditsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const packageIcons = {
  credits_100: Zap,
  credits_275: Sparkles,
  credits_600: Crown,
  credits_1300: Gem,
};

export function BuyCreditsModal({ open, onOpenChange }: BuyCreditsModalProps) {
  const { play } = useSoundEffects();
  const { data: packages } = trpc.stripe.getPackages.useQuery();
  const createCheckout = trpc.stripe.createCheckoutSession.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        play('purchase');
        toast.success("Redirecting to checkout...");
        window.open(data.url, '_blank');
      }
    },
    onError: (error) => {
      play('error');
      toast.error("Failed to create checkout session: " + error.message);
    },
  });

  const handlePurchase = (packageId: string) => {
    play('click');
    createCheckout.mutate({ packageId });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl glass border-border/50">
        <DialogHeader>
          <DialogTitle className="text-3xl font-black text-gradient text-center">
            💎 Buy Credits
          </DialogTitle>
          <p className="text-center text-muted-foreground mt-2">
            Choose your package and unlock exclusive content
          </p>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {packages?.map((pkg) => {
            const Icon = packageIcons[pkg.id as keyof typeof packageIcons];
            return (
              <Card
                key={pkg.id}
                className={`glass p-6 hover-lift cursor-pointer transition-all relative overflow-hidden ${
                  pkg.popular ? 'border-neon-pink border-2' : ''
                }`}
                onClick={() => handlePurchase(pkg.id)}
              >
                {pkg.popular && (
                  <div className="absolute top-0 right-0 bg-neon-pink text-black text-xs font-bold px-3 py-1 rounded-bl-lg">
                    POPULAR
                  </div>
                )}
                
                <div className="text-center">
                  <Icon className="w-12 h-12 mx-auto mb-3 text-neon-cyan" />
                  
                  <h3 className="text-2xl font-bold mb-2">{pkg.credits}</h3>
                  <p className="text-sm text-muted-foreground mb-1">Credits</p>
                  
                  {pkg.bonus > 0 && (
                    <div className="bg-green-500/20 text-green-400 text-xs font-bold px-2 py-1 rounded-full mb-3 inline-block">
                      +{pkg.bonus} BONUS
                    </div>
                  )}
                  
                  <div className="text-3xl font-black text-gradient mb-4">
                    {pkg.priceDisplay}
                  </div>
                  
                  <Button
                    className="w-full"
                    variant={pkg.popular ? "default" : "outline"}
                    disabled={createCheckout.isPending}
                  >
                    {createCheckout.isPending ? "Processing..." : "Buy Now"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>💳 Secure payment powered by Stripe</p>
          <p className="mt-1">🔒 Your payment information is never stored on our servers</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
