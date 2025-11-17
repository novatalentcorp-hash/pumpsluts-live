import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, TrendingUp, Eye, Unlock } from "lucide-react";
import { gsap } from "gsap";

export default function ModelSpotlight() {
  const { data: models } = trpc.models.list.useQuery();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Filter to get top 3 models (by views)
  const spotlightModels = models
    ?.sort((a, b) => b.totalViews - a.totalViews)
    .slice(0, 3) || [];

  useEffect(() => {
    if (spotlightModels.length === 0 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % spotlightModels.length);
    }, 5000); // Auto-rotate every 5 seconds

    return () => clearInterval(interval);
  }, [spotlightModels.length, isPaused]);

  useEffect(() => {
    if (!slideRef.current || !contentRef.current) return;

    // Animate slide transition
    gsap.fromTo(
      slideRef.current,
      { opacity: 0, scale: 0.95 },
      { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" }
    );

    gsap.fromTo(
      contentRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.2 }
    );
  }, [currentIndex]);

  const goToPrevious = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? spotlightModels.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % spotlightModels.length);
  };

  if (spotlightModels.length === 0) return null;

  const currentModel = spotlightModels[currentIndex];

  return (
    <div
      className="relative w-full max-w-5xl mx-auto mb-16"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Trending Badge */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-20">
        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-accent rounded-full shadow-lg neon-glow-pink">
          <TrendingUp className="w-4 h-4" />
          <span className="font-bold text-sm">TRENDING NOW</span>
        </div>
      </div>

      {/* Main Carousel */}
      <div
        ref={slideRef}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-background/50 to-accent/20 backdrop-blur-xl border-2 border-primary/30 shadow-2xl"
      >
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 blur-sm"
          style={{
            backgroundImage: currentModel.profileImage
              ? `url(${currentModel.profileImage})`
              : "none",
          }}
        />

        {/* Content */}
        <div ref={contentRef} className="relative z-10 p-12 flex items-center gap-8">
          {/* Model Image */}
          <Link href={`/model/${currentModel.slug}`}>
            <div className="relative group cursor-pointer">
              <div className="w-64 h-80 rounded-2xl overflow-hidden border-4 border-primary/50 shadow-2xl transform transition-all duration-300 group-hover:scale-105 group-hover:border-primary">
                {currentModel.profileImage ? (
                  <img
                    src={currentModel.profileImage}
                    alt={currentModel.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center text-6xl">
                    {currentModel.emoji}
                  </div>
                )}
              </div>
              {currentModel.isLive && (
                <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 bg-red-500 rounded-full shadow-lg animate-pulse">
                  <div className="w-2 h-2 bg-white rounded-full" />
                  <span className="text-white text-sm font-bold">LIVE</span>
                </div>
              )}
            </div>
          </Link>

          {/* Model Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <h3 className="text-5xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                {currentModel.name}
              </h3>
              {currentIndex === 0 && (
                <div className="px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full text-sm font-bold shadow-lg">
                  #1 TRENDING
                </div>
              )}
            </div>

            <p className="text-lg text-muted-foreground mb-6 line-clamp-3">
              {currentModel.bio || "Discover exclusive content and connect with this amazing model!"}
            </p>

            {/* Stats */}
            <div className="flex items-center gap-6 mb-8">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-primary" />
                <span className="text-lg font-bold">
                  {currentModel.totalViews.toLocaleString()} views
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Unlock className="w-5 h-5 text-accent" />
                <span className="text-lg font-bold">
                  {currentModel.totalUnlocks.toLocaleString()} unlocks
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-4">
              <Link href={`/model/${currentModel.slug}`}>
                <Button size="lg" className="neon-glow-pink text-lg px-8">
                  View Profile
                </Button>
              </Link>
              {currentModel.isLive && (
                <Link href={`/model/${currentModel.slug}`}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg px-8 border-red-500 text-red-500 hover:bg-red-500/10"
                  >
                    🔴 Watch Live
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={goToPrevious}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-background/80 backdrop-blur border-2 border-primary/50 flex items-center justify-center hover:bg-primary/20 transition-all hover:scale-110"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={goToNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-background/80 backdrop-blur border-2 border-primary/50 flex items-center justify-center hover:bg-primary/20 transition-all hover:scale-110"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Dots Navigation */}
      <div className="flex items-center justify-center gap-3 mt-6">
        {spotlightModels.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`transition-all duration-300 rounded-full ${
              index === currentIndex
                ? "w-12 h-3 bg-gradient-to-r from-primary to-accent"
                : "w-3 h-3 bg-primary/30 hover:bg-primary/50"
            }`}
          />
        ))}
      </div>

      {/* Auto-play Indicator */}
      {!isPaused && (
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs text-muted-foreground flex items-center gap-2">
          <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          Auto-rotating
        </div>
      )}
    </div>
  );
}
