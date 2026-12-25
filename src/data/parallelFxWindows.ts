import type { ParallelFxAdvisory } from '../types/valuation';

interface ParallelWindowSpec {
  currency: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  periodLabelEn: string;
  periodLabelAr: string;
  explanationEn: string;
  explanationAr: string;
  // Monthly or key-date estimated effective retail/parallel USD rates
  points: Record<string, number>;
}

const PARALLEL_WINDOWS: ParallelWindowSpec[] = [
  {
    currency: 'EGP',
    startDate: '2022-10-01',
    endDate: '2024-03-06',
    periodLabelEn: 'Egypt Parallel FX Gap (Oct 2022 – Mar 2024)',
    periodLabelAr: 'فجوة سعر الصرف الموازي في مصر (أكتوبر ٢٠٢٢ – مارس ٢٠٢٤)',
    explanationEn:
      'During this period, Egyptian retailers priced imported electronics and durables near the parallel market rate rather than the official bank rate. Using the official rate alone can overstate the original USD value.',
    explanationAr:
      'خلال هذه الفترة كانت أسعار الأجهزة والمنتجات المستوردة في مصر تُسعَّر قريباً من سعر السوق الموازي وليس السعر الرسمي بالبنوك. الاعتماد على السعر الرسمي وحده قد يبالغ في تقدير القيمة الأصلية بالدولار.',
    points: {
      '2022-10': 23.0,
      '2022-12': 32.0,
      '2023-02': 34.5,
      '2023-05': 38.5,
      '2023-08': 39.5,
      '2023-10': 43.0,
      '2023-11': 49.0,
      '2023-12': 52.0,
      '2024-01': 58.0,
      '2024-02': 62.0,
      '2024-03': 49.0,
    },
  },
  {
    currency: 'ARS',
    startDate: '2020-01-01',
    endDate: '2025-04-15',
    periodLabelEn: 'Argentina Dólar Blue Gap (2020 – Apr 2025)',
    periodLabelAr: 'فجوة الدولار الموازي في الأرجنتين (٢٠٢٠ – أبريل ٢٠٢٥)',
    explanationEn:
      'Retail imported goods in Argentina largely tracked the Dólar Blue / CCL market rate rather than the official rate during currency controls.',
    explanationAr:
      'خلال فترة القيود النقدية في الأرجنتين، كانت أسعار السلع المستوردة تتبع سعر السوق الموازي (Dólar Blue) بدلاً من السعر الرسمي.',
    points: {
      '2020-01': 78,
      '2020-10': 168,
      '2021-06': 162,
      '2022-01': 212,
      '2022-07': 295,
      '2022-12': 346,
      '2023-06': 492,
      '2023-10': 980,
      '2023-12': 1000,
      '2024-06': 1320,
      '2024-12': 1180,
      '2025-04': 1250,
    },
  },
  {
    currency: 'LBP',
    startDate: '2020-01-01',
    endDate: '2024-02-01',
    periodLabelEn: 'Lebanon Market Rate Gap (2020 – Early 2024)',
    periodLabelAr: 'فجوة سعر الصرف السوقي في لبنان (٢٠٢٠ – مطلع ٢٠٢٤)',
    explanationEn:
      'The official Lebanese Pound peg lagged the actual market rate heavily from 2020 until rate unification near 89,500 LBP/USD.',
    explanationAr:
      'ابتعد السعر الرسمي لليرة اللبنانية بفجوة كبيرة عن سعر السوق الفعلي من ٢٠٢٠ وحتى التوحيد قرب ٨٩,٥٠٠ ل.ل للدولار.',
    points: {
      '2020-01': 2200,
      '2020-07': 7800,
      '2021-03': 12500,
      '2021-12': 27000,
      '2022-06': 29000,
      '2022-12': 42000,
      '2023-03': 105000,
      '2023-06': 93000,
      '2024-01': 89500,
    },
  },
  {
    currency: 'NGN',
    startDate: '2021-01-01',
    endDate: '2024-02-28',
    periodLabelEn: 'Nigeria Parallel FX Gap (2021 – Feb 2024)',
    periodLabelAr: 'فجوة سعر الصرف الموازي في نيجيريا (٢٠٢١ – فبراير ٢٠٢٤)',
    explanationEn:
      'Imported electronics in Nigeria were commonly priced near the parallel market rate prior to the 2024 FX convergence.',
    explanationAr:
      'اعتمدت أسعار الإلكترونيات المستوردة في نيجيريا على سعر السوق الموازي قبل توحيد سعر الصرف في ٢٠٢٤.',
    points: {
      '2021-01': 475,
      '2021-12': 565,
      '2022-06': 610,
      '2022-12': 745,
      '2023-05': 755,
      '2023-09': 980,
      '2023-12': 1210,
      '2024-02': 1620,
    },
  },
  {
    currency: 'PKR',
    startDate: '2022-09-01',
    endDate: '2023-09-15',
    periodLabelEn: 'Pakistan Open-Market FX Gap (Late 2022 – Sep 2023)',
    periodLabelAr: 'فجوة السوق المفتوحة في باكستان (أواخر ٢٠٢٢ – سبتمبر ٢٠٢٣)',
    explanationEn:
      'Open-market USD rates traded noticeably above interbank rates in Pakistan during 2022–2023 import restrictions.',
    explanationAr:
      'تداول الدولار في السوق المفتوحة بباكستان أعلى من سعر الإنتربنك الرسمي خلال قيود الاستيراد في ٢٠٢٢–٢٠٢٣.',
    points: {
      '2022-09': 242,
      '2023-01': 265,
      '2023-05': 308,
      '2023-08': 325,
      '2023-09': 305,
    },
  },
  {
    currency: 'ETB',
    startDate: '2022-01-01',
    endDate: '2024-07-28',
    periodLabelEn: 'Ethiopia Parallel FX Gap (2022 – Jul 2024)',
    periodLabelAr: 'فجوة السوق الموازي في إثيوبيا (٢٠٢٢ – يوليو ٢٠٢٤)',
    explanationEn:
      'Before Ethiopia floated the Birr in July 2024, retail imported goods frequently reflected the parallel market rate.',
    explanationAr:
      'قبل تعويم البير الإثيوبي في يوليو ٢٠٢٤، كانت السلع المستوردة تُسعَّر قريباً من سعر السوق الموازي.',
    points: {
      '2022-01': 70,
      '2022-10': 92,
      '2023-06': 102,
      '2024-01': 115,
      '2024-07': 118,
    },
  },
];

