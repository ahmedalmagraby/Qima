import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Car,
  ChevronDown,
  Gamepad2,
  Globe,
  Laptop,
  Package,
  Refrigerator,
  RotateCcw,
  Smartphone,
  Sofa,
  Watch,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, getDefaultChipValues } from '../data/categories';
import { COUNTRIES, COUNTRY_BY_ISO3, UNIQUE_CURRENCIES } from '../data/countries';
import { interpolate, TRANSLATIONS } from '../i18n/translations';
import type {
  CategoryId,
  ConditionGrade,
  Language,
  ParallelFxAdvisory,
  UsageIntensity,
  ValuationInput,
} from '../types/valuation';

interface ValuationFormProps {
  input: ValuationInput;
  lang: Language;
  parallelAdvisory: ParallelFxAdvisory | null;
  onChange: (updater: (prev: ValuationInput) => ValuationInput) => void;
}

const CATEGORY_ICONS: Record<CategoryId, typeof Laptop> = {
  laptops: Laptop,
  smartphones: Smartphone,
  cameras_audio: Camera,
  gaming_pc: Gamepad2,
  appliances: Refrigerator,
  vehicles: Car,
  watches_bikes_music: Watch,
  furniture: Sofa,
  custom: Package,
};

const CONDITIONS: ConditionGrade[] = ['like_new', 'good', 'fair', 'needs_repair'];
const USAGES: UsageIntensity[] = ['light', 'normal', 'heavy'];

