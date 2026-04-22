import { useCallback, useState } from 'react';
import { useOracleStream } from '../hooks/useOracleStream.js';
import { computeForecast, toForecastContext } from '../utils/forecastSummary.js';
import AttuneVesselPanel from './AttuneVesselPanel.jsx';
import ForecastChart from './ForecastChart.jsx';
import OracleResponse from './OracleResponse.jsx';
import ProphecyButton from './ProphecyButton.jsx';

const EMPTY_ATTUNEMENT = { temperature: '', hydration: '', inoculum: '' };

export default function OracleChamber() {
  const [question, setQuestion] = useState('');
  const [attunement, setAttunement] = useState(EMPTY_ATTUNEMENT);
  const [lastForecast, setLastForecast] = useState(null);
  const { text, status, error, turnId, ask } = useOracleStream();
  const isBusy = status === 'streaming';

  const handleAttunementChange = useCallback((next) => {
    setAttunement(next);
  }, []);

  function submit(e) {
    e?.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isBusy) return;
    const forecast = computeForecast(attunement);
    setLastForecast(forecast);
    ask({ question: trimmed, forecast: toForecastContext(forecast) });
  }

  function requestProphecy() {
    if (isBusy) return;
    setLastForecast(null);
    ask({ mode: 'prophecy' });
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <section className="w-full max-w-2xl mx-auto px-6 py-16 space-y-10">
      <header className="text-center space-y-3">
        <h1 className="font-serif text-4xl sm:text-5xl text-[var(--color-flour-gold)]">
          The Sourdough Oracle
        </h1>
        <p className="text-[var(--color-muted-lavender)] italic text-sm">
          Ask, and the wild colony shall answer.
        </p>
      </header>

      <form onSubmit={submit} className="space-y-6">
        <div className="space-y-4">
          <label htmlFor="question" className="sr-only">
            Your question for the Oracle
          </label>
          <textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Speak your question… (why is my crumb dense? how do I revive my starter?)"
            rows={3}
            disabled={isBusy}
            className="w-full resize-none rounded-md bg-[var(--color-surface)] text-[var(--color-parchment)] placeholder:text-[var(--color-muted-lavender)]/70 border border-[var(--color-muted-lavender)]/30 focus:border-[var(--color-flour-gold)] focus:outline-none px-4 py-3 leading-relaxed transition-colors duration-200"
          />
          <AttuneVesselPanel values={attunement} onChange={handleAttunementChange} />
        </div>

        <div className="flex items-center justify-between gap-4 flex-wrap">
          <ProphecyButton onClick={requestProphecy} disabled={isBusy} />
          <button
            type="submit"
            disabled={!question.trim() || isBusy}
            className="px-5 py-2 rounded-md border border-[var(--color-flour-gold)]/70 text-[var(--color-flour-gold)] hover:bg-[var(--color-flour-gold)]/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
          >
            Consult
          </button>
        </div>
        <p className="text-xs text-[var(--color-muted-lavender)] hidden sm:block">
          <kbd className="px-1 py-0.5 rounded bg-[var(--color-surface)] border border-[var(--color-muted-lavender)]/30">Enter</kbd> to ask · <kbd className="px-1 py-0.5 rounded bg-[var(--color-surface)] border border-[var(--color-muted-lavender)]/30">Shift+Enter</kbd> for newline
        </p>
      </form>

      <div aria-live="polite" className="min-h-[4rem]">
        <OracleResponse text={text} status={status} error={error} turnId={turnId} />
      </div>

      {lastForecast && <ForecastChart forecast={lastForecast} />}
    </section>
  );
}
