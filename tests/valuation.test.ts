import { describe, expect, it } from 'vitest';
import { getDefaultChipValues } from '../src/data/categories';
import { detectParallelFxWindow } from '../src/data/parallelFxWindows';
import {
  computeCumulativeCpiFactor,
  computeValuation,
  smartRound,
} from '../src/engine/valuation';
import type { EconomicsSnapshot, ValuationInput } from '../src/types/valuation';

const EGYPT_CPI = {
  2021: 5.2,
  2022: 13.9,
  2023: 33.9,
  2024: 28.3,
  2025: 16.5,
  2026: 12.8,
};

const USA_CPI = {
  2021: 4.7,
  2022: 8.0,
  2023: 4.1,
  2024: 2.9,
  2025: 2.6,
  2026: 2.4,
};

function baseOverrides() {
  return {
    fxBuyOverride: null,
    fxSellOverride: null,
    customsTariffShiftPct: 0,
    fxWeightOverride: null,
    replacementWeightOverride: null,
    annualDecayOverride: null,
  };
}

describe('computeCumulativeCpiFactor', () => {
  it('returns 1.0 when dates are identical or inverted', () => {
    expect(computeCumulativeCpiFactor(USA_CPI, '2026-12-25', '2026-12-25')).toBe(1);
    expect(computeCumulativeCpiFactor(USA_CPI, '2027-01-01', '2026-12-25')).toBe(1);
  });

  it('compounds prorated annual CPI accurately over multi-year spans', () => {
    const f = computeCumulativeCpiFactor(EGYPT_CPI, '2022-02-15', '2026-12-25');
    // ~1.12 * 1.339 * 1.283 * 1.165 * 1.125 ≈ 2.52
    expect(f).toBeGreaterThan(2.3);
    expect(f).toBeLessThan(2.75);
  });
});

describe('smartRound', () => {
  it('rounds smoothly by magnitude', () => {
    expect(smartRound(14.3)).toBe(14);
    expect(smartRound(83)).toBe(85);
    expect(smartRound(437)).toBe(440);
    expect(smartRound(3240)).toBe(3250);
    expect(smartRound(31249)).toBe(31200);
    expect(smartRound(245310)).toBe(245500);
  });
});

