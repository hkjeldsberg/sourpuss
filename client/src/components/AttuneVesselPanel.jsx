import { useEffect, useState } from 'react';
import { CLAMP_H, CLAMP_I, CLAMP_T } from '../utils/constants.js';

const STORAGE_KEY = 'oracle.attunement';

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { temperature: '', hydration: '', inoculum: '' };
    const parsed = JSON.parse(raw);
    return {
      temperature: parsed.temperature ?? '',
      hydration: parsed.hydration ?? '',
      inoculum: parsed.inoculum ?? '',
    };
  } catch {
    return { temperature: '', hydration: '', inoculum: '' };
  }
}

export default function AttuneVesselPanel({ values, onChange }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stored = readStorage();
    if (stored.temperature || stored.hydration || stored.inoculum) {
      onChange(stored);
      setOpen(true);
    }
  }, [onChange]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [values]);

  function field(key, { label, hint, ...inputProps }) {
    return (
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[var(--color-parchment)]/90">{label}</span>
        <input
          type="number"
          inputMode="decimal"
          value={values[key]}
          onChange={(e) => onChange({ ...values, [key]: e.target.value })}
          className="bg-[var(--color-surface)] border border-[var(--color-muted-lavender)]/30 focus:border-[var(--color-flour-gold)] focus:outline-none rounded px-3 py-2 text-[var(--color-parchment)] transition-colors duration-200"
          {...inputProps}
        />
        <span className="text-xs text-[var(--color-muted-lavender)]">{hint}</span>
      </label>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="text-sm italic text-[var(--color-muted-lavender)] hover:text-[var(--color-flour-gold)] transition-colors duration-200 flex items-center gap-2"
        aria-expanded={open}
      >
        <span
          className="inline-block transition-transform duration-200"
          style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}
          aria-hidden="true"
        >
          ›
        </span>
        Attune the vessel (temperature, hydration, starter)
      </button>

      {open && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-md border border-[var(--color-muted-lavender)]/20 bg-[var(--color-surface)]/40 transition-all duration-200">
          {field('temperature', {
            label: 'Temperature (°C)',
            hint: `${CLAMP_T.min}–${CLAMP_T.max}°C`,
            step: 0.5,
            placeholder: '24',
          })}
          {field('hydration', {
            label: 'Hydration (%)',
            hint: `${CLAMP_H.min}–${CLAMP_H.max}%`,
            step: 1,
            placeholder: '75',
          })}
          {field('inoculum', {
            label: 'Starter (%)',
            hint: `${CLAMP_I.min}–${CLAMP_I.max}%`,
            step: 1,
            placeholder: '20',
          })}
        </div>
      )}
    </div>
  );
}
