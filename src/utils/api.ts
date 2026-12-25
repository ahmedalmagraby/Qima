import {
  getFallbackCpiSeries,
  getFallbackFxRate,
} from '../../server/fallbackEconomics.js';
import type { EconomicsSnapshot } from '../types/valuation';

const CLIENT_CACHE = new Map<string, EconomicsSnapshot>();
const DIRECT_CPI_CACHE = new Map<string, { series: Record<number, number>; source: string }>();
const DIRECT_LATEST_FX_CACHE = new Map<string, { rate: number; date: string; source: string }>();
const DIRECT_HIST_FX_CACHE = new Map<string, { rate: number; date: string; source: string }>();

const FETCH_TIMEOUT_MS = 5000;

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchDirectFx(
  currency: string,
  dateStr?: string
): Promise<{ rate: number; date: string; source: string }> {
  const code = currency.toUpperCase();
  const today = new Date().toISOString().slice(0, 10);
  const safeDate = dateStr && dateStr <= today ? dateStr : today;
  if (code === 'USD') {
    return { rate: 1, date: safeDate, source: 'fixed:usd' };
  }

  const isHistorical = Boolean(dateStr && dateStr < today);
  if (isHistorical) {
    const key = `${code}:${safeDate}`;
    const cached = DIRECT_HIST_FX_CACHE.get(key);
    if (cached) return cached;
    try {
      const data = await fetchJsonWithTimeout<{ rate?: number; date?: string }>(
        `https://api.frankfurter.dev/v2/rate/USD/${encodeURIComponent(code)}?date=${encodeURIComponent(safeDate)}`
      );
      if (typeof data?.rate === 'number' && data.rate > 0) {
        const entry = { rate: data.rate, date: data.date || safeDate, source: 'live:frankfurter-v2' };
        DIRECT_HIST_FX_CACHE.set(key, entry);
        return entry;
      }
    } catch {
      // fall back to curated historical FX
    }
    const fb = getFallbackFxRate(code, safeDate) ?? 1;
    return { rate: fb, date: safeDate, source: 'fallback:curated' };
  }

  const cachedLatest = DIRECT_LATEST_FX_CACHE.get(code);
  if (cachedLatest) return cachedLatest;
  try {
    const data = await fetchJsonWithTimeout<{ rate?: number; date?: string }>(
      `https://api.frankfurter.dev/v2/rate/USD/${encodeURIComponent(code)}`
    );
    if (typeof data?.rate === 'number' && data.rate > 0) {
      const entry = { rate: data.rate, date: data.date || today, source: 'live:frankfurter-v2' };
      DIRECT_LATEST_FX_CACHE.set(code, entry);
      return entry;
    }
  } catch {
    // fall back to curated latest FX
  }
  const fb = getFallbackFxRate(code, today) ?? 1;
  return { rate: fb, date: today, source: 'fallback:curated' };
}

async function fetchDirectCpi(
  iso3: string
): Promise<{ series: Record<number, number>; source: string }> {
  const code = iso3.toUpperCase();
  const cached = DIRECT_CPI_CACHE.get(code);
  if (cached) return cached;

  const merged: Record<number, number> = {
    ...(getFallbackCpiSeries(code) as Record<number, number>),
  };
  let source = 'fallback:curated';

  try {
    const data = await fetchJsonWithTimeout<[unknown, Array<{ date?: string; value?: number }>]>(
      `https://api.worldbank.org/v2/country/${encodeURIComponent(code)}/indicator/FP.CPI.TOTL.ZG?format=json&date=2010:2026&per_page=100`
    );
    if (Array.isArray(data?.[1])) {
      let count = 0;
      for (const row of data[1]) {
        const yr = Number(row?.date);
        if (Number.isFinite(yr) && typeof row?.value === 'number' && Number.isFinite(row.value)) {
          merged[yr] = Number(row.value.toFixed(2));
          count++;
        }
      }
      if (count > 0) source = 'live:world-bank';
    }
  } catch {
    // keep curated fallback
  }

  const entry = { series: merged, source };
  DIRECT_CPI_CACHE.set(code, entry);
  return entry;
}

