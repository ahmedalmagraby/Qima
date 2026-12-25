import { CATEGORY_MAP } from '../data/categories';
import { formatMoney, formatUsd, TRANSLATIONS } from '../i18n/translations';
import type { Language, ValuationInput, ValuationOutput } from '../types/valuation';

export function formatListingPitch(params: {
  input: ValuationInput;
  result: ValuationOutput;
  pitchLang: Language;
  hideOriginalPrice: boolean;
}): string {
  const { input, result, pitchLang, hideOriginalPrice } = params;
  const t = TRANSLATIONS[pitchLang];
  const cat = CATEGORY_MAP[input.category] || CATEGORY_MAP.custom;
  const title =
    input.itemTitle.trim() || (pitchLang === 'ar' ? cat.labelAr : cat.labelEn);
  const conditionText = t.conditions[input.condition].label;
  const fairStr = formatMoney(result.fairMarket, input.sellCurrency, pitchLang);
  const quickStr = formatMoney(result.quickSale, input.sellCurrency, pitchLang);
  const askStr = formatMoney(result.negotiationAnchor, input.sellCurrency, pitchLang);
  const equivNewStr = formatMoney(
    result.equivalentNewBlended,
    input.sellCurrency,
    pitchLang
  );
  const ageStr =
    result.ageYears >= 1
      ? `${result.ageYears.toFixed(1)} ${pitchLang === 'ar' ? 'سنة' : 'yrs'}`
      : `${Math.max(1, Math.round(result.ageYears * 12))} ${pitchLang === 'ar' ? 'شهر' : 'mos'}`;

  const extras: string[] = [];
  if (input.hasBoxAccessories) {
    extras.push(
      pitchLang === 'ar' ? 'بالكرتونة والمشتملات الأصلية' : 'original box & accessories'
    );
  }
  if (input.hasWarranty) {
    extras.push(pitchLang === 'ar' ? 'ضمان ساري' : 'active warranty');
  }

  if (pitchLang === 'ar') {
    const lines: string[] = [];
    lines.push(`للبيع: ${title}`);
    lines.push(
      `الحالة: ${conditionText} · مدة الاستخدام: ${ageStr}${extras.length ? ` · ${extras.join(' + ')}` : ''}`
    );
    lines.push('');
    lines.push(`السعر المطلوب: ${askStr} (قابل للتفاوض البسيط حول السعر العادل ${fairStr})`);
    lines.push(`السعر العادل وفق السوق اليوم: ${fairStr}${input.sellCurrency !== 'USD' ? ` (≈ ${formatUsd(result.fairMarketUsd, 'ar')})` : ''}`);
    lines.push('');
    if (hideOriginalPrice) {
      lines.push(
        `توضيح التسعير: سعر البديل الجديد المكافئ اليوم يُقدّر بـ ~${equivNewStr}، وباحتساب الإهلاك الفعلي للعمر (${result.depreciationLossPct}%) والحالة الحالية، يتراوح السعر العادل بين ${quickStr} و ${askStr}.`
      );
    } else {
      const origStr = formatMoney(input.purchasePrice, input.buyCurrency, 'ar');
      const origUsdStr = formatUsd(result.originalPurchaseUsd, 'ar');
      lines.push(
        `توضيح التسعير: تم الشراء في ${input.purchaseDate} بسعر ${origStr} (${origUsdStr} وقت الشراء)، وهو ما يعادل اليوم ~${equivNewStr} كسعر بديل جديد بعد تغيّر سعر الصرف والتضخم. بعد خصم إهلاك العمر (${result.depreciationLossPct}%) وتعديل الحالة، السعر العادل هو ${fairStr}.`
      );
    }
    return lines.join('\n');
  }

  const lines: string[] = [];
  lines.push(`For Sale: ${title}`);
  lines.push(
    `Condition: ${conditionText} · Age: ${ageStr}${extras.length ? ` · Includes ${extras.join(' & ')}` : ''}`
  );
  lines.push('');
  lines.push(`Asking Price: ${askStr} (Fair market value: ${fairStr}${input.sellCurrency !== 'USD' ? ` / ≈ ${formatUsd(result.fairMarketUsd, 'en')}` : ''})`);
  lines.push('');
  if (hideOriginalPrice) {
    lines.push(
      `Pricing Breakdown: An equivalent new model today is estimated at ~${equivNewStr}. Accounting for ${ageStr} of category depreciation (−${result.depreciationLossPct}%) and ${conditionText.toLowerCase()} condition, the fair resale range is ${quickStr} – ${askStr}.`
    );
  } else {
    const origStr = formatMoney(input.purchasePrice, input.buyCurrency, 'en');
    const origUsdStr = formatUsd(result.originalPurchaseUsd, 'en');
    lines.push(
      `Pricing Breakdown: Purchased on ${input.purchaseDate} for ${origStr} (${origUsdStr} at purchase), which equals ~${equivNewStr} in today's replacement value after FX & inflation adjustments. After ${ageStr} of depreciation (−${result.depreciationLossPct}%) and condition adjustments, fair market value is ${fairStr}.`
    );
  }
  return lines.join('\n');
}
