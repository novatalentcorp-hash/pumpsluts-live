import { Card } from "@/components/ui/card";
import { TrendingUp, Users, DollarSign } from "lucide-react";
import { useMemo } from "react";

interface PriceHistoryChartProps {
  basePrice: number;
  currentPrice: number;
  nextPrice: number;
  totalUnlocks: number;
  multiplier: number;
  tier: string;
}

export function PriceHistoryChart({
  basePrice,
  currentPrice,
  nextPrice,
  totalUnlocks,
  multiplier,
  tier,
}: PriceHistoryChartProps) {
  // Generate price history data points
  const historyData = useMemo(() => {
    const data = [];
    const startPoint = Math.max(0, totalUnlocks - 20);
    const endPoint = totalUnlocks + 10;
    
    for (let i = startPoint; i <= endPoint; i++) {
      const multiplierDecimal = multiplier / 100;
      const price = Math.floor(basePrice * Math.pow(multiplierDecimal, i));
      data.push({
        unlock: i,
        price,
        isPast: i < totalUnlocks,
        isCurrent: i === totalUnlocks,
        isFuture: i > totalUnlocks,
      });
    }
    
    return data;
  }, [basePrice, totalUnlocks, multiplier]);

  // Calculate chart dimensions
  const maxPrice = Math.max(...historyData.map(d => d.price));
  const minPrice = Math.min(...historyData.map(d => d.price));
  const priceRange = maxPrice - minPrice;
  
  // Generate SVG path
  const chartWidth = 100;
  const chartHeight = 60;
  const padding = 5;
  
  const points = historyData.map((d, i) => {
    const x = padding + ((i / (historyData.length - 1)) * (chartWidth - 2 * padding));
    const y = chartHeight - padding - (((d.price - minPrice) / priceRange) * (chartHeight - 2 * padding));
    return { x, y, ...d };
  });
  
  const pathData = points.map((p, i) => 
    `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
  ).join(' ');

  // Find current point
  const currentPoint = points.find(p => p.isCurrent);

  return (
    <Card className="glass p-4">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-neon-cyan" />
          <h3 className="font-bold text-sm uppercase tracking-wide">Price History</h3>
        </div>
        <p className="text-xs text-muted-foreground">
          Bonding curve progression for {tier}
        </p>
      </div>

      {/* Chart */}
      <div className="relative mb-4">
        <svg 
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-32"
          preserveAspectRatio="none"
        >
          {/* Grid lines */}
          <defs>
            <linearGradient id={`gradient-${tier}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="rgb(6, 182, 212)" stopOpacity="0" />
            </linearGradient>
          </defs>
          
          {/* Area under curve */}
          <path
            d={`${pathData} L ${chartWidth - padding} ${chartHeight - padding} L ${padding} ${chartHeight - padding} Z`}
            fill={`url(#gradient-${tier})`}
          />
          
          {/* Past line (green) */}
          <path
            d={points.filter(p => p.isPast || p.isCurrent).map((p, i) => 
              `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
            ).join(' ')}
            stroke="rgb(34, 197, 94)"
            strokeWidth="2"
            fill="none"
            className="drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]"
          />
          
          {/* Future line (cyan) */}
          {currentPoint && (
            <path
              d={points.filter(p => p.isCurrent || p.isFuture).map((p, i) => 
                `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
              ).join(' ')}
              stroke="rgb(6, 182, 212)"
              strokeWidth="2"
              fill="none"
              strokeDasharray="4 4"
              className="drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]"
            />
          )}
          
          {/* Current point marker */}
          {currentPoint && (
            <>
              <circle
                cx={currentPoint.x}
                cy={currentPoint.y}
                r="3"
                fill="rgb(236, 72, 153)"
                className="drop-shadow-[0_0_12px_rgba(236,72,153,0.8)]"
              />
              <circle
                cx={currentPoint.x}
                cy={currentPoint.y}
                r="5"
                fill="none"
                stroke="rgb(236, 72, 153)"
                strokeWidth="1.5"
                className="animate-ping"
              />
            </>
          )}
        </svg>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="text-center">
          <div className="text-xs text-muted-foreground mb-1">Base</div>
          <div className="text-sm font-bold text-green-400">{basePrice}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-muted-foreground mb-1">Current</div>
          <div className="text-sm font-bold text-neon-pink">{currentPrice}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-muted-foreground mb-1">Next</div>
          <div className="text-sm font-bold text-neon-cyan">{nextPrice}</div>
        </div>
      </div>

      {/* Growth indicator */}
      <div className="mt-3 pt-3 border-t border-border/50">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="w-3 h-3" />
            <span>{totalUnlocks} unlocks</span>
          </div>
          <div className="flex items-center gap-1 text-neon-cyan">
            <TrendingUp className="w-3 h-3" />
            <span>+{((multiplier - 100) / 100 * 100).toFixed(0)}% per unlock</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
