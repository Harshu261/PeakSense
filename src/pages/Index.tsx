import { useState, useEffect } from "react";
import { Zap, Thermometer, Clock, TrendingUp } from "lucide-react";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/StatCard";
import { HeatIndicator } from "@/components/HeatIndicator";
import { DemandGauge } from "@/components/DemandGauge";
import { AlertPanel } from "@/components/AlertPanel";
import { ForecastChart } from "@/components/ForecastChart";
import { TemperatureCorrelation } from "@/components/TemperatureCorrelation";
import { PeakHourCard } from "@/components/PeakHourCard";
import { 
  generateForecastData, 
  generateAlerts, 
  getCurrentStats,
  HourlyData,
  AlertData
} from "@/lib/mockData";

const Index = () => {
  const [forecastData, setForecastData] = useState<HourlyData[]>([]);
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  
  const refreshData = () => {
    const data = generateForecastData();
    setForecastData(data);
    setAlerts(generateAlerts(data));
    setLastUpdated(new Date());
  };
  
  useEffect(() => {
    refreshData();
    
    // Auto-refresh every 5 minutes
    const interval = setInterval(refreshData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);
  
  if (forecastData.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Loading forecast data...</span>
        </div>
      </div>
    );
  }
  
  const stats = getCurrentStats(forecastData);
  
  return (
    <div className="min-h-screen bg-background">
      <Header onRefresh={refreshData} lastUpdated={lastUpdated} />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Top Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Current Demand"
            value={stats.currentDemand.toLocaleString()}
            unit="MW"
            icon={Zap}
            variant="primary"
            subtext={`${stats.capacityUsage}% of capacity`}
          />
          <StatCard
            label="Current Temperature"
            value={stats.currentTemp}
            unit="°C"
            icon={Thermometer}
            variant={stats.currentTemp >= 42 ? 'critical' : stats.currentTemp >= 38 ? 'warning' : 'accent'}
            subtext="Delhi NCR"
          />
          <StatCard
            label="Peak Time Today"
            value={stats.peakTime}
            icon={Clock}
            variant="warning"
            subtext={`Expected ${stats.peakDemand.toLocaleString()} MW`}
          />
          <StatCard
            label="24h Average"
            value={stats.avgDemand.toLocaleString()}
            unit="MW"
            icon={TrendingUp}
            subtext={`Max temp: ${stats.maxTemp}°C`}
          />
        </div>
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-6">
            <ForecastChart data={forecastData} />
            <TemperatureCorrelation data={forecastData} />
          </div>
          
          {/* Right Column - Indicators & Alerts */}
          <div className="space-y-6">
            <PeakHourCard 
              peakDemand={stats.peakDemand}
              peakTime={stats.peakTime}
              currentDemand={stats.currentDemand}
            />
            <DemandGauge currentDemand={stats.currentDemand} />
            <HeatIndicator temperature={stats.currentTemp} />
            <AlertPanel alerts={alerts} />
          </div>
        </div>
        
        {/* Footer */}
        <footer className="text-center py-8 border-t border-border mt-8">
          <p className="text-sm text-muted-foreground">
            PeakSense — Electricity Demand Prediction for Delhi NCR
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Data refreshes automatically every 5 minutes • Summer heatwave monitoring active
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
