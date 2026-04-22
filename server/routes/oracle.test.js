import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildMessages } from './oracle.js';

describe('buildMessages', () => {
  it('builds a single user message from a plain question', () => {
    const { messages } = buildMessages({ question: 'Why is my starter sluggish?' });
    assert.equal(messages.length, 1);
    assert.equal(messages[0].role, 'user');
    assert.equal(messages[0].content, 'Why is my starter sluggish?');
    assert.ok(!messages[0].content.includes('[context:'));
  });

  it('appends a context block when a forecast is provided', () => {
    const { messages } = buildMessages({
      question: 'How long until my dough peaks?',
      forecast: { temperature: 24, hydration: 75, inoculum: 20, t_peak: 6.2, status: 'active' },
    });
    assert.match(messages[0].content, /\[context:.*peak ~6\.2h.*24°C.*75%.*20%/);
  });

  it('emits a dormant context block when the forecast is dormant', () => {
    const { messages } = buildMessages({
      question: 'What should I do?',
      forecast: { temperature: 3, status: 'dormant' },
    });
    assert.match(messages[0].content, /dormant/);
  });

  it('skips the context block when the forecast has no usable numbers', () => {
    const { messages } = buildMessages({
      question: 'A question',
      forecast: { status: 'active' },
    });
    assert.equal(messages[0].content, 'A question');
  });

  it('throws BadRequestError on empty question', () => {
    assert.throws(() => buildMessages({ question: '' }), /empty/);
    assert.throws(() => buildMessages({ question: '   ' }), /empty/);
  });

  it('throws BadRequestError on missing question', () => {
    assert.throws(() => buildMessages({}), /required/);
  });

  it('throws BadRequestError on oversized question', () => {
    assert.throws(() => buildMessages({ question: 'x'.repeat(5000) }), /4000/);
  });

  it('returns a prophecy prompt for mode=prophecy', () => {
    const { messages } = buildMessages({ mode: 'prophecy' });
    assert.equal(messages.length, 1);
    assert.equal(messages[0].role, 'user');
    assert.match(messages[0].content, /musing/i);
  });
});
