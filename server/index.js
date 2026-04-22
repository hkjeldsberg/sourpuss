import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { oracleHandler } from './routes/oracle.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8787;

if (!process.env.ANTHROPIC_API_KEY) {
  console.warn(
    '[oracle] ANTHROPIC_API_KEY is not set — /api/oracle will fail until it is. /api/ping still works.',
  );
}

const app = express();
app.use(express.json({ limit: '32kb' }));

app.get('/api/ping', (_req, res) => {
  res.json({ ok: true, at: new Date().toISOString() });
});

app.post('/api/oracle', oracleHandler);

const distDir = path.resolve(__dirname, '..', 'client', 'dist');
app.use(express.static(distDir));
app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) {
      res.status(404).send('Build not found. Run `npm run build` first.');
    }
  });
});

app.use((err, _req, res, _next) => {
  console.error('[oracle] unhandled error', err);
  if (!res.headersSent) {
    res.status(500).json({ error: 'Internal error' });
  }
});

app.listen(PORT, () => {
  console.log(`[oracle] listening on http://localhost:${PORT}`);
});