function interpolateWindowRate(points: Record<string, number>, dateStr: string): number {
  const targetMs = Date.parse(dateStr);
  const sorted = Object.entries(points)
    .map(([ym, rate]) => ({ ms: Date.parse(`${ym}-15`), rate }))
    .sort((a, b) => a.ms - b.ms);

  if (targetMs <= sorted[0].ms) return sorted[0].rate;
  if (targetMs >= sorted[sorted.length - 1].ms) return sorted[sorted.length - 1].rate;

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (targetMs >= a.ms && targetMs <= b.ms) {
      const ratio = (targetMs - a.ms) / (b.ms - a.ms);
      return Number((a.rate + (b.rate - a.rate) * ratio).toFixed(2));
    }
  }
  return sorted[sorted.length - 1].rate;
}

/**
 * Detect whether a purchase currency + date falls inside a known parallel-FX divergence window
 * where the official central-bank rate diverged by >12% from the effective retail market rate.
 */
export function detectParallelFxWindow(
  buyCurrency: string,
  purchaseDate: string,
  officialRate: number
): ParallelFxAdvisory | null {
  const code = buyCurrency.toUpperCase();
  const win = PARALLEL_WINDOWS.find(
    (w) => w.currency === code && purchaseDate >= w.startDate && purchaseDate <= w.endDate
  );
  if (!win || officialRate <= 0) return null;

  const estimatedMarketRate = interpolateWindowRate(win.points, purchaseDate);
  const divergencePct = ((estimatedMarketRate - officialRate) / officialRate) * 100;
  if (divergencePct < 12) return null;

  return {
    currency: code,
    officialRate,
    estimatedMarketRate: Number(estimatedMarketRate.toFixed(1)),
    divergencePct: Math.round(divergencePct),
    periodLabelEn: win.periodLabelEn,
    periodLabelAr: win.periodLabelAr,
    explanationEn: win.explanationEn,
    explanationAr: win.explanationAr,
  };
}
