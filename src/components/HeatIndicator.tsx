import { cn } from "@/lib/utils";
import { Thermometer } from "lucide-react";

interface HeatIndicatorProps {
  temperature: number;
  maxTemp?: number;
}

const getHeatLevel = (temp: number): 'low' | 'medium' | 'high' | 'critical' => {
  if (temp < 35) return 'low';
  if (temp < 40) return 'medium';
  if (temp < 45) return 'high';
  return 'critical';
};

const heatColors = {
  low: 'bg-heat-low',
  medium: 'bg-heat-medium',
  high: 'bg-heat-high',
  critical: 'bg-heat-critical',
};

const heatLabels = {
  low: 'Moderate',
  medium: 'Warm',
  high: 'Hot',
  critical: 'Extreme',
};

export const HeatIndicator = ({ temperature, maxTemp = 50 }: HeatIndicatorProps) => {
  const heatLevel = getHeatLevel(temperature);
  const percentage = Math.min((temperature / maxTemp) * 100, 100);
  
  return (
    <div className="glass-card p-6 fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="stat-label">Temperature</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="stat-value">{temperature}</span>
            <span className="text-lg text-muted-foreground">°C</span>
          </div>
        </div>
        <div className={cn(
          "p-3 rounded-xl",
          heatLevel === 'critical' ? 'bg-destructive/20' : 
          heatLevel === 'high' ? 'bg-accent/20' : 
          heatLevel === 'medium' ? 'bg-warning/20' : 'bg-success/20'
        )}>
          <Thermometer className={cn(
            "w-6 h-6",
            heatLevel === 'critical' ? 'text-destructive' : 
            heatLevel === 'high' ? 'text-accent' : 
            heatLevel === 'medium' ? 'text-warning' : 'text-success'
          )} />
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className={cn(
            "text-sm font-medium px-3 py-1 rounded-full",
            heatLevel === 'critical' ? 'bg-destructive/20 text-destructive' : 
            heatLevel === 'high' ? 'bg-accent/20 text-accent' : 
            heatLevel === 'medium' ? 'bg-warning/20 text-warning' : 'bg-success/20 text-success'
          )}>
            {heatLabels[heatLevel]}
          </span>
        </div>
        
        <div className="h-3 bg-secondary rounded-full overflow-hidden">
          <div 
            className={cn(
              "h-full rounded-full transition-all duration-500",
              heatColors[heatLevel]
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
        
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>25°C</span>
          <span>35°C</span>
          <span>45°C</span>
          <span>50°C</span>
        </div>
      </div>
    </div>
  );
};
