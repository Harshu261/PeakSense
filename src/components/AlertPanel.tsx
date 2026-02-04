import { cn } from "@/lib/utils";
import { AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { AlertData } from "@/lib/mockData";
import { useState } from "react";

interface AlertPanelProps {
  alerts: AlertData[];
}

const alertStyles = {
  critical: {
    bg: 'bg-destructive/10 border-destructive/30',
    icon: AlertTriangle,
    iconColor: 'text-destructive',
  },
  warning: {
    bg: 'bg-warning/10 border-warning/30',
    icon: AlertCircle,
    iconColor: 'text-warning',
  },
  info: {
    bg: 'bg-primary/10 border-primary/30',
    icon: Info,
    iconColor: 'text-primary',
  },
};

export const AlertPanel = ({ alerts }: AlertPanelProps) => {
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  
  const visibleAlerts = alerts.filter(a => !dismissedAlerts.includes(a.id));
  
  if (visibleAlerts.length === 0) {
    return (
      <div className="glass-card p-6 fade-in">
        <h3 className="font-semibold text-lg mb-4">System Alerts</h3>
        <div className="flex items-center justify-center py-8 text-muted-foreground">
          <Info className="w-5 h-5 mr-2" />
          <span>No active alerts</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className="glass-card p-6 fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">System Alerts</h3>
        <span className="text-sm text-muted-foreground">
          {visibleAlerts.length} active
        </span>
      </div>
      
      <div className="space-y-3">
        {visibleAlerts.map((alert) => {
          const style = alertStyles[alert.type];
          const Icon = style.icon;
          
          return (
            <div 
              key={alert.id}
              className={cn(
                "p-4 rounded-lg border transition-all",
                style.bg,
                alert.type === 'critical' && "pulse-alert"
              )}
            >
              <div className="flex items-start gap-3">
                <Icon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", style.iconColor)} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{alert.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
                </div>
                <button 
                  onClick={() => setDismissedAlerts([...dismissedAlerts, alert.id])}
                  className="p-1 hover:bg-secondary rounded transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
