# The Sourdough Oracle

A calm, mystical advisor for sourdough bakers — grounded in fermentation kinetics, delivered through Claude.

## Prerequisites

- Node.js 20+ (developed against Node 22)
- An Anthropic API key

## Setup

```bash
npm install
cp .env.example server/.env
# Then edit server/.env and paste your ANTHROPIC_API_KEY
```

## Run

```bash
npm run dev
```

Opens the Oracle's Chamber at <http://localhost:5173/>. The Express server runs on :8787; Vite proxies `/api/*` to it automatically.

## Build for production

```bash
npm run build
npm start
```

Express serves the built SPA on <http://localhost:8787/>.

## Structure

```
client/   React + Vite + Tailwind v4 — the Oracle's Chamber
server/   Express 5 — streams Claude responses via SSE
docs/     Plans and architecture notes
```

## Model

Defaults to `claude-sonnet-4-6`. Override with `ANTHROPIC_MODEL=claude-opus-4-7` in `server/.env` if you want deeper reasoning at slower TTFT.

See `docs/plans/` for the implementation plan and `CLAUDE.md` for the scientific foundation.
