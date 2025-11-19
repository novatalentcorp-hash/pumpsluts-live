import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type AuthDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: "login" | "register";
};

export function AuthDialog({ open, onOpenChange, defaultMode = "login" }: AuthDialogProps) {
  const utils = trpc.useUtils();
  const [mode, setMode] = useState<"login" | "register">(defaultMode);
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
  });

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      toast.success("Welcome back! You're logged in.");
      onOpenChange(false);
      setForm(prev => ({ ...prev, password: "" }));
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      toast.success("Account created! You're logged in.");
      onOpenChange(false);
      setForm({ email: "", password: "", name: "" });
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.email || !form.password) {
      toast.error("Email and password are required");
      return;
    }

    if (mode === "login") {
      loginMutation.mutate({ email: form.email, password: form.password });
    } else {
      if (!form.name) {
        toast.error("Name is required to register");
        return;
      }
      registerMutation.mutate({ email: form.email, password: form.password, name: form.name });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md glass border border-border/60">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-2xl font-black text-gradient">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            We secure access by fingerprinting your IP + device. Keep your credentials safe.
          </p>
        </DialogHeader>

        <div className="flex gap-2 mb-4">
          <Button
            variant={mode === "login" ? "default" : "outline"}
            className="flex-1"
            onClick={() => setMode("login")}
            disabled={isLoading}
          >
            Login
          </Button>
          <Button
            variant={mode === "register" ? "default" : "outline"}
            className="flex-1"
            onClick={() => setMode("register")}
            disabled={isLoading}
          >
            Register
          </Button>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="space-y-2">
              <Label htmlFor="name">Display Name</Label>
              <Input
                id="name"
                placeholder="Kawaii Whale"
                value={form.name}
                onChange={event => setForm(prev => ({ ...prev, name: event.target.value }))}
                disabled={isLoading}
                required
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={event => setForm(prev => ({ ...prev, email: event.target.value }))}
              disabled={isLoading}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={event => setForm(prev => ({ ...prev, password: event.target.value }))}
              disabled={isLoading}
              minLength={8}
              required
            />
          </div>

          <Button type="submit" className="w-full neon-glow-pink" disabled={isLoading}>
            {isLoading ? "Processing..." : mode === "login" ? "Login" : "Register"}
          </Button>
        </form>
        <p className="text-xs text-muted-foreground text-center">
          By continuing you agree to private storage tied to your IP + user agent. No third-party auth—pure degen.
        </p>
      </DialogContent>
    </Dialog>
  );
}