export function ValuationForm({
  input,
  lang,
  parallelAdvisory,
  onChange,
}: ValuationFormProps) {
  const t = TRANSLATIONS[lang];
  const [countryMenuOpen, setCountryMenuOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState('');
  const [showForeignCurrency, setShowForeignCurrency] = useState(
    input.buyCurrency !== input.sellCurrency
  );
  const pickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (input.buyCurrency !== input.sellCurrency) {
      setShowForeignCurrency(true);
    }
  }, [input.buyCurrency, input.sellCurrency]);

  useEffect(() => {
    if (!countryMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setCountryMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [countryMenuOpen]);

  const activeCountry = COUNTRY_BY_ISO3[input.country] || COUNTRIES[0];
  const activeCategory = CATEGORY_MAP[input.category] || CATEGORY_MAP.laptops;

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.nameEn.toLowerCase().includes(q) ||
        c.nameAr.includes(q) ||
        c.currency.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q)
    );
  }, [countryQuery]);

  const isParallelApplied =
    parallelAdvisory !== null &&
    input.overrides.fxBuyOverride !== null &&
    Math.abs(input.overrides.fxBuyOverride - parallelAdvisory.estimatedMarketRate) < 0.2;

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <section className="panel" aria-label={t.itemSectionTitle}>
      <div className="form-stack">
        {/* Section 1: Item & Category */}
        <div className="panel-header" style={{ marginBlockEnd: 2 }}>
          <h2 className="panel-title">{t.itemSectionTitle}</h2>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="item-title-input">
            {t.itemTitleLabel}
          </label>
          <input
            id="item-title-input"
            className="text-input"
            type="text"
            maxLength={90}
            value={input.itemTitle}
            placeholder={t.itemTitlePlaceholder}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, itemTitle: e.target.value }))
            }
          />
        </div>

        <div className="field-group">
          <span className="field-label">{t.categoryLabel}</span>
          <div className="category-grid" role="radiogroup" aria-label={t.categoryLabel}>
            {CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id];
              const active = input.category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`cat-btn${active ? ' active' : ''}`}
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      category: cat.id,
                      chipValues: getDefaultChipValues(cat.id),
                      overrides: {
                        ...prev.overrides,
                        fxWeightOverride: null,
                        annualDecayOverride: null,
                      },
                    }))
                  }
                >
                  <Icon aria-hidden="true" />
                  <span>{lang === 'ar' ? cat.shortAr : cat.shortEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        <hr className="form-divider" />

        {/* Section 2: Market, Price & Date */}
        <div className="panel-header" style={{ marginBlockEnd: 2 }}>
          <h2 className="panel-title">{t.marketSectionTitle}</h2>
        </div>

        <div className="field-group" ref={pickerRef}>
          <label className="field-label" htmlFor="country-picker-btn">
            {t.countryLabel}
          </label>
          <div className="country-picker">
            <button
              id="country-picker-btn"
              type="button"
              className="country-trigger"
              aria-expanded={countryMenuOpen}
              onClick={() => setCountryMenuOpen((o) => !o)}
            >
              <span className="country-trigger-main">
                <span aria-hidden="true">{activeCountry.flag}</span>
                <span>
                  {lang === 'ar' ? activeCountry.nameAr : activeCountry.nameEn}
                </span>
                <span className="country-cur-pill">{activeCountry.currency}</span>
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>

            {countryMenuOpen && (
              <div className="country-dropdown">
                <div className="country-search-box">
                  <input
                    type="search"
                    autoFocus
                    placeholder={t.countrySearchPlaceholder}
                    value={countryQuery}
                    onChange={(e) => setCountryQuery(e.target.value)}
                  />
                </div>
                <div className="country-list" role="listbox">
                  {filteredCountries.map((c) => (
                    <button
                      key={c.iso3}
                      type="button"
                      role="option"
                      aria-selected={c.iso3 === input.country}
                      className={`country-option${c.iso3 === input.country ? ' active' : ''}`}
                      onClick={() => {
                        onChange((prev) => {
                          const wasSameCurrency = prev.buyCurrency === prev.sellCurrency;
                          return {
                            ...prev,
                            country: c.iso3,
                            sellCurrency: c.currency,
                            buyCurrency: wasSameCurrency ? c.currency : prev.buyCurrency,
                            overrides: {
                              ...prev.overrides,
                              fxBuyOverride: null,
                              fxSellOverride: null,
                            },
                          };
                        });
                        setCountryMenuOpen(false);
                        setCountryQuery('');
                      }}
                    >
                      <span>
                        {c.flag} {lang === 'ar' ? c.nameAr : c.nameEn}
                      </span>
                      <span className="country-cur-pill">{c.currency}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="field-row-2">
          <div className="field-group">
            <label className="field-label" htmlFor="purchase-price-input">
              {t.purchasePriceLabel}
            </label>
            <div className="price-input-wrap">
              <input
                id="purchase-price-input"
                className="text-input tabular"
                type="number"
                inputMode="decimal"
                min={1}
                step="any"
                value={input.purchasePrice || ''}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    purchasePrice: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
              />
              <span className="price-currency-tag">{input.buyCurrency}</span>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="purchase-date-input">
              {t.purchaseDateLabel}
            </label>
            <input
              id="purchase-date-input"
              className="text-input tabular"
              type="date"
              min="2010-01-01"
              max={todayIso}
              value={input.purchaseDate}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  purchaseDate: e.target.value || prev.purchaseDate,
                  overrides: { ...prev.overrides, fxBuyOverride: null },
                }))
              }
            />
          </div>
        </div>

        {/* Bought in another currency toggle */}
        <div className="field-group">
          <button
            type="button"
            className="link-toggle"
            onClick={() => {
              if (showForeignCurrency) {
                setShowForeignCurrency(false);
                onChange((prev) => ({
                  ...prev,
                  buyCurrency: prev.sellCurrency,
                  overrides: { ...prev.overrides, fxBuyOverride: null },
                }));
              } else {
                setShowForeignCurrency(true);
              }
            }}
          >
            <Globe size={14} aria-hidden="true" />
            <span>{t.boughtForeignToggle}</span>
          </button>

          {showForeignCurrency && (
            <div style={{ marginBlockStart: 4 }}>
              <label
                className="field-label"
                htmlFor="purchase-currency-select"
                style={{ marginBlockEnd: 4 }}
              >
                {t.purchaseCurrencyLabel}
              </label>
              <select
                id="purchase-currency-select"
                className="select-input"
                value={input.buyCurrency}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    buyCurrency: e.target.value,
                    overrides: { ...prev.overrides, fxBuyOverride: null },
                  }))
                }
              >
                {UNIQUE_CURRENCIES.map((cur) => (
                  <option key={cur.code} value={cur.code}>
                    {cur.flag} {cur.code} ({lang === 'ar' ? cur.symbolAr : cur.symbolEn})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Parallel FX Divergence Smart Alert */}
        {parallelAdvisory && (
          <div className="parallel-alert" role="status">
            <div className="parallel-alert-head">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? parallelAdvisory.periodLabelAr
                  : parallelAdvisory.periodLabelEn}
              </span>
            </div>
            <p>
              {lang === 'ar'
                ? parallelAdvisory.explanationAr
                : parallelAdvisory.explanationEn}
            </p>
            <p className="mono" style={{ fontSize: '0.76rem' }}>
              {interpolate(t.parallelOfficialNote, {
                date: input.purchaseDate,
                official: parallelAdvisory.officialRate.toFixed(2),
                market: parallelAdvisory.estimatedMarketRate,
                cur: parallelAdvisory.currency,
                pct: parallelAdvisory.divergencePct,
              })}
            </p>
            <div className="parallel-alert-actions">
              {!isParallelApplied ? (
                <button
                  type="button"
                  className="btn btn-sm btn-amber"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      overrides: {
                        ...prev.overrides,
                        fxBuyOverride: parallelAdvisory.estimatedMarketRate,
                      },
                    }))
                  }
                >
                  {interpolate(t.parallelApplyBtn, {
                    rate: parallelAdvisory.estimatedMarketRate,
                    cur: parallelAdvisory.currency,
                  })}
                </button>
              ) : (
                <>
                  <span className="status-pill live">
                    {interpolate(t.parallelAppliedTag, {
                      rate: parallelAdvisory.estimatedMarketRate,
                      cur: parallelAdvisory.currency,
                    })}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        overrides: { ...prev.overrides, fxBuyOverride: null },
                      }))
                    }
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    {interpolate(t.parallelRevertBtn, {
                      rate: parallelAdvisory.officialRate.toFixed(2),
                    })}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Optional Current Equivalent New Price */}
        <div className="field-group">
          <label className="field-label" htmlFor="replacement-price-input">
            {t.replacementLabel}
          </label>
          <div className="price-input-wrap">
            <input
              id="replacement-price-input"
              className="text-input tabular"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder={t.replacementPlaceholder}
              value={input.replacementPriceNow ?? ''}
              onChange={(e) => {
                const v = e.target.value.trim();
                onChange((prev) => ({
                  ...prev,
                  replacementPriceNow: v === '' ? null : Math.max(0, Number(v) || 0),
                }));
              }}
            />
            <span className="price-currency-tag">{input.sellCurrency}</span>
          </div>
          <p className="field-hint">{t.replacementHint}</p>
        </div>

        <hr className="form-divider" />

        {/* Section 3: Condition, Usage & Category Chips */}
        <div className="panel-header" style={{ marginBlockEnd: 2 }}>
          <h2 className="panel-title">{t.conditionSectionTitle}</h2>
        </div>

        <div className="field-group">
          <span className="field-label">{t.conditionLabel}</span>
          <div className="condition-grid" role="radiogroup" aria-label={t.conditionLabel}>
            {CONDITIONS.map((cond) => {
              const active = input.condition === cond;
              return (
                <button
                  key={cond}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`condition-card${active ? ' active' : ''}`}
                  onClick={() => onChange((prev) => ({ ...prev, condition: cond }))}
                >
                  <strong>{t.conditions[cond].label}</strong>
                  <span>{t.conditions[cond].desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="field-group">
          <span className="field-label">{t.usageLabel}</span>
          <div className="seg-row" role="radiogroup" aria-label={t.usageLabel}>
            {USAGES.map((u) => (
              <button
                key={u}
                type="button"
                role="radio"
                aria-checked={input.usage === u}
                className={`seg-pill${input.usage === u ? ' active' : ''}`}
                onClick={() => onChange((prev) => ({ ...prev, usage: u }))}
              >
                {t.usages[u]}
              </button>
            ))}
          </div>
        </div>

        {/* Category-specific quick chips */}
        {activeCategory.chips.map((group) => {
          const currentVal = input.chipValues?.[group.id] ?? group.defaultValue;
          return (
            <div className="field-group" key={group.id}>
              <span className="field-label">
                {lang === 'ar' ? group.labelAr : group.labelEn}
              </span>
              <div className="seg-row" role="radiogroup">
                {group.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={currentVal === opt.value}
                    className={`seg-pill${currentVal === opt.value ? ' active' : ''}`}
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        chipValues: { ...prev.chipValues, [group.id]: opt.value },
                      }))
                    }
                  >
                    {lang === 'ar' ? opt.labelAr : opt.labelEn}
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        <div className="field-group">
          <span className="field-label">{t.extrasLabel}</span>
          <div className="check-row">
            <label className="check-label">
              <input
                type="checkbox"
                checked={input.hasBoxAccessories}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    hasBoxAccessories: e.target.checked,
                  }))
                }
              />
              <span>{t.boxAccessories}</span>
            </label>
            <label className="check-label">
              <input
                type="checkbox"
                checked={input.hasWarranty}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    hasWarranty: e.target.checked,
                  }))
                }
              />
              <span>{t.activeWarranty}</span>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}
