import { describe, expect, it } from 'vitest';
import { computeForecast, toForecastContext } from './forecastSummary.js';

describe('computeForecast', () => {
  it('returns null when any input is blank', () => {
    expect(computeForecast({ temperature: '', hydration: '75', inoculum: '20' })).toBeNull();
    expect(computeForecast({ temperature: '24', hydration: '', inoculum: '20' })).toBeNull();
    expect(computeForecast({ temperature: '24', hydration: '75', inoculum: '' })).toBeNull();
  });

  it('returns null when an input is not numeric', () => {
    expect(computeForecast({ temperature: 'warm', hydration: '75', inoculum: '20' })).toBeNull();
  });

  it('returns a forecast object when all inputs are numeric strings', () => {
    const r = computeForecast({ temperature: '24', hydration: '75', inoculum: '20' });
    expect(r?.status).toBe('active');
    expect(r?.t_peak).toBeGreaterThan(0);
  });
});

describe('toForecastContext', () => {
  it('returns undefined for null forecast', () => {
    expect(toForecastContext(null)).toBeUndefined();
  });

  it('extracts a compact summary suitable for backend injection', () => {
    const forecast = computeForecast({ temperature: '24', hydration: '75', inoculum: '20' });
    const ctx = toForecastContext(forecast);
    expect(ctx).toMatchObject({
      status: 'active',
      temperature: 24,
      hydration: 75,
      inoculum: 20,
    });
    expect(ctx.t_peak).toBeGreaterThan(0);
    expect('curve' in ctx).toBe(false);
  });
});
