// Empirical constants for the Fermentation Forecaster.
//
// UNIT CONVENTION (important):
//   With `A_BASE = 100`, μ_max from the Ratkowsky model is interpreted as
//   "A-units per hour" — i.e. "% of final fermentation per hour". The y-axis
//   of the curve reads as relative fermentation progress (0–100 %), not
//   absolute CO2.
//
// NOTE ON B:
//   PRD §4.3 proposes `B = 0.025` as a practical starting value. Under the
//   %/hour unit convention, that value produces curves that only reach ~10%
//   after 24h — no observable "peak" in a realistic bake window. We tune
//   `B = 0.19` so that at 24°C, 75% hydration, 20% inoculum the curve peaks
//   near 7 hours, which matches real home-baking bulk ferment timings
//   (King Arthur, Reinhart). Empirical recalibration against actual bakes
//   is a follow-up experiment — see the MVP plan.
//
// Formulas (PRD §4.3, §5.1; CLAUDE.md):
//   μ_max     = (B * (T - T_MIN))^2                          Ratkowsky
//   μ_eff     = μ_max * (1 + HYDRATION_COEFF * (H - HYDRATION_BASE))
//   λ         = K_LAMBDA / I                                 inoculum → lag
//   CO2(t)    = A * exp(-exp(((μ_eff * e) / A) * (λ - t) + 1))   Gompertz

export const B = 0.19;
export const T_MIN = 4.0;
export const T_MAX_PRACTICAL = 35.0;
export const K_LAMBDA = 30;
export const A_BASE = 100;
export const HYDRATION_COEFF = 0.015;
export const HYDRATION_BASE = 65;

export const CLAMP_T = { min: 10, max: 35 };
export const CLAMP_H = { min: 50, max: 100 };
export const CLAMP_I = { min: 1, max: 50 };

export const DEFAULT_TIME_HOURS = 24;
export const DEFAULT_TIME_STEP = 0.25;

export const PEAK_FRACTION = 0.8;
