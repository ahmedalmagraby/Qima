import type { Language, ValuationOutput } from '../types/valuation';
import { TRANSLATIONS } from '../i18n/translations';

interface WaterfallChartProps {
  result: ValuationOutput;
  sellCurrency: string;
  lang: Language;
  hideOriginalPrice?: boolean;
}

function compactNum(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '−' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${sign}${(abs / 1_000).toFixed(1)}k`;
  return `${sign}${Math.round(abs).toLocaleString('en-US')}`;
}

export function WaterfallChart({
  result,
  sellCurrency,
  lang,
  hideOriginalPrice = false,
}: WaterfallChartProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  // In Buyer Summary privacy mode, start the bridge from Equivalent New Value instead of original local price
  const steps = hideOriginalPrice
    ? [
        {
          id: 'equiv' as const,
          label: t.equivNewLabel,
          start: 0,
          end: result.equivalentNewBlended,
          delta: result.equivalentNewBlended,
          kind: 'base' as const,
        },
        {
          id: 'depreciation' as const,
          label: t.waterfallSteps.depreciation,
          start: result.equivalentNewBlended,
          end: result.waterfall[2].runningTotal,
          delta: result.waterfall[2].amount,
          kind: 'neg' as const,
        },
        {
          id: 'condition' as const,
          label: t.waterfallSteps.condition,
          start: result.waterfall[2].runningTotal,
          end: result.waterfall[3].runningTotal,
          delta: result.waterfall[3].amount,
          kind: result.waterfall[3].amount >= 0 ? ('pos' as const) : ('neg' as const),
        },
        {
          id: 'fair' as const,
          label: t.waterfallSteps.fair,
          start: 0,
          end: result.fairMarket,
          delta: result.fairMarket,
          kind: 'fair' as const,
        },
      ]
    : [
        {
          id: 'original' as const,
          label: result.isCrossCurrency
            ? t.waterfallSteps.originalCross
            : t.waterfallSteps.original,
          start: 0,
          end: result.waterfall[0].runningTotal,
          delta: result.waterfall[0].amount,
          kind: 'base' as const,
        },
        {
          id: 'economic' as const,
          label: t.waterfallSteps.economic,
          start: result.waterfall[0].runningTotal,
          end: result.waterfall[1].runningTotal,
          delta: result.waterfall[1].amount,
          kind: result.waterfall[1].amount >= 0 ? ('pos' as const) : ('neg' as const),
        },
        {
          id: 'depreciation' as const,
          label: t.waterfallSteps.depreciation,
          start: result.waterfall[1].runningTotal,
          end: result.waterfall[2].runningTotal,
          delta: result.waterfall[2].amount,
          kind: 'neg' as const,
        },
        {
          id: 'condition' as const,
          label: t.waterfallSteps.condition,
          start: result.waterfall[2].runningTotal,
          end: result.waterfall[3].runningTotal,
          delta: result.waterfall[3].amount,
          kind: result.waterfall[3].amount >= 0 ? ('pos' as const) : ('neg' as const),
        },
        {
          id: 'fair' as const,
          label: t.waterfallSteps.fair,
          start: 0,
          end: result.fairMarket,
          delta: result.fairMarket,
          kind: 'fair' as const,
        },
      ];

  const ordered = isRtl ? [...steps].reverse() : steps;
  const maxVal = Math.max(
    1,
    ...ordered.map((s) => Math.max(s.start, s.end))
  ) * 1.16;

  const viewW = 540;
  const viewH = 196;
  const padTop = 28;
  const padBottom = 38;
  const chartH = viewH - padTop - padBottom;
  const colW = viewW / ordered.length;
  const barW = Math.min(64, colW * 0.56);

  const yFor = (v: number) => padTop + chartH - (Math.max(0, v) / maxVal) * chartH;

  const fillFor = (kind: 'base' | 'pos' | 'neg' | 'fair') => {
    if (kind === 'base') return 'var(--bar-orig)';
    if (kind === 'pos') return 'var(--bar-pos)';
    if (kind === 'neg') return 'var(--bar-neg)';
    return 'var(--bar-fair)';
  };

  return (
    <div className="waterfall-box">
      <div className="waterfall-header">
        <h3>{t.waterfallTitle}</h3>
        <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          {sellCurrency}
        </span>
      </div>
      <svg
        className="waterfall-svg"
        viewBox={`0 0 ${viewW} ${viewH}`}
        role="img"
        aria-label={t.waterfallTitle}
      >
        {/* Baseline */}
        <line
          x1={8}
          x2={viewW - 8}
          y1={padTop + chartH}
          y2={padTop + chartH}
          stroke="var(--border-subtle)"
          strokeWidth={1}
        />

        {ordered.map((step, idx) => {
          const cx = idx * colW + colW / 2;
          const x = cx - barW / 2;
          const yTop = yFor(Math.max(step.start, step.end));
          const yBot = yFor(Math.min(step.start, step.end));
          const h = Math.max(4, yBot - yTop);

          const isDelta = step.kind === 'pos' || step.kind === 'neg';
          const valueLabel = isDelta
            ? `${step.delta >= 0 ? '+' : ''}${compactNum(step.delta)}`
            : compactNum(step.delta);

          return (
            <g key={step.id}>
              <rect
                x={x}
                y={yTop}
                width={barW}
                height={h}
                rx={6}
                fill={fillFor(step.kind)}
                opacity={step.kind === 'fair' ? 0.96 : 0.88}
              />
              <text
                x={cx}
                y={Math.max(14, yTop - 7)}
                textAnchor="middle"
                direction="ltr"
                unicodeBidi="isolate"
                fill={
                  step.kind === 'pos'
                    ? 'var(--bar-pos)'
                    : step.kind === 'neg'
                      ? 'var(--bar-neg)'
                      : 'var(--text-primary)'
                }
                fontSize="11.5"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                {valueLabel}
              </text>
              <text
                x={cx}
                y={viewH - 12}
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontSize="11"
                fontWeight={step.kind === 'fair' ? '700' : '500'}
              >
                {step.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
