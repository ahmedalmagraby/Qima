import type { ConditionGrade, Language, UsageIntensity } from '../types/valuation';

export interface Translations {
  brandName: string;
  brandTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  presetsLabel: string;
  historyBtn: string;
  darkMode: string;
  lightMode: string;
  buyerBannerTitle: string;
  buyerBannerSub: string;
  buyerEditBtn: string;

  // Form sections
  itemSectionTitle: string;
  itemTitleLabel: string;
  itemTitlePlaceholder: string;
  categoryLabel: string;
  marketSectionTitle: string;
  countryLabel: string;
  countrySearchPlaceholder: string;
  purchasePriceLabel: string;
  purchaseDateLabel: string;
  boughtForeignToggle: string;
  purchaseCurrencyLabel: string;
  replacementLabel: string;
  replacementHint: string;
  replacementPlaceholder: string;

  // Parallel FX Alert
  parallelAlertBadge: string;
  parallelApplyBtn: string;
  parallelAppliedTag: string;
  parallelRevertBtn: string;
  parallelOfficialNote: string;

  // Condition section
  conditionSectionTitle: string;
  conditionLabel: string;
  conditions: Record<ConditionGrade, { label: string; desc: string }>;
  usageLabel: string;
  usages: Record<UsageIntensity, string>;
  extrasLabel: string;
  boxAccessories: string;
  activeWarranty: string;

  // Results section
  loadingRates: string;
  fairMarketLabel: string;
  quickSaleLabel: string;
  quickSaleHint: string;
  negotiationLabel: string;
  negotiationHint: string;
  usdRefPrefix: string;
  purchasingPowerNote: string;
  purchasingPowerCrossNote: string;
  nominalHigherBadge: string;
  ageUnitYears: string;
  ageUnitMonths: string;
  retainsPct: string;

  // Waterfall
  waterfallTitle: string;
  waterfallSteps: {
    original: string;
    originalCross: string;
    economic: string;
    depreciation: string;
    condition: string;
    fair: string;
  };

  // See & Tune Math Drawer
  mathDrawerTitle: string;
  mathDrawerSub: string;
  subModelsTitle: string;
  subModelFxTitle: string;
  subModelFxDesc: string;
  subModelCpiTitle: string;
  subModelCpiDesc: string;
  subModelCpiDisabled: string;
  subModelRepTitle: string;
  subModelRepDesc: string;
  weightLabel: string;
  equivNewLabel: string;
  usedEstimateLabel: string;
  indicatorsTitle: string;
  fxAtPurchaseLabel: string;
  fxNowLabel: string;
  localCpiLabel: string;
  usCpiLabel: string;
  usCpiSkippedTech: string;
  sourceLive: string;
  sourceFallback: string;
  tuneControlsTitle: string;
  fxWeightSlider: string;
  fxVsCpiHint: string;
  decaySlider: string;
  customsShiftLabel: string;
  fxBuyOverrideLabel: string;
  fxSellOverrideLabel: string;
  resetDefaultsBtn: string;

  // Share & Export Panel
  shareTitle: string;
  privacyLabel: string;
  privacyFull: string;
  privacyBuyer: string;
  privacyHintFull: string;
  privacyHintBuyer: string;
  exportPngBtn: string;
  exportPdfBtn: string;
  copyLinkBtn: string;
  copyPitchBtn: string;
  copiedToast: string;
  saveHistoryBtn: string;
  savedToast: string;
  pitchPreviewLabel: string;
  pitchLangEn: string;
  pitchLangAr: string;

  // PNG Preview Modal
  pngModalTitle: string;
  pngPortrait: string;
  pngLandscape: string;
  downloadPngNow: string;
  closeBtn: string;

  // History Drawer
  historyTitle: string;
  historyEmpty: string;
  historyLoadBtn: string;
  historyClearBtn: string;

  // Footer
  footerDisclaimer: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'Qima',
    brandTagline: 'Fair Resale Valuation',
    heroTitle: 'Know the real resale value of your used item — in any economy.',
    heroSubtitle:
      'Adjusts your original purchase price for currency devaluation, local inflation, category depreciation, and real condition.',
    presetsLabel: 'Try a real scenario:',
    historyBtn: 'Saved',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
    buyerBannerTitle: 'Shared Valuation Report',
    buyerBannerSub:
      'Prepared with Qima using verified exchange rates, inflation indices, and condition depreciation.',
    buyerEditBtn: 'Customize or price your own item',

