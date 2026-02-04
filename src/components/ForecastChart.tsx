import { HourlyData, CRITICAL_THRESHOLD, WARNING_THRESHOLD } from "@/lib/mockData";
import {
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Line,
  ComposedChart,
} from "recharts";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ForecastChartProps {
  data: HourlyData[];
}

type TimeRange = '24h' | '48h' | '72h';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as HourlyData;
    return (
      <div className="glass-card p-4 border border-border shadow-xl">
        <p className="font-semibold text-sm mb-2">{data.time}</p>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Demand:</span>
            <span className="font-mono text-primary">{data.demand.toLocaleString()} MW</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Predicted:</span>
            <span className="font-mono text-accent">{data.predicted.toLocaleString()} MW</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Temperature:</span>
            <span className="font-mono">{data.temperature}°C</span>
          </div>
          {data.isPeak && (
            <div className="pt-2 border-t border-border mt-2">
              <span className="text-xs text-warning font-medium">⚡ Peak Hour</span>
            </div>
          )}
          {data.isCritical && (
            <div className="pt-2 border-t border-border mt-2">
              <span className="text-xs text-destructive font-medium">⚠️ Critical Threshold</span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

export const ForecastChart = ({ data }: ForecastChartProps) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('24h');
  
  const rangeHours = { '24h': 24, '48h': 48, '72h': 72 };
  const filteredData = data.slice(0, rangeHours[timeRange]);
  
  // Find peak hour
  const peakDemand = Math.max(...filteredData.map(d => d.demand));
  const peakIndex = filteredData.findIndex(d => d.demand === peakDemand);
  
  return (
    <div className="glass-card p-6 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="font-semibold text-lg">Demand Forecast</h3>
          <p className="text-sm text-muted-foreground">
            Predicted electricity demand with peak highlighting
          </p>
        </div>
        
        <div className="flex gap-2">
          {(['24h', '48h', '72h'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                timeRange === range 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {range}
            </button>
          ))}
        </div>
      </div>
      
      <div className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={filteredData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="demandGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(199 89% 48%)" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="hsl(199 89% 48%)" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="hsl(222 47% 16%)" 
              vertical={false}
            />
            
            <XAxis 
              dataKey="time" 
              stroke="hsl(215 20% 55%)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              interval={timeRange === '24h' ? 2 : timeRange === '48h' ? 5 : 8}
            />
            
            <YAxis 
              stroke="hsl(215 20% 55%)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
              domain={[4000, 9000]}
            />
            
            <Tooltip content={<CustomTooltip />} />
            
            {/* Critical threshold line */}
            <ReferenceLine 
              y={CRITICAL_THRESHOLD} 
              stroke="hsl(0 72% 51%)" 
              strokeDasharray="5 5"
              label={{ 
                value: 'Critical', 
                position: 'right',
                fill: 'hsl(0 72% 51%)',
                fontSize: 11
              }}
            />
            
            {/* Warning threshold line */}
            <ReferenceLine 
              y={WARNING_THRESHOLD} 
              stroke="hsl(38 92% 50%)" 
              strokeDasharray="5 5"
              label={{ 
                value: 'Warning', 
                position: 'right',
                fill: 'hsl(38 92% 50%)',
                fontSize: 11
              }}
            />
            
            {/* Actual demand area */}
            <Area
              type="monotone"
              dataKey="demand"
              stroke="hsl(199 89% 48%)"
              strokeWidth={2}
              fill="url(#demandGradient)"
            />
            
            {/* Predicted line */}
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="hsl(32 95% 55%)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      
      <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-primary" />
          <span className="text-xs text-muted-foreground">Actual Demand</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-accent" style={{ borderStyle: 'dashed', borderWidth: '1px 0' }} />
          <span className="text-xs text-muted-foreground">Predicted</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-destructive" style={{ borderStyle: 'dashed', borderWidth: '1px 0' }} />
          <span className="text-xs text-muted-foreground">Critical ({CRITICAL_THRESHOLD} MW)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-warning" style={{ borderStyle: 'dashed', borderWidth: '1px 0' }} />
          <span className="text-xs text-muted-foreground">Warning ({WARNING_THRESHOLD} MW)</span>
        </div>
      </div>
    </div>
  );
};
