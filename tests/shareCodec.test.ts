import { describe, expect, it } from 'vitest';
import { PRESET_SCENARIOS } from '../src/data/countries';
import type { EconomicsSnapshot } from '../src/types/valuation';
import { decodeSharePayload, encodeSharePayload } from '../src/utils/shareCodec';

const SAMPLE_ECON: EconomicsSnapshot = {
  purchaseDate: '2022-02-15',
  asOfDate: '2026-12-25',
  country: 'EGY',
  buyCurrency: 'EGP',
  sellCurrency: 'EGP',
  fxBuyAtPurchase: 15.72,
  fxBuyAtPurchaseDate: '2022-02-15',
  fxBuySource: 'live:frankfurter-v2',
  fxSellNow: 54.16,
  fxSellNowDate: '2026-12-25',
  fxSellSource: 'live:frankfurter-v2',
  localCpiAnnual: { 2022: 13.9, 2023: 33.9, 2024: 28.3, 2025: 16.5, 2026: 12.8 },
  localCpiSource: 'live:world-bank',
  usCpiAnnual: { 2022: 8.0, 2023: 4.1, 2024: 2.9, 2025: 2.6, 2026: 2.4 },
  usCpiSource: 'live:world-bank',
};

describe('Share URL Codec', () => {
  it('round-trips UTF-8 Arabic titles, privacy toggle, and economic snapshots cleanly', () => {
    const input = {
      ...PRESET_SCENARIOS[0].input,
      itemTitle: 'لابتوب لينوفو ThinkPad X1 حالة ممتازة',
    };
    const encoded = encodeSharePayload(
      { lang: 'ar', hideOrig: true, input },
      SAMPLE_ECON
    );

    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    const decoded = decodeSharePayload(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded!.payload.lang).toBe('ar');
    expect(decoded!.payload.hideOrig).toBe(true);
    expect(decoded!.payload.input.itemTitle).toBe(input.itemTitle);
    expect(decoded!.economics.fxSellNow).toBe(54.16);
    expect(decoded!.economics.localCpiAnnual[2023]).toBe(33.9);
  });

  it('rejects malformed or truncated share tokens safely', () => {
    expect(decodeSharePayload('')).toBeNull();
    expect(decodeSharePayload('not-valid-base64!!!')).toBeNull();
    expect(decodeSharePayload(btoa('{"v":99}'))).toBeNull();
  });
});
