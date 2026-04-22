import { useEffect, useState } from 'react';
import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, []);
  return reduced;
}

function CalmTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { hour, co2 } = payload[0].payload;
  return (
    <div className="rounded-md bg-[var(--color-surface)] border border-[var(--color-muted-lavender)]/30 px-3 py-2 text-xs text-[var(--color-parchment)]">
      <div>{hour.toFixed(1)}h</div>
      <div className="text-[var(--color-flour-gold)]">{co2.toFixed(0)}% of peak</div>
    </div>
  );
}

export default function ForecastChart({ forecast }) {
  const reducedMotion = useReducedMotion();
  if (!forecast || forecast.status !== 'active' || !forecast.curve?.length) return null;

  return (
    <figure className="oracle-reveal space-y-2">
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={forecast.curve} margin={{ top: 12, right: 16, bottom: 8, left: 0 }}>
          <XAxis
            dataKey="hour"
            type="number"
            domain={[0, 'dataMax']}
            tickFormatter={(h) => `${Math.round(h)}h`}
            stroke="var(--color-muted-lavender)"
            fontSize={11}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
            stroke="var(--color-muted-lavender)"
            fontSize={11}
            tickLine={false}
            width={40}
          />
          <Tooltip content={<CalmTooltip />} cursor={{ stroke: 'var(--color-muted-lavender)', strokeDasharray: '2 4' }} />
          {Number.isFinite(forecast.t_peak) && (
            <ReferenceLine
              x={forecast.t_peak}
              stroke="var(--color-flour-gold)"
              strokeDasharray="3 3"
              label={{
                value: '≈ peak',
                fill: 'var(--color-flour-gold)',
                fontSize: 11,
                position: 'top',
              }}
            />
          )}
          <Line
            type="monotone"
            dataKey="co2"
            stroke="var(--color-crust-amber)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={!reducedMotion}
            animationDuration={900}
            animationEasing="ease-in-out"
          />
        </LineChart>
      </ResponsiveContainer>
      <figcaption className="text-xs italic text-[var(--color-muted-lavender)] text-center">
        A vision of your dough's rise — not a promise.
      </figcaption>
    </figure>
  );
}