    itemSectionTitle: '1. Item & Purchase',
    itemTitleLabel: 'Product name (optional)',
    itemTitlePlaceholder: 'e.g., MacBook Air M2 16GB, iPhone 15 Pro...',
    categoryLabel: 'Category',
    marketSectionTitle: '2. Market & Purchase Price',
    countryLabel: 'Selling country & currency',
    countrySearchPlaceholder: 'Search country or currency...',
    purchasePriceLabel: 'Original purchase price',
    purchaseDateLabel: 'Purchase date',
    boughtForeignToggle: 'Bought in another currency?',
    purchaseCurrencyLabel: 'Purchase currency',
    replacementLabel: 'Today’s equivalent new price (optional)',
    replacementHint: 'If you know what a comparable new model costs today, enter it to blend with the economic model.',
    replacementPlaceholder: 'Leave blank to calculate purely from FX & CPI',

    parallelAlertBadge: 'Parallel FX Gap Detected',
    parallelApplyBtn: 'Apply ~{rate} {cur}/USD market rate',
    parallelAppliedTag: 'Using market rate ({rate} {cur}/USD)',
    parallelRevertBtn: 'Use official ({rate})',
    parallelOfficialNote: 'Official rate on {date}: {official} {cur}/USD vs. est. retail market rate: ~{market} {cur}/USD (+{pct}%).',

    conditionSectionTitle: '3. Condition & Extras',
    conditionLabel: 'Physical & functional condition',
    conditions: {
      like_new: { label: 'Like New', desc: 'Mint, barely used' },
      good: { label: 'Good', desc: 'Light wear, 100% working' },
      fair: { label: 'Fair', desc: 'Visible wear, fully functional' },
      needs_repair: { label: 'Needs Repair', desc: 'Defect or service needed' },
    },
    usageLabel: 'Usage intensity',
    usages: {
      light: 'Light',
      normal: 'Normal',
      heavy: 'Heavy',
    },
    extrasLabel: 'Value boosters',
    boxAccessories: 'Original box & accessories (+4%)',
    activeWarranty: 'Active transferable warranty (+6%)',

    loadingRates: 'Refreshing live FX & inflation rates...',
    fairMarketLabel: 'Fair Market Value',
    quickSaleLabel: 'Quick Sale',
    quickSaleHint: 'Fast deal (−12%)',
    negotiationLabel: 'Asking Anchor',
    negotiationHint: 'Room to haggle (+12%)',
    usdRefPrefix: '≈',
    purchasingPowerNote:
      'Your {orig} from {date} ({origUsd}) equals ~{equivNew} in today’s new-item purchasing power before {age} of depreciation.',
    purchasingPowerCrossNote:
      'Your {origBuy} ({origUsd}) translates to ~{equivNew} in today’s {sellCur} replacement value before {age} of depreciation.',
    nominalHigherBadge: '+{pct}% above original nominal price due to currency/inflation shift',
    ageUnitYears: '{n} yrs',
    ageUnitMonths: '{n} mos',
    retainsPct: 'Retains {pct}% after age',

    waterfallTitle: 'How we reached this price',
    waterfallSteps: {
      original: 'Original Price',
      originalCross: 'USD Parity Today',
      economic: 'FX & Inflation',
      depreciation: 'Age Wear',
      condition: 'Condition & Extras',
      fair: 'Fair Value',
    },

    mathDrawerTitle: 'See & tune the economic math',
    mathDrawerSub: 'Inspect USD-FX vs. local CPI sub-models, live data sources, and adjust weights or rates',
    subModelsTitle: 'Sub-model comparison',
    subModelFxTitle: 'USD Hard-Currency Anchor',
    subModelFxDesc: 'Converts purchase price to USD at purchase date, applies category US CPI, and converts back at today’s rate.',
    subModelCpiTitle: 'Local CPI Inflation',
    subModelCpiDesc: 'Compounds original price using national consumer price inflation from purchase date to today.',
    subModelCpiDisabled: 'Auto-disabled for cross-currency purchases; 100% weight shifted to USD-FX anchor.',
    subModelRepTitle: 'Current Replacement Anchor',
    subModelRepDesc: 'Depreciates directly down from the current new-item price you entered.',
    weightLabel: 'Weight',
    equivNewLabel: 'Equiv. New',
    usedEstimateLabel: 'Used Est.',
    indicatorsTitle: 'Economic data snapshot',
    fxAtPurchaseLabel: 'Purchase FX',
    fxNowLabel: 'Current FX',
    localCpiLabel: 'Cumulative local CPI',
    usCpiLabel: 'US CPI applied',
    usCpiSkippedTech: '0% (tech hedonic offset; raw US CPI +{raw}%)',
    sourceLive: 'Live',
    sourceFallback: 'Reference',
    tuneControlsTitle: 'Fine-tune assumptions',
    fxWeightSlider: 'USD-FX vs. Local CPI balance',
    fxVsCpiHint: '{fx}% USD-FX · {cpi}% Local CPI',
    decaySlider: 'Annual depreciation rate',
    customsShiftLabel: 'Customs / import tariff shift (%)',
    fxBuyOverrideLabel: 'Override purchase FX ({cur}/USD)',
    fxSellOverrideLabel: 'Override current FX ({cur}/USD)',
    resetDefaultsBtn: 'Reset to category defaults',

