import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Link2,
  X,
} from 'lucide-react';
import { formatListingPitch } from '../export/formatListingPitch';
import {
  type CardAspect,
  renderValuationCardDataUrl,
} from '../export/renderCardPng';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  EconomicsSnapshot,
  Language,
  ValuationInput,
  ValuationOutput,
} from '../types/valuation';
import { encodeSharePayload } from '../utils/shareCodec';

interface ShareExportPanelProps {
  input: ValuationInput;
  economics: EconomicsSnapshot;
  result: ValuationOutput;
  lang: Language;
  hideOriginalPrice: boolean;
  onHideOriginalPriceChange: (hide: boolean) => void;
  onSaveHistory: () => void;
  onNotify: (msg: string) => void;
}

export function ShareExportPanel({
  input,
  economics,
  result,
  lang,
  hideOriginalPrice,
  onHideOriginalPriceChange,
  onSaveHistory,
  onNotify,
}: ShareExportPanelProps) {
  const t = TRANSLATIONS[lang];
  const [pitchLang, setPitchLang] = useState<Language>(lang);
  const [pngAspect, setPngAspect] = useState<CardAspect>('portrait');
  const [pngDataUrl, setPngDataUrl] = useState<string | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'link' | 'pitch' | null>(null);

  const pngDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    setPitchLang(lang);
  }, [lang]);

  // Safari fallback for closedby="any" light dismiss (Modern Web Guidance)
  useEffect(() => {
    const dialog = pngDialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const pitchText = useMemo(
    () =>
      formatListingPitch({
        input,
        result,
        pitchLang,
        hideOriginalPrice,
      }),
    [input, result, pitchLang, hideOriginalPrice]
  );

  const openPngPreview = async (aspect: CardAspect = pngAspect) => {
    setPngAspect(aspect);
    const url = await renderValuationCardDataUrl({
      input,
      economics,
      result,
      lang,
      hideOriginalPrice,
      aspect,
    });
    setPngDataUrl(url);
    if (pngDialogRef.current && !pngDialogRef.current.open) {
      pngDialogRef.current.showModal();
    }
  };

  const handleAspectSwitch = async (nextAspect: CardAspect) => {
    setPngAspect(nextAspect);
    const url = await renderValuationCardDataUrl({
      input,
      economics,
      result,
      lang,
      hideOriginalPrice,
      aspect: nextAspect,
    });
    setPngDataUrl(url);
  };

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const a = document.createElement('a');
    const slug = (input.itemTitle.trim() || input.category)
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06ff]+/gi, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 36);
    a.href = pngDataUrl;
    a.download = `qima-card-${slug || 'valuation'}-${pngAspect}.png`;
    a.click();
  };

  const handleDownloadPdf = async () => {
    try {
      setGeneratingPdf(true);
      const { downloadValuationPdf } = await import('../export/exportPdf');
      await downloadValuationPdf({
        input,
        economics,
        result,
        lang,
        hideOriginalPrice,
      });
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeSharePayload(
      { lang, hideOrig: hideOriginalPrice, input },
      economics
    );
    const url = `${window.location.origin}${window.location.pathname}?v=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt('Copy share link:', url);
    }
    setCopiedKey('link');
    onNotify(t.copiedToast);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(pitchText);
    } catch {
      // fallback noop
    }
    setCopiedKey('pitch');
    onNotify(t.copiedToast);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <section className="panel share-panel" aria-label={t.shareTitle}>
      <div className="panel-header" style={{ marginBlockEnd: 0 }}>
        <h2 className="panel-title">{t.shareTitle}</h2>
        <button
          type="button"
          className="btn btn-sm"
          onClick={onSaveHistory}
          id="save-history-btn"
        >
          <Bookmark size={14} aria-hidden="true" />
          <span>{t.saveHistoryBtn}</span>
        </button>
      </div>

      {/* Seller Privacy Toggle */}
      <div className="field-group">
        <span className="field-label">{t.privacyLabel}</span>
        <div className="privacy-switch" role="radiogroup" aria-label={t.privacyLabel}>
          <button
            type="button"
            role="radio"
            aria-checked={!hideOriginalPrice}
            className={`privacy-opt${!hideOriginalPrice ? ' active' : ''}`}
            onClick={() => onHideOriginalPriceChange(false)}
          >
            {t.privacyFull}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={hideOriginalPrice}
            className={`privacy-opt${hideOriginalPrice ? ' active' : ''}`}
            onClick={() => onHideOriginalPriceChange(true)}
          >
            {t.privacyBuyer}
          </button>
        </div>
        <p className="field-hint">
          {hideOriginalPrice ? t.privacyHintBuyer : t.privacyHintFull}
        </p>
      </div>

      {/* 4 Export Action Buttons */}
      <div className="export-actions-grid">
        <button
          type="button"
          className="btn btn-primary"
          id="export-png-btn"
          onClick={() => openPngPreview()}
        >
          <ImageIcon size={16} aria-hidden="true" />
          <span>{t.exportPngBtn}</span>
        </button>

        <button
          type="button"
          className="btn"
          id="export-pdf-btn"
          disabled={generatingPdf}
          onClick={handleDownloadPdf}
        >
          <FileText size={16} aria-hidden="true" />
          <span>{t.exportPdfBtn}</span>
        </button>

        <button
          type="button"
          className="btn"
          id="copy-link-btn"
          onClick={handleCopyShareLink}
        >
          {copiedKey === 'link' ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Link2 size={16} aria-hidden="true" />
          )}
          <span>{t.copyLinkBtn}</span>
        </button>

        <button
          type="button"
          className="btn"
          id="copy-pitch-btn"
          onClick={handleCopyPitch}
        >
          {copiedKey === 'pitch' ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Copy size={16} aria-hidden="true" />
          )}
          <span>{t.copyPitchBtn}</span>
        </button>
      </div>

      {/* Marketplace Listing Pitch Preview */}
      <div className="pitch-box">
        <div className="pitch-head">
          <span className="field-label">{t.pitchPreviewLabel}</span>
          <div className="pitch-lang-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={pitchLang === 'en'}
              className={pitchLang === 'en' ? 'active' : ''}
              onClick={() => setPitchLang('en')}
            >
              {t.pitchLangEn}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pitchLang === 'ar'}
              className={pitchLang === 'ar' ? 'active' : ''}
              onClick={() => setPitchLang('ar')}
            >
              {t.pitchLangAr}
            </button>
          </div>
        </div>
        <textarea
          className="pitch-textarea"
          dir={pitchLang === 'ar' ? 'rtl' : 'ltr'}
          readOnly
          value={pitchText}
          aria-label={t.pitchPreviewLabel}
        />
      </div>

      {/* Native <dialog> PNG Card Preview Modal */}
      <dialog
        ref={pngDialogRef}
        className="qima-dialog"
        aria-labelledby="png-dialog-title"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <div className="dialog-header">
          <h1 id="png-dialog-title">{t.pngModalTitle}</h1>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-label={t.closeBtn}
            onClick={() => pngDialogRef.current?.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="dialog-body">
          <div className="seg-row" role="radiogroup">
            <button
              type="button"
              role="radio"
              aria-checked={pngAspect === 'portrait'}
              className={`seg-pill${pngAspect === 'portrait' ? ' active' : ''}`}
              onClick={() => handleAspectSwitch('portrait')}
            >
              {t.pngPortrait}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={pngAspect === 'landscape'}
              className={`seg-pill${pngAspect === 'landscape' ? ' active' : ''}`}
              onClick={() => handleAspectSwitch('landscape')}
            >
              {t.pngLandscape}
            </button>
          </div>

          <div className="png-preview-frame">
            {pngDataUrl && (
              <img src={pngDataUrl} alt={t.pngModalTitle} />
            )}
          </div>
        </div>

        <div className="dialog-footer">
          <button
            type="button"
            className="btn"
            onClick={() => pngDialogRef.current?.close()}
          >
            {t.closeBtn}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleDownloadPng}
          >
            <Download size={16} aria-hidden="true" />
            <span>{t.downloadPngNow}</span>
          </button>
        </div>
      </dialog>
    </section>
  );
}
