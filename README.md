# PeakSense — Delhi Electricity Demand Predictor

PeakSense is a lightweight React + Vite dashboard that visualizes and forecasts electricity demand in Delhi NCR.

- Simulated “actual” demand and temperature for visualization
- Model-driven forecasting using linear regression with features: lag1, lag24, hour-of-day, temperature
- Alerts and severity indicators driven by fixed thresholds
- Charts for demand forecast and temperature correlation

## Tech Stack
- React, TypeScript, Vite
- Tailwind CSS, shadcn-ui
- Recharts

## Getting Started
Requirements: Node.js 18+ and npm.

```sh
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm test
```

The app starts on the Vite default port (e.g., http://localhost:5173/).

## Scripts
- dev: start the development server
- build: production build
- preview: preview built assets
- test / test:watch: run tests

## Forecasting Model Overview
The dashboard keeps the UI data shape unchanged while producing a model-based “predicted” series:
- Train linear regression on the early portion of the generated series
- Features: lagged demand (t-1, t-24), hour-of-day, temperature
- Recursive prediction with soft blending for stability and clear diurnal peaks

## Deployment
Build the app and serve the dist folder with any static host.

```sh
npm run build
npm run preview
```

## License
MIT
