import { CATEGORY_MAP } from '../data/categories';
import type {
  ConditionGrade,
  EconomicsSnapshot,
  UsageIntensity,
  ValuationInput,
  ValuationOutput,
  WaterfallStep,
} from '../types/valuation';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DAYS_PER_YEAR = 365.25;

const CONDITION_MULTIPLIER: Record<ConditionGrade, number> = {
  like_new: 1.12,
  good: 1.0,
  fair: 0.82,
  needs_repair: 0.55,
};

const USAGE_MULTIPLIER: Record<UsageIntensity, number> = {
  light: 1.05,
  normal: 1.0,
  heavy: 0.90,
};

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function getAnnualRateForYear(series: Record<number, number>, year: number): number {
  if (typeof series[year] === 'number' && Number.isFinite(series[year])) {
    return series[year];
  }
  const years = Object.keys(series)
    .map(Number)
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  if (years.length === 0) return 3.0;
  if (year < years[0]) return series[years[0]];
  return series[years[years.length - 1]];
}

/**
 * Compound annual CPI percentages prorated across exact fractional start and end calendar years.
 */
export function computeCumulativeCpiFactor(
  annualSeries: Record<number, number>,
  purchaseDateStr: string,
  asOfDateStr: string
): number {
  const start = new Date(`${purchaseDateStr}T00:00:00Z`);
  const end = new Date(`${asOfDateStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return 1.0;
  }

  const startYear = start.getUTCFullYear();
  const endYear = end.getUTCFullYear();
  let factor = 1.0;

  for (let y = startYear; y <= endYear; y++) {
    const yearStart = Date.UTC(y, 0, 1);
    const yearEnd = Date.UTC(y + 1, 0, 1);
    const segStart = Math.max(start.getTime(), yearStart);
    const segEnd = Math.min(end.getTime(), yearEnd);
    const fraction = Math.max(0, (segEnd - segStart) / (yearEnd - yearStart));
    if (fraction <= 0) continue;

    const annualPct = getAnnualRateForYear(annualSeries, y);
    // Guard against extreme negative inputs producing invalid bases
    const annualBase = Math.max(0.5, 1 + annualPct / 100);
    factor *= Math.pow(annualBase, fraction);
  }

  return factor;
}

/**
 * Round a price cleanly to natural marketplace increments based on order of magnitude.
 */
export function smartRound(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value < 20) return Math.round(value);
  if (value < 100) return Math.round(value / 5) * 5;
  if (value < 1000) return Math.round(value / 10) * 10;
  if (value < 10000) return Math.round(value / 50) * 50;
  if (value < 100000) return Math.round(value / 100) * 100;
  if (value < 1000000) return Math.round(value / 500) * 500;
  return Math.round(value / 1000) * 1000;
}

/**
 * Pure deterministic hybrid economic valuation engine.
 */
export function computeValuation(
  input: ValuationInput,
  economics: EconomicsSnapshot
): ValuationOutput {
  const category = CATEGORY_MAP[input.category] || CATEGORY_MAP.custom;
  const asOfDate = economics.asOfDate || new Date().toISOString().slice(0, 10);
  const purchaseDate = input.purchaseDate || asOfDate;

  const startMs = Date.parse(`${purchaseDate}T00:00:00Z`);
  const endMs = Date.parse(`${asOfDate}T00:00:00Z`);
  const ageYears =
    Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs
      ? (endMs - startMs) / (MS_PER_DAY * DAYS_PER_YEAR)
      : 0;

  const isCrossCurrency =
    input.buyCurrency.toUpperCase() !== input.sellCurrency.toUpperCase();

  const effectiveFxBuy =
    input.overrides.fxBuyOverride && input.overrides.fxBuyOverride > 0
      ? input.overrides.fxBuyOverride
      : economics.fxBuyAtPurchase > 0
        ? economics.fxBuyAtPurchase
        : 1;

  const effectiveFxSell =
    input.overrides.fxSellOverride && input.overrides.fxSellOverride > 0
      ? input.overrides.fxSellOverride
      : economics.fxSellNow > 0
        ? economics.fxSellNow
        : 1;

  const fxChangePct =
    effectiveFxBuy > 0 ? ((effectiveFxSell - effectiveFxBuy) / effectiveFxBuy) * 100 : 0;

  const cumulativeLocalCpiFactor = computeCumulativeCpiFactor(
    economics.localCpiAnnual,
    purchaseDate,
    asOfDate
  );
  const cumulativeUsCpiFactor = computeCumulativeCpiFactor(
    economics.usCpiAnnual,
    purchaseDate,
    asOfDate
  );

  // Category-smart US CPI pass-through (0% for fast-obsolescing tech; 100% for non-tech durables)
  const effectiveUsInflationFactor =
    1 + category.usCpiPassThrough * (cumulativeUsCpiFactor - 1);

  const safePurchasePrice = Math.max(0, input.purchasePrice || 0);
  const originalPurchaseUsd = safePurchasePrice / effectiveFxBuy;

  // Sub-Model A: Hard-Currency (USD) Anchor
  const customsMultiplier = 1 + clamp(input.overrides.customsTariffShiftPct || 0, -50, 200) / 100;
  const equivalentNewFx =
    originalPurchaseUsd * effectiveUsInflationFactor * effectiveFxSell * customsMultiplier;

  // Sub-Model B: Local CPI Inflation Anchor (only valid when bought & sold in same currency)
  const equivalentNewCpi = isCrossCurrency
    ? null
    : safePurchasePrice * cumulativeLocalCpiFactor;

  // Sub-Model C: Optional current equivalent replacement price
  const hasReplacement =
    typeof input.replacementPriceNow === 'number' &&
    Number.isFinite(input.replacementPriceNow) &&
    input.replacementPriceNow > 0;
  const equivalentNewReplacement = hasReplacement ? input.replacementPriceNow! : null;

  // Compute normalized blend weights
  let baseFxShare =
    input.overrides.fxWeightOverride !== null
      ? clamp(input.overrides.fxWeightOverride, 0, 100) / 100
      : category.importSensitivity;

  if (isCrossCurrency) {
    baseFxShare = 1.0;
  }
  const baseCpiShare = isCrossCurrency ? 0.0 : 1 - baseFxShare;

  let repWeight = 0;
  if (hasReplacement) {
    repWeight =
      input.overrides.replacementWeightOverride !== null
        ? clamp(input.overrides.replacementWeightOverride, 0, 90) / 100
        : 0.5;
  }

  const econPool = 1 - repWeight;
  const appliedWeights = {
    fx: Number((econPool * baseFxShare).toFixed(4)),
    cpi: Number((econPool * baseCpiShare).toFixed(4)),
    replacement: Number(repWeight.toFixed(4)),
  };

  const equivalentNewBlended =
    appliedWeights.fx * equivalentNewFx +
    appliedWeights.cpi * (equivalentNewCpi ?? 0) +
    appliedWeights.replacement * (equivalentNewReplacement ?? 0);

  // Non-linear category depreciation curve: open-box drop + exponential decay to salvage floor
  const annualDecayK =
    input.overrides.annualDecayOverride !== null && input.overrides.annualDecayOverride >= 0
      ? -Math.log(Math.max(0.4, 1 - clamp(input.overrides.annualDecayOverride, 0, 55) / 100))
      : category.annualDecayK;

  const openBox = ageYears < 0.02 ? category.openBoxDrop * 0.5 : category.openBoxDrop;
  const depreciationRetentionRatio =
    category.salvageFloor +
    (1 - openBox - category.salvageFloor) * Math.exp(-annualDecayK * ageYears);

  // Condition, usage, extras & category-chip multiplier
  let conditionMultiplier =
    CONDITION_MULTIPLIER[input.condition] * USAGE_MULTIPLIER[input.usage];

  if (input.hasBoxAccessories) conditionMultiplier += 0.04;
  if (input.hasWarranty) conditionMultiplier += 0.06;

  for (const group of category.chips) {
    const selectedVal = input.chipValues?.[group.id] ?? group.defaultValue;
    const opt = group.options.find((o) => o.value === selectedVal);
    if (opt) {
      conditionMultiplier += opt.delta;
    }
  }
  conditionMultiplier = clamp(conditionMultiplier, 0.30, 1.25);

  // Helper to apply depreciation + condition + realistic used ceiling
  const usedCeilingRatio = ageYears >= 0.05 ? 0.94 : 0.98;
  const computeUsedFromNew = (newVal: number) => {
    const uncapped = newVal * depreciationRetentionRatio * conditionMultiplier;
    const ceiling = newVal * usedCeilingRatio;
    return {
      value: Math.min(uncapped, ceiling),
      capped: uncapped > ceiling,
    };
  };

  const blendedUsed = computeUsedFromNew(equivalentNewBlended);
  const subModelUsedFx = smartRound(computeUsedFromNew(equivalentNewFx).value);
  const subModelUsedCpi =
    equivalentNewCpi !== null ? smartRound(computeUsedFromNew(equivalentNewCpi).value) : null;
  const subModelUsedReplacement =
    equivalentNewReplacement !== null
      ? smartRound(computeUsedFromNew(equivalentNewReplacement).value)
      : null;

  const fairMarket = smartRound(blendedUsed.value);
  const quickSale = smartRound(blendedUsed.value * 0.88);
  const negotiationAnchor = smartRound(
    Math.min(equivalentNewBlended * 0.97, blendedUsed.value * 1.12)
  );

  // Build exact waterfall bridge in sellCurrency
  // For cross-currency items, express original purchase in sellCurrency at purchase-date parity via USD
  // (using purchase-date FX for buyCurrency and today's FX only in the economic shift step when same currency)
  const originalPurchaseInSellAtPurchaseFx = isCrossCurrency
    ? originalPurchaseUsd * effectiveFxSell
    : safePurchasePrice;

  const economicDelta = equivalentNewBlended - originalPurchaseInSellAtPurchaseFx;
  const afterDepreciation = equivalentNewBlended * depreciationRetentionRatio;
  const depreciationDelta = afterDepreciation - equivalentNewBlended;
  const conditionDelta = blendedUsed.value - afterDepreciation;

  const waterfall: WaterfallStep[] = [
    {
      id: 'original',
      amount: originalPurchaseInSellAtPurchaseFx,
      runningTotal: originalPurchaseInSellAtPurchaseFx,
    },
    {
      id: 'economic',
      amount: economicDelta,
      runningTotal: equivalentNewBlended,
    },
    {
      id: 'depreciation',
      amount: depreciationDelta,
      runningTotal: afterDepreciation,
    },
    {
      id: 'condition',
      amount: conditionDelta,
      runningTotal: blendedUsed.value,
    },
    {
      id: 'fair',
      amount: fairMarket,
      runningTotal: fairMarket,
    },
  ];

  const nominalDeltaPct =
    !isCrossCurrency && safePurchasePrice > 0
      ? ((fairMarket - safePurchasePrice) / safePurchasePrice) * 100
      : null;

  return {
    asOfDate,
    ageYears: Number(ageYears.toFixed(2)),
    isCrossCurrency,
    effectiveFxBuy,
    effectiveFxSell,
    fxChangePct: Number(fxChangePct.toFixed(1)),
    cumulativeLocalCpiFactor: Number(cumulativeLocalCpiFactor.toFixed(4)),
    cumulativeLocalCpiPct: Number(((cumulativeLocalCpiFactor - 1) * 100).toFixed(1)),
    cumulativeUsCpiFactor: Number(cumulativeUsCpiFactor.toFixed(4)),
    cumulativeUsCpiPct: Number(((cumulativeUsCpiFactor - 1) * 100).toFixed(1)),
    effectiveUsInflationFactor: Number(effectiveUsInflationFactor.toFixed(4)),
    originalPurchaseLocal: safePurchasePrice,
    originalPurchaseUsd: Number(originalPurchaseUsd.toFixed(2)),
    originalPurchaseInSellAtPurchaseFx,
    equivalentNewFx,
    equivalentNewCpi,
    equivalentNewReplacement,
    equivalentNewBlended,
    subModelUsedFx,
    subModelUsedCpi,
    subModelUsedReplacement,
    appliedWeights,
    depreciationRetentionRatio: Number(depreciationRetentionRatio.toFixed(4)),
    depreciationLossPct: Number(((1 - depreciationRetentionRatio) * 100).toFixed(1)),
    conditionMultiplier: Number(conditionMultiplier.toFixed(3)),
    rawFairValue: blendedUsed.value,
    wasCappedAtNewCeiling: blendedUsed.capped,
    quickSale,
    fairMarket,
    negotiationAnchor,
    quickSaleUsd: Number((quickSale / effectiveFxSell).toFixed(0)),
    fairMarketUsd: Number((fairMarket / effectiveFxSell).toFixed(0)),
    negotiationAnchorUsd: Number((negotiationAnchor / effectiveFxSell).toFixed(0)),
    nominalDeltaPct: nominalDeltaPct !== null ? Number(nominalDeltaPct.toFixed(1)) : null,
    waterfall,
  };
}
