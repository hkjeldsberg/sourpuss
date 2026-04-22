import { describe, expect, it } from 'vitest';
import {
  calculateMuMax,
  fermentation_forecaster,
  getHydrationEffect,
  getLagPhase,
  modifiedGompertz,
} from './forecaster.js';
import { A_BASE, T_MIN } from './constants.js';

describe('calculateMuMax', () => {
  it('is positive and grows with temperature above T_MIN', () => {
    expect(calculateMuMax(18)).toBeGreaterThan(0);
    expect(calculateMuMax(28)).toBeGreaterThan(calculateMuMax(18));
  });

  it('returns 0 at or below T_MIN', () => {
    expect(calculateMuMax(T_MIN)).toBe(0);
    expect(calculateMuMax(0)).toBe(0);
  });

  it('throws on non-number input', () => {
    expect(() => calculateMuMax('warm')).toThrow(TypeError);
    expect(() => calculateMuMax(NaN)).toThrow(TypeError);
  });
});

describe('getLagPhase', () => {
  it('returns 30/I for normal inoculum', () => {
    expect(getLagPhase(20)).toBe(1.5);
    expect(getLagPhase(10)).toBe(3);
  });

  it('clamps zero/negative inoculum away from division blowup', () => {
    expect(Number.isFinite(getLagPhase(0))).toBe(true);
    expect(Number.isFinite(getLagPhase(-5))).toBe(true);
  });
});

describe('getHydrationEffect', () => {
  it('returns 1 at the base hydration (65%)', () => {
    expect(getHydrationEffect(65)).toBeCloseTo(1, 6);
  });

  it('returns ~1.15 at 75% hydration', () => {
    expect(getHydrationEffect(75)).toBeCloseTo(1.15, 6);
  });

  it('returns <1 at dry hydration', () => {
    expect(getHydrationEffect(50)).toBeLessThan(1);
  });
});

describe('modifiedGompertz', () => {
  const MU_REALISTIC = 16.6; // ~mu_eff at 24°C, 75% hydration under B=0.19

  it('starts near 0 well before lambda', () => {
    expect(modifiedGompertz(0, 100, MU_REALISTIC, 1.5)).toBeLessThan(2);
  });

  it('approaches A asymptotically for large t', () => {
    expect(modifiedGompertz(24, 100, MU_REALISTIC, 1.5)).toBeGreaterThan(95);
    expect(modifiedGompertz(100, 100, MU_REALISTIC, 1.5)).toBeLessThanOrEqual(100);
  });

  it('never returns NaN or Infinity for extreme inputs', () => {
    expect(Number.isFinite(modifiedGompertz(-100, 100, MU_REALISTIC, 1.5))).toBe(true);
    expect(Number.isFinite(modifiedGompertz(1e6, 100, MU_REALISTIC, 1.5))).toBe(true);
  });

  it('returns 0 if A or mu is non-positive', () => {
    expect(modifiedGompertz(10, 0, 0.1, 1)).toBe(0);
    expect(modifiedGompertz(10, 100, 0, 1)).toBe(0);
  });
});

describe('fermentation_forecaster', () => {
  it('produces an active forecast with realistic shape at moderate inputs', () => {
    const r = fermentation_forecaster(24, 75, 20);
    expect(r.status).toBe('active');
    expect(r.curve.length).toBeGreaterThan(0);
    expect(r.curve[0].co2).toBeLessThan(2);
    const last = r.curve[r.curve.length - 1].co2;
    expect(last).toBeGreaterThan(r.curve[0].co2);
    expect(last).toBeLessThanOrEqual(A_BASE);
    expect(last).toBeGreaterThan(80);
    expect(r.t_peak).toBeGreaterThan(4);
    expect(r.t_peak).toBeLessThan(10);
    expect(r.lambda).toBeCloseTo(1.5, 4);
    expect(r.mu_eff).toBeGreaterThan(0);
  });

  it('produces a monotonically non-decreasing curve', () => {
    const r = fermentation_forecaster(22, 72, 15);
    for (let i = 1; i < r.curve.length; i++) {
      expect(r.curve[i].co2).toBeGreaterThanOrEqual(r.curve[i - 1].co2 - 1e-9);
    }
  });

  it('returns dormant status below T_MIN', () => {
    const r = fermentation_forecaster(2, 75, 20);
    expect(r.status).toBe('dormant');
    expect(r.t_peak).toBeNull();
    expect(r.curve.every((pt) => pt.co2 === 0)).toBe(true);
  });

  it('returns dormant exactly at T_MIN (4.0°C)', () => {
    const r = fermentation_forecaster(4.0, 75, 20);
    expect(r.status).toBe('dormant');
  });

  it('clamps zero/negative inoculum to the minimum', () => {
    const r = fermentation_forecaster(25, 75, 0);
    expect(r.status).toBe('active');
    expect(Number.isFinite(r.lambda)).toBe(true);
    expect(r.inputs.inoculum).toBe(1);
  });

  it('clamps inputs out of range', () => {
    const r = fermentation_forecaster(50, 200, 80);
    expect(r.inputs.temperature).toBe(35);
    expect(r.inputs.hydration).toBe(100);
    expect(r.inputs.inoculum).toBe(50);
  });

  it('tolerates negative time values without producing NaN', () => {
    const r = fermentation_forecaster(24, 75, 20, [-5, 0, 6, 12, 24]);
    expect(r.curve.every((pt) => Number.isFinite(pt.co2))).toBe(true);
    // Negative time is clamped to 0, so it matches the curve[0] value rather
    // than going below it.
    expect(r.curve[0].co2).toBeLessThan(2);
  });

  it('cooler temps push the peak later in time', () => {
    const warm = fermentation_forecaster(28, 75, 20);
    const cool = fermentation_forecaster(18, 75, 20);
    expect(cool.t_peak).toBeGreaterThan(warm.t_peak);
  });

  it('larger inoculum shortens the lag phase', () => {
    const small = fermentation_forecaster(24, 75, 5);
    const big = fermentation_forecaster(24, 75, 30);
    expect(big.lambda).toBeLessThan(small.lambda);
  });

  it('throws on non-numeric inputs', () => {
    expect(() => fermentation_forecaster('hot', 75, 20)).toThrow(TypeError);
    expect(() => fermentation_forecaster(24, null, 20)).toThrow(TypeError);
  });

  it('t_peak roughly matches the time at which curve crosses 80% of A', () => {
    const r = fermentation_forecaster(24, 75, 20, Array.from({ length: 241 }, (_, i) => i * 0.1));
    const idx = r.curve.findIndex((pt) => pt.co2 >= 0.8 * A_BASE);
    const tAt80 = r.curve[idx].hour;
    expect(Math.abs(tAt80 - r.t_peak)).toBeLessThan(0.2);
  });
});
