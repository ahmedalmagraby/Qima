import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getEconomicsSnapshot } from './server/economicService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'qima', timestamp: new Date().toISOString() });
});

app.get('/api/economics', async (req, res) => {
  try {
    const country = String(req.query.country || 'EGY').slice(0, 3).toUpperCase();
    const sellCurrency = String(req.query.sellCurrency || 'EGP').slice(0, 3).toUpperCase();
    const buyCurrency = String(req.query.buyCurrency || sellCurrency).slice(0, 3).toUpperCase();
    const purchaseDate = String(req.query.purchaseDate || '2022-02-15').slice(0, 10);

    if (!/^[A-Z]{3}$/.test(sellCurrency) || !/^[A-Z]{3}$/.test(buyCurrency)) {
      return res.status(400).json({ error: 'Invalid ISO-4217 currency code.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate)) {
      return res.status(400).json({ error: 'Invalid purchaseDate format (expected YYYY-MM-DD).' });
    }

    const snapshot = await getEconomicsSnapshot({
      country,
      buyCurrency,
      sellCurrency,
      purchaseDate,
    });
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.json(snapshot);
  } catch (err) {
    console.error('Failed to resolve economics snapshot:', err);
    return res.status(500).json({ error: 'Failed to retrieve economic indicators.' });
  }
});

const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir, { maxAge: '1h', index: false }));

app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Qima server listening on http://localhost:${PORT}`);
});
