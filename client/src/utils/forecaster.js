import {
  A_BASE,
  B,
  CLAMP_H,
  CLAMP_I,
  CLAMP_T,
  DEFAULT_TIME_HOURS,
  DEFAULT_TIME_STEP,
  HYDRATION_BASE,
  HYDRATION_COEFF,
  K_LAMBDA,
  PEAK_FRACTION,
  T_MIN,
} from './constants.js';

const E = Math.E;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));

function requireNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`);
  }
}

export function calculateMuMax(temperatureC) {
  requireNumber(temperatureC, 'temperatureC');
  if (temperatureC <= T_MIN) return 0;
  return (B * (temperatureC - T_MIN)) ** 2;
}

export function getLagPhase(inoculumPct) {
  requireNumber(inoculumPct, 'inoculumPct');
  const i = Math.max(inoculumPct, CLAMP_I.min);
  return K_LAMBDA / i;
}

export function getHydrationEffect(hydrationPct) {
  requireNumber(hydrationPct, 'hydrationPct');
  return 1 + HYDRATION_COEFF * (hydrationPct - HYDRATION_BASE);
}

export function modifiedGompertz(t, A, mu, lambda) {
  requireNumber(t, 't');
  requireNumber(A, 'A');
  requireNumber(mu, 'mu');
  requireNumber(lambda, 'lambda');
  if (A <= 0 || mu <= 0) return 0;
  const tSafe = Math.max(t, 0);
  const innerExponent = ((mu * E) / A) * (lambda - tSafe) + 1;
  const bounded = clamp(innerExponent, -700, 700);
  return A * Math.exp(-Math.exp(bounded));
}

function buildDefaultTimeArray() {
  const points = Math.floor(DEFAULT_TIME_HOURS / DEFAULT_TIME_STEP) + 1;
  return Array.from({ length: points }, (_, i) => Number((i * DEFAULT_TIME_STEP).toFixed(3)));
}

export function fermentation_forecaster(
  temperatureC,
  hydrationPct,
  inoculumPct,
  timeArray = buildDefaultTimeArray(),
) {
  requireNumber(temperatureC, 'temperatureC');
  requireNumber(hydrationPct, 'hydrationPct');
  requireNumber(inoculumPct, 'inoculumPct');
  if (!Array.isArray(timeArray)) {
    throw new TypeError('timeArray must be an array');
  }

  // Dormancy check on the raw temperature — happens BEFORE the clamp so a
  // cold-kitchen user who enters T=3°C sees the "dough sleeps" message
  // instead of silently being clamped to 10°C.
  if (temperatureC <= T_MIN) {
    const H = clamp(hydrationPct, CLAMP_H.min, CLAMP_H.max);
    const I = clamp(inoculumPct, CLAMP_I.min, CLAMP_I.max);
    return {
      status: 'dormant',
      message: 'The dough sleeps — the room is too cold.',
      curve: timeArray.map((t) => ({ hour: t, co2: 0 })),
      t_peak: null,
      mu_eff: 0,
      lambda: null,
      A: A_BASE,
      inputs: { temperature: temperatureC, hydration: H, inoculum: I },
    };
  }

  const T = clamp(temperatureC, CLAMP_T.min, CLAMP_T.max);
  const H = clamp(hydrationPct, CLAMP_H.min, CLAMP_H.max);
  const I = clamp(inoculumPct, CLAMP_I.min, CLAMP_I.max);

  const mu_max = calculateMuMax(T);
  const mu_eff = Math.max(mu_max * getHydrationEffect(H), 1e-4);
  const lambda = getLagPhase(I);
  const A = A_BASE;

  const curve = timeArray.map((t) => {
    requireNumber(t, 'timeArray[i]');
    return { hour: t, co2: modifiedGompertz(t, A, mu_eff, lambda) };
  });

  const t_peak = lambda + (A / (mu_eff * E)) * (1 - Math.log(-Math.log(PEAK_FRACTION)));

  return {
    status: 'active',
    curve,
    t_peak,
    mu_eff,
    lambda,
    A,
    inputs: { temperature: T, hydration: H, inoculum: I },
  };
}
