---
title: "feat: The Sourdough Oracle MVP — Chat, Forecaster, and Calm UI"
type: feat
status: active
date: 2026-04-22
origin: PRD.md
---

# feat: The Sourdough Oracle MVP — Chat, Forecaster, and Calm UI

## Overview

Build a greenfield full-stack web app that lets a baker consult a mystical-but-scientifically-grounded "Sourdough Oracle." An Express backend streams Claude-generated replies; a React/Vite frontend presents them in a calm, twilight-themed interface. Optional inputs for temperature, hydration, and inoculum drive a client-side fermentation forecaster (Gompertz + Ratkowsky) whose predictions are both charted and folded into the Oracle's response as context. MVP covers PRD §4 (Oracle's Chamber, UI/UX principles, knowledge base) and §5.1 (Fermentation Forecaster). PRD §5.2 (ambient hardware, CFD baking simulation) is explicitly deferred.

## Problem Frame

Sourdough baking produces high anxiety — especially for novices — because the dough is a living system with many variables and non-obvious failure modes. Generic recipe apps provide rigid instructions that break the moment real kitchen conditions diverge from the recipe. The Oracle trades rigid prescriptions for a calm, wise advisor grounded in fermentation kinetics: the model reasons from real microbial growth science (predictable S-curve, temperature-dominant rate, inoculum-driven lag, hydration modifiers) but speaks in mystical prose. The UX applies calm technology (peripheral awareness, progressive disclosure, no jarring alerts) so the app supports the bake instead of demanding attention.

(see origin: PRD.md §1-§4)

## Requirements Trace

- **R1** — Single-page "Oracle's Chamber" with text input and response display area. (PRD §4.1)
- **R2** — All LLM output in the persona of the Sourdough Oracle: wise, slightly mystical, always encouraging, always grounded in fermentation science. (PRD §1, §4.1)
- **R3** — Optional inputs for Temperature (°C), Hydration (%), Inoculum (%) that improve prediction. (PRD §4.1, §5.1)
- **R4** — Fermentation Forecaster implementing modified Gompertz + Ratkowsky + inoculum/hydration models. (PRD §4.3, §5.1)
- **R5** — Forecast output rendered as a calm line chart (CO2 production over time). (PRD §4.2, §5.1)
- **R6** — Calm UI: progressive disclosure, non-intrusive animations, no jarring alerts, peripheral awareness via ambient chart. (PRD §4.2)
- **R7** — Secure backend integration with the Claude API; `ANTHROPIC_API_KEY` never exposed to the client. (PRD §5)
- **R8** — Graceful, in-persona error handling on API failure. (CLAUDE.md "Error Handling")
- **R9** — "Daily Bread Prophecy" for a random philosophical/creative musing. (PRD §3 user stories)

## Scope Boundaries

- No authentication, no accounts, no database. Sessions are stateless; the only client-side persistence is `localStorage` for the T/H/I input panel.
- No conversation history / multi-turn memory in MVP. Each question is a fresh turn (sending the prior reply as context is a future consideration).
- No image generation, no voice input, no audio output.
- No mobile-native app; responsive web only.
- No unit-conversion UI (Fahrenheit toggle, gram/oz). Celsius and percentages only in MVP.
- No deployment pipeline — plan targets a locally runnable PoC. Deployment is follow-up work.

### Deferred to Separate Tasks

- **Ambient hardware device** (PRD §5.2): deferred to a future concept document. No MVP impact.
- **'CFD-lite' baking simulation** (PRD §5.2): deferred to R&D track.
- **Glossary / "About" page / example prompts** (TODO.md Phase 3): deferred to a Phase 3 polish plan.
- **Calibration study for `b` constant**: the math review flagged that the PRD-supplied `b=0.025` yields slow μ under A=100 units. MVP uses `b=0.025` as specified but documents the unit convention explicitly. Empirical recalibration is a follow-up experiment, not an MVP blocker.

## Context & Research

### Stack Decisions (Confirmed by Research)

- **Monorepo layout**: sibling `/client` and `/server` folders, each with its own `package.json`. Optional root `package.json` with npm workspaces. This keeps Vite's `root`, Tailwind scanning, and Node's module resolution clean.
- **Tailwind v4** with `@tailwindcss/vite` plugin. Single `@import "tailwindcss"` in `client/src/index.css`. No `tailwind.config.js`. Theme variables declared via `@theme { --color-...: oklch(...) }`.
- **Express 5** (Node 20+). Async route handlers auto-forward rejections; SPA fallback uses `app.use(handler)` or regex route to avoid `path-to-regexp@8` bare-`*` breakage.
- **Anthropic SDK**: `@anthropic-ai/sdk` with `client.messages.stream({...}).on('text', cb)` + `await stream.finalMessage()`. Default model `claude-sonnet-4-6` for speed/cost; Opus reserved for heavier synthesis if we later need it.
- **Streaming transport**: Express SSE endpoint → React `fetch` + `ReadableStream` reader (not `EventSource`, because we need POST). Headers include `X-Accel-Buffering: no` for future nginx.
- **Chart library**: Recharts. `<LineChart type="monotone">` naturally matches the Gompertz S-curve; `dot={false}` plus thin stroke aligns with the calm aesthetic.
- **Env loading**: Node 20.6+ `--env-file=.env` flag (no `dotenv` dep needed). `ANTHROPIC_API_KEY` lives only in `/server/.env`. Any `VITE_*` prefixed env would ship to the client — must be avoided.

