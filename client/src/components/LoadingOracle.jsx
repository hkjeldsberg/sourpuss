import { useEffect, useState } from 'react';

const PHRASES = [
  'The Oracle considers…',
  'Listening to the flour…',
  'Reading the breath of the room…',
  'Consulting the wild yeast…',
  'Watching the dough stir in its sleep…',
];

export default function LoadingOracle() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % PHRASES.length);
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <p
      key={index}
      className="italic text-[var(--color-muted-lavender)] text-sm transition-opacity duration-700"
    >
      {PHRASES[index]}
    </p>
  );
}
