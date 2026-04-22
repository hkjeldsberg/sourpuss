import { useCallback, useEffect, useRef, useState } from 'react';

const DECODER = new TextDecoder();

export function useOracleStream() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [turnId, setTurnId] = useState(0);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const ask = useCallback(async ({ question, forecast, mode } = {}) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setText('');
    setStatus('streaming');
    setTurnId((id) => id + 1);

    try {
      const res = await fetch('/api/oracle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, forecast, mode }),
        signal: controller.signal,
      });

      if (!res.ok) {
        let message = 'The Oracle cannot be reached just now.';
        try {
          const payload = await res.json();
          if (payload?.error) message = payload.error;
        } catch {
          /* ignore non-JSON */
        }
        setError(message);
        setStatus('error');
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setError('The Oracle replied, but the voice was lost in transit.');
        setStatus('error');
        return;
      }

      let buffer = '';
      let sawError = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += DECODER.decode(value, { stream: true });

        let boundary;
        while ((boundary = buffer.indexOf('\n\n')) !== -1) {
          const block = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);

          let event = 'message';
          let data = '';
          for (const line of block.split('\n')) {
            if (line.startsWith('event: ')) event = line.slice(7).trim();
            else if (line.startsWith('data: ')) data += line.slice(6);
          }
          if (!data) continue;

          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch {
            continue;
          }

          if (event === 'error') {
            sawError = parsed.message || 'An unseen disturbance.';
          } else if (event === 'done') {
            /* stream completion */
          } else if (parsed.delta) {
            setText((prev) => prev + parsed.delta);
          }
        }
      }

      if (sawError) {
        setError(sawError);
        setStatus('error');
      } else {
        setStatus('done');
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'The connection to the unseen wavers.');
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setText('');
    setStatus('idle');
    setError(null);
  }, []);

  return { text, status, error, turnId, ask, reset };
}
