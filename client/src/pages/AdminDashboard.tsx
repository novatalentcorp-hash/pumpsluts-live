import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { 
  ArrowLeft, Upload, DollarSign, TrendingUp, Users, 
  Settings, BarChart3, Image as ImageIcon, Video, Crown
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"overview" | "models" | "bonding" | "content">("overview");

  // Check if user is admin
  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-gradient-cyberpunk flex items-center justify-center">
        <Card className="glass p-8 text-center max-w-md">
          <Crown className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
          <h2 className="text-2xl font-bold mb-4">Admin Access Required</h2>
          <p className="text-muted-foreground mb-6">
            You need admin privileges to access this dashboard.
          </p>
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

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
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-yellow-500" />
              <h1 className="text-xl font-black text-gradient">Admin Dashboard</h1>
            </div>
            <div className="w-20"></div>
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto">
            <Button
              variant={activeTab === "overview" ? "default" : "outline"}
              onClick={() => setActiveTab("overview")}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Overview
            </Button>
            <Button
              variant={activeTab === "models" ? "default" : "outline"}
              onClick={() => setActiveTab("models")}
            >
              <Users className="w-4 h-4 mr-2" />
              Models
            </Button>
            <Button
              variant={activeTab === "bonding" ? "default" : "outline"}
              onClick={() => setActiveTab("bonding")}
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Bonding Curves
            </Button>
            <Button
              variant={activeTab === "content" ? "default" : "outline"}
              onClick={() => setActiveTab("content")}
            >
              <Upload className="w-4 h-4 mr-2" />
              Content Upload
            </Button>
          </div>

          {/* Overview Tab */}
          {activeTab === "overview" && <OverviewTab />}

          {/* Models Tab */}
          {activeTab === "models" && <ModelsTab />}

          {/* Bonding Curves Tab */}
          {activeTab === "bonding" && <BondingCurvesTab />}

          {/* Content Upload Tab */}
          {activeTab === "content" && <ContentUploadTab />}
        </div>
      </div>
    </div>
  );
}

function OverviewTab() {
  const { data: models } = trpc.models.list.useQuery();
  
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="glass p-6">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-neon-cyan" />
            <span className="text-sm text-muted-foreground">Total Models</span>
          </div>
          <div className="text-3xl font-black text-neon-cyan">
            {models?.length || 0}
          </div>
        </Card>

        <Card className="glass p-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-neon-pink" />
            <span className="text-sm text-muted-foreground">Total Revenue</span>
          </div>
          <div className="text-3xl font-black text-neon-pink">
            $0
          </div>
        </Card>

        <Card className="glass p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-neon-purple" />
            <span className="text-sm text-muted-foreground">Total Unlocks</span>
          </div>
          <div className="text-3xl font-black text-neon-purple">
            {models?.reduce((sum, m) => sum + m.totalUnlocks, 0) || 0}
          </div>
        </Card>

        <Card className="glass p-6">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-5 h-5 text-neon-yellow" />
            <span className="text-sm text-muted-foreground">Total Views</span>
          </div>
          <div className="text-3xl font-black text-neon-yellow">
            {models?.reduce((sum, m) => sum + m.totalViews, 0) || 0}
          </div>
        </Card>
      </div>

      <Card className="glass p-6">
        <h3 className="text-xl font-bold mb-4">Platform Analytics</h3>
        <div className="text-muted-foreground">
          Analytics dashboard coming soon. This will show:
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Revenue per model/tier over time</li>
            <li>User acquisition and retention metrics</li>
            <li>Bonding curve performance analysis</li>
            <li>Popular content and unlock trends</li>
          </ul>
        </div>
      </Card>
    </div>
  );
}

