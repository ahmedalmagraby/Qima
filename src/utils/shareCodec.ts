import type { EconomicsSnapshot, SavedValuationRecord, SharePayloadV1 } from '../types/valuation';

const HISTORY_STORAGE_KEY = 'qima_saved_valuations_v1';
const MAX_HISTORY_ITEMS = 25;

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Filter annual CPI map to only years relevant between purchaseDate and asOfDate
 * so shareable URLs remain concise.
 */
function trimCpiSeries(
  series: Record<number, number>,
  purchaseDate: string,
  asOfDate: string
): Record<number, number> {
  const startYr = Math.max(2010, Number(purchaseDate.slice(0, 4)) || 2015);
  const endYr = Math.min(2030, Number(asOfDate.slice(0, 4)) || 2026);
  const out: Record<number, number> = {};
  for (let y = startYr; y <= endYr; y++) {
    if (typeof series[y] === 'number') out[y] = series[y];
  }
  return out;
}

export function encodeSharePayload(
  payload: Omit<SharePayloadV1, 'v' | 'econ'>,
  economics: EconomicsSnapshot
): string {
  const compact: SharePayloadV1 = {
    v: 1,
    lang: payload.lang,
    hideOrig: payload.hideOrig,
    input: payload.input,
    econ: {
      asOfDate: economics.asOfDate,
      fxBuy: economics.fxBuyAtPurchase,
      fxSell: economics.fxSellNow,
      localCpi: trimCpiSeries(economics.localCpiAnnual, payload.input.purchaseDate, economics.asOfDate),
      usCpi: trimCpiSeries(economics.usCpiAnnual, payload.input.purchaseDate, economics.asOfDate),
      fxBuySrc: economics.fxBuySource,
      fxSellSrc: economics.fxSellSource,
      cpiSrc: economics.localCpiSource,
    },
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeSharePayload(
  raw: string
): { payload: SharePayloadV1; economics: EconomicsSnapshot } | null {
  try {
    if (!raw || raw.length > 8192) return null;
    const parsed = JSON.parse(fromBase64Url(raw)) as Partial<SharePayloadV1>;
    if (parsed?.v !== 1 || !parsed.input || !parsed.econ) return null;
    if (typeof parsed.input.purchasePrice !== 'number' || !parsed.input.purchaseDate) return null;

    const economics: EconomicsSnapshot = {
      purchaseDate: parsed.input.purchaseDate,
      asOfDate: parsed.econ.asOfDate || new Date().toISOString().slice(0, 10),
      country: parsed.input.country,
      buyCurrency: parsed.input.buyCurrency,
      sellCurrency: parsed.input.sellCurrency,
      fxBuyAtPurchase: Number(parsed.econ.fxBuy) || 1,
      fxBuyAtPurchaseDate: parsed.input.purchaseDate,
      fxBuySource: parsed.econ.fxBuySrc || 'shared:snapshot',
      fxSellNow: Number(parsed.econ.fxSell) || 1,
      fxSellNowDate: parsed.econ.asOfDate || new Date().toISOString().slice(0, 10),
      fxSellSource: parsed.econ.fxSellSrc || 'shared:snapshot',
      localCpiAnnual: parsed.econ.localCpi || {},
      localCpiSource: parsed.econ.cpiSrc || 'shared:snapshot',
      usCpiAnnual: parsed.econ.usCpi || {},
      usCpiSource: parsed.econ.cpiSrc || 'shared:snapshot',
    };

    return {
      payload: parsed as SharePayloadV1,
      economics,
    };
  } catch {
    return null;
  }
}

export function loadSavedHistory(): SavedValuationRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveValuationToHistory(record: SavedValuationRecord): SavedValuationRecord[] {
  const existing = loadSavedHistory().filter((r) => r.id !== record.id);
  const next = [record, ...existing].slice(0, MAX_HISTORY_ITEMS);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function deleteHistoryItem(id: string): SavedValuationRecord[] {
  const next = loadSavedHistory().filter((r) => r.id !== id);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearSavedHistory(): void {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // ignore
  }
}
