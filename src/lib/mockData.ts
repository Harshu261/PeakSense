// Mock electricity demand and temperature data for Delhi summer
export interface HourlyData {
  hour: string;
  time: string;
  demand: number; // in MW
  temperature: number; // in Celsius
  predicted: number;
  isPeak: boolean;
  isCritical: boolean;
}

export interface AlertData {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
}

// Critical threshold for Delhi (typical summer peak capacity ~8000 MW)
export const CRITICAL_THRESHOLD = 7500;
export const WARNING_THRESHOLD = 6500;
export const PEAK_CAPACITY = 8200;

// Generate realistic Delhi summer demand data with a simple forecasting pipeline
export const generateForecastData = (): HourlyData[] => {
  const HORIZON = 72;
  const TRAIN_SIZE = 48; // use the first 48 hours for training, forecast remainder
  const now = new Date();

  // Helper: matrix inversion via Gaussian elimination (small n)
  const invertMatrix = (A: number[][]): number[][] => {
    const n = A.length;
    const aug = A.map((row, i) => [...row, ...Array(n).fill(0).map((_, j) => (i === j ? 1 : 0))]);
    for (let col = 0; col < n; col++) {
      // pivot selection
      let pivot = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
      }
      const pivotVal = aug[pivot][col];
      if (Math.abs(pivotVal) < 1e-8) throw new Error('Singular matrix');
      // swap
      if (pivot !== col) [aug[col], aug[pivot]] = [aug[pivot], aug[col]];
      // normalize pivot row
      for (let c = 0; c < 2 * n; c++) aug[col][c] /= pivotVal;
      // eliminate other rows
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = aug[r][col];
        for (let c = 0; c < 2 * n; c++) aug[r][c] -= factor * aug[col][c];
      }
    }
    return aug.map(row => row.slice(n));
  };

  const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

  // Generate temperature and "actual" demand (for training & UI area) using existing heuristic
  const hours: number[] = [];
  const dates: Date[] = [];
  const temps: number[] = [];
  const actualDemand: number[] = [];

  for (let i = 0; i < HORIZON; i++) {
    const date = new Date(now.getTime() + i * 60 * 60 * 1000);
    const hour = date.getHours();
    hours.push(hour);
    dates.push(date);

    const baseTemp = 38;
    const tempVariation = Math.sin((hour - 6) * Math.PI / 12) * 8;
    const temperature = Math.round((baseTemp + tempVariation + Math.random() * 2) * 10) / 10;
    temps.push(temperature);

    const baseDemand = 5000;
    const tempFactor = (temperature - 30) * 100;
    const timeOfDayFactor = hour >= 10 && hour <= 20 ? 1500 : hour >= 6 && hour <= 22 ? 800 : 0;
    const peakHourBoost = hour >= 14 && hour <= 18 ? 800 : 0;
    const randomVariation = Math.random() * 400 - 200;
    actualDemand.push(Math.round(baseDemand + tempFactor + timeOfDayFactor + peakHourBoost + randomVariation));
  }

  // Build training matrix X and target y using lags (t-1, t-24), hour of day, temperature
  const startIdx = 24; // need 24h history for lag-24
  const dim = 5; // [intercept, lag1, lag24, hour, temp]
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = startIdx; i < TRAIN_SIZE; i++) {
    const row = [
      1,
      actualDemand[i - 1],
      actualDemand[i - 24],
      hours[i],
      temps[i],
    ];
    X.push(row);
    y.push(actualDemand[i]);
  }

  // Fit via normal equation: beta = (X^T X)^-1 X^T y
  const XT: number[][] = Array(dim).fill(0).map(() => Array(X.length).fill(0));
  for (let r = 0; r < X.length; r++) {
    for (let c = 0; c < dim; c++) XT[c][r] = X[r][c];
  }
  const XTX: number[][] = Array(dim).fill(0).map(() => Array(dim).fill(0));
  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < dim; j++) {
      let s = 0;
      for (let k = 0; k < X.length; k++) s += XT[i][k] * X[k][j];
      XTX[i][j] = s;
    }
  }
  const invXTX = invertMatrix(XTX);
  const XTy: number[] = Array(dim).fill(0);
  for (let i = 0; i < dim; i++) {
    let s = 0;
    for (let k = 0; k < X.length; k++) s += XT[i][k] * y[k];
    XTy[i] = s;
  }
  const beta: number[] = invXTX.map(row => dot(row, XTy));

  // Generate model-driven predictions (in-sample + recursive forecast) with soft blending
  const predicted: number[] = Array(HORIZON).fill(0);
  for (let i = 0; i < HORIZON; i++) {
    const lag1 = i > 0 ? (predicted[i - 1] || actualDemand[i - 1]) : actualDemand[i];
    const lag24 = i >= 24 ? (predicted[i - 24] || actualDemand[i - 24]) : (i > 0 ? actualDemand[i - 1] : actualDemand[i]);
    const features = [1, lag1, lag24, hours[i], temps[i]];

    const pModel = dot(beta, features);
    const tempShock = i > 0 ? (temps[i] - temps[i - 1]) * 25 : 0; // controlled variability from temperature changes
    const diurnalPulse = Math.sin((hours[i] - 6) * Math.PI / 12) * 40; // gentle day-night pulse
    const noise = Math.random() * 20 - 10; // small noise to avoid over-smoothing

    const pAdj = pModel + 0.3 * tempShock + 0.3 * diurnalPulse + noise;
    let pBlend = 0.7 * pAdj + 0.3 * actualDemand[i]; // soft blending: 70% model, 30% actual

    // keep predictions within plausible capacity bounds without hard ±% clamps
    pBlend = Math.max(3000, Math.min(PEAK_CAPACITY + 800, pBlend));

    predicted[i] = Math.round(pBlend);
  }

  // Assemble output data keeping shape and flags
  const data: HourlyData[] = [];
  for (let i = 0; i < HORIZON; i++) {
    const date = dates[i];
    const hour = hours[i];
    const demand = actualDemand[i];
    const temperature = temps[i];
    const isPeak = hour >= 15 && hour <= 17;
    const isCritical = demand >= CRITICAL_THRESHOLD;
    data.push({
      hour: `${i}h`,
      time: date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
      demand,
      temperature,
      predicted: predicted[i],
      isPeak,
      isCritical,
    });
  }

  return data;
};

