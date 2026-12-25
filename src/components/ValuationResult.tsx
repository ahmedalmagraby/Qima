import { Info, Loader2, RotateCcw, TrendingUp } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { formatMoney, formatUsd, interpolate, TRANSLATIONS } from '../i18n/translations';
import type {
  EconomicsSnapshot,
  Language,
  ValuationInput,
  ValuationOutput,
} from '../types/valuation';
import { WaterfallChart } from './WaterfallChart';

interface ValuationResultProps {
  input: ValuationInput;
  economics: EconomicsSnapshot;
  result: ValuationOutput;
  lang: Language;
  loadingEconomics: boolean;
  hideOriginalPrice?: boolean;
  readOnly?: boolean;
  onChange: (updater: (prev: ValuationInput) => ValuationInput) => void;
}

export function ValuationResult({
  input,
  economics,
  result,
  lang,
  loadingEconomics,
  hideOriginalPrice = false,
  readOnly = false,
  onChange,
}: ValuationResultProps) {
  const t = TRANSLATIONS[lang];
  const category = CATEGORY_MAP[input.category] || CATEGORY_MAP.custom;

  const isLiveFx =
    economics.fxSellSource.startsWith('live:') ||
    economics.fxSellSource === 'fixed:usd';
  const isLiveCpi = economics.localCpiSource.startsWith('live:');

  const ageLabel =
    result.ageYears >= 1
      ? interpolate(t.ageUnitYears, { n: result.ageYears.toFixed(1) })
      : interpolate(t.ageUnitMonths, { n: Math.max(1, Math.round(result.ageYears * 12)) });

  const defaultAnnualDecayPct = Math.round((1 - Math.exp(-category.annualDecayK)) * 100);
  const currentAnnualDecayPct =
    input.overrides.annualDecayOverride ?? defaultAnnualDecayPct;
  const currentFxWeightPct =
    input.overrides.fxWeightOverride ?? Math.round(category.importSensitivity * 100);

  const hasCustomOverrides =
    input.overrides.fxBuyOverride !== null ||
    input.overrides.fxSellOverride !== null ||
    input.overrides.customsTariffShiftPct !== 0 ||
    input.overrides.fxWeightOverride !== null ||
    input.overrides.replacementWeightOverride !== null ||
    input.overrides.annualDecayOverride !== null;

  return (
    <>
      <section className="result-hero" aria-live="polite">
        <div className="result-status-bar">
          <span className={`status-pill${isLiveFx ? ' live' : ''}`}>
            {loadingEconomics ? (
              <>
                <Loader2 size={13} className="spin" aria-hidden="true" />
                {t.loadingRates}
              </>
            ) : (
              <>
                {isLiveFx ? t.sourceLive : t.sourceFallback} · {economics.asOfDate}
              </>
            )}
          </span>
          <span className="mono">
            {interpolate(t.retainsPct, {
              pct: Math.round(result.depreciationRetentionRatio * 100),
            })}
          </span>
        </div>

        {/* Fair Market Headline */}
        <div className="fair-headline">
          <span className="fair-kicker">
            {input.itemTitle.trim()
              ? `${input.itemTitle.trim()} — ${t.fairMarketLabel}`
              : t.fairMarketLabel}
          </span>
          <div className="fair-price-row">
            <span className="fair-price-value tabular" id="fair-market-price">
              {formatMoney(result.fairMarket, input.sellCurrency, lang)}
            </span>
            {input.sellCurrency !== 'USD' && (
              <span className="fair-price-usd mono">
                {t.usdRefPrefix} {formatUsd(result.fairMarketUsd, lang)} USD
              </span>
            )}
          </div>

          {!hideOriginalPrice &&
            result.nominalDeltaPct !== null &&
            result.nominalDeltaPct > 0 && (
              <div className="nominal-callout">
                <TrendingUp size={14} aria-hidden="true" />
                <span>
                  {interpolate(t.nominalHigherBadge, {
                    pct: Math.round(result.nominalDeltaPct),
                  })}
                </span>
              </div>
            )}
        </div>

        {/* 3-Tier Marketplace Spectrum */}
        <div className="spectrum-grid">
          <div className="tier-box">
            <span className="tier-label">{t.quickSaleLabel}</span>
            <span className="tier-val tabular">
              {formatMoney(result.quickSale, input.sellCurrency, lang)}
            </span>
            <span className="tier-sub">{t.quickSaleHint}</span>
          </div>
          <div className="tier-box featured">
            <span className="tier-label">{t.fairMarketLabel}</span>
            <span className="tier-val tabular">
              {formatMoney(result.fairMarket, input.sellCurrency, lang)}
            </span>
            <span className="tier-sub mono">
              {input.sellCurrency !== 'USD'
                ? `${t.usdRefPrefix} ${formatUsd(result.fairMarketUsd, lang)}`
                : ageLabel}
            </span>
          </div>
          <div className="tier-box">
            <span className="tier-label">{t.negotiationLabel}</span>
            <span className="tier-val tabular">
              {formatMoney(result.negotiationAnchor, input.sellCurrency, lang)}
            </span>
            <span className="tier-sub">{t.negotiationHint}</span>
          </div>
        </div>

        {/* Purchasing Power Insight */}
        {!hideOriginalPrice && (
          <div className="insight-strip">
            <Info size={16} aria-hidden="true" />
            <span>
              {result.isCrossCurrency
                ? interpolate(t.purchasingPowerCrossNote, {
                    origBuy: formatMoney(input.purchasePrice, input.buyCurrency, lang),
                    origUsd: formatUsd(result.originalPurchaseUsd, lang),
                    equivNew: formatMoney(result.equivalentNewBlended, input.sellCurrency, lang),
                    sellCur: input.sellCurrency,
                    age: ageLabel,
                  })
                : interpolate(t.purchasingPowerNote, {
                    orig: formatMoney(input.purchasePrice, input.buyCurrency, lang),
                    date: input.purchaseDate,
                    origUsd: formatUsd(result.originalPurchaseUsd, lang),
                    equivNew: formatMoney(result.equivalentNewBlended, input.sellCurrency, lang),
                    age: ageLabel,
                  })}
            </span>
          </div>
        )}

        {/* Waterfall Bridge Chart */}
        <WaterfallChart
          result={result}
          sellCurrency={input.sellCurrency}
          lang={lang}
          hideOriginalPrice={hideOriginalPrice}
        />
      </section>

      {/* Expandable "See & Tune Math" Native Details Accordion */}
      {!hideOriginalPrice && (
        <details className="math-drawer" id="see-tune-math-drawer">
          <summary>
            <div className="math-summary-text">
              <span className="math-summary-title">{t.mathDrawerTitle}</span>
              <span className="math-summary-sub">{t.mathDrawerSub}</span>
            </div>
          </summary>

          <div className="math-body">
            {/* Sub-models Side-by-Side */}
            <div>
              <div className="field-label" style={{ marginBlockEnd: 8 }}>
                {t.subModelsTitle}
              </div>
              <div className="submodels-grid">
                <div className="submodel-card">
                  <div className="submodel-head">
                    <strong>{t.subModelFxTitle}</strong>
                    <span className="weight-tag">
                      {Math.round(result.appliedWeights.fx * 100)}%
                    </span>
                  </div>
                  <p className="submodel-desc">{t.subModelFxDesc}</p>
                  <div className="submodel-metrics tabular">
                    <span>
                      {t.equivNewLabel}
                      <b>{formatMoney(result.equivalentNewFx, input.sellCurrency, lang)}</b>
                    </span>
                    <span>
                      {t.usedEstimateLabel}
                      <b>{formatMoney(result.subModelUsedFx, input.sellCurrency, lang)}</b>
                    </span>
                  </div>
                </div>

                <div
                  className={`submodel-card${result.equivalentNewCpi === null ? ' disabled' : ''}`}
                >
                  <div className="submodel-head">
                    <strong>{t.subModelCpiTitle}</strong>
                    <span className="weight-tag">
                      {Math.round(result.appliedWeights.cpi * 100)}%
                    </span>
                  </div>
                  <p className="submodel-desc">
                    {result.equivalentNewCpi === null
                      ? t.subModelCpiDisabled
                      : t.subModelCpiDesc}
                  </p>
                  {result.equivalentNewCpi !== null && result.subModelUsedCpi !== null && (
                    <div className="submodel-metrics tabular">
                      <span>
                        {t.equivNewLabel}
                        <b>
                          {formatMoney(result.equivalentNewCpi, input.sellCurrency, lang)}
                        </b>
                      </span>
                      <span>
                        {t.usedEstimateLabel}
                        <b>{formatMoney(result.subModelUsedCpi, input.sellCurrency, lang)}</b>
                      </span>
                    </div>
                  )}
                </div>

                {result.equivalentNewReplacement !== null &&
                  result.subModelUsedReplacement !== null && (
                    <div className="submodel-card">
                      <div className="submodel-head">
                        <strong>{t.subModelRepTitle}</strong>
                        <span className="weight-tag">
                          {Math.round(result.appliedWeights.replacement * 100)}%
                        </span>
                      </div>
                      <p className="submodel-desc">{t.subModelRepDesc}</p>
                      <div className="submodel-metrics tabular">
                        <span>
                          {t.equivNewLabel}
                          <b>
                            {formatMoney(
                              result.equivalentNewReplacement,
                              input.sellCurrency,
                              lang
                            )}
                          </b>
                        </span>
                        <span>
                          {t.usedEstimateLabel}
                          <b>
                            {formatMoney(
                              result.subModelUsedReplacement,
                              input.sellCurrency,
                              lang
                            )}
                          </b>
                        </span>
                      </div>
                    </div>
                  )}
              </div>
            </div>

            {/* Economic Indicators Provenance */}
            <div>
              <div className="field-label" style={{ marginBlockEnd: 8 }}>
                {t.indicatorsTitle}
              </div>
              <div className="indicators-grid">
                <div className="indicator-row">
                  <div className="indicator-row-top">
                    <span>
                      {t.fxAtPurchaseLabel} ({input.purchaseDate})
                    </span>
                    <span className={`source-chip${isLiveFx ? ' live' : ''}`}>
                      {input.overrides.fxBuyOverride
                        ? 'Override'
                        : isLiveFx
                          ? t.sourceLive
                          : t.sourceFallback}
                    </span>
                  </div>
                  <span className="indicator-val mono" dir="ltr">
                    1 USD = {result.effectiveFxBuy.toFixed(2)} {input.buyCurrency}
                  </span>
                </div>

                <div className="indicator-row">
                  <div className="indicator-row-top">
                    <span>
                      {t.fxNowLabel} ({economics.asOfDate})
                    </span>
                    <span className={`source-chip${isLiveFx ? ' live' : ''}`}>
                      {input.overrides.fxSellOverride
                        ? 'Override'
                        : isLiveFx
                          ? t.sourceLive
                          : t.sourceFallback}
                    </span>
                  </div>
                  <span className="indicator-val mono" dir="ltr">
                    1 USD = {result.effectiveFxSell.toFixed(2)} {input.sellCurrency}
                    {!result.isCrossCurrency && result.fxChangePct !== 0
                      ? ` (${result.fxChangePct > 0 ? '+' : ''}${result.fxChangePct}%)`
                      : ''}
                  </span>
                </div>

                <div className="indicator-row">
                  <div className="indicator-row-top">
                    <span>{t.localCpiLabel}</span>
                    <span className={`source-chip${isLiveCpi ? ' live' : ''}`}>
                      {isLiveCpi ? t.sourceLive : t.sourceFallback}
                    </span>
                  </div>
                  <span className="indicator-val mono" dir="ltr">
                    +{result.cumulativeLocalCpiPct}% (×
                    {result.cumulativeLocalCpiFactor.toFixed(2)})
                  </span>
                </div>

                <div className="indicator-row">
                  <div className="indicator-row-top">
                    <span>{t.usCpiLabel}</span>
                    <span className="source-chip">
                      {Math.round(category.usCpiPassThrough * 100)}%
                    </span>
                  </div>
                  <span className="indicator-val mono" style={{ fontSize: '0.8rem' }}>
                    {category.usCpiPassThrough === 0
                      ? interpolate(t.usCpiSkippedTech, {
                          raw: result.cumulativeUsCpiPct,
                        })
                      : `+${((result.effectiveUsInflationFactor - 1) * 100).toFixed(1)}%`}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Tuning Controls */}
            {!readOnly && (
              <div className="tune-grid">
                <div className="panel-header" style={{ marginBlockEnd: 0 }}>
                  <span className="field-label">{t.tuneControlsTitle}</span>
                  {hasCustomOverrides && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          overrides: {
                            fxBuyOverride: null,
                            fxSellOverride: null,
                            customsTariffShiftPct: 0,
                            fxWeightOverride: null,
                            replacementWeightOverride: null,
                            annualDecayOverride: null,
                          },
                        }))
                      }
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                      {t.resetDefaultsBtn}
                    </button>
                  )}
                </div>

                {!result.isCrossCurrency && (
                  <div className="slider-field">
                    <label className="field-label" htmlFor="fx-weight-slider">
                      <span>{t.fxWeightSlider}</span>
                      <span className="mono">
                        {interpolate(t.fxVsCpiHint, {
                          fx: currentFxWeightPct,
                          cpi: 100 - currentFxWeightPct,
                        })}
                      </span>
                    </label>
                    <input
                      id="fx-weight-slider"
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={currentFxWeightPct}
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          overrides: {
                            ...prev.overrides,
                            fxWeightOverride: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                )}

                <div className="slider-field">
                  <label className="field-label" htmlFor="decay-rate-slider">
                    <span>{t.decaySlider}</span>
                    <span className="mono">
                      {lang === 'ar'
                        ? `${currentAnnualDecayPct}% سنوياً`
                        : `${currentAnnualDecayPct}% / yr`}
                    </span>
                  </label>
                  <input
                    id="decay-rate-slider"
                    type="range"
                    min={3}
                    max={40}
                    step={1}
                    value={currentAnnualDecayPct}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        overrides: {
                          ...prev.overrides,
                          annualDecayOverride: Number(e.target.value),
                        },
                      }))
                    }
                  />
                </div>

                <div className="field-row-2">
                  <div className="field-group">
                    <label className="field-label" htmlFor="fx-buy-override">
                      {interpolate(t.fxBuyOverrideLabel, { cur: input.buyCurrency })}
                    </label>
                    <input
                      id="fx-buy-override"
                      className="text-input mono"
                      type="number"
                      step="any"
                      min={0}
                      placeholder={economics.fxBuyAtPurchase.toFixed(2)}
                      value={input.overrides.fxBuyOverride ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        onChange((prev) => ({
                          ...prev,
                          overrides: {
                            ...prev.overrides,
                            fxBuyOverride: raw === '' ? null : Number(raw) || null,
                          },
                        }));
                      }}
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor="fx-sell-override">
                      {interpolate(t.fxSellOverrideLabel, { cur: input.sellCurrency })}
                    </label>
                    <input
                      id="fx-sell-override"
                      className="text-input mono"
                      type="number"
                      step="any"
                      min={0}
                      placeholder={economics.fxSellNow.toFixed(2)}
                      value={input.overrides.fxSellOverride ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        onChange((prev) => ({
                          ...prev,
                          overrides: {
                            ...prev.overrides,
                            fxSellOverride: raw === '' ? null : Number(raw) || null,
                          },
                        }));
                      }}
                    />
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="customs-shift-input">
                    {t.customsShiftLabel}
                  </label>
                  <input
                    id="customs-shift-input"
                    className="text-input mono"
                    type="number"
                    min={-50}
                    max={200}
                    step={1}
                    value={input.overrides.customsTariffShiftPct}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        overrides: {
                          ...prev.overrides,
                          customsTariffShiftPct: Number(e.target.value) || 0,
                        },
                      }))
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </details>
      )}
    </>
  );
}
