import { HourlyData } from "@/lib/mockData";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
} from "recharts";

interface TemperatureCorrelationProps {
  data: HourlyData[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as HourlyData;
    return (
      <div className="glass-card p-4 border border-border shadow-xl">
        <p className="font-semibold text-sm mb-2">{data.time}</p>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Temperature:</span>
            <span className="font-mono">{data.temperature}°C</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Demand:</span>
            <span className="font-mono text-primary">{data.demand.toLocaleString()} MW</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export const TemperatureCorrelation = ({ data }: TemperatureCorrelationProps) => {
  const next24h = data.slice(0, 24);
  
  // Calculate correlation coefficient
  const temps = next24h.map(d => d.temperature);
  const demands = next24h.map(d => d.demand);
  const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
  const avgDemand = demands.reduce((a, b) => a + b, 0) / demands.length;
  
  const numerator = next24h.reduce((sum, d, i) => 
    sum + (d.temperature - avgTemp) * (d.demand - avgDemand), 0);
  const denominator = Math.sqrt(
    temps.reduce((sum, t) => sum + Math.pow(t - avgTemp, 2), 0) *
    demands.reduce((sum, d) => sum + Math.pow(d - avgDemand, 2), 0)
  );
  const correlation = (numerator / denominator).toFixed(2);
  
  return (
    <div className="glass-card p-6 fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold text-lg">Temperature vs Demand</h3>
          <p className="text-sm text-muted-foreground">
            Correlation analysis for next 24 hours
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Correlation</p>
          <p className="font-mono text-2xl font-bold text-primary">{correlation}</p>
        </div>
      </div>
      
      <div className="h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="hsl(222 47% 16%)" 
            />
            <XAxis 
              type="number" 
              dataKey="temperature" 
              name="Temperature" 
              unit="°C"
              stroke="hsl(215 20% 55%)"
              fontSize={11}
              tickLine={false}
              domain={['dataMin - 2', 'dataMax + 2']}
            />
            <YAxis 
              type="number" 
              dataKey="demand" 
              name="Demand" 
              unit=" MW"
              stroke="hsl(215 20% 55%)"
              fontSize={11}
              tickLine={false}
              tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
            />
            <ZAxis range={[50, 200]} />
            <Tooltip content={<CustomTooltip />} />
            <Scatter 
              name="Demand vs Temperature" 
              data={next24h} 
              fill="hsl(199 89% 48%)"
              fillOpacity={0.7}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-sm text-muted-foreground">
          Strong positive correlation indicates higher temperatures drive increased electricity demand, 
          typical during Delhi's summer heatwave conditions.
        </p>
      </div>
    </div>
  );
};
