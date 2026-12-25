import { useEffect, useRef } from 'react';
import { Trash2, X } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { formatMoney, TRANSLATIONS } from '../i18n/translations';
import type { Language, SavedValuationRecord } from '../types/valuation';

interface HistoryDrawerProps {
  open: boolean;
  records: SavedValuationRecord[];
  lang: Language;
  onClose: () => void;
  onLoad: (record: SavedValuationRecord) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  open,
  records,
  lang,
  onClose,
  onLoad,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const t = TRANSLATIONS[lang];
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari closedby="any" pointer-outside fallback
  useEffect(() => {
    const dialog = dialogRef.current;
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

  return (
    <dialog
      ref={dialogRef}
      className="qima-dialog"
      aria-labelledby="history-dialog-title"
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-header">
        <h1 id="history-dialog-title">{t.historyTitle}</h1>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          aria-label={t.closeBtn}
          onClick={() => dialogRef.current?.close()}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="dialog-body">
        {records.length === 0 ? (
          <p className="field-hint" style={{ paddingBlock: 16 }}>
            {t.historyEmpty}
          </p>
        ) : (
          <div className="history-list">
            {records.map((rec) => {
              const cat = CATEGORY_MAP[rec.input.category] || CATEGORY_MAP.custom;
              const title =
                rec.input.itemTitle.trim() ||
                (lang === 'ar' ? cat.labelAr : cat.labelEn);
              return (
                <div className="history-item" key={rec.id}>
                  <div className="history-item-meta">
                    <strong>{title}</strong>
                    <span>
                      {rec.input.purchaseDate} · {t.conditions[rec.input.condition].label}
                    </span>
                  </div>
                  <div className="history-item-right">
                    <span className="history-price tabular">
                      {formatMoney(rec.fairMarket, rec.sellCurrency, lang)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        onLoad(rec);
                        dialogRef.current?.close();
                      }}
                    >
                      {t.historyLoadBtn}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      aria-label="Delete"
                      onClick={() => onDelete(rec.id)}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="dialog-footer">
        {records.length > 0 && (
          <button type="button" className="btn btn-sm" onClick={onClearAll}>
            {t.historyClearBtn}
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => dialogRef.current?.close()}
        >
          {t.closeBtn}
        </button>
      </div>
    </dialog>
  );
}
