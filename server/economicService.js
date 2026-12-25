import { getFallbackCpiSeries, getFallbackFxRate } from './fallbackEconomics.js';

const HISTORICAL_FX_CACHE = new Map(); // immutable: `${currency}:${date}` -> { rate, date, source }
const LATEST_FX_CACHE = new Map(); // TTL 6h: `${currency}` -> { rate, date, source, expiresAt }
const CPI_CACHE = new Map(); // TTL 24h: `${iso3}` -> { series, source, expiresAt }
let OPEN_ER_CACHE = null; // TTL 6h: { rates, date, expiresAt }

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 5000;

async function fetchJsonWithTimeout(url, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'Qima-Valuation/1.0' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function normalizeDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return new Date().toISOString().slice(0, 10);
  }
  const today = new Date().toISOString().slice(0, 10);
  return dateStr > today ? today : dateStr;
}

async function fetchOpenErLatest(currency) {
  const code = currency.toUpperCase();
  if (OPEN_ER_CACHE && OPEN_ER_CACHE.expiresAt > Date.now()) {
    const r = OPEN_ER_CACHE.rates?.[code];
    if (typeof r === 'number' && r > 0) {
      return { rate: r, date: OPEN_ER_CACHE.date, source: 'live:open-er-api' };
    }
  }
  try {
    const data = await fetchJsonWithTimeout('https://open.er-api.com/v6/latest/USD');
    if (data?.result === 'success' && data.rates) {
      const date = data.time_last_update_utc
        ? new Date(data.time_last_update_utc).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);
      OPEN_ER_CACHE = { rates: data.rates, date, expiresAt: Date.now() + SIX_HOURS_MS };
      const r = data.rates[code];
      if (typeof r === 'number' && r > 0) {
        return { rate: r, date, source: 'live:open-er-api' };
      }
    }
  } catch {
    // fallback handled by caller
  }
  return null;
}

/**
 * Fetch latest USD -> currency rate from Frankfurter v2, with open.er-api & curated fallback.
 */
export async function getLatestFxRate(currency) {
  const code = (currency || 'USD').toUpperCase();
  const today = new Date().toISOString().slice(0, 10);
  if (code === 'USD') {
    return { rate: 1, date: today, source: 'fixed:usd' };
  }

  const cached = LATEST_FX_CACHE.get(code);
  if (cached && cached.expiresAt > Date.now()) {
    return { rate: cached.rate, date: cached.date, source: cached.source };
  }

  try {
    const data = await fetchJsonWithTimeout(`https://api.frankfurter.dev/v2/rate/USD/${encodeURIComponent(code)}`);
    if (typeof data?.rate === 'number' && data.rate > 0) {
      const entry = { rate: data.rate, date: data.date || today, source: 'live:frankfurter-v2' };
      LATEST_FX_CACHE.set(code, { ...entry, expiresAt: Date.now() + SIX_HOURS_MS });
      return entry;
    }
  } catch {
    // try secondary live provider
  }

  const secondary = await fetchOpenErLatest(code);
  if (secondary) {
    LATEST_FX_CACHE.set(code, { ...secondary, expiresAt: Date.now() + SIX_HOURS_MS });
    return secondary;
  }

  const fb = getFallbackFxRate(code, today);
  return {
    rate: fb ?? 1,
    date: today,
    source: fb ? 'fallback:curated' : 'fallback:default',
  };
}

/**
 * Fetch historical USD -> currency rate on YYYY-MM-DD from Frankfurter v2, with curated fallback.
 */
export async function getHistoricalFxRate(currency, dateStr) {
  const code = (currency || 'USD').toUpperCase();
  const safeDate = normalizeDate(dateStr);
  if (code === 'USD') {
    return { rate: 1, date: safeDate, source: 'fixed:usd' };
  }

  const key = `${code}:${safeDate}`;
  if (HISTORICAL_FX_CACHE.has(key)) {
    return HISTORICAL_FX_CACHE.get(key);
  }

  try {
    const data = await fetchJsonWithTimeout(
      `https://api.frankfurter.dev/v2/rate/USD/${encodeURIComponent(code)}?date=${encodeURIComponent(safeDate)}`
    );
    if (typeof data?.rate === 'number' && data.rate > 0) {
      const entry = { rate: data.rate, date: data.date || safeDate, source: 'live:frankfurter-v2' };
      HISTORICAL_FX_CACHE.set(key, entry);
      return entry;
    }
  } catch {
    // fallback handled below
  }

  const fb = getFallbackFxRate(code, safeDate);
  if (fb) {
    return { rate: fb, date: safeDate, source: 'fallback:curated' };
  }

  const latest = await getLatestFxRate(code);
  return { rate: latest.rate, date: safeDate, source: 'fallback:latest-proxy' };
}

