import type { CategoryConfig, CategoryId } from '../types/valuation';

export const CATEGORIES: CategoryConfig[] = [
  {
    id: 'laptops',
    labelEn: 'Laptops & Computers',
    labelAr: 'لابتوب وكمبيوتر',
    shortEn: 'Laptops',
    shortAr: 'لابتوب',
    importSensitivity: 0.85,
    usCpiPassThrough: 0.0,
    openBoxDrop: 0.12,
    annualDecayK: 0.16,
    salvageFloor: 0.12,
    chips: [
      {
        id: 'battery',
        labelEn: 'Battery Health',
        labelAr: 'حالة البطارية',
        defaultValue: '80_89',
        options: [
          { value: '90plus', labelEn: '90%+ Strong', labelAr: '+90% ممتازة', delta: 0.03 },
          { value: '80_89', labelEn: '80–89% Normal', labelAr: '80–89% طبيعية', delta: 0 },
          { value: 'under_80', labelEn: 'Under 80% Worn', labelAr: 'أقل من 80%', delta: -0.08 },
        ],
      },
      {
        id: 'cosmetic',
        labelEn: 'Screen & Body',
        labelAr: 'الشاشة والجسم',
        defaultValue: 'minor',
        options: [
          { value: 'pristine', labelEn: 'Flawless', labelAr: 'بدون خدوش', delta: 0.02 },
          { value: 'minor', labelEn: 'Light marks', labelAr: 'خدوش خفيفة', delta: 0 },
          { value: 'noticeable', labelEn: 'Visible dents', labelAr: 'خدوش واضحة', delta: -0.06 },
        ],
      },
    ],
  },
  {
    id: 'smartphones',
    labelEn: 'Smartphones & Tablets',
    labelAr: 'موبايلات وتابلت',
    shortEn: 'Phones',
    shortAr: 'موبايلات',
    importSensitivity: 0.85,
    usCpiPassThrough: 0.0,
    openBoxDrop: 0.14,
    annualDecayK: 0.19,
    salvageFloor: 0.10,
    chips: [
      {
        id: 'battery',
        labelEn: 'Battery Health',
        labelAr: 'نسبة البطارية',
        defaultValue: '80_89',
        options: [
          { value: '90plus', labelEn: '90%+ Strong', labelAr: '+90% ممتازة', delta: 0.04 },
          { value: '80_89', labelEn: '80–89% Normal', labelAr: '80–89% جيدة', delta: 0 },
          { value: 'under_80', labelEn: 'Under 80%', labelAr: 'أقل من 80%', delta: -0.09 },
        ],
      },
      {
        id: 'screen',
        labelEn: 'Screen & Repairs',
        labelAr: 'الشاشة والصيانة',
        defaultValue: 'original',
        options: [
          { value: 'original', labelEn: 'Original unopened', labelAr: 'أصلية لم تُفتح', delta: 0.02 },
          { value: 'replaced_orig', labelEn: 'Original part replaced', labelAr: 'قطع أصلية مغيرة', delta: -0.07 },
          { value: 'third_party', labelEn: 'Aftermarket screen', labelAr: 'شاشة تجارية', delta: -0.15 },
        ],
      },
    ],
  },
  {
    id: 'cameras_audio',
    labelEn: 'Cameras & Audio Gear',
    labelAr: 'كاميرات وصوتيات',
    shortEn: 'Cameras',
    shortAr: 'كاميرات',
    importSensitivity: 0.85,
    usCpiPassThrough: 0.35,
    openBoxDrop: 0.10,
    annualDecayK: 0.11,
    salvageFloor: 0.22,
    chips: [
      {
        id: 'shutter',
        labelEn: 'Shutter / Usage Count',
        labelAr: 'عدد الشاتر / الاستخدام',
        defaultValue: 'medium',
        options: [
          { value: 'low', labelEn: 'Low (<15k)', labelAr: 'قليل (<15 ألف)', delta: 0.04 },
          { value: 'medium', labelEn: 'Moderate', labelAr: 'متوسط', delta: 0 },
          { value: 'high', labelEn: 'Heavy (>75k)', labelAr: 'عالي (+75 ألف)', delta: -0.08 },
        ],
      },
      {
        id: 'optics',
        labelEn: 'Optics / Sensor',
        labelAr: 'العدسة والسنسور',
        defaultValue: 'clean',
        options: [
          { value: 'clean', labelEn: 'Spotless glass', labelAr: 'نظيفة تماماً', delta: 0.02 },
          { value: 'dust', labelEn: 'Minor dust', labelAr: 'غبار بسيط', delta: -0.04 },
          { value: 'haze', labelEn: 'Scratch / fungus', labelAr: 'خدش أو فطريات', delta: -0.16 },
        ],
      },
    ],
  },
  {
    id: 'gaming_pc',
    labelEn: 'Gaming & PC Parts',
    labelAr: 'ألعاب وقطع كمبيوتر',
    shortEn: 'Gaming',
    shortAr: 'ألعاب',
    importSensitivity: 0.90,
    usCpiPassThrough: 0.0,
    openBoxDrop: 0.12,
    annualDecayK: 0.15,
    salvageFloor: 0.15,
    chips: [
      {
        id: 'thermals',
        labelEn: 'Usage Profile',
        labelAr: 'طبيعة الاستخدام',
        defaultValue: 'gaming',
        options: [
          { value: 'casual', labelEn: 'Casual gaming', labelAr: 'استخدام خفيف', delta: 0.03 },
          { value: 'gaming', labelEn: 'Regular gaming', labelAr: 'ألعاب منتظمة', delta: 0 },
          { value: 'heavy_render', labelEn: '24/7 mining/render', labelAr: 'ريندر أو تعدين مكثف', delta: -0.12 },
        ],
      },
    ],
  },
  {
    id: 'appliances',
    labelEn: 'Home Appliances',
    labelAr: 'أجهزة منزلية',
    shortEn: 'Appliances',
    shortAr: 'أجهزة منزلية',
    importSensitivity: 0.60,
    usCpiPassThrough: 1.0,
    openBoxDrop: 0.15,
    annualDecayK: 0.10,
    salvageFloor: 0.18,
    chips: [
      {
        id: 'repairs',
        labelEn: 'Repair History',
        labelAr: 'سجل الصيانة',
        defaultValue: 'none',
        options: [
          { value: 'none', labelEn: 'Never repaired', labelAr: 'بدون صيانة سابقة', delta: 0.03 },
          { value: 'minor', labelEn: 'Minor service', labelAr: 'صيانة بسيطة', delta: -0.04 },
          { value: 'major', labelEn: 'Compressor / motor replaced', labelAr: 'تغيير موتور أو كمبريسور', delta: -0.12 },
        ],
      },
    ],
  },
  {
    id: 'vehicles',
    labelEn: 'Vehicles & Motorcycles',
    labelAr: 'سيارات وموتوسيكلات',
    shortEn: 'Vehicles',
    shortAr: 'سيارات',
    importSensitivity: 0.70,
    usCpiPassThrough: 1.0,
    openBoxDrop: 0.10,
    annualDecayK: 0.085,
    salvageFloor: 0.25,
    chips: [
      {
        id: 'mileage',
        labelEn: 'Mileage',
        labelAr: 'العداد (الكيلومترات)',
        defaultValue: 'average',
        options: [
          { value: 'low', labelEn: 'Low (<12k km/yr)', labelAr: 'قليل (<12 ألف/سنة)', delta: 0.06 },
          { value: 'average', labelEn: 'Average', labelAr: 'متوسط', delta: 0 },
          { value: 'high', labelEn: 'High (>25k km/yr)', labelAr: 'عالي (+25 ألف/سنة)', delta: -0.09 },
        ],
      },
      {
        id: 'body_history',
        labelEn: 'Body & Service',
        labelAr: 'الفابريكا والصيانة',
        defaultValue: 'clean',
        options: [
          { value: 'factory', labelEn: 'Original paint + agency service', labelAr: 'فابريكا + صيانات توكيل', delta: 0.05 },
          { value: 'clean', labelEn: 'Minor touch-ups', labelAr: 'رش خارجي بسيط', delta: 0 },
          { value: 'accident', labelEn: 'Prior body repair', labelAr: 'إصلاحات هيكلية', delta: -0.14 },
        ],
      },
    ],
  },
  {
    id: 'watches_bikes_music',
    labelEn: 'Watches, Bikes & Instruments',
    labelAr: 'ساعات ودراجات وآلات موسيقية',
    shortEn: 'Specialty',
    shortAr: 'ساعات وهوايات',
    importSensitivity: 0.75,
    usCpiPassThrough: 1.0,
    openBoxDrop: 0.10,
    annualDecayK: 0.075,
    salvageFloor: 0.30,
    chips: [
      {
        id: 'authenticity',
        labelEn: 'Papers & Provenance',
        labelAr: 'الفاتورة والشهادات',
        defaultValue: 'standard',
        options: [
          { value: 'full_set', labelEn: 'Receipt & certificate', labelAr: 'فاتورة وضمان أصلي', delta: 0.05 },
          { value: 'standard', labelEn: 'Item only', labelAr: 'المنتج فقط', delta: 0 },
        ],
      },
    ],
  },
  {
    id: 'furniture',
    labelEn: 'Furniture & Home Decor',
    labelAr: 'أثاث وديكور منزلي',
    shortEn: 'Furniture',
    shortAr: 'أثاث',
    importSensitivity: 0.20,
    usCpiPassThrough: 1.0,
    openBoxDrop: 0.20,
    annualDecayK: 0.09,
    salvageFloor: 0.16,
    chips: [
      {
        id: 'material',
        labelEn: 'Build Quality',
        labelAr: 'جودة الخامات',
        defaultValue: 'standard',
        options: [
          { value: 'solid_wood', labelEn: 'Solid wood / premium', labelAr: 'خشب زان / خامة فاخرة', delta: 0.08 },
          { value: 'standard', labelEn: 'Standard retail', labelAr: 'خامة قياسية', delta: 0 },
          { value: 'flatpack', labelEn: 'Flat-pack / worn fabric', labelAr: 'تجميع / يحتاج تنجيد', delta: -0.09 },
        ],
      },
    ],
  },
  {
    id: 'custom',
    labelEn: 'Other / Custom Item',
    labelAr: 'منتج آخر / مخصص',
    shortEn: 'Other',
    shortAr: 'أخرى',
    importSensitivity: 0.50,
    usCpiPassThrough: 0.50,
    openBoxDrop: 0.14,
    annualDecayK: 0.12,
    salvageFloor: 0.15,
    chips: [],
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryConfig> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryConfig>;

export function getDefaultChipValues(categoryId: CategoryId): Record<string, string> {
  const cfg = CATEGORY_MAP[categoryId] || CATEGORY_MAP.custom;
  const out: Record<string, string> = {};
  for (const group of cfg.chips) {
    out[group.id] = group.defaultValue;
  }
  return out;
}
