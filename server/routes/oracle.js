import Anthropic from '@anthropic-ai/sdk';
import { ORACLE_SYSTEM_PROMPT, PROPHECY_INSTRUCTION } from '../prompts/oracleSystemPrompt.js';

const MAX_QUESTION_LENGTH = 4000;
const DEFAULT_MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';

let anthropic = null;
function getClient() {
  if (!anthropic) anthropic = new Anthropic();
  return anthropic;
}

class BadRequestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BadRequestError';
    this.statusCode = 400;
  }
}

function formatForecastContext(forecast) {
  if (!forecast || typeof forecast !== 'object') return null;
  const { temperature, hydration, inoculum, t_peak, status } = forecast;
  if (status === 'dormant') {
    return `[context: the room is very cold (~${temperature}°C) — fermentation is essentially dormant]`;
  }
  const parts = [];
  if (Number.isFinite(t_peak)) parts.push(`predicted peak ~${t_peak.toFixed(1)}h`);
  if (Number.isFinite(temperature)) parts.push(`temp ${temperature}°C`);
  if (Number.isFinite(hydration)) parts.push(`hydration ${hydration}%`);
  if (Number.isFinite(inoculum)) parts.push(`inoculum ${inoculum}%`);
  if (parts.length === 0) return null;
  return `[context: ${parts.join(', ')}]`;
}

export function buildMessages({ question, forecast, mode = 'question' } = {}) {
  if (mode === 'prophecy') {
    return { messages: [{ role: 'user', content: PROPHECY_INSTRUCTION }] };
  }
  if (typeof question !== 'string') {
    throw new BadRequestError('question is required');
  }
  const trimmed = question.trim();
  if (trimmed.length === 0) {
    throw new BadRequestError('question cannot be empty');
  }
  if (trimmed.length > MAX_QUESTION_LENGTH) {
    throw new BadRequestError(`question exceeds ${MAX_QUESTION_LENGTH} characters`);
  }
  const contextLine = formatForecastContext(forecast);
  const content = contextLine ? `${trimmed}\n\n${contextLine}` : trimmed;
  return { messages: [{ role: 'user', content }] };
}

function writeSse(res, event, data) {
  if (event) res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

export async function oracleHandler(req, res) {
  const { question, forecast, mode } = req.body ?? {};

  let messages;
  try {
    ({ messages } = buildMessages({ question, forecast, mode }));
  } catch (err) {
    if (err instanceof BadRequestError) {
      return res.status(400).json({ error: err.message });
    }
    throw err;
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({
      error: 'The Oracle is not yet attuned — ANTHROPIC_API_KEY is not configured on the server.',
    });
  }

  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders?.();

  let clientDisconnected = false;
  req.on('close', () => {
    clientDisconnected = true;
  });

  try {
    const stream = getClient().messages.stream({
      model: DEFAULT_MODEL,
      max_tokens: 1024,
      system: ORACLE_SYSTEM_PROMPT,
      messages,
    });

    stream.on('text', (delta) => {
      if (clientDisconnected) return;
      writeSse(res, null, { delta });
    });

    const final = await stream.finalMessage();
    if (!clientDisconnected) {
      writeSse(res, 'done', { usage: final.usage });
    }
  } catch (err) {
    console.error('[oracle] stream error:', err?.message || err);
    if (!clientDisconnected && !res.writableEnded) {
      writeSse(res, 'error', {
        message:
          'The connection to the unseen wavers — a draft through the window, perhaps. Rest your dough a moment and ask again.',
      });
    }
  } finally {
    if (!res.writableEnded) res.end();
  }
}