    shareTitle: 'Share & justify your asking price',
    privacyLabel: 'Buyer export detail level',
    privacyFull: 'Full transparency',
    privacyBuyer: 'Buyer summary',
    privacyHintFull: 'Shows original purchase price, date, and full FX/CPI calculation.',
    privacyHintBuyer: 'Hides original local purchase price; shows equivalent new value, condition, and fair range.',
    exportPngBtn: 'PNG Card',
    exportPdfBtn: 'PDF Report',
    copyLinkBtn: 'Copy Share Link',
    copyPitchBtn: 'Copy Pitch Text',
    copiedToast: 'Copied to clipboard',
    saveHistoryBtn: 'Save to browser',
    savedToast: 'Saved to local history',
    pitchPreviewLabel: 'Marketplace listing pitch',
    pitchLangEn: 'English',
    pitchLangAr: 'العربية',

    pngModalTitle: 'Price-Justification Card Preview',
    pngPortrait: '4:5 Portrait (WhatsApp / Marketplace)',
    pngLandscape: '16:9 Landscape',
    downloadPngNow: 'Download PNG',
    closeBtn: 'Close',

    historyTitle: 'Recent Valuations',
    historyEmpty: 'No saved valuations yet. Save any calculation to revisit or compare it here.',
    historyLoadBtn: 'Load',
    historyClearBtn: 'Clear all',