### The Oracle's Scientific Math (Validated)

- Formulas from PRD §4.3 and CLAUDE.md are mathematically sound (Zwietering et al. 1990 for Gompertz; Ratkowsky et al. 1983 for temperature).
- Sanity check at T=24°C, H=75%, I=20%: μ_max = 0.25, μ_eff = 0.2875, λ = 1.5h. Time to ~50% of A lands around 6.5–7h — consistent with published home-baking bulk ferment times.
- **Unit convention must be documented**: with `b=0.025` and A=100, μ is in "A-units per hour" (treat the y-axis as "relative fermentation %"). Absolute CO2 calibration is out of scope.
- Inflection point: `t = λ + A/(μ_eff * e)`. Time to 80% of A: `t_80 = λ + (A / (μ_eff * e)) * (1 - ln(-ln(0.8)))`.

### Persona and UX Direction

- System prompt drafted (see Unit 2) that explicitly blocks parody phrasing ("hark", "ye", "behold", "forsooth") and teaches the model to fold computed context as observations rather than readouts.
- Calm palette (twilight dark): `#1B1930` deep bg, `#25223D` surface, `#EDE3CE` parchment text, `#D9B26A` flour-gold accent, `#8A86A8` muted lavender, `#C68E5A` crust-amber chart, `#C98B7A` dusty-rose error.
- Typography: `Cormorant Garamond` for headings, `Inter` for body (both Google Fonts).
- Animation: no loading spinner. Loading = cycling italic phrases ("The Oracle considers…"). Response reveal = fade + 4px upward drift, 600ms. Chart = path-draw over 800–1000ms. Honor `prefers-reduced-motion`.
- Progressive disclosure: optional T/H/I panel behind a single muted line "Attune the vessel (temperature, hydration, starter) →". No "Advanced" label.

### Institutional Learnings

None. No `docs/solutions/` or `tasks/lessons.md` exist yet. This plan is the first structured artifact in the repo. Lessons should be captured during implementation.

### External References

- Tailwind v4 Vite plugin — `@tailwindcss/vite`.
- `@anthropic-ai/sdk` streaming helpers (Messages API).
- Express 5 migration notes — `path-to-regexp@8`, async rejection auto-forward, null-prototype `req.query`.
- Zwietering et al. (1990), *Applied and Environmental Microbiology* — canonical modified Gompertz parameterization.
- Ratkowsky et al. (1983), *Journal of Bacteriology* — square-root temperature model.

## Key Technical Decisions

- **Run the forecaster client-side, not on the backend.** It is pure math, trivially testable, and keeping it local avoids an extra API round-trip and lets the chart feel instant. The backend accepts the already-computed forecast summary (peak time, μ_eff, λ) as optional context to inject into the Claude prompt.
- **SSE over `fetch` + `ReadableStream`, not `EventSource`.** `EventSource` cannot POST, which is awkward for sending structured request bodies. `fetch` streaming is slightly more code but keeps a single request model across the app.
- **Sonnet 4.6 as default model.** The Oracle's replies are short persona-driven advice — Sonnet is faster and cheaper with no meaningful quality loss for this use case. Left configurable via an env var so Opus can be swapped in during experimentation.
- **Dark-mode-only in MVP.** Twilight aesthetic is core to the "Oracle" identity. A light mode would dilute the brand and add design debt for no clear user gain.
- **No conversation memory.** Each prompt is a fresh turn. Adds simplicity; the "oracle consulted for a single question" mental model is a better fit than a chat log anyway.
- **Constants live in one file** (`client/src/utils/constants.js`) so all empirical tuning (`b`, `k_λ`, `T_min`, A, hydration coefficient, clamp ranges) is findable and adjustable in one place.

## Open Questions

### Resolved During Planning

- **Which model?** — `claude-sonnet-4-6`, configurable via `ANTHROPIC_MODEL` env var.
- **Streaming vs non-streaming?** — Streaming. Crucial for the "reveal" feel of Oracle responses and for perceived latency.
- **Where do the forecast numbers live?** — Client-side (pure JS). Backend only receives a summary block to weave into the prompt.
- **Tailwind v3 or v4?** — v4, with `@tailwindcss/vite`. Node 20+ is assumed.
- **What value for `A`?** — Fixed at `A = 100` (arbitrary units). Y-axis labelled "Fermentation progress (%)". Keeps shape-controlling parameters (μ, λ) as the only things that vary with user input.
- **Chart library?** — Recharts.

### Deferred to Implementation