/**
 * Fetch annual CPI (%) series for an ISO-3 country code by blending World Bank
 * historical actuals (FP.CPI.TOTL.ZG) with IMF DataMapper WEO (PCPIPCH) for 2025-2026.
 */
export async function getAnnualCpiSeries(iso3) {
  const code = (iso3 || 'USA').toUpperCase();
  const cached = CPI_CACHE.get(code);
  if (cached && cached.expiresAt > Date.now()) {
    return { series: cached.series, source: cached.source };
  }

  const fallbackSeries = { ...getFallbackCpiSeries(code) };
  const merged = { ...fallbackSeries };
  let liveSources = [];

  const [wbResult, imfResult] = await Promise.allSettled([
    fetchJsonWithTimeout(
      `https://api.worldbank.org/v2/country/${encodeURIComponent(code)}/indicator/FP.CPI.TOTL.ZG?format=json&date=2010:2026&per_page=100`
    ),
    fetchJsonWithTimeout(
      `https://www.imf.org/external/datamapper/api/v1/PCPIPCH/${encodeURIComponent(code)}`
    ),
  ]);

  if (wbResult.status === 'fulfilled' && Array.isArray(wbResult.value?.[1])) {
    let count = 0;
    for (const row of wbResult.value[1]) {
      const yr = Number(row?.date);
      if (Number.isFinite(yr) && typeof row?.value === 'number' && Number.isFinite(row.value)) {
        merged[yr] = Number(row.value.toFixed(2));
        count++;
      }
    }
    if (count > 0) liveSources.push('world-bank');
  }

  if (imfResult.status === 'fulfilled') {
    const imfCountry = imfResult.value?.values?.PCPIPCH?.[code];
    if (imfCountry && typeof imfCountry === 'object') {
      let count = 0;
      for (const [yrStr, val] of Object.entries(imfCountry)) {
        const yr = Number(yrStr);
        if (yr >= 2010 && yr <= 2027 && typeof val === 'number' && Number.isFinite(val)) {
          // Prefer World Bank historical actuals up to 2024; fill missing years and 2025-2026 from IMF WEO
          if (merged[yr] === undefined || yr >= 2025 || liveSources.length === 0) {
            merged[yr] = Number(val.toFixed(2));
          }
          count++;
        }
      }
      if (count > 0) liveSources.push('imf-weo');
    }
  }

  const source = liveSources.length > 0 ? `live:${liveSources.join('+')}` : 'fallback:curated';
  CPI_CACHE.set(code, { series: merged, source, expiresAt: Date.now() + DAY_MS });
  return { series: merged, source };
}

/**
 * Full economics snapshot for a valuation request.
 */
export async function getEconomicsSnapshot({ country, buyCurrency, sellCurrency, purchaseDate }) {
  const safeDate = normalizeDate(purchaseDate);
  const sellCode = (sellCurrency || 'USD').toUpperCase();
  const buyCode = (buyCurrency || sellCode).toUpperCase();
  const iso3 = (country || 'USA').toUpperCase();

  const [buyFxHist, sellFxNow, localCpi, usCpi] = await Promise.all([
    getHistoricalFxRate(buyCode, safeDate),
    getLatestFxRate(sellCode),
    getAnnualCpiSeries(iso3),
    iso3 === 'USA' ? Promise.resolve(null) : getAnnualCpiSeries('USA'),
  ]);

  const effectiveUsCpi = iso3 === 'USA' ? localCpi : usCpi;

  return {
    purchaseDate: safeDate,
    asOfDate: sellFxNow.date,
    country: iso3,
    buyCurrency: buyCode,
    sellCurrency: sellCode,
    fxBuyAtPurchase: buyFxHist.rate,
    fxBuyAtPurchaseDate: buyFxHist.date,
    fxBuySource: buyFxHist.source,
    fxSellNow: sellFxNow.rate,
    fxSellNowDate: sellFxNow.date,
    fxSellSource: sellFxNow.source,
    localCpiAnnual: localCpi.series,
    localCpiSource: localCpi.source,
    usCpiAnnual: effectiveUsCpi.series,
    usCpiSource: effectiveUsCpi.source,
  };
}
