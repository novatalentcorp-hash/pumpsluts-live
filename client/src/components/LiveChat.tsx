import { useState, useEffect, useRef } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Send, Heart, DollarSign, Sparkles } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import { toast } from 'sonner';
import { useSoundEffects } from '@/hooks/useSoundEffects';

interface LiveChatProps {
  streamId: number;
  modelId: number;
  modelName: string;
}

export function LiveChat({ streamId, modelId, modelName }: LiveChatProps) {
  const { user, isAuthenticated } = useAuth();
  const { play } = useSoundEffects();
  const [message, setMessage] = useState('');
  const [tipAmount, setTipAmount] = useState<number | null>(null);
  const [showTipInput, setShowTipInput] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: messages, refetch } = trpc.chat.getMessages.useQuery(
    { streamId },
    { refetchInterval: 2000 } // Poll every 2 seconds
  );

  const { data: recentTips } = trpc.chat.getRecentTips.useQuery(
    { streamId },
    { refetchInterval: 3000 }
  );

  const { data: credits } = trpc.credits.getBalance.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const sendMessage = trpc.chat.sendMessage.useMutation({
    onSuccess: () => {
      setMessage('');
      refetch();
      play('notification');
    },
    onError: (error: any) => {
      toast.error(error.message);
      play('error');
    },
  });

  const sendTip = trpc.chat.sendTip.useMutation({
    onSuccess: () => {
      setTipAmount(null);
      setShowTipInput(false);
      toast.success(`💰 Sent ${tipAmount} credits to ${modelName}!`);
      play('coinDrop');
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message);
      play('error');
    },
  });

  const trpcUtils = trpc.useUtils();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !isAuthenticated) return;

    sendMessage.mutate({
      streamId,
      message: message.trim(),
    });
  };

  const handleSendTip = () => {
    if (!tipAmount || tipAmount <= 0 || !isAuthenticated) return;

    if ((credits?.balance || 0) < tipAmount) {
      toast.error('Insufficient credits!');
      play('error');
      return;
    }

    sendTip.mutate({
      streamId,
      modelId,
      amount: tipAmount,
      message: message.trim() || undefined,
    });

    setMessage('');
  };

  const quickTips = [10, 25, 50, 100, 250, 500];

  return (
    <Card className="glass h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border/50">
        <h3 className="font-bold text-lg flex items-center gap-2">
          💬 Live Chat
          {messages && (
            <span className="text-sm text-muted-foreground">
              ({messages.length} messages)
            </span>
          )}
        </h3>
      </div>

      {/* Recent Tips Banner */}
      {recentTips && recentTips.length > 0 && (
        <div className="p-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-b border-yellow-500/30">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span className="font-bold text-yellow-400">Recent Tips:</span>
            {recentTips.slice(0, 3).map((tip: any) => (
              <span key={tip.id} className="text-yellow-200">
                {tip.userName}: {tip.amount}💎
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-3">
          {messages?.map((msg: any) => (
            <div key={msg.id} className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="font-bold text-neon-cyan text-sm">
                  {msg.userName}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-sm text-foreground/90">{msg.message}</p>
            </div>
          ))}

          {(!messages || messages.length === 0) && (
            <div className="text-center text-muted-foreground py-8">
              <p>No messages yet. Be the first to chat!</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Tip Input */}
      {showTipInput && (
        <div className="p-4 border-t border-border/50 bg-gradient-to-r from-yellow-500/10 to-orange-500/10">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-yellow-400" />
              <span className="font-bold">Send Tip to {modelName}</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {quickTips.map((amount) => (
                <Button
                  key={amount}
                  size="sm"
                  variant={tipAmount === amount ? 'default' : 'outline'}
                  onClick={() => setTipAmount(amount)}
                  className="hover-lift"
                >
                  {amount}💎
                </Button>
              ))}
            </div>

            <Input
              type="number"
              placeholder="Custom amount..."
              value={tipAmount || ''}
              onChange={(e) => setTipAmount(parseInt(e.target.value) || null)}
              className="glass"
            />

            <div className="flex gap-2">
              <Button
                onClick={handleSendTip}
                disabled={!tipAmount || sendTip.isPending}
                className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
              >
                <Heart className="w-4 h-4 mr-2" />
                Send {tipAmount || 0}💎
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setShowTipInput(false);
                  setTipAmount(null);
                }}
              >
                Cancel
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Your balance: {credits?.balance || 0}💎
            </p>
          </div>
        </div>
      )}

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-border/50">
        <div className="flex gap-2">
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => setShowTipInput(!showTipInput)}
            className="hover-lift"
            title="Send Tip"
          >
            <DollarSign className="w-4 h-4 text-yellow-400" />
          </Button>

          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={isAuthenticated ? 'Type a message...' : 'Login to chat'}
            disabled={!isAuthenticated || sendMessage.isPending}
            className="glass flex-1"
          />

          <Button
            type="submit"
            size="icon"
            disabled={!message.trim() || !isAuthenticated || sendMessage.isPending}
            className="hover-lift"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        {!isAuthenticated && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Login to participate in chat
          </p>
        )}
      </form>
    </Card>
  );
}
