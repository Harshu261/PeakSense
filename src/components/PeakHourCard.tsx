import { Zap, Clock, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { CRITICAL_THRESHOLD } from "@/lib/mockData";

interface PeakHourCardProps {
  peakDemand: number;
  peakTime: string;
  currentDemand: number;
}

export const PeakHourCard = ({ peakDemand, peakTime, currentDemand }: PeakHourCardProps) => {
  const isCritical = peakDemand >= CRITICAL_THRESHOLD;
  const percentageIncrease = ((peakDemand - currentDemand) / currentDemand * 100).toFixed(1);
  
  return (
    <div className={cn(
      "glass-card p-6 fade-in relative overflow-hidden",
      isCritical && "border-destructive/50"
    )}>
      {/* Background gradient */}
      <div className={cn(
        "absolute inset-0 opacity-10",
        isCritical ? "heat-indicator" : "power-gradient"
      )} />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Zap className={cn(
              "w-5 h-5",
              isCritical ? "text-destructive" : "text-warning"
            )} />
            <h3 className="font-semibold">Expected Peak</h3>
          </div>
          {isCritical && (
            <span className="text-xs bg-destructive/20 text-destructive px-2 py-1 rounded-full font-medium">
              Critical
            </span>
          )}
        </div>
        
        <div className="space-y-4">
          <div className="flex items-end gap-3">
            <span className={cn(
              "font-mono text-5xl font-bold",
              isCritical ? "text-destructive" : "text-warning"
            )}>
              {peakDemand.toLocaleString()}
            </span>
            <span className="text-lg text-muted-foreground mb-2">MW</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">
                <span className="text-muted-foreground">At </span>
                <span className="font-mono font-medium">{peakTime}</span>
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <TrendingUp className={cn(
                "w-4 h-4",
                Number(percentageIncrease) > 0 ? "text-destructive" : "text-success"
              )} />
              <span className="text-sm">
                <span className={cn(
                  "font-mono font-medium",
                  Number(percentageIncrease) > 0 ? "text-destructive" : "text-success"
                )}>
                  +{percentageIncrease}%
                </span>
                <span className="text-muted-foreground"> from now</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
