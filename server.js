import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import leadHandler from './api/lead.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(express.json({ limit: '32kb' }));

// Return clean JSON errors for invalid or oversized JSON payloads on API routes
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: 'Слишком большой размер запроса.' });
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ ok: false, error: 'Некорректный JSON в запросе.' });
  }
  return next(err);
});

app.post('/api/lead', (req, res, next) => {
  Promise.resolve(leadHandler(req, res)).catch(next);
});

app.all('/api/lead', (req, res) => {
  res.setHeader('Allow', 'POST');
  return res.status(405).json({ ok: false, error: 'Метод не поддерживается.' });
});

app.use(express.static(distDir));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, error: 'Маршрут не найден.' });
  }
  return res.sendFile(indexHtmlPath);
});

app.use((err, req, res, _next) => {
  console.error('[server] Unhandled error:', err?.message || err);
  if (res.headersSent) {
    return;
  }
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ ok: false, error: 'Внутренняя ошибка сервера.' });
  }
  return res.status(500).send('Internal Server Error');
});

const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

app.listen(port, host, () => {
  console.log(`Server listening on http://${host}:${port}`);
});