- **Exact wording of cycling "considering…" loader phrases.** Sketch a list; refine once seen in motion.
- **Exact easing curves for the response reveal.** Start with `ease-out` 600ms; tune live.
- **Layout at viewport widths < 480px.** Design mobile-last but verify no obvious breakage; more thorough mobile pass can be a polish unit.
- **Precise API retry UX when Anthropic rate-limits.** SDK retries twice by default; beyond that the Oracle "rests." Exact copy refined during Unit 2.
- **Whether the T/H/I panel should reopen after the first reply.** Depends on how the flow feels. Defer to implementation.

## Output Structure

```
/c/git/opus
├── .env.example                 # template for server/.env
├── .gitignore
├── CLAUDE.md                    # existing
├── PRD.md                       # existing
├── TODO.md                      # existing
├── README.md                    # brief run instructions (create)
├── package.json                 # root workspaces (optional)
├── docs/
│   └── plans/
│       └── 2026-04-22-001-feat-sourdough-oracle-mvp-plan.md
├── client/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── components/
│       │   ├── OracleChamber.jsx
│       │   ├── OracleResponse.jsx
│       │   ├── AttuneVesselPanel.jsx
│       │   ├── ForecastChart.jsx
│       │   ├── ProphecyButton.jsx
│       │   └── LoadingOracle.jsx
│       ├── hooks/
│       │   └── useOracleStream.js
│       └── utils/
│           ├── forecaster.js
│           ├── forecaster.test.js
│           └── constants.js
└── server/
    ├── package.json
    ├── .env                     # gitignored
    ├── index.js
    ├── prompts/
    │   └── oracleSystemPrompt.js
    └── routes/
        └── oracle.js
```

## High-Level Technical Design

> *This illustrates the intended approach and is directional guidance for review, not implementation specification. The implementing agent should treat it as context, not code to reproduce.*

**Request lifecycle (Oracle question with forecast):**

```
┌────────────────┐     computes forecast locally (pure JS)      ┌──────────────────┐
│ React (client) │ ──────────────────────────────────────────►  │ forecaster.js    │
│ OracleChamber  │ ◄──────────── curve[], t_peak, μ_eff, λ ──── │ (Gompertz +      │
└───────┬────────┘                                              │  Ratkowsky)      │
        │                                                       └──────────────────┘
        │ POST /api/oracle
        │ { question, forecast? }              SSE chunks
        ▼                                  ┌──────────────►─────────────┐
┌──────────────────────┐                   │                            │
│ Express 5 (server)   │                   │                            │
│ /api/oracle (SSE)    │                   │                            │
│                      │                   │                            │
│  buildSystemPrompt() │                   ▼                            │
│  + forecast context  │            ┌────────────────────┐              │
│  + user question     │ ─────────► │ Anthropic SDK      │              │
│                      │            │ messages.stream()  │              │
│                      │ ◄───────── │ (claude-sonnet-4-6)│              │
│                      │  text[]    └────────────────────┘              │
│                      │                                                │
│  res.write(SSE data) │ ──────────────────────────────────────────────┘
└──────────────────────┘
```

**Data flow for one question:**

1. User types a question. Optionally opens "Attune the vessel" and sets T/H/I (persisted to localStorage).
2. On submit, client runs `fermentation_forecaster(T, H, I, time_array)` → `{ curve, t_peak, mu_eff, lambda }`.
3. Client POSTs `{ question, forecast }` to `/api/oracle`.
4. Server builds messages: `system` = Oracle persona prompt; `user` = the question plus an invisible appended context block with forecast numbers (only if forecast was sent).
5. Server opens SSE; pipes `stream.on('text', ...)` chunks back as `data:` events.
6. Client's `useOracleStream` hook appends deltas to the response text state. The `OracleResponse` component renders the text with a fade-in animation.
7. Chart renders the `curve` in parallel; `t_peak` annotated on the x-axis.
8. On `event: done`, the stream closes. On `event: error`, the Oracle surfaces a calm in-persona error.

**Forecaster internal order** *(pseudocode, not implementation):*

```
fermentation_forecaster(T, H, I, time_array):
  T = clamp(T, 10, 35)
  H = clamp(H, 50, 100)
  I = clamp(I, 1, 50)

  if T <= T_MIN:                       // 4.0°C — dormant
    return { curve: zeros(length),
             t_peak: null,
             status: 'dormant' }

  mu_max  = (b * (T - T_MIN))^2        // Ratkowsky
  mu_eff  = mu_max * (1 + 0.015 * (H - 65))
  mu_eff  = max(mu_eff, 0.001)
  lambda  = k_lambda / I               // inoculum drives lag
  A       = 100                        // arbitrary units

  curve   = time_array.map(t =>
    A * exp(-exp(clamp(((mu_eff * E) / A) * (lambda - max(t,0)) + 1, -700, 700)))
  )

  t_peak  = lambda + (A / (mu_eff * E)) * (1 - ln(-ln(0.8)))

  return { curve, t_peak, mu_eff, lambda, A, status: 'active' }
```

## Implementation Units

- [ ] **Unit 1: Project scaffolding, dev loop, and tooling**

