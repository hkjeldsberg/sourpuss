import { fermentation_forecaster } from './forecaster.js';

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function computeForecast({ temperature, hydration, inoculum }) {
  const T = toNumber(temperature);
  const H = toNumber(hydration);
  const I = toNumber(inoculum);
  if (T === null || H === null || I === null) return null;
  return fermentation_forecaster(T, H, I);
}

export function toForecastContext(forecast) {
  if (!forecast) return undefined;
  return {
    status: forecast.status,
    temperature: forecast.inputs.temperature,
    hydration: forecast.inputs.hydration,
    inoculum: forecast.inputs.inoculum,
    t_peak: forecast.t_peak,
  };
}