function ModelsTab() {
  const { data: models } = trpc.models.list.useQuery();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black">Manage Models</h2>
        <Button className="neon-glow-pink">
          <Users className="w-4 h-4 mr-2" />
          Add New Model
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {models?.map(model => (
          <Card key={model.id} className="glass p-6">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-gradient-neon rounded-lg flex items-center justify-center text-4xl flex-shrink-0">
                {model.emoji || "✨"}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-1">{model.name}</h3>
                <p className="text-sm text-muted-foreground mb-2">@{model.displayName}</p>
                <div className="flex gap-4 text-sm">
                  <span className="text-neon-cyan">{model.totalViews} views</span>
                  <span className="text-neon-pink">{model.totalUnlocks} unlocks</span>
                  <span className="text-neon-purple">{model.tier} tier</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline">
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function BondingCurvesTab() {
  const [modelId, setModelId] = useState("");
  const [tier, setTier] = useState<"instagram" | "tiktok" | "chaturbate" | "onlyfans" | "fansly">("instagram");
  
  const { data: models } = trpc.models.list.useQuery();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black">Bonding Curve Controls</h2>

      <Card className="glass p-6">
        <h3 className="text-lg font-bold mb-4">View Bonding Curve Data</h3>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <Label>Model</Label>
            <select 
              className="w-full bg-muted border border-border rounded-lg px-3 py-2"
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
            >
              <option value="">Select model...</option>
              {models?.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Tier</Label>
            <select 
              className="w-full bg-muted border border-border rounded-lg px-3 py-2"
              value={tier}
              onChange={(e) => setTier(e.target.value as any)}
            >
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="chaturbate">Chaturbate</option>
              <option value="onlyfans">OnlyFans</option>
              <option value="fansly">Fansly</option>
            </select>
          </div>
        </div>
        <Button className="w-full">
          View Curve Data
        </Button>
      </Card>

      <Card className="glass p-6">
        <h3 className="text-lg font-bold mb-4">Adjust Parameters</h3>
        <div className="text-muted-foreground mb-4">
          ⚠️ Warning: Adjusting bonding curve parameters affects pricing for all future unlocks.
        </div>
        <div className="space-y-4">
          <div>
            <Label>Base Price (Credits)</Label>
            <Input type="number" placeholder="100" />
          </div>
          <div>
            <Label>Growth Rate (%)</Label>
            <Input type="number" placeholder="110" />
            <p className="text-xs text-muted-foreground mt-1">
              110 = 10% increase per unlock
            </p>
          </div>
          <Button className="w-full neon-glow-pink" disabled>
            Update Parameters (Coming Soon)
          </Button>
        </div>
      </Card>
    </div>
  );
}

function ContentUploadTab() {
  const [uploadType, setUploadType] = useState<"image" | "video">("image");
  const [modelId, setModelId] = useState("");
  const [rarity, setRarity] = useState<"common" | "rare" | "epic" | "legendary">("common");
  
  const { data: models } = trpc.models.list.useQuery();

  const handleUpload = () => {
    toast.info("File upload functionality coming soon!");
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black">Content Upload</h2>

      <Card className="glass p-6">
        <h3 className="text-lg font-bold mb-4">Upload NFT Content</h3>
        
        <div className="space-y-4">
          <div>
            <Label>Content Type</Label>
            <div className="flex gap-2 mt-2">
              <Button
                variant={uploadType === "image" ? "default" : "outline"}
                onClick={() => setUploadType("image")}
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                Image
              </Button>
              <Button
                variant={uploadType === "video" ? "default" : "outline"}
                onClick={() => setUploadType("video")}
              >
                <Video className="w-4 h-4 mr-2" />
                Video
              </Button>
            </div>
          </div>

          <div>
            <Label>Model</Label>
            <select 
              className="w-full bg-muted border border-border rounded-lg px-3 py-2"
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
            >
              <option value="">Select model...</option>
              {models?.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <Label>Rarity</Label>
            <select 
              className="w-full bg-muted border border-border rounded-lg px-3 py-2"
              value={rarity}
              onChange={(e) => setRarity(e.target.value as any)}
            >
              <option value="common">Common</option>
              <option value="rare">Rare</option>
              <option value="epic">Epic</option>
              <option value="legendary">Legendary</option>
            </select>
          </div>

          <div>
            <Label>File</Label>
            <div className="border-2 border-dashed border-border rounded-lg p-12 text-center hover:border-primary transition-colors cursor-pointer">
              <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-2">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">
                {uploadType === "image" ? "PNG, JPG, GIF up to 10MB" : "MP4, WEBM up to 100MB"}
              </p>
            </div>
          </div>

          <Button className="w-full neon-glow-pink" onClick={handleUpload}>
            <Upload className="w-4 h-4 mr-2" />
            Upload Content
          </Button>
        </div>
      </Card>

      <Card className="glass p-6">
        <h3 className="text-lg font-bold mb-4">Recent Uploads</h3>
        <div className="text-center text-muted-foreground py-8">
          No content uploaded yet
        </div>
      </Card>
    </div>
  );
}