export const generateAlerts = (data: HourlyData[]): AlertData[] => {
  const alerts: AlertData[] = [];
  const now = new Date();
  
  // Check for critical peaks in next 24 hours
  const next24h = data.slice(0, 24);
  const criticalHours = next24h.filter(d => d.demand >= CRITICAL_THRESHOLD);
  const warningHours = next24h.filter(d => d.demand >= WARNING_THRESHOLD && d.demand < CRITICAL_THRESHOLD);
  const peakDemand = Math.max(...next24h.map(d => d.demand));
  const peakHour = next24h.find(d => d.demand === peakDemand);
  
  if (criticalHours.length > 0) {
    alerts.push({
      id: '1',
      type: 'critical',
      title: 'Critical Demand Alert',
      message: `Demand expected to exceed ${CRITICAL_THRESHOLD} MW during ${criticalHours.length} hour(s) today. Load shedding may be required.`,
      timestamp: now.toISOString(),
    });
  }
  
  if (peakHour) {
    alerts.push({
      id: '2',
      type: 'warning',
      title: 'Peak Demand Forecast',
      message: `Expected peak of ${peakDemand} MW at ${peakHour.time} with temperature of ${peakHour.temperature}°C.`,
      timestamp: now.toISOString(),
    });
  }
  
  if (warningHours.length > 3) {
    alerts.push({
      id: '3',
      type: 'info',
      title: 'Extended High Demand',
      message: `High demand (>${WARNING_THRESHOLD} MW) expected for ${warningHours.length} consecutive hours. Consider demand response measures.`,
      timestamp: now.toISOString(),
    });
  }
  
  return alerts;
};

export const getCurrentStats = (data: HourlyData[]) => {
  const current = data[0];
  const next24h = data.slice(0, 24);
  const peakDemand = Math.max(...next24h.map(d => d.demand));
  const peakHour = next24h.find(d => d.demand === peakDemand);
  const avgDemand = Math.round(next24h.reduce((sum, d) => sum + d.demand, 0) / 24);
  const maxTemp = Math.max(...next24h.map(d => d.temperature));
  
  return {
    currentDemand: current.demand,
    currentTemp: current.temperature,
    peakDemand,
    peakTime: peakHour?.time || 'N/A',
    avgDemand,
    maxTemp,
    capacityUsage: Math.round((current.demand / PEAK_CAPACITY) * 100),
  };
};
