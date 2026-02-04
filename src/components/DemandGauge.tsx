import { cn } from "@/lib/utils";
import { Gauge } from "lucide-react";
import { PEAK_CAPACITY, CRITICAL_THRESHOLD, WARNING_THRESHOLD } from "@/lib/mockData";

interface DemandGaugeProps {
  currentDemand: number;
}

const getDemandLevel = (demand: number): 'normal' | 'warning' | 'critical' => {
  if (demand >= CRITICAL_THRESHOLD) return 'critical';
  if (demand >= WARNING_THRESHOLD) return 'warning';
  return 'normal';
};

export const DemandGauge = ({ currentDemand }: DemandGaugeProps) => {
  const level = getDemandLevel(currentDemand);
  const percentage = Math.min((currentDemand / PEAK_CAPACITY) * 100, 100);
  
  // SVG arc calculation
  const radius = 80;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  return (
    <div className={cn(
      "glass-card p-6 fade-in",
      level === 'critical' && "pulse-alert border-destructive/50"
    )}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="stat-label">Grid Load</p>
          <p className="text-sm text-muted-foreground mt-1">Current vs Capacity</p>
        </div>
        <div className={cn(
          "p-3 rounded-xl",
          level === 'critical' ? 'bg-destructive/20' : 
          level === 'warning' ? 'bg-warning/20' : 'bg-primary/20'
        )}>
          <Gauge className={cn(
            "w-6 h-6",
            level === 'critical' ? 'text-destructive' : 
            level === 'warning' ? 'text-warning' : 'text-primary'
          )} />
        </div>
      </div>
      
      <div className="flex flex-col items-center py-4">
        <div className="relative">
          <svg width="200" height="110" viewBox="0 0 200 110">
            {/* Background arc */}
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              stroke="hsl(var(--secondary))"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Progress arc */}
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              stroke={
                level === 'critical' ? 'hsl(var(--destructive))' :
                level === 'warning' ? 'hsl(var(--warning))' : 'hsl(var(--primary))'
              }
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700"
            />
            {/* Threshold markers */}
            <circle cx="60" cy="40" r="3" fill="hsl(var(--warning))" opacity="0.6" />
            <circle cx="140" cy="40" r="3" fill="hsl(var(--destructive))" opacity="0.6" />
          </svg>
          
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
            <span className={cn(
              "font-mono text-3xl font-bold",
              level === 'critical' ? 'text-destructive' : 
              level === 'warning' ? 'text-warning' : 'text-primary'
            )}>
              {percentage.toFixed(0)}%
            </span>
          </div>
        </div>
        
        <div className="flex items-baseline gap-2 mt-4">
          <span className="font-mono text-2xl font-semibold">{currentDemand.toLocaleString()}</span>
          <span className="text-muted-foreground">/ {PEAK_CAPACITY.toLocaleString()} MW</span>
        </div>
        
        <div className="flex gap-4 mt-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-success" />
            <span className="text-muted-foreground">Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-warning" />
            <span className="text-muted-foreground">Warning</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-destructive" />
            <span className="text-muted-foreground">Critical</span>
          </div>
        </div>
      </div>
    </div>
  );
};
