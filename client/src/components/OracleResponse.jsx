import LoadingOracle from './LoadingOracle.jsx';

export default function OracleResponse({ text, status, error, turnId }) {
  if (status === 'idle' && !text && !error) return null;

  if (status === 'error') {
    return (
      <div key={turnId} className="oracle-reveal">
        <p className="italic text-[var(--color-dusty-rose)] leading-relaxed">{error}</p>
      </div>
    );
  }

  if (status === 'streaming' && text.length === 0) {
    return (
      <div key={turnId} className="oracle-reveal">
        <LoadingOracle />
      </div>
    );
  }

  return (
    <div key={turnId} className="oracle-reveal">
      <p className="whitespace-pre-wrap leading-relaxed text-[var(--color-parchment)] text-[17px]">
        {text}
      </p>
    </div>
  );
}
