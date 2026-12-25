import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Languages,
  Moon,
  Scale,
  Sun,
} from 'lucide-react';
import { HistoryDrawer } from './components/HistoryDrawer';
import { ShareExportPanel } from './components/ShareExportPanel';
import { ValuationForm } from './components/ValuationForm';
import { ValuationResult } from './components/ValuationResult';
import { PRESET_SCENARIOS } from './data/countries';
import { detectParallelFxWindow } from './data/parallelFxWindows';
import { computeValuation } from './engine/valuation';
import { TRANSLATIONS } from './i18n/translations';
import type {
  EconomicsSnapshot,
  Language,
  SavedValuationRecord,
  ThemeMode,
  ValuationInput,
} from './types/valuation';
import {
  createImmediateFallbackEconomics,
  fetchEconomicsSnapshot,
} from './utils/api';
import {
  clearSavedHistory,
  decodeSharePayload,
  deleteHistoryItem,
  loadSavedHistory,
  saveValuationToHistory,
} from './utils/shareCodec';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('qima_theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

function getInitialLang(): Language {
  try {
    const saved = localStorage.getItem('qima_lang');
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

export function App() {
  // Check if opened via shared valuation link (?v=...)
  const initialShared = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const param = new URLSearchParams(window.location.search).get('v');
    return param ? decodeSharePayload(param) : null;
  }, []);

  const [lang, setLang] = useState<Language>(
    initialShared?.payload.lang ?? getInitialLang()
  );
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [buyerMode, setBuyerMode] = useState<boolean>(Boolean(initialShared));
  const [hideOriginalPrice, setHideOriginalPrice] = useState<boolean>(
    initialShared?.payload.hideOrig ?? false
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialShared ? null : PRESET_SCENARIOS[0].id
  );

  const [input, setInput] = useState<ValuationInput>(
    initialShared?.payload.input ?? PRESET_SCENARIOS[0].input
  );
  const [economics, setEconomics] = useState<EconomicsSnapshot>(
    initialShared?.economics ??
      createImmediateFallbackEconomics({
        country: PRESET_SCENARIOS[0].input.country,
        buyCurrency: PRESET_SCENARIOS[0].input.buyCurrency,
        sellCurrency: PRESET_SCENARIOS[0].input.sellCurrency,
        purchaseDate: PRESET_SCENARIOS[0].input.purchaseDate,
      })
  );
  const [loadingEconomics, setLoadingEconomics] = useState<boolean>(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyRecords, setHistoryRecords] = useState<SavedValuationRecord[]>(() =>
    loadSavedHistory()
  );
  const [toast, setToast] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  // Sync HTML dir, lang, and data-theme
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('qima_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('qima_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Fetch live FX + CPI from backend proxy whenever market/date parameters change
  // (Skipped while in locked Buyer Mode so the buyer sees the exact shared snapshot)
  useEffect(() => {
    if (buyerMode) return;
    let cancelled = false;

    // Immediately sync accurate curated fallback rates for the new country/currency/date
    // so switching presets or currencies never displays stale rates from a prior query.
    setEconomics(
      createImmediateFallbackEconomics({
        country: input.country,
        buyCurrency: input.buyCurrency,
        sellCurrency: input.sellCurrency,
        purchaseDate: input.purchaseDate,
      })
    );

    const timer = setTimeout(async () => {
      setLoadingEconomics(true);
      try {
        const snap = await fetchEconomicsSnapshot({
          country: input.country,
          buyCurrency: input.buyCurrency,
          sellCurrency: input.sellCurrency,
          purchaseDate: input.purchaseDate,
        });
        if (!cancelled) setEconomics(snap);
      } catch {
        // Keep accurate curated fallback snapshot gracefully
      } finally {
        if (!cancelled) setLoadingEconomics(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    buyerMode,
    input.country,
    input.buyCurrency,
    input.sellCurrency,
    input.purchaseDate,
  ]);

  const parallelAdvisory = useMemo(() => {
    if (buyerMode) return null;
    return detectParallelFxWindow(
      input.buyCurrency,
      input.purchaseDate,
      economics.fxBuyAtPurchase
    );
  }, [buyerMode, input.buyCurrency, input.purchaseDate, economics.fxBuyAtPurchase]);

  const result = useMemo(
    () => computeValuation(input, economics),
    [input, economics]
  );

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2200);
  };

  const handleSaveToHistory = () => {
    const rec: SavedValuationRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
      input,
      economics,
      fairMarket: result.fairMarket,
      sellCurrency: input.sellCurrency,
    };
    const next = saveValuationToHistory(rec);
    setHistoryRecords(next);
    notify(t.savedToast);
  };

  const handleExitBuyerMode = () => {
    setBuyerMode(false);
    setHideOriginalPrice(false);
    if (typeof window !== 'undefined' && window.location.search.includes('v=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  return (
    <div className="app-shell">
      {/* Top Navigation */}
      <header className="topbar">
        <div className="container topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={handleExitBuyerMode}
          >
            <span className="brand-mark" aria-hidden="true">
              <Scale size={18} />
            </span>
            <span className="brand-text">
              <span className="brand-name">
                {lang === 'ar' ? (
                  <>
                    <span>قيمة</span>
                    <span className="brand-sub-ar">Qima</span>
                  </>
                ) : (
                  <>
                    <span>Qima</span>
                    <span className="brand-sub-ar">قيمة</span>
                  </>
                )}
              </span>
              <span className="brand-tagline">{t.brandTagline}</span>
            </span>
          </button>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-sm"
              id="open-history-btn"
              onClick={() => setHistoryOpen(true)}
            >
              <Bookmark size={14} aria-hidden="true" />
              <span>{t.historyBtn}</span>
              {historyRecords.length > 0 && (
                <span className="count-badge tabular">{historyRecords.length}</span>
              )}
            </button>

            <button
              type="button"
              className="btn btn-sm"
              id="lang-toggle-btn"
              onClick={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
            >
              <Languages size={14} aria-hidden="true" />
              <span>{lang === 'en' ? 'العربية' : 'English'}</span>
            </button>

            <button
              type="button"
              className="btn btn-icon"
              id="theme-toggle-btn"
              aria-label={theme === 'light' ? t.darkMode : t.lightMode}
              title={theme === 'light' ? t.darkMode : t.lightMode}
              onClick={() => setTheme((m) => (m === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? (
                <Moon size={16} aria-hidden="true" />
              ) : (
                <Sun size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        {buyerMode ? (
          <div className="buyer-banner" role="region" aria-label={t.buyerBannerTitle}>
            <div className="buyer-banner-copy">
              <h2>{t.buyerBannerTitle}</h2>
              <p>{t.buyerBannerSub}</p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              id="exit-buyer-mode-btn"
              onClick={handleExitBuyerMode}
            >
              {t.buyerEditBtn}
            </button>
          </div>
        ) : (
          <section className="hero">
            <div className="hero-top">
              <h1>{t.heroTitle}</h1>
              <p className="hero-sub">{t.heroSubtitle}</p>
            </div>

            <div className="presets-bar" aria-label={t.presetsLabel}>
              <span className="presets-label">{t.presetsLabel}</span>
              {PRESET_SCENARIOS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-chip${activePresetId === preset.id ? ' active' : ''}`}
                  onClick={() => {
                    setActivePresetId(preset.id);
                    setInput(preset.input);
                  }}
                >
                  {lang === 'ar' ? preset.labelAr : preset.labelEn}
                </button>
              ))}
            </div>
          </section>
        )}

        <div className={`workspace-grid${buyerMode ? ' buyer-mode' : ''}`}>
          {!buyerMode && (
            <ValuationForm
              input={input}
              lang={lang}
              parallelAdvisory={parallelAdvisory}
              onChange={(updater) => {
                setActivePresetId(null);
                setInput(updater);
              }}
            />
          )}

          <div className="results-column">
            <ValuationResult
              input={input}
              economics={economics}
              result={result}
              lang={lang}
              loadingEconomics={loadingEconomics}
              hideOriginalPrice={buyerMode && hideOriginalPrice}
              readOnly={buyerMode}
              onChange={(updater) => {
                setActivePresetId(null);
                setInput(updater);
              }}
            />

            {!buyerMode && (
              <ShareExportPanel
                input={input}
                economics={economics}
                result={result}
                lang={lang}
                hideOriginalPrice={hideOriginalPrice}
                onHideOriginalPriceChange={setHideOriginalPrice}
                onSaveHistory={handleSaveToHistory}
                onNotify={notify}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">{t.footerDisclaimer}</div>
      </footer>

      <HistoryDrawer
        open={historyOpen}
        records={historyRecords}
        lang={lang}
        onClose={() => setHistoryOpen(false)}
        onLoad={(rec) => {
          setBuyerMode(false);
          setActivePresetId(null);
          setInput(rec.input);
          setEconomics(rec.economics);
        }}
        onDelete={(id) => setHistoryRecords(deleteHistoryItem(id))}
        onClearAll={() => {
          clearSavedHistory();
          setHistoryRecords([]);
        }}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
