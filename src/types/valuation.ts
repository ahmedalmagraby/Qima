export type Language = 'en' | 'ar';
export type ThemeMode = 'light' | 'dark';

export type CategoryId =
  | 'laptops'
  | 'smartphones'
  | 'cameras_audio'
  | 'gaming_pc'
  | 'appliances'
  | 'vehicles'
  | 'watches_bikes_music'
  | 'furniture'
  | 'custom';

export type ConditionGrade = 'like_new' | 'good' | 'fair' | 'needs_repair';
export type UsageIntensity = 'light' | 'normal' | 'heavy';

export interface CategoryChipOption {
  value: string;
  labelEn: string;
  labelAr: string;
  delta: number; // additive multiplier delta, e.g. +0.03 or -0.08
}

export interface CategoryChipGroup {
  id: string;
  labelEn: string;
  labelAr: string;
  defaultValue: string;
  options: CategoryChipOption[];
}

export interface CategoryConfig {
  id: CategoryId;
  labelEn: string;
  labelAr: string;
  shortEn: string;
  shortAr: string;
  importSensitivity: number; // 0..1 default FX weight
  usCpiPassThrough: number; // 0..1 how much US CPI applies in USD-anchor path
  openBoxDrop: number; // immediate drop once opened/used
  annualDecayK: number; // exponential decay constant per year
  salvageFloor: number; // minimum residual fraction of equivalent new value
  chips: CategoryChipGroup[];
}

export interface CountryConfig {
  iso3: string;
  iso2: string;
  currency: string;
  symbolEn: string;
  symbolAr: string;
  nameEn: string;
  nameAr: string;
  flag: string;
  region: 'mena' | 'europe' | 'americas' | 'asia_pacific' | 'africa';
}

export interface EconomicsSnapshot {
  purchaseDate: string;
  asOfDate: string;
  country: string;
  buyCurrency: string;
  sellCurrency: string;
  fxBuyAtPurchase: number;
  fxBuyAtPurchaseDate: string;
  fxBuySource: string;
  fxSellNow: number;
  fxSellNowDate: string;
  fxSellSource: string;
  localCpiAnnual: Record<number, number>;
  localCpiSource: string;
  usCpiAnnual: Record<number, number>;
  usCpiSource: string;
}

export interface ParallelFxAdvisory {
  currency: string;
  officialRate: number;
  estimatedMarketRate: number;
  divergencePct: number;
  periodLabelEn: string;
  periodLabelAr: string;
  explanationEn: string;
  explanationAr: string;
}

export interface ValuationOverrides {
  fxBuyOverride: number | null;
  fxSellOverride: number | null;
  customsTariffShiftPct: number; // e.g. 0, or 38 for +38%
  fxWeightOverride: number | null; // 0..100 (% of economic anchor allocated to FX vs CPI)
  replacementWeightOverride: number | null; // 0..90 (% allocated to replacement price if provided)
  annualDecayOverride: number | null; // optional % annual depreciation rate (e.g. 15)
}

export interface ValuationInput {
  itemTitle: string;
  category: CategoryId;
  country: string; // ISO-3 selling country
  sellCurrency: string;
  buyCurrency: string;
  purchasePrice: number;
  purchaseDate: string; // YYYY-MM-DD
  replacementPriceNow: number | null;
  condition: ConditionGrade;
  usage: UsageIntensity;
  hasBoxAccessories: boolean;
  hasWarranty: boolean;
  chipValues: Record<string, string>;
  overrides: ValuationOverrides;
}

export interface WaterfallStep {
  id: 'original' | 'economic' | 'depreciation' | 'condition' | 'fair';
  amount: number; // signed delta for middle steps, total for original & fair
  runningTotal: number;
}

export interface ValuationOutput {
  asOfDate: string;
  ageYears: number;
  isCrossCurrency: boolean;

  // Effective FX & CPI factors used
  effectiveFxBuy: number;
  effectiveFxSell: number;
  fxChangePct: number;
  cumulativeLocalCpiFactor: number;
  cumulativeLocalCpiPct: number;
  cumulativeUsCpiFactor: number;
  cumulativeUsCpiPct: number;
  effectiveUsInflationFactor: number;

  // Original price references
  originalPurchaseLocal: number;
  originalPurchaseUsd: number;
  originalPurchaseInSellAtPurchaseFx: number;

  // Three sub-model equivalent NEW prices (before depreciation) in sellCurrency
  equivalentNewFx: number;
  equivalentNewCpi: number | null; // null when cross-currency
  equivalentNewReplacement: number | null;
  equivalentNewBlended: number;

  // Sub-model USED estimates (after same depreciation & condition) for comparison
  subModelUsedFx: number;
  subModelUsedCpi: number | null;
  subModelUsedReplacement: number | null;

  // Normalized weights actually applied (sum to 1)
  appliedWeights: {
    fx: number;
    cpi: number;
    replacement: number;
  };

  // Depreciation & condition breakdown
  depreciationRetentionRatio: number; // e.g. 0.52 = retains 52% of new equivalent
  depreciationLossPct: number; // e.g. 48%
  conditionMultiplier: number; // combined clamped multiplier
  rawFairValue: number;
  wasCappedAtNewCeiling: boolean;

  // Final marketplace spectrum (smart rounded) in sellCurrency + USD
  quickSale: number;
  fairMarket: number;
  negotiationAnchor: number;
  quickSaleUsd: number;
  fairMarketUsd: number;
  negotiationAnchorUsd: number;

  // Nominal change vs original purchase price (when same currency)
  nominalDeltaPct: number | null;

  // Waterfall steps (in sellCurrency)
  waterfall: WaterfallStep[];
}

export interface SavedValuationRecord {
  id: string;
  savedAt: string;
  input: ValuationInput;
  economics: EconomicsSnapshot;
  fairMarket: number;
  sellCurrency: string;
}

export interface SharePayloadV1 {
  v: 1;
  lang: Language;
  hideOrig: boolean;
  input: ValuationInput;
  econ: {
    asOfDate: string;
    fxBuy: number;
    fxSell: number;
    localCpi: Record<number, number>;
    usCpi: Record<number, number>;
    fxBuySrc: string;
    fxSellSrc: string;
    cpiSrc: string;
  };
}