async function fetchDirectBrowserEconomics(params: {
  country: string;
  buyCurrency: string;
  sellCurrency: string;
  purchaseDate: string;
}): Promise<EconomicsSnapshot> {
  const iso3 = params.country.toUpperCase();
  const buyCode = params.buyCurrency.toUpperCase();
  const sellCode = params.sellCurrency.toUpperCase();

  const [buyFx, sellFx, localCpi, usCpi] = await Promise.all([
    fetchDirectFx(buyCode, params.purchaseDate),
    fetchDirectFx(sellCode),
    fetchDirectCpi(iso3),
    iso3 === 'USA' ? Promise.resolve(null) : fetchDirectCpi('USA'),
  ]);

  const effectiveUsCpi = iso3 === 'USA' ? localCpi : usCpi!;

  return {
    purchaseDate: params.purchaseDate,
    asOfDate: sellFx.date,
    country: iso3,
    buyCurrency: buyCode,
    sellCurrency: sellCode,
    fxBuyAtPurchase: buyFx.rate,
    fxBuyAtPurchaseDate: buyFx.date,
    fxBuySource: buyFx.source,
    fxSellNow: sellFx.rate,
    fxSellNowDate: sellFx.date,
    fxSellSource: sellFx.source,
    localCpiAnnual: localCpi.series,
    localCpiSource: localCpi.source,
    usCpiAnnual: effectiveUsCpi.series,
    usCpiSource: effectiveUsCpi.source,
  };
}

export async function fetchEconomicsSnapshot(params: {
  country: string;
  buyCurrency: string;
  sellCurrency: string;
  purchaseDate: string;
}): Promise<EconomicsSnapshot> {
  const key = `${params.country}|${params.buyCurrency}|${params.sellCurrency}|${params.purchaseDate}`;
  const cached = CLIENT_CACHE.get(key);
  if (cached) return cached;

  const isStaticHost = import.meta.env.VITE_STATIC_MODE === 'true';

  if (!isStaticHost) {
    try {
      const qs = new URLSearchParams({
        country: params.country,
        buyCurrency: params.buyCurrency,
        sellCurrency: params.sellCurrency,
        purchaseDate: params.purchaseDate,
      });
      const res = await fetch(`/api/economics?${qs.toString()}`);
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as EconomicsSnapshot;
        CLIENT_CACHE.set(key, data);
        return data;
      }
    } catch {
      // Fall through to direct browser CORS APIs
    }
  }

  const direct = await fetchDirectBrowserEconomics(params);
  CLIENT_CACHE.set(key, direct);
  return direct;
}

export function createImmediateFallbackEconomics(params: {
  country: string;
  buyCurrency: string;
  sellCurrency: string;
  purchaseDate: string;
}): EconomicsSnapshot {
  const today = new Date().toISOString().slice(0, 10);
  const buyRate = getFallbackFxRate(params.buyCurrency, params.purchaseDate) ?? 1;
  const sellRate = getFallbackFxRate(params.sellCurrency, today) ?? 1;
  const localCpi = getFallbackCpiSeries(params.country) as Record<number, number>;
  const usCpi = getFallbackCpiSeries('USA') as Record<number, number>;

  return {
    purchaseDate: params.purchaseDate,
    asOfDate: today,
    country: params.country,
    buyCurrency: params.buyCurrency,
    sellCurrency: params.sellCurrency,
    fxBuyAtPurchase: buyRate,
    fxBuyAtPurchaseDate: params.purchaseDate,
    fxBuySource: params.buyCurrency === 'USD' ? 'fixed:usd' : 'fallback:curated',
    fxSellNow: sellRate,
    fxSellNowDate: today,
    fxSellSource: params.sellCurrency === 'USD' ? 'fixed:usd' : 'fallback:curated',
    localCpiAnnual: localCpi,
    localCpiSource: 'fallback:curated',
    usCpiAnnual: usCpi,
    usCpiSource: 'fallback:curated',
  };
}
