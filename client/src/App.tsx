import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import ModelProfile from "./pages/ModelProfile";
import LootBox from "./pages/LootBox";
import Leaderboard from "./pages/Leaderboard";
import Referrals from "./pages/Referrals";
import Casino from "./pages/Casino";
import NFTCollection from "./pages/NFTCollection";
import AdminDashboard from "./pages/AdminDashboard";
import NFTDetail from "./pages/NFTDetail";
import Profile from "./pages/Profile";
import PumpfunClone from "./pages/PumpfunClone";
import { AuthDialog } from "./components/AuthDialog";
import Staking from "./pages/Staking";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/model/:slug" component={ModelProfile} />
      <Route path="/lootbox" component={LootBox} />
      <Route path="/collection" component={NFTCollection} />
      <Route path="/nft/:id" component={NFTDetail} />
      <Route path="/profile" component={Profile} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/pumpfun-clone" component={PumpfunClone} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/referrals" component={Referrals} />
      <Route path="/casino" component={Casino} />
        <Route path="/stake" component={Staking} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const handler = () => setAuthOpen(true);
    const listener = () => handler();
    window.addEventListener("open-auth", listener);
    return () => window.removeEventListener("open-auth", listener);
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
