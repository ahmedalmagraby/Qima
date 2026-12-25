import { jsPDF } from 'jspdf';
import { CATEGORY_MAP } from '../data/categories';
import { COUNTRY_BY_ISO3 } from '../data/countries';
import { formatMoney, formatUsd, TRANSLATIONS } from '../i18n/translations';
import type {
  EconomicsSnapshot,
  Language,
  ValuationInput,
  ValuationOutput,
} from '../types/valuation';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Generates an instant downloadable A4 PDF valuation report by rendering a 2x HiDPI
 * A4 editorial layout with native browser HarfBuzz text shaping (flawless English & Arabic RTL)
 * and packaging into a standard PDF document via jsPDF.
 */
export async function downloadValuationPdf(params: {
  input: ValuationInput;
  economics: EconomicsSnapshot;
  result: ValuationOutput;
  lang: Language;
  hideOriginalPrice: boolean;
}): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const { input, economics, result, lang, hideOriginalPrice } = params;
  const isRtl = lang === 'ar';
  const t = TRANSLATIONS[lang];
  const cat = CATEGORY_MAP[input.category] || CATEGORY_MAP.custom;
  const country = COUNTRY_BY_ISO3[input.country];

  // A4 at ~150 DPI
  const W = 1240;
  const H = 1754;
  const pad = 76;
  const innerW = W - pad * 2;
  const startX = isRtl ? W - pad : pad;
  const endX = isRtl ? pad : W - pad;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const fontPrimary = isRtl
    ? '"IBM Plex Sans Arabic", "Plus Jakarta Sans", sans-serif'
    : '"Plus Jakarta Sans", "IBM Plex Sans Arabic", sans-serif';
  const fontMono = '"JetBrains Mono", monospace';

  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Crisp paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Top emerald band
  ctx.fillStyle = '#0B6E53';
  ctx.fillRect(0, 0, W, 14);

  // Header
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#0B6E53';
  ctx.font = `800 34px ${fontPrimary}`;
  ctx.fillText(isRtl ? 'قيمة · Qima' : 'Qima · قيمة', startX, 56);

  ctx.fillStyle = '#667085';
  ctx.font = `600 18px ${fontPrimary}`;
  ctx.fillText(t.brandTagline, startX, 100);

  ctx.textAlign = isRtl ? 'left' : 'right';
  ctx.fillStyle = '#475467';
  ctx.font = `600 20px ${fontMono}`;
  ctx.fillText(economics.asOfDate, endX, 62);
  ctx.fillStyle = '#667085';
  ctx.font = `500 18px ${fontPrimary}`;
  ctx.fillText(
    country ? (isRtl ? country.nameAr : country.nameEn) : input.sellCurrency,
    endX,
    94
  );

  // Divider
  ctx.strokeStyle = '#E3E0D7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, 142);
  ctx.lineTo(W - pad, 142);
  ctx.stroke();

  // Report Heading & Item Profile
  const titleText =
    input.itemTitle.trim() || (isRtl ? cat.labelAr : cat.labelEn);
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#111827';
  ctx.font = `800 44px ${fontPrimary}`;
  ctx.fillText(titleText, startX, 174, innerW);

  const ageStr =
    result.ageYears >= 1
      ? `${result.ageYears.toFixed(1)} ${isRtl ? 'سنة' : 'years'}`
      : `${Math.max(1, Math.round(result.ageYears * 12))} ${isRtl ? 'شهر' : 'months'}`;
  const profileParts = [
    isRtl ? cat.labelAr : cat.labelEn,
    `${t.conditions[input.condition].label}`,
    `${t.usages[input.usage]} ${isRtl ? 'استخدام' : 'usage'}`,
    ageStr,
  ];
  ctx.fillStyle = '#475467';
  ctx.font = `600 22px ${fontPrimary}`;
  ctx.fillText(profileParts.join('  ·  '), startX, 236, innerW);

  // Fair Market Value Hero Block
  const heroY = 296;
  const heroH = 220;
  roundRect(ctx, pad, heroY, innerW, heroH, 20);
  ctx.fillStyle = '#E6F4EF';
  ctx.fill();
  ctx.strokeStyle = '#9BD3C0';
  ctx.lineWidth = 2;
  ctx.stroke();

  const heroStart = isRtl ? W - pad - 36 : pad + 36;
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#0B6E53';
  ctx.font = `700 22px ${fontPrimary}`;
  ctx.fillText(t.fairMarketLabel, heroStart, heroY + 28);

  ctx.fillStyle = '#111827';
  ctx.font = `800 72px ${fontPrimary}`;
  ctx.fillText(
    formatMoney(result.fairMarket, input.sellCurrency, lang),
    heroStart,
    heroY + 68
  );

  if (input.sellCurrency !== 'USD') {
    ctx.fillStyle = '#0B6E53';
    ctx.font = `600 24px ${fontMono}`;
    ctx.fillText(`≈ ${formatUsd(result.fairMarketUsd, lang)} USD`, heroStart, heroY + 160);
  }

  // 3-Tier Pricing Row
  const tierY = heroY + heroH + 28;
  const tierGap = 20;
  const tierW = (innerW - tierGap * 2) / 3;
  const tierH = 128;
  const tiers = [
    {
      label: t.quickSaleLabel,
      val: formatMoney(result.quickSale, input.sellCurrency, lang),
      sub: t.quickSaleHint,
    },
    {
      label: t.fairMarketLabel,
      val: formatMoney(result.fairMarket, input.sellCurrency, lang),
      sub: input.sellCurrency !== 'USD' ? `≈ ${formatUsd(result.fairMarketUsd, lang)}` : ageStr,
    },
    {
      label: t.negotiationLabel,
      val: formatMoney(result.negotiationAnchor, input.sellCurrency, lang),
      sub: t.negotiationHint,
    },
  ];
  const orderedTiers = isRtl ? [...tiers].reverse() : tiers;
  orderedTiers.forEach((tier, idx) => {
    const tx = pad + idx * (tierW + tierGap);
    roundRect(ctx, tx, tierY, tierW, tierH, 14);
    ctx.fillStyle = '#F9F8F4';
    ctx.fill();
    ctx.strokeStyle = '#E3E0D7';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const sX = isRtl ? tx + tierW - 22 : tx + 22;
    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.fillStyle = '#475467';
    ctx.font = `700 18px ${fontPrimary}`;
    ctx.fillText(tier.label, sX, tierY + 18);

    ctx.fillStyle = '#111827';
    ctx.font = `800 30px ${fontPrimary}`;
    ctx.fillText(tier.val, sX, tierY + 52);

    ctx.fillStyle = '#667085';
    ctx.font = `500 16px ${fontPrimary}`;
    ctx.fillText(tier.sub, sX, tierY + 94);
  });

  // Value Breakdown Table
  const tableY = tierY + tierH + 48;
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#111827';
  ctx.font = `700 26px ${fontPrimary}`;
  ctx.fillText(t.waterfallTitle, startX, tableY);

  const rows: Array<[string, string]> = hideOriginalPrice
    ? [
        [t.equivNewLabel, formatMoney(result.equivalentNewBlended, input.sellCurrency, lang)],
        [
          `${t.waterfallSteps.depreciation} (${ageStr})`,
          `−${result.depreciationLossPct}% (${formatMoney(result.waterfall[2].amount, input.sellCurrency, lang)})`,
        ],
        [
          t.waterfallSteps.condition,
          `${t.conditions[input.condition].label} (×${result.conditionMultiplier.toFixed(2)})`,
        ],
        [
          t.fairMarketLabel,
          formatMoney(result.fairMarket, input.sellCurrency, lang),
        ],
      ]
    : [
        [
          `${t.waterfallSteps.original} (${input.purchaseDate})`,
          `${formatMoney(input.purchasePrice, input.buyCurrency, lang)} (${formatUsd(result.originalPurchaseUsd, lang)})`,
        ],
        [
          `${t.equivNewLabel} (${t.waterfallSteps.economic})`,
          formatMoney(result.equivalentNewBlended, input.sellCurrency, lang),
        ],
        [
          `${t.waterfallSteps.depreciation} (${ageStr})`,
          `−${result.depreciationLossPct}%`,
        ],
        [
          t.waterfallSteps.condition,
          `${t.conditions[input.condition].label} (×${result.conditionMultiplier.toFixed(2)})`,
        ],
        [
          t.fairMarketLabel,
          formatMoney(result.fairMarket, input.sellCurrency, lang),
        ],
      ];

  let curY = tableY + 46;
  rows.forEach(([label, val], idx) => {
    const isLast = idx === rows.length - 1;
    roundRect(ctx, pad, curY, innerW, 64, 10);
    ctx.fillStyle = isLast ? '#111827' : idx % 2 === 0 ? '#F9F8F4' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = isLast ? '#111827' : '#E3E0D7';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.fillStyle = isLast ? '#FFFFFF' : '#344054';
    ctx.font = `${isLast ? '700' : '600'} 21px ${fontPrimary}`;
    ctx.fillText(label, isRtl ? W - pad - 24 : pad + 24, curY + 19);

    ctx.textAlign = isRtl ? 'left' : 'right';
    ctx.fillStyle = isLast ? '#34D399' : '#111827';
    ctx.font = `700 22px ${fontMono}`;
    ctx.fillText(val, isRtl ? pad + 24 : W - pad - 24, curY + 19);

    curY += 74;
  });

  // Economic Indicators Box (shown in full transparency, or summarized in buyer mode)
  const indY = curY + 34;
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#111827';
  ctx.font = `700 26px ${fontPrimary}`;
  ctx.fillText(t.indicatorsTitle, startX, indY);

  const indicators: Array<[string, string]> = hideOriginalPrice
    ? [
        [t.fxNowLabel, `1 USD = ${result.effectiveFxSell.toFixed(2)} ${input.sellCurrency}`],
        [t.categoryLabel, isRtl ? cat.labelAr : cat.labelEn],
        [t.extrasLabel, [input.hasBoxAccessories ? (isRtl ? 'الكرتونة' : 'Original Box') : null, input.hasWarranty ? (isRtl ? 'ضمان' : 'Warranty') : null].filter(Boolean).join(' · ') || '—'],
      ]
    : [
        [
          `${t.fxAtPurchaseLabel} (${input.purchaseDate})`,
          `1 USD = ${result.effectiveFxBuy.toFixed(2)} ${input.buyCurrency}`,
        ],
        [
          `${t.fxNowLabel} (${economics.asOfDate})`,
          `1 USD = ${result.effectiveFxSell.toFixed(2)} ${input.sellCurrency}`,
        ],
        [t.localCpiLabel, `+${result.cumulativeLocalCpiPct}% (×${result.cumulativeLocalCpiFactor.toFixed(2)})`],
        [
          t.subModelFxTitle,
          `${Math.round(result.appliedWeights.fx * 100)}% → ${formatMoney(result.subModelUsedFx, input.sellCurrency, lang)}`,
        ],
        ...(result.subModelUsedCpi !== null
          ? [
              [
                t.subModelCpiTitle,
                `${Math.round(result.appliedWeights.cpi * 100)}% → ${formatMoney(result.subModelUsedCpi, input.sellCurrency, lang)}`,
              ] as [string, string],
            ]
          : []),
      ];

  let iy = indY + 46;
  indicators.forEach(([k, v]) => {
    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.fillStyle = '#475467';
    ctx.font = `600 20px ${fontPrimary}`;
    ctx.fillText(k, startX, iy);

    ctx.textAlign = isRtl ? 'left' : 'right';
    ctx.fillStyle = '#111827';
    ctx.font = `600 20px ${fontMono}`;
    ctx.fillText(v, endX, iy);

    ctx.strokeStyle = '#EFECE4';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, iy + 36);
    ctx.lineTo(W - pad, iy + 36);
    ctx.stroke();
    iy += 48;
  });

  // Footer Disclaimer
  ctx.strokeStyle = '#E3E0D7';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, H - 130);
  ctx.lineTo(W - pad, H - 130);
  ctx.stroke();

  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#667085';
  ctx.font = `500 17px ${fontPrimary}`;
  ctx.fillText(t.footerDisclaimer, startX, H - 104, innerW);

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');

  const slug = (input.itemTitle.trim() || input.category)
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  pdf.save(`qima-valuation-${slug || 'report'}.pdf`);
}
