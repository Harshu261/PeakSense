import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  variant?: 'default' | 'primary' | 'accent' | 'warning' | 'critical';
  trend?: 'up' | 'down' | 'stable';
  subtext?: string;
}

const variantStyles = {
  default: 'text-foreground',
  primary: 'text-primary',
  accent: 'text-accent',
  warning: 'text-warning',
  critical: 'text-destructive',
};

const iconBgStyles = {
  default: 'bg-secondary',
  primary: 'bg-primary/20',
  accent: 'bg-accent/20',
  warning: 'bg-warning/20',
  critical: 'bg-destructive/20',
};

export const StatCard = ({ 
  label, 
  value, 
  unit, 
  icon: Icon, 
  variant = 'default',
  subtext 
}: StatCardProps) => {
  return (
    <div className="glass-card p-6 fade-in">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="stat-label">{label}</p>
          <div className="flex items-baseline gap-2">
            <span className={cn("stat-value", variantStyles[variant])}>
              {value}
            </span>
            {unit && (
              <span className="text-lg text-muted-foreground">{unit}</span>
            )}
          </div>
          {subtext && (
            <p className="text-sm text-muted-foreground mt-1">{subtext}</p>
          )}
        </div>
        <div className={cn(
          "p-3 rounded-xl",
          iconBgStyles[variant]
        )}>
          <Icon className={cn("w-6 h-6", variantStyles[variant])} />
        </div>
      </div>
    </div>
  );
};