describe('Hybrid Economic Valuation Engine', () => {
  it('Scenario 1: Egypt 2022 Laptop rises nominally in EGP while properly depreciating in USD', () => {
    const input: ValuationInput = {
      itemTitle: 'ThinkPad X1 Carbon',
      category: 'laptops',
      country: 'EGY',
      sellCurrency: 'EGP',
      buyCurrency: 'EGP',
      purchasePrice: 20000,
      purchaseDate: '2022-02-15',
      replacementPriceNow: null,
      condition: 'good',
      usage: 'normal',
      hasBoxAccessories: false,
      hasWarranty: false,
      chipValues: getDefaultChipValues('laptops'),
      overrides: baseOverrides(),
    };
    const econ: EconomicsSnapshot = {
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
      localCpiAnnual: EGYPT_CPI,
      localCpiSource: 'live:world-bank+imf-weo',
      usCpiAnnual: USA_CPI,
      usCpiSource: 'live:world-bank+imf-weo',
    };

    const res = computeValuation(input, econ);

    // Original USD ≈ $1,272 -> today used USD should be depreciated (~$550-$650)
    expect(res.originalPurchaseUsd).toBeGreaterThan(1250);
    expect(res.fairMarketUsd).toBeLessThan(res.originalPurchaseUsd * 0.6);
    expect(res.fairMarketUsd).toBeGreaterThan(res.originalPurchaseUsd * 0.35);

    // Nominal EGP fair value should exceed original 20,000 EGP due to >3x devaluation
    expect(res.fairMarket).toBeGreaterThan(26000);
    expect(res.fairMarket).toBeLessThan(38000);
    expect(res.nominalDeltaPct).toBeGreaterThan(30);

    // 3-tier ordering & weights
    expect(res.quickSale).toBeLessThan(res.fairMarket);
    expect(res.negotiationAnchor).toBeGreaterThan(res.fairMarket);
    expect(res.appliedWeights.fx).toBeCloseTo(0.85, 2);
    expect(res.appliedWeights.cpi).toBeCloseTo(0.15, 2);
    expect(res.effectiveUsInflationFactor).toBe(1); // 0% US CPI for tech
  });

  it('Scenario 2: Egypt Jan 2024 triggers parallel-FX advisory and override removes distortion', () => {
    const advisory = detectParallelFxWindow('EGP', '2024-01-20', 30.9);
    expect(advisory).not.toBeNull();
    expect(advisory!.estimatedMarketRate).toBeGreaterThan(52);
    expect(advisory!.divergencePct).toBeGreaterThan(70);

    const econ: EconomicsSnapshot = {
      purchaseDate: '2024-01-20',
      asOfDate: '2026-12-25',
      country: 'EGY',
      buyCurrency: 'EGP',
      sellCurrency: 'EGP',
      fxBuyAtPurchase: 30.9,
      fxBuyAtPurchaseDate: '2024-01-20',
      fxBuySource: 'live:frankfurter-v2',
      fxSellNow: 54.16,
      fxSellNowDate: '2026-12-25',
      fxSellSource: 'live:frankfurter-v2',
      localCpiAnnual: EGYPT_CPI,
      localCpiSource: 'live:world-bank',
      usCpiAnnual: USA_CPI,
      usCpiSource: 'live:world-bank',
    };

    const baseInput: ValuationInput = {
      itemTitle: 'MacBook Air M2',
      category: 'laptops',
      country: 'EGY',
      sellCurrency: 'EGP',
      buyCurrency: 'EGP',
      purchasePrice: 65000,
      purchaseDate: '2024-01-20',
      replacementPriceNow: null,
      condition: 'good',
      usage: 'normal',
      hasBoxAccessories: false,
      hasWarranty: false,
      chipValues: getDefaultChipValues('laptops'),
      overrides: baseOverrides(),
    };

    const officialRes = computeValuation(baseInput, econ);
    const streetRes = computeValuation(
      {
        ...baseInput,
        overrides: {
          ...baseOverrides(),
          fxBuyOverride: advisory!.estimatedMarketRate,
        },
      },
      econ
    );

    // Street-rate override dramatically lowers inflated official valuation into realistic market range
    expect(streetRes.fairMarket).toBeLessThan(officialRes.fairMarket * 0.72);
    expect(streetRes.fairMarket).toBeGreaterThan(30000);
    expect(streetRes.fairMarket).toBeLessThan(50000);
  });

  it('Scenario 3: Local Furniture weights Local CPI 80% over FX 20%', () => {
    const input: ValuationInput = {
      itemTitle: 'Wooden Sofa',
      category: 'furniture',
      country: 'EGY',
      sellCurrency: 'EGP',
      buyCurrency: 'EGP',
      purchasePrice: 18000,
      purchaseDate: '2022-06-01',
      replacementPriceNow: null,
      condition: 'good',
      usage: 'normal',
      hasBoxAccessories: false,
      hasWarranty: false,
      chipValues: getDefaultChipValues('furniture'),
      overrides: baseOverrides(),
    };
    const econ: EconomicsSnapshot = {
      purchaseDate: '2022-06-01',
      asOfDate: '2026-12-25',
      country: 'EGY',
      buyCurrency: 'EGP',
      sellCurrency: 'EGP',
      fxBuyAtPurchase: 18.75,
      fxBuyAtPurchaseDate: '2022-06-01',
      fxBuySource: 'live',
      fxSellNow: 54.16,
      fxSellNowDate: '2026-12-25',
      fxSellSource: 'live',
      localCpiAnnual: EGYPT_CPI,
      localCpiSource: 'live',
      usCpiAnnual: USA_CPI,
      usCpiSource: 'live',
    };

    const res = computeValuation(input, econ);
    expect(res.appliedWeights.fx).toBeCloseTo(0.2, 2);
    expect(res.appliedWeights.cpi).toBeCloseTo(0.8, 2);
    // Non-tech durable applies 100% US CPI on the FX portion
    expect(res.effectiveUsInflationFactor).toBeGreaterThan(1.1);
  });

  it('Scenario 4: Cross-currency purchase (AED -> EGP) shifts 100% economic weight to USD-FX', () => {
    const input: ValuationInput = {
      itemTitle: 'iPhone 15 Pro',
      category: 'smartphones',
      country: 'EGY',
      sellCurrency: 'EGP',
      buyCurrency: 'AED',
      purchasePrice: 4300,
      purchaseDate: '2024-02-10',
      replacementPriceNow: null,
      condition: 'good',
      usage: 'normal',
      hasBoxAccessories: true,
      hasWarranty: false,
      chipValues: getDefaultChipValues('smartphones'),
      overrides: baseOverrides(),
    };
    const econ: EconomicsSnapshot = {
      purchaseDate: '2024-02-10',
      asOfDate: '2026-12-25',
      country: 'EGY',
      buyCurrency: 'AED',
      sellCurrency: 'EGP',
      fxBuyAtPurchase: 3.6725,
      fxBuyAtPurchaseDate: '2024-02-10',
      fxBuySource: 'live',
      fxSellNow: 54.16,
      fxSellNowDate: '2026-12-25',
      fxSellSource: 'live',
      localCpiAnnual: EGYPT_CPI,
      localCpiSource: 'live',
      usCpiAnnual: USA_CPI,
      usCpiSource: 'live',
    };

    const res = computeValuation(input, econ);
    expect(res.isCrossCurrency).toBe(true);
    expect(res.equivalentNewCpi).toBeNull();
    expect(res.appliedWeights.fx).toBe(1);
    expect(res.appliedWeights.cpi).toBe(0);
    expect(res.originalPurchaseUsd).toBeCloseTo(4300 / 3.6725, 0);
  });

  it('Scenario 5: Optional Replacement Price blends at 50% and used ceiling clamps below 94% of new', () => {
    const econ: EconomicsSnapshot = {
      purchaseDate: '2026-10-01',
      asOfDate: '2026-12-25',
      country: 'USA',
      buyCurrency: 'USD',
      sellCurrency: 'USD',
      fxBuyAtPurchase: 1,
      fxBuyAtPurchaseDate: '2026-10-01',
      fxBuySource: 'fixed:usd',
      fxSellNow: 1,
      fxSellNowDate: '2026-12-25',
      fxSellSource: 'fixed:usd',
      localCpiAnnual: USA_CPI,
      localCpiSource: 'live',
      usCpiAnnual: USA_CPI,
      usCpiSource: 'live',
    };
    const input: ValuationInput = {
      itemTitle: 'Newish MacBook',
      category: 'laptops',
      country: 'USA',
      sellCurrency: 'USD',
      buyCurrency: 'USD',
      purchasePrice: 1200,
      purchaseDate: '2026-10-01',
      replacementPriceNow: 1000,
      condition: 'like_new',
      usage: 'light',
      hasBoxAccessories: true,
      hasWarranty: true,
      chipValues: { battery: '90plus', cosmetic: 'pristine' },
      overrides: baseOverrides(),
    };

    const res = computeValuation(input, econ);
    expect(res.appliedWeights.replacement).toBeCloseTo(0.5, 2);
    expect(res.appliedWeights.fx + res.appliedWeights.cpi + res.appliedWeights.replacement).toBeCloseTo(1, 3);
    expect(res.wasCappedAtNewCeiling).toBe(true);
    expect(res.rawFairValue).toBeLessThanOrEqual(res.equivalentNewBlended * 0.941);
  });
});