    footerDisclaimer:
      'Qima provides transparent economic estimates using official central-bank FX rates (Frankfurter) and World Bank / IMF inflation data. Actual resale prices vary with local demand and model scarcity.',
  },
  ar: {
    brandName: 'قيمة',
    brandTagline: 'حاسبة السعر العادل للمستعمل',
    heroTitle: 'اعرف السعر العادل لمنتجك المستعمل — في أي دولة وأي اقتصاد.',
    heroSubtitle:
      'تُعدِّل سعر الشراء الأصلي حسب تغيّر سعر الصرف، التضخم المحلي، نسبة الإهلاك حسب الفئة، وحالة المنتج الفعلية.',
    presetsLabel: 'جرّب مثالاً واقعياً:',
    historyBtn: 'المحفوظات',
    darkMode: 'الوضع الداكن',
    lightMode: 'الوضع الفاتح',
    buyerBannerTitle: 'تقرير تسعير مُشارك',
    buyerBannerSub:
      'تم إعداده عبر «قيمة» باستخدام أسعار الصرف ومعدلات التضخم ونسبة الإهلاك وحالة المنتج.',
    buyerEditBtn: 'عدّل البيانات أو احسب سعر منتجك',

    itemSectionTitle: '١. المنتج وتفاصيل الشراء',
    itemTitleLabel: 'اسم المنتج (اختياري)',
    itemTitlePlaceholder: 'مثال: MacBook Air M2، آيفون ١٥ برو، ثلاجة...',
    categoryLabel: 'الفئة',
    marketSectionTitle: '٢. الدولة وسعر الشراء',
    countryLabel: 'دولة وعملة البيع',
    countrySearchPlaceholder: 'ابحث عن الدولة أو العملة...',
    purchasePriceLabel: 'سعر الشراء الأصلي',
    purchaseDateLabel: 'تاريخ الشراء',
    boughtForeignToggle: 'اشتريته بعملة أخرى؟',
    purchaseCurrencyLabel: 'عملة الشراء',
    replacementLabel: 'سعر البديل الجديد اليوم (اختياري)',
    replacementHint: 'لو تعرف سعر موديل جديد مكافئ اليوم في السوق، أضفه لدمجه مع النموذج الاقتصادي بدقة أعلى.',
    replacementPlaceholder: 'اتركه فارغاً للحساب التلقائي من سعر الصرف والتضخم',

    parallelAlertBadge: 'تنبيه فجوة سعر الصرف الموازي',
    parallelApplyBtn: 'تطبيق سعر السوق (~{rate} {cur}/دولار)',
    parallelAppliedTag: 'يستخدم سعر السوق ({rate} {cur}/دولار)',
    parallelRevertBtn: 'العودة للرسمي ({rate})',
    parallelOfficialNote:
      'السعر الرسمي في {date}: {official} {cur}/دولار مقابل سعر السوق التقديري: ~{market} {cur}/دولار (+{pct}%).',

    conditionSectionTitle: '٣. الحالة والإضافات',
    conditionLabel: 'الحالة الشكلية والوظيفية',
    conditions: {
      like_new: { label: 'كسر زيرو', desc: 'شبه جديد بدون ملاحظات' },
      good: { label: 'جيد جداً', desc: 'استخدام طبيعي، يعمل ١٠٠٪' },
      fair: { label: 'متوسط', desc: 'آثار استخدام واضحة ويعمل جيداً' },
      needs_repair: { label: 'يحتاج صيانة', desc: 'به عطل أو يحتاج إصلاح' },
    },
    usageLabel: 'كثافة الاستخدام',
    usages: {
      light: 'خفيف',
      normal: 'متوسط',
      heavy: 'مكثف',
    },
    extrasLabel: 'عوامل ترفع السعر',
    boxAccessories: 'الكرتونة والمشتملات الأصلية (+٤٪)',
    activeWarranty: 'ضمان ساري قابل للنقل (+٦٪)',

    loadingRates: 'جاري تحديث أسعار الصرف ومعدلات التضخم...',
    fairMarketLabel: 'السعر العادل في السوق',
    quickSaleLabel: 'بيع سريع',
    quickSaleHint: 'للبيع خلال أيام (−١٢٪)',
    negotiationLabel: 'سعر العرض للتفاوض',
    negotiationHint: 'هامش للفصال (+١٢٪)',
    usdRefPrefix: '≈',
    purchasingPowerNote:
      'مبلغ {orig} في {date} ({origUsd}) يعادل اليوم ~{equivNew} كقيمة بديل جديد قبل إهلاك {age}.',
    purchasingPowerCrossNote:
      'مبلغ {origBuy} ({origUsd}) يعادل اليوم ~{equivNew} بعملة {sellCur} كبديل جديد قبل إهلاك {age}.',
    nominalHigherBadge: 'أعلى بـ +{pct}% من سعر الشراء الاسمي بسبب تغيّر العملة والتضخم',
    ageUnitYears: '{n} سنة',
    ageUnitMonths: '{n} شهر',
    retainsPct: 'يحتفظ بـ {pct}% بعد العمر',

    waterfallTitle: 'كيف وصلنا لهذا السعر؟',
    waterfallSteps: {
      original: 'سعر الشراء',
      originalCross: 'المكافئ بالدولار',
      economic: 'الصرف والتضخم',
      depreciation: 'إهلاك العمر',
      condition: 'الحالة والإضافات',
      fair: 'السعر العادل',
    },

    mathDrawerTitle: 'استعراض وتعديل المعادلة الاقتصادية',
    mathDrawerSub: 'قارن بين نموذج الدولار ونموذج التضخم المحلي، راجع مصادر البيانات، وعدّل الأوزان أو أسعار الصرف',
    subModelsTitle: 'مقارنة النماذج الفرعية',
    subModelFxTitle: 'نموذج التثبيت بالدولار (FX)',
    subModelFxDesc: 'يحوّل سعر الشراء للدولار بتاريخ الشراء، يطبق التضخم الأمريكي حسب الفئة، ثم يعيد التحويل بسعر اليوم.',
    subModelCpiTitle: 'نموذج التضخم المحلي (CPI)',
    subModelCpiDesc: 'يحسب القوة الشرائية الحالية باستخدام معدلات تضخم المستهلكين الرسمية في بلد البيع.',
    subModelCpiDisabled: 'متوقف تلقائياً لأن الشراء تم بعملة مختلفة؛ تم توجيه ١٠٠٪ للوزن الدولاري.',
    subModelRepTitle: 'نموذج البديل الجديد اليوم',
    subModelRepDesc: 'يحسب الإهلاك مباشرةً من سعر المنتج الجديد المكافئ الذي أدخلته.',
    weightLabel: 'الوزن',
    equivNewLabel: 'المكافئ جديداً',
    usedEstimateLabel: 'تقدير المستعمل',
    indicatorsTitle: 'ملخص المؤشرات الاقتصادية',
    fxAtPurchaseLabel: 'سعر الصرف وقت الشراء',
    fxNowLabel: 'سعر الصرف اليوم',
    localCpiLabel: 'التضخم المحلي التراكمي',
    usCpiLabel: 'التضخم الأمريكي المطبق',
    usCpiSkippedTech: '٠٪ (تعويض تطور التقنية؛ التضخم الأمريكي الخام +{raw}%)',
    sourceLive: 'مباشر',
    sourceFallback: 'مرجعي',
    tuneControlsTitle: 'تخصيص الافتراضات',
    fxWeightSlider: 'توازن الدولار مقابل التضخم المحلي',
    fxVsCpiHint: '{fx}% دولار · {cpi}% تضخم محلي',
    decaySlider: 'معدل الإهلاك السنوي',
    customsShiftLabel: 'تغيّر الجمارك / الضرائب (%)',
    fxBuyOverrideLabel: 'تعديل سعر الصرف وقت الشراء ({cur}/دولار)',
    fxSellOverrideLabel: 'تعديل سعر الصرف اليوم ({cur}/دولار)',
    resetDefaultsBtn: 'استعادة افتراضات الفئة',

    shareTitle: 'شارك التقييم وأثبت عدالة سعرك للمشتري',
    privacyLabel: 'مستوى التفاصيل في بطاقة المشتري',
    privacyFull: 'شفافية كاملة',
    privacyBuyer: 'ملخص للمشتري',
    privacyHintFull: 'يعرض سعر الشراء الأصلي والتاريخ وكامل معادلة الصرف والتضخم.',
    privacyHintBuyer: 'يُخفي سعر الشراء الأصلي بالعملة المحلية؛ يعرض القيمة المكافئة الجديدة والحالة والنطاق العادل.',
    exportPngBtn: 'بطاقة PNG',
    exportPdfBtn: 'تقرير PDF',
    copyLinkBtn: 'نسخ رابط المشاركة',
    copyPitchBtn: 'نسخ نص الإعلان',
    copiedToast: 'تم النسخ للحافظة',
    saveHistoryBtn: 'حفظ في المتصفح',
    savedToast: 'تم الحفظ في السجل المحلي',
    pitchPreviewLabel: 'نص جاهز للإعلان أو محادثة المشتري',
    pitchLangEn: 'English',
    pitchLangAr: 'العربية',

    pngModalTitle: 'معاينة بطاقة تبرير السعر',
    pngPortrait: 'طولي ٤:٥ (واتساب / دوبيزل / فيسبوك)',
    pngLandscape: 'عرضي ١٦:٩',
    downloadPngNow: 'تحميل صورة PNG',
    closeBtn: 'إغلاق',

    historyTitle: 'التقييمات المحفوظة',
    historyEmpty: 'لا توجد تقييمات محفوظة بعد. احفظ أي تقييم للعودة إليه أو مقارنته هنا.',
    historyLoadBtn: 'فتح',
    historyClearBtn: 'مسح الكل',

    footerDisclaimer:
      'تُقدّم «قيمة» تقديرات اقتصادية شفافة استناداً إلى أسعار الصرف الرسمية (Frankfurter) وبيانات التضخم (البنك الدولي / صندوق النقد). يختلف سعر البيع الفعلي حسب العرض والطلب المحلي.',
  },
};

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ''));
}

export function formatMoney(amount: number, currency: string, lang: Language): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(safe);
  const code = currency.toUpperCase();
  if (code === 'USD') return `$${formatted}`;
  if (code === 'EUR') return `€${formatted}`;
  if (code === 'GBP') return `£${formatted}`;
  if (lang === 'ar' && code === 'EGP') return `${formatted} ج.م`;
  if (lang === 'ar' && code === 'SAR') return `${formatted} ر.س`;
  if (lang === 'ar' && code === 'AED') return `${formatted} د.إ`;
  return `${formatted} ${code}`;
}

export function formatUsd(amount: number, _lang: Language): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(safe);
  return `$${formatted}`;
}