**Goal:** Stand up the two-package monorepo, prove the dev loop (Vite on :5173, Express on :8787, proxy working end-to-end), and land a plain `/api/ping` route for smoke-testing before any Claude integration.

**Requirements:** Foundation for all other units.

**Dependencies:** None.

**Files:**
- Create: `.gitignore`, `package.json` (root workspaces), `README.md`, `.env.example`
- Create: `client/package.json`, `client/vite.config.js`, `client/index.html`, `client/src/main.jsx`, `client/src/App.jsx`, `client/src/index.css`
- Create: `server/package.json`, `server/index.js`, `server/.env` (gitignored — created locally with the user's real key)

**Approach:**
- Root `.gitignore` includes `node_modules`, `dist`, `.env`.
- Root `package.json` with npm workspaces and a single `npm run dev` that runs both client and server in parallel.
- Client scaffold via `npm create vite@latest client -- --template react`, then replace PostCSS/Tailwind setup with `@tailwindcss/vite` plugin and a one-line `@import "tailwindcss"` in `index.css`.
- `vite.config.js` adds `@vitejs/plugin-react`, `@tailwindcss/vite`, and a dev proxy `{ '/api': { target: 'http://localhost:8787', changeOrigin: true } }`.
- Server is a minimal Express 5 app with `GET /api/ping → { ok: true }`. Node 20+ `--env-file=.env` used to load env. No `dotenv` dependency.
- In production mode, server serves `client/dist` as static assets with an SPA fallback via regex route (`/.*/`) to dodge the Express 5 path-to-regexp `*` breakage.
- `.env.example` documents `ANTHROPIC_API_KEY=`, `ANTHROPIC_MODEL=claude-sonnet-4-6`, `PORT=8787`.
- `README.md` has three commands: install, dev, build.

**Patterns to follow:** 2026 Vite + Express 5 conventions from the research summary above. Treat Tailwind v4's CSS-first theming as authoritative — no `tailwind.config.js`.

**Test scenarios:**
- Happy path — `npm run dev` starts both processes; `curl http://localhost:5173/api/ping` returns `{ok:true}` (proxy works).
- Happy path — visiting `http://localhost:5173/` renders a placeholder React page styled by a Tailwind utility (e.g., `bg-slate-900 text-white`) to prove Tailwind compiles.
- Error path — starting server without `ANTHROPIC_API_KEY` should log a clear warning but still boot (so `/api/ping` still works).
- Test expectation: manual only for this unit — no automated tests added yet.

**Verification:**
- Both `npm run dev` processes run to a ready state and keep running.
- Browser at `:5173` shows a styled placeholder page.
- `:5173/api/ping` returns the JSON.
- `.env` is gitignored (`git status` confirms when a value is added).

---

- [ ] **Unit 2: Backend Oracle streaming endpoint with the system prompt**

**Goal:** Implement `POST /api/oracle` as an SSE endpoint that streams a Claude-generated reply using the Sourdough Oracle system prompt, with optional forecast context injection and in-persona error handling.

**Requirements:** R2, R7, R8, R9.

**Dependencies:** Unit 1.

**Files:**
- Create: `server/routes/oracle.js`
- Create: `server/prompts/oracleSystemPrompt.js` (exports the system prompt string)
- Modify: `server/index.js` (mount the route, add JSON body parsing)
- Create: `server/routes/oracle.test.js` (lightweight unit test for the prompt-building helper; skip the live Anthropic call)

**Approach:**
- Install `@anthropic-ai/sdk`.
- `oracleSystemPrompt.js` exports the drafted prompt (see research summary above) — anti-parody rules, scientific grounding, injected-data handling, reply structure. Kept as a plain multi-line string so it's trivially editable and greppable.
- `routes/oracle.js` exports:
  - a pure `buildMessages({ question, forecast })` helper that returns the `messages` array to send to the SDK. The forecast, if present, becomes a small italicized context block appended to the user turn: `[context: predicted peak ~6.2h, temp 24C, hydration 75%, inoculum 20%]`. The system prompt already teaches the model how to fold this.
  - the SSE handler itself.
- SSE headers: `Content-Type: text/event-stream`, `Cache-Control: no-cache, no-transform`, `Connection: keep-alive`, `X-Accel-Buffering: no`.
- Stream handler uses `client.messages.stream({ model, max_tokens, system, messages }).on('text', delta => res.write(...))`. On completion, emits `event: done` with usage. On error, emits `event: error` with a safe message (no stack traces to the client).
- The `/api/prophecy` route is implemented as a thin wrapper that calls the same Claude path with a different system-prompt instruction (non-streaming is fine for this — it's short) OR the same streaming endpoint with a `mode: 'prophecy'` flag. Pick whichever is simpler during implementation; either works.
- Input validation: reject requests where `question` is missing, empty, or > 4000 chars with a 400. Forecast fields (if present) must be numbers within the forecaster's clamp ranges; out-of-range values are silently clamped rather than rejected (defense in depth).

**Patterns to follow:** Current `@anthropic-ai/sdk` streaming helper API; Express 5's async rejection handling means no `try/catch` wrapper is needed for unhandled SDK errors — the error-middleware below catches them.

**Test scenarios:**
- Happy path — `buildMessages({ question: 'Why is my starter sluggish?' })` returns a well-formed single user-turn message array with no context block.
- Happy path — `buildMessages({ question, forecast: { t_peak: 6.2, temperature: 24, hydration: 75, inoculum: 20 } })` appends a bracketed `[context: ...]` block to the user turn.
- Edge case — `buildMessages({ question: '' })` throws a typed error caught by the route handler and returned as 400.
- Edge case — `buildMessages({ question: 'x'.repeat(5000) })` throws for exceeding the max length.
- Error path — Anthropic SDK throws (simulated by mocking) → route emits `event: error` with a calm message and ends cleanly; no connection hangs.
- Integration — manual curl against `/api/oracle` with a short question returns a streaming `data: {"delta":"..."}` sequence terminated by `event: done`.

**Verification:**
- `npm test` in `/server` runs the `buildMessages` tests and they pass.
- Curl streaming test produces observable, word-by-word output matching Oracle persona (manual qualitative check).
- Killing the client mid-stream doesn't crash the server.

---

- [ ] **Unit 3: Fermentation Forecaster (pure JS utility)**

**Goal:** Implement the complete Gompertz + Ratkowsky + inoculum + hydration pipeline as a single pure function, with full unit tests covering happy path, clamp boundaries, and dormant/overflow edge cases. This is the scientific core — must be bulletproof.

**Requirements:** R4.

**Dependencies:** Unit 1 (for the client package scaffold).

**Files:**
- Create: `client/src/utils/constants.js` — exports `B`, `T_MIN`, `K_LAMBDA`, `A_BASE`, `HYDRATION_COEFF`, `HYDRATION_BASE`, clamp ranges for `T/H/I`, dormancy threshold.
- Create: `client/src/utils/forecaster.js` — exports `fermentation_forecaster`, plus internal helpers `calculateMuMax`, `getLagPhase`, `getHydrationEffect`, `modifiedGompertz`, each separately exportable for testing.
- Create: `client/src/utils/forecaster.test.js` — Vitest tests (add `vitest` as a dev dep to `/client`).

**Approach:**
- Follow the pseudocode in the High-Level Technical Design section exactly, including the exponent clamp `[-700, 700]` to prevent `Infinity` when `t << λ`.
- Each helper is a pure function: no shared state, no side effects.
- The dormant branch returns `{ curve: zeros, t_peak: null, status: 'dormant', message: 'The dough sleeps — the room is too cold.' }`. UI can key off the `status` field.
- Default `time_array`: 0 to 24 hours in 0.25h steps (97 points). Callers can pass their own.
- `constants.js` header comment explicitly documents the unit convention: "`b=0.025` with `A=100` gives μ in relative-fermentation-percent per hour. Recalibration is a follow-up experiment."
- Do NOT export any mutable module-level state.

**Patterns to follow:** Small pure-function modules. Tests colocated with source for discoverability.

**Test scenarios:**
- Happy path — `calculateMuMax(24)` ≈ 0.25; `getLagPhase(20)` = 1.5; `getHydrationEffect(75)` = 1.15; `modifiedGompertz(10, 100, 0.2875, 1.5)` lies between 50 and 100.
- Happy path — full `fermentation_forecaster(24, 75, 20)` returns a monotonically non-decreasing curve that starts near 0 and approaches 100 by t=24h, with `t_peak` between 5h and 10h.
- Happy path — time to 80% of A from Gompertz inverse matches the returned `t_peak` within 1% tolerance (cross-check with a scan of the curve).
- Edge case — `fermentation_forecaster(2, 75, 20)` returns `status: 'dormant'` and a zero-filled curve (below T_MIN).
- Edge case — `fermentation_forecaster(25, 75, 0)` clamps inoculum to 1 and returns a valid forecast (no division by zero).
- Edge case — `fermentation_forecaster(50, 200, 80)` clamps all three inputs to max and returns a valid curve.
- Edge case — time_array containing `t = -5` returns a near-zero value at that index (not Infinity or NaN).
- Edge case — extremely cold (T=4.0 exactly) returns dormant (threshold check is `<=`, not `<`).
- Error path — passing a non-numeric input throws a TypeError.

**Verification:**
- `npm test` in `/client` passes all forecaster tests.
- Visual sanity check: logging the 24°C curve produces a recognizable S-curve shape.

---

- [ ] **Unit 4: Oracle's Chamber — input, response, streaming hook, base styling**

**Goal:** Build the single-page Oracle's Chamber: a text input, a submit button, a response area that streams text from `/api/oracle` with a calm fade-in reveal, and the `LoadingOracle` cycling phrases component. Apply the twilight theme via Tailwind v4 `@theme` tokens.

**Requirements:** R1, R2, R6, R8.

**Dependencies:** Units 1, 2.

**Files:**
- Create: `client/src/components/OracleChamber.jsx` — layout, question textarea, submit.
- Create: `client/src/components/OracleResponse.jsx` — streaming text display with fade-in.
- Create: `client/src/components/LoadingOracle.jsx` — cycling italic phrases (NOT a spinner).
- Create: `client/src/hooks/useOracleStream.js` — wraps `fetch` + `ReadableStream` to append deltas to state.
- Modify: `client/src/App.jsx` — render `OracleChamber` as the single route.
- Modify: `client/src/index.css` — add `@theme { --color-twilight-bg, --color-surface, --color-parchment, --color-flour-gold, --color-muted-lavender, --color-crust-amber, --color-dusty-rose }` with hex values from the palette, plus global typography (import `Cormorant Garamond` and `Inter` from Google Fonts).

**Approach:**
- App renders a vertically centered, single-column layout max-width `~640px` on a `--color-twilight-bg` background.
- Heading in `Cormorant Garamond` at a comfortable size (e.g., 32–40px). Body in `Inter`.
- Textarea: soft border `--color-muted-lavender` at 40% opacity, background `--color-surface`, text in `--color-parchment`. Focus state shifts border to `--color-flour-gold` over 200ms — no glow.
- Submit button: `--color-flour-gold` on `--color-surface`, 1px border, subtle hover state (lift 1px). No pulsing.
- `useOracleStream` exposes `{ text, status, error, ask(question, forecast?) }` where `status` ∈ `idle | streaming | done | error`.
- `OracleResponse` renders `text` with a fade+drift CSS animation keyed on the question id, so each new reply animates in. Respects `prefers-reduced-motion`.
- `LoadingOracle` displays a cycling phrase every ~2.5s with an opacity cross-fade. Visible only during `status === 'streaming' && text.length === 0` (i.e. the gap between submit and the first token).
- Error state: the response area shows the calm in-persona error copy from the research summary. Never a red banner.

**Patterns to follow:** CSS-first Tailwind v4 theming via `@theme`. Accessibility: textarea has a visible label (can be visually subtle but present), button has `aria-label`, `prefers-reduced-motion` disables the reveal animation.

**Test scenarios:**
- Happy path — typing a question and clicking submit opens a POST to `/api/oracle` and progressively displays streamed deltas. (Manual browser test.)
- Happy path — the reveal animation plays once per new reply and does not re-trigger on every delta.
- Edge case — empty submit is disabled (button greyed) or shows a gentle "The Oracle awaits a question" inline hint.
- Edge case — double-submitting while streaming is ignored or cancels the previous stream cleanly.
- Error path — server returning `event: error` switches `status` to `error` and renders the in-persona copy.
- Error path — network failure (server down) surfaces the same calm error, not a browser-default message.
- Integration — with `prefers-reduced-motion: reduce` set in devtools, the reveal animation is replaced with an instant paint.
- Test expectation: 1 component test for `useOracleStream` that feeds it a mocked `ReadableStream` and asserts state transitions. UI visuals are verified manually.

**Verification:**
- Submitting a real question streams a real Oracle reply in the browser.
- Visible check against the calm aesthetic checklist: no jarring colors, no spinner, no loud animations.
- Keyboard: Tab order reaches textarea → submit; Enter submits; Shift+Enter inserts a newline.

---

- [ ] **Unit 5: Attune the Vessel panel + wire forecaster into the request**

**Goal:** Add the optional T/H/I progressive-disclosure panel, persist its values to `localStorage`, run the forecaster on submit, and pass the summary to the backend as `forecast` context.

**Requirements:** R3, R4, R6.

**Dependencies:** Units 3, 4.

**Files:**
- Create: `client/src/components/AttuneVesselPanel.jsx` — collapsible panel with three number inputs.
- Modify: `client/src/components/OracleChamber.jsx` — render the panel below the textarea; compute forecast before `ask()`; pass `{ question, forecast }`.
- Modify: `client/src/hooks/useOracleStream.js` — accept optional `forecast` in `ask()` and include it in the POST body.

**Approach:**
- Panel toggle: a single muted line `Attune the vessel (temperature, hydration, starter) →` in `--color-muted-lavender`. Clicking it expands the panel with a 250ms height transition. Arrow rotates 180° over same duration.
- Three number inputs: Temperature (°C, step 0.5, range shown as hint text `10–35°C`), Hydration (%, step 1, range `50–100%`), Inoculum (%, step 1, range `1–50%`). Optional — when empty, no forecast is computed and no context is sent to the backend.
- Values persist to `localStorage` under a single key `oracle.attunement`. Restored on mount.
- When all three are present, `OracleChamber.onSubmit` calls `fermentation_forecaster` and builds a compact `forecast` object: `{ t_peak, mu_eff, lambda, temperature, hydration, inoculum, status }`. The curve itself is used for the chart (Unit 6) but NOT sent to the backend (it's an array of 97 numbers — too big and unnecessary).
- When `status === 'dormant'`, the panel displays a small muted hint `The dough sleeps — the room is too cold.` but still submits the question.

**Patterns to follow:** Progressive disclosure per research notes. No "Advanced" label. Values are opt-in: empty fields mean "I don't want to share."

**Test scenarios:**
- Happy path — opening the panel, entering T=24, H=75, I=20, submitting a question causes the POST body to include a `forecast` object with `t_peak` ≈ 6.5h.
- Happy path — values persist across a page reload.
- Happy path — submitting with all three fields empty sends no `forecast` field; the Oracle replies without forecast context (verified by inspecting the Claude system/user messages server-side).
- Edge case — entering T=-10 is clamped or visually flagged; does NOT crash the forecaster.
- Edge case — entering non-numeric characters is blocked by the `type="number"` input.
- Edge case — only one of three fields filled → treat forecast as absent (all three required to produce a sensible prediction).
- Test expectation: 1 unit test for the "did we build the forecast correctly from user inputs" pure helper. UI verified manually.

**Verification:**
- Network inspector shows the POST body with/without `forecast` as expected.
- Backend logs (or a temporary debug line) show the injected context block appears in the user message when forecast is present.
- Refresh preserves attunement values.

---

- [ ] **Unit 6: Forecast chart with Recharts**

**Goal:** Render the forecaster's CO2 curve as a calm line chart below the Oracle's response, with the predicted peak annotated. Chart only appears once there is data to show.

**Requirements:** R5, R6.

**Dependencies:** Units 3, 5.

**Files:**
- Create: `client/src/components/ForecastChart.jsx`.
- Modify: `client/src/components/OracleChamber.jsx` — render `ForecastChart` when a forecast exists and `status !== 'dormant'`.
- Modify: `client/package.json` — add `recharts` dependency.

**Approach:**
- `<ResponsiveContainer height={260}>` holding a `<LineChart data={[{hour, co2}, ...]}>`.
- `<Line type="monotone" dataKey="co2" stroke="var(--color-crust-amber)" strokeWidth={2} dot={false} isAnimationActive animationDuration={900} animationEasing="ease-in-out" />` — the one animation Recharts does by default is actually consistent with our brief.
- `<XAxis dataKey="hour" tickFormatter={h => Math.round(h) + 'h'} />` with a soft tick color `--color-muted-lavender`.
- `<YAxis domain={[0, 100]} tickFormatter={v => v + '%'} />`.
- `<Tooltip>` styled with a `--color-surface` background and parchment text. Only shows on hover — never modal.
- If `forecast.t_peak` is present, add a `<ReferenceLine x={t_peak} stroke="var(--color-flour-gold)" strokeDasharray="3 3" label={{ value: `≈ peak`, fill: 'var(--color-flour-gold)' }} />`.
- Chart has a small italic caption below: `A vision of your dough's rise — not a promise.`
- Honor `prefers-reduced-motion`: set `isAnimationActive={false}` when the media query matches.

**Patterns to follow:** Recharts declarative API. Thin strokes, no dots, subtle grid or none at all (start with no grid; revisit if the curve feels floating).

**Test scenarios:**
- Happy path — after submitting with T=24, H=75, I=20, the chart renders an S-curve that visually plateaus near the right edge. (Manual browser test.)
- Happy path — the reference line for `t_peak` sits near the inflection/80% region of the curve.
- Edge case — dormant status ⇒ no chart rendered.
- Edge case — no forecast in state ⇒ no chart rendered (no empty frame).
- Edge case — viewport width 360px renders the chart without horizontal scroll.
- Test expectation: manual visual verification. No component test — Recharts internals are not worth mocking for a PoC.

**Verification:**
- Changing T/H/I and resubmitting visibly reshapes the curve (cooler temps push the curve right, higher inoculum pulls it left).
- Chart colors match the palette tokens; no neon/accent surprises.

---

- [ ] **Unit 7: Daily Bread Prophecy, polish, and final verification pass**

**Goal:** Ship the "Daily Bread Prophecy" button, tighten the visible seams (empty states, error copy, `prefers-reduced-motion`, mobile width), and verify the whole flow end-to-end.

**Requirements:** R6, R8, R9.

**Dependencies:** Units 2, 4, 6.

**Files:**
- Create: `client/src/components/ProphecyButton.jsx`.
- Modify: `server/prompts/oracleSystemPrompt.js` — export a second short prompt variant used by the prophecy path, OR inject a prefix like "Offer a short philosophical musing about bread, fermentation, or mindful baking." into the user turn.
- Modify: `server/routes/oracle.js` — add a branch or route that produces a short prophecy (non-streaming is fine here — responses are short).
- Modify: `client/src/components/OracleChamber.jsx` — render the button as a quiet link-styled element below the input.
- Modify: `README.md` — add a short "How to run", "Env vars", "Model" section and link to this plan.

**Approach:**
- Prophecy request sends no question and no forecast. Server uses a variant prompt that asks for a single 1–3 sentence musing in the Oracle's voice.
- The button is visually quieter than the primary submit (link-style, small, muted-lavender). Hovering shifts to flour-gold.
- Clicking during an active stream is ignored.
- Final polish checks:
  - `prefers-reduced-motion: reduce` disables all non-essential animations (response fade, chart animation, panel expand).
  - Viewport widths 360px, 768px, 1280px all render without obvious breakage.
  - Tab order is logical, all interactive elements are keyboard-reachable.
  - 404 (wrong URL) and 500 (server down) both render the calm error copy instead of a browser default.
  - `npm run build && npm run preview` (or `node server/index.js` in production mode) serves the SPA from Express.
  - `.env` is gitignored; `.env.example` is committed.

**Patterns to follow:** Same calm aesthetic principles as earlier units.

**Test scenarios:**
- Happy path — clicking "Daily Bread Prophecy" surfaces a short in-persona musing in the response area.
- Happy path — the musing cycles different content each click (verified by clicking twice).
- Edge case — clicking while a streaming reply is in progress is ignored (no race).
- Edge case — `prefers-reduced-motion: reduce` flag set ⇒ no animations, UI remains usable and coherent.
- Integration — production build runs from a single `node server/index.js` and the SPA loads at `http://localhost:8787/`.
- Test expectation: manual end-to-end pass against all seven requirements R1–R9 plus the calm-aesthetic checklist from the research summary.

**Verification:**
- End-to-end: a fresh user can open the app, ask a question, attune the vessel, see a chart, get a streaming reply, click the prophecy button, and have the whole experience feel calm.
- Run the forecaster test suite and confirm it still passes.
- Git tree is clean; no secrets are staged.

## System-Wide Impact

- **Interaction graph:** The Claude API is the only external dependency. A transient Anthropic outage or rate-limit is the single biggest blast radius — Unit 2 is where the reliability posture is set (in-persona error copy, SDK's default retry, no crashes on aborted streams).
- **Error propagation:** Forecaster errors must surface as in-UI hints, never unhandled exceptions (Unit 3 + Unit 5). API errors must surface as in-persona calm copy (Unit 2 + Unit 4).
- **State lifecycle risks:** Streaming readers must be cancelled if the user submits a second question before the first finishes, or component unmount can leak the reader. `useOracleStream` (Unit 4) must handle cleanup.
- **API surface parity:** There is only one surface — the web client. No parity concerns in MVP.
- **Integration coverage:** The one meaningful cross-layer integration is "forecast context flows from client computation → Express → Claude system+user messages → Oracle's reply." Covered by Unit 5's network-inspector check plus Unit 2's `buildMessages` unit tests.
- **Unchanged invariants:** The server never logs the user's question body to stdout (avoid accidental PII leak if deployed). The client never touches `ANTHROPIC_API_KEY`. Neither invariant is bent by this plan.

## Risks & Dependencies

| Risk | Mitigation |
|------|------------|
| `b=0.025` from PRD yields μ_eff that reads as slow when A=100 (unit-convention mismatch). | Document the unit convention in `constants.js` header comment; keep PRD values for MVP; defer empirical recalibration as a separate experiment. Flagged explicitly to reviewers. |
| Anthropic API outage or rate-limit during demo. | SDK default retries + in-persona "even oracles must sleep" error copy. Oracle never appears "broken" — just resting. |
| Streaming reader leaks on rapid submit. | `useOracleStream` exposes an abort controller; cancel previous request before starting a new one. Covered in Unit 4 test. |
| Tailwind v4 requires modern browsers (Chrome 111+, Safari 16.4+). | Acceptable for a 2026 PoC. Documented in README. |
| Persona drifts into parody despite prompt. | Explicit anti-parody rules in the system prompt ("do not say hark/ye/behold"); manual QA pass in Unit 7. |
| Forecast numbers confuse users who read them as absolute CO2. | Y-axis labelled "Fermentation progress (%)"; caption under chart: "A vision of your dough's rise — not a promise." |
| `ANTHROPIC_API_KEY` accidentally leaking into client bundle via `VITE_*` prefix. | Hard rule documented in CLAUDE.md follow-up and in `.env.example` comment. Key lives only in `/server/.env`. |

## Documentation / Operational Notes

- `README.md` covers: prerequisites (Node 20+), install, `npm run dev`, `npm run build`, env vars.
- `.env.example` documents each variable with a one-line comment.
- A short note in `constants.js` explains the `b` unit convention so future contributors don't "fix" it by changing the value.
- No monitoring / rollout concerns — this is a local PoC. If/when deployed, add a follow-up plan for hosting (Fly, Railway, or Vercel for the client with the server on Fly).

## Sources & References

- **Origin document:** [PRD.md](PRD.md)
- **Existing instructions:** [CLAUDE.md](CLAUDE.md) — persona rules, scientific foundation.
- **TODO.md** — loose punch list that this plan supersedes and structures.
- External docs: Tailwind v4 `@tailwindcss/vite` plugin, `@anthropic-ai/sdk` Messages streaming API, Express 5 migration notes, Recharts `LineChart` docs.
- Scientific: Zwietering et al. 1990 (modified Gompertz); Ratkowsky et al. 1983 (square-root temperature model).
