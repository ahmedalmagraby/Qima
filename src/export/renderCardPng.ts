import { CATEGORY_MAP } from '../data/categories';
import { COUNTRY_BY_ISO3 } from '../data/countries';
import { formatMoney, formatUsd, TRANSLATIONS } from '../i18n/translations';
import type {
  EconomicsSnapshot,
  Language,
  ValuationInput,
  ValuationOutput,
} from '../types/valuation';

export type CardAspect = 'portrait' | 'landscape';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[]
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

/**
 * Renders a crisp, editorial fintech PNG valuation card using native browser Canvas 2D
 * with full HarfBuzz Arabic RTL shaping and tabular numerals.
 */
export async function renderValuationCardCanvas(params: {
  input: ValuationInput;
  economics: EconomicsSnapshot;
  result: ValuationOutput;
  lang: Language;
  hideOriginalPrice: boolean;
  aspect: CardAspect;
}): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const { input, economics, result, lang, hideOriginalPrice, aspect } = params;
  const isRtl = lang === 'ar';
  const t = TRANSLATIONS[lang];
  const cat = CATEGORY_MAP[input.category] || CATEGORY_MAP.custom;
  const country = COUNTRY_BY_ISO3[input.country];

  const W = aspect === 'portrait' ? 1080 : 1200;
  const H = aspect === 'portrait' ? 1350 : 630;
  const pad = aspect === 'portrait' ? 64 : 52;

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

  // Background paper canvas
  ctx.fillStyle = '#F6F5F0';
  ctx.fillRect(0, 0, W, H);

  // Outer editorial card container
  const cardX = pad / 2;
  const cardY = pad / 2;
  const cardW = W - pad;
  const cardH = H - pad;
  roundRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E2DFD6';
  ctx.stroke();

  // Top emerald hairline accent bar
  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, 10, [28, 28, 0, 0]);
  ctx.fillStyle = '#0B6E53';
  ctx.fill();
  ctx.restore();

  const innerX = cardX + 46;
  const innerRight = cardX + cardW - 46;
  const innerW = cardW - 92;
  const startX = isRtl ? innerRight : innerX;
  const endX = isRtl ? innerX : innerRight;

  // Header row: Qima brand + Date pill
  const headerY = cardY + 42;
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#0B6E53';
  ctx.font = `800 30px ${fontPrimary}`;
  ctx.fillText(isRtl ? 'قيمة · Qima' : 'Qima · قيمة', startX, headerY);

  ctx.textAlign = isRtl ? 'left' : 'right';
  ctx.fillStyle = '#667085';
  ctx.font = `600 20px ${fontMono}`;
  ctx.fillText(
    `${country ? (isRtl ? country.nameAr : country.nameEn) : input.sellCurrency} · ${economics.asOfDate}`,
    endX,
    headerY + 6
  );

  // Item Title & Subtitle
  const titleText =
    input.itemTitle.trim() || (isRtl ? cat.labelAr : cat.labelEn);
  const titleY = headerY + (aspect === 'portrait' ? 68 : 52);

  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#111827';
  ctx.font = `800 ${aspect === 'portrait' ? 42 : 32}px ${fontPrimary}`;
  const titleLines = wrapText(ctx, titleText, innerW, aspect === 'portrait' ? 2 : 1);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, startX, titleY + idx * 52);
  });

  const metaY = titleY + titleLines.length * (aspect === 'portrait' ? 50 : 40) + 6;
  const ageStr =
    result.ageYears >= 1
      ? `${result.ageYears.toFixed(1)} ${isRtl ? 'سنة' : 'yrs'}`
      : `${Math.max(1, Math.round(result.ageYears * 12))} ${isRtl ? 'شهر' : 'mos'}`;
  const metaParts = [
    isRtl ? cat.labelAr : cat.labelEn,
    t.conditions[input.condition].label,
    ageStr,
  ];
  if (input.hasBoxAccessories) metaParts.push(isRtl ? 'بالكرتونة' : 'Original box');
  if (input.hasWarranty) metaParts.push(isRtl ? 'ضمان ساري' : 'Warranty');

  ctx.fillStyle = '#475467';
  ctx.font = `600 ${aspect === 'portrait' ? 22 : 19}px ${fontPrimary}`;
  ctx.fillText(metaParts.join('  ·  '), startX, metaY);

  // Main Hero Valuation Panel
  const heroY = metaY + (aspect === 'portrait' ? 54 : 42);
  const heroH = aspect === 'portrait' ? 260 : 165;
  roundRect(ctx, innerX, heroY, innerW, heroH, 20);
  ctx.fillStyle = '#E6F4EF';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#9BD3C0';
  ctx.stroke();

  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#0B6E53';
  ctx.font = `700 ${aspect === 'portrait' ? 22 : 18}px ${fontPrimary}`;
  ctx.fillText(t.fairMarketLabel, isRtl ? innerRight - 32 : innerX + 32, heroY + 26);

  ctx.fillStyle = '#111827';
  ctx.font = `800 ${aspect === 'portrait' ? 76 : 56}px ${fontPrimary}`;
  ctx.fillText(
    formatMoney(result.fairMarket, input.sellCurrency, lang),
    isRtl ? innerRight - 32 : innerX + 32,
    heroY + (aspect === 'portrait' ? 68 : 54)
  );

  if (input.sellCurrency !== 'USD') {
    ctx.fillStyle = '#0B6E53';
    ctx.font = `600 ${aspect === 'portrait' ? 26 : 20}px ${fontMono}`;
    ctx.fillText(
      `≈ ${formatUsd(result.fairMarketUsd, lang)} USD`,
      isRtl ? innerRight - 32 : innerX + 32,
      heroY + (aspect === 'portrait' ? 168 : 122)
    );
  }

  // Right-side (or Left in RTL) quick/ask pills on Landscape, or 3-col spectrum row below on Portrait
  if (aspect === 'portrait') {
    const tierY = heroY + heroH + 28;
    const tierGap = 18;
    const tierW = (innerW - tierGap * 2) / 3;
    const tierH = 132;
    const tiers = [
      {
        label: t.quickSaleLabel,
        val: formatMoney(result.quickSale, input.sellCurrency, lang),
        sub: t.quickSaleHint,
        highlight: false,
      },
      {
        label: t.fairMarketLabel,
        val: formatMoney(result.fairMarket, input.sellCurrency, lang),
        sub: input.sellCurrency !== 'USD' ? `≈ ${formatUsd(result.fairMarketUsd, lang)}` : ageStr,
        highlight: true,
      },
      {
        label: t.negotiationLabel,
        val: formatMoney(result.negotiationAnchor, input.sellCurrency, lang),
        sub: t.negotiationHint,
        highlight: false,
      },
    ];
    const orderedTiers = isRtl ? [...tiers].reverse() : tiers;
    orderedTiers.forEach((tier, i) => {
      const tx = innerX + i * (tierW + tierGap);
      roundRect(ctx, tx, tierY, tierW, tierH, 16);
      ctx.fillStyle = tier.highlight ? '#111827' : '#F9F8F4';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = tier.highlight ? '#111827' : '#E3E0D7';
      ctx.stroke();

      const tStartX = isRtl ? tx + tierW - 20 : tx + 20;
      ctx.textAlign = isRtl ? 'right' : 'left';
      ctx.fillStyle = tier.highlight ? '#9BD3C0' : '#475467';
      ctx.font = `700 18px ${fontPrimary}`;
      ctx.fillText(tier.label, tStartX, tierY + 18);

      ctx.fillStyle = tier.highlight ? '#FFFFFF' : '#111827';
      ctx.font = `800 28px ${fontPrimary}`;
      ctx.fillText(tier.val, tStartX, tierY + 52);

      ctx.fillStyle = tier.highlight ? '#D1D5DB' : '#667085';
      ctx.font = `500 16px ${fontPrimary}`;
      ctx.fillText(tier.sub, tStartX, tierY + 94);
    });

    // Economic Breakdown 2x2 Grid
    const gridY = tierY + tierH + 34;
    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.fillStyle = '#111827';
    ctx.font = `700 24px ${fontPrimary}`;
    ctx.fillText(t.waterfallTitle, startX, gridY);

    const metrics = hideOriginalPrice
      ? [
          {
            label: t.equivNewLabel,
            val: formatMoney(result.equivalentNewBlended, input.sellCurrency, lang),
          },
          {
            label: t.waterfallSteps.depreciation,
            val: `−${result.depreciationLossPct}% (${ageStr})`,
          },
          {
            label: t.conditionLabel,
            val: `${t.conditions[input.condition].label} (×${result.conditionMultiplier.toFixed(2)})`,
          },
          {
            label: t.fxNowLabel,
            val: `1 USD = ${result.effectiveFxSell.toFixed(2)} ${input.sellCurrency}`,
          },
        ]
      : [
          {
            label: `${t.waterfallSteps.original} (${input.purchaseDate})`,
            val: `${formatMoney(input.purchasePrice, input.buyCurrency, lang)} (${formatUsd(result.originalPurchaseUsd, lang)})`,
          },
          {
            label: t.equivNewLabel,
            val: formatMoney(result.equivalentNewBlended, input.sellCurrency, lang),
          },
          {
            label: t.waterfallSteps.depreciation,
            val: `−${result.depreciationLossPct}% (${ageStr})`,
          },
          {
            label: t.fxNowLabel,
            val: `${result.effectiveFxBuy.toFixed(1)} → ${result.effectiveFxSell.toFixed(1)} ${input.sellCurrency}/USD`,
          },
        ];

    const mGap = 16;
    const mW = (innerW - mGap) / 2;
    const mH = 112;
    metrics.forEach((m, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const drawCol = isRtl ? 1 - col : col;
      const mx = innerX + drawCol * (mW + mGap);
      const my = gridY + 42 + row * (mH + mGap);

      roundRect(ctx, mx, my, mW, mH, 14);
      ctx.fillStyle = '#F9F8F4';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#E3E0D7';
      ctx.stroke();

      const mStartX = isRtl ? mx + mW - 22 : mx + 22;
      ctx.textAlign = isRtl ? 'right' : 'left';
      ctx.fillStyle = '#667085';
      ctx.font = `600 18px ${fontPrimary}`;
      ctx.fillText(m.label, mStartX, my + 20);

      ctx.fillStyle = '#111827';
      ctx.font = `700 24px ${fontPrimary}`;
      ctx.fillText(m.val, mStartX, my + 56);
    });
  } else {
    // Landscape compact bottom metrics strip
    const stripY = heroY + heroH + 22;
    const cols = hideOriginalPrice
      ? [
          { label: t.quickSaleLabel, val: formatMoney(result.quickSale, input.sellCurrency, lang) },
          { label: t.negotiationLabel, val: formatMoney(result.negotiationAnchor, input.sellCurrency, lang) },
          { label: t.equivNewLabel, val: formatMoney(result.equivalentNewBlended, input.sellCurrency, lang) },
          { label: t.waterfallSteps.depreciation, val: `−${result.depreciationLossPct}%` },
        ]
      : [
          { label: t.quickSaleLabel, val: formatMoney(result.quickSale, input.sellCurrency, lang) },
          { label: t.negotiationLabel, val: formatMoney(result.negotiationAnchor, input.sellCurrency, lang) },
          { label: t.waterfallSteps.original, val: formatMoney(input.purchasePrice, input.buyCurrency, lang) },
          { label: t.equivNewLabel, val: formatMoney(result.equivalentNewBlended, input.sellCurrency, lang) },
        ];
    const gap = 14;
    const cw = (innerW - gap * 3) / 4;
    const orderedCols = isRtl ? [...cols].reverse() : cols;
    orderedCols.forEach((c, i) => {
      const cx = innerX + i * (cw + gap);
      roundRect(ctx, cx, stripY, cw, 92, 14);
      ctx.fillStyle = '#F9F8F4';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#E3E0D7';
      ctx.stroke();
      const sx = isRtl ? cx + cw - 18 : cx + 18;
      ctx.textAlign = isRtl ? 'right' : 'left';
      ctx.fillStyle = '#667085';
      ctx.font = `600 16px ${fontPrimary}`;
      ctx.fillText(c.label, sx, stripY + 16);
      ctx.fillStyle = '#111827';
      ctx.font = `800 24px ${fontPrimary}`;
      ctx.fillText(c.val, sx, stripY + 46);
    });
  }

  // Footer verification bar
  const footerY = cardY + cardH - 54;
  ctx.beginPath();
  ctx.moveTo(innerX, footerY - 16);
  ctx.lineTo(innerRight, footerY - 16);
  ctx.strokeStyle = '#E3E0D7';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = '#667085';
  ctx.font = `500 ${aspect === 'portrait' ? 18 : 16}px ${fontPrimary}`;
  ctx.fillText(
    isRtl
      ? 'تقييم اقتصادي شفاف استناداً لأسعار الصرف الرسمية ومعدلات التضخم وحالة المنتج'
      : 'Transparent economic valuation based on FX rates, inflation indices & item condition',
    startX,
    footerY
  );

  return canvas;
}

export async function renderValuationCardDataUrl(params: {
  input: ValuationInput;
  economics: EconomicsSnapshot;
  result: ValuationOutput;
  lang: Language;
  hideOriginalPrice: boolean;
  aspect: CardAspect;
}): Promise<string> {
  const canvas = await renderValuationCardCanvas(params);
  return canvas.toDataURL('image/png');
}
