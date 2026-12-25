import type { CountryConfig, ValuationInput } from '../types/valuation';
import { getDefaultChipValues } from './categories';

export const COUNTRIES: CountryConfig[] = [
  // MENA
  { iso3: 'EGY', iso2: 'EG', currency: 'EGP', symbolEn: 'EGP', symbolAr: 'ج.م', nameEn: 'Egypt', nameAr: 'مصر', flag: '🇪🇬', region: 'mena' },
  { iso3: 'SAU', iso2: 'SA', currency: 'SAR', symbolEn: 'SAR', symbolAr: 'ر.س', nameEn: 'Saudi Arabia', nameAr: 'السعودية', flag: '🇸🇦', region: 'mena' },
  { iso3: 'ARE', iso2: 'AE', currency: 'AED', symbolEn: 'AED', symbolAr: 'د.إ', nameEn: 'United Arab Emirates', nameAr: 'الإمارات', flag: '🇦🇪', region: 'mena' },
  { iso3: 'KWT', iso2: 'KW', currency: 'KWD', symbolEn: 'KWD', symbolAr: 'د.ك', nameEn: 'Kuwait', nameAr: 'الكويت', flag: '🇰🇼', region: 'mena' },
  { iso3: 'QAT', iso2: 'QA', currency: 'QAR', symbolEn: 'QAR', symbolAr: 'ر.ق', nameEn: 'Qatar', nameAr: 'قطر', flag: '🇶🇦', region: 'mena' },
  { iso3: 'BHR', iso2: 'BH', currency: 'BHD', symbolEn: 'BHD', symbolAr: 'د.ب', nameEn: 'Bahrain', nameAr: 'البحرين', flag: '🇧🇭', region: 'mena' },
  { iso3: 'OMN', iso2: 'OM', currency: 'OMR', symbolEn: 'OMR', symbolAr: 'ر.ع', nameEn: 'Oman', nameAr: 'عُمان', flag: '🇴🇲', region: 'mena' },
  { iso3: 'JOR', iso2: 'JO', currency: 'JOD', symbolEn: 'JOD', symbolAr: 'د.أ', nameEn: 'Jordan', nameAr: 'الأردن', flag: '🇯🇴', region: 'mena' },
  { iso3: 'MAR', iso2: 'MA', currency: 'MAD', symbolEn: 'MAD', symbolAr: 'د.م', nameEn: 'Morocco', nameAr: 'المغرب', flag: '🇲🇦', region: 'mena' },
  { iso3: 'TUN', iso2: 'TN', currency: 'TND', symbolEn: 'TND', symbolAr: 'د.ت', nameEn: 'Tunisia', nameAr: 'تونس', flag: '🇹🇳', region: 'mena' },
  { iso3: 'DZA', iso2: 'DZ', currency: 'DZD', symbolEn: 'DZD', symbolAr: 'د.ج', nameEn: 'Algeria', nameAr: 'الجزائر', flag: '🇩🇿', region: 'mena' },
  { iso3: 'IRQ', iso2: 'IQ', currency: 'IQD', symbolEn: 'IQD', symbolAr: 'د.ع', nameEn: 'Iraq', nameAr: 'العراق', flag: '🇮🇶', region: 'mena' },
  { iso3: 'LBN', iso2: 'LB', currency: 'LBP', symbolEn: 'LBP', symbolAr: 'ل.ل', nameEn: 'Lebanon', nameAr: 'لبنان', flag: '🇱🇧', region: 'mena' },
  { iso3: 'TUR', iso2: 'TR', currency: 'TRY', symbolEn: 'TRY', symbolAr: 'ل.ت', nameEn: 'Türkiye', nameAr: 'تركيا', flag: '🇹🇷', region: 'mena' },

  // Americas
  { iso3: 'USA', iso2: 'US', currency: 'USD', symbolEn: '$', symbolAr: '$', nameEn: 'United States', nameAr: 'الولايات المتحدة', flag: '🇺🇸', region: 'americas' },
  { iso3: 'CAN', iso2: 'CA', currency: 'CAD', symbolEn: 'CA$', symbolAr: 'د.كندي', nameEn: 'Canada', nameAr: 'كندا', flag: '🇨🇦', region: 'americas' },
  { iso3: 'BRA', iso2: 'BR', currency: 'BRL', symbolEn: 'R$', symbolAr: 'ريال برازيلي', nameEn: 'Brazil', nameAr: 'البرازيل', flag: '🇧🇷', region: 'americas' },
  { iso3: 'ARG', iso2: 'AR', currency: 'ARS', symbolEn: 'ARS', symbolAr: 'بيزو أرجنتيني', nameEn: 'Argentina', nameAr: 'الأرجنتين', flag: '🇦🇷', region: 'americas' },
  { iso3: 'MEX', iso2: 'MX', currency: 'MXN', symbolEn: 'MX$', symbolAr: 'بيزو مكسيكي', nameEn: 'Mexico', nameAr: 'المكسيك', flag: '🇲🇽', region: 'americas' },
  { iso3: 'COL', iso2: 'CO', currency: 'COP', symbolEn: 'COP', symbolAr: 'بيزو كولومبي', nameEn: 'Colombia', nameAr: 'كولومبيا', flag: '🇨🇴', region: 'americas' },
  { iso3: 'CHL', iso2: 'CL', currency: 'CLP', symbolEn: 'CLP', symbolAr: 'بيزو تشيلي', nameEn: 'Chile', nameAr: 'تشيلي', flag: '🇨🇱', region: 'americas' },
  { iso3: 'PER', iso2: 'PE', currency: 'PEN', symbolEn: 'PEN', symbolAr: 'سول بيروفي', nameEn: 'Peru', nameAr: 'بيرو', flag: '🇵🇪', region: 'americas' },

  // Europe
  { iso3: 'GBR', iso2: 'GB', currency: 'GBP', symbolEn: '£', symbolAr: '£', nameEn: 'United Kingdom', nameAr: 'المملكة المتحدة', flag: '🇬🇧', region: 'europe' },
  { iso3: 'DEU', iso2: 'DE', currency: 'EUR', symbolEn: '€', symbolAr: '€', nameEn: 'Germany', nameAr: 'ألمانيا', flag: '🇩🇪', region: 'europe' },
  { iso3: 'FRA', iso2: 'FR', currency: 'EUR', symbolEn: '€', symbolAr: '€', nameEn: 'France', nameAr: 'فرنسا', flag: '🇫🇷', region: 'europe' },
  { iso3: 'ESP', iso2: 'ES', currency: 'EUR', symbolEn: '€', symbolAr: '€', nameEn: 'Spain', nameAr: 'إسبانيا', flag: '🇪🇸', region: 'europe' },
  { iso3: 'ITA', iso2: 'IT', currency: 'EUR', symbolEn: '€', symbolAr: '€', nameEn: 'Italy', nameAr: 'إيطاليا', flag: '🇮🇹', region: 'europe' },
  { iso3: 'NLD', iso2: 'NL', currency: 'EUR', symbolEn: '€', symbolAr: '€', nameEn: 'Netherlands', nameAr: 'هولندا', flag: '🇳🇱', region: 'europe' },
  { iso3: 'CHE', iso2: 'CH', currency: 'CHF', symbolEn: 'CHF', symbolAr: 'فرنك', nameEn: 'Switzerland', nameAr: 'سويسرا', flag: '🇨🇭', region: 'europe' },
  { iso3: 'POL', iso2: 'PL', currency: 'PLN', symbolEn: 'PLN', symbolAr: 'زلوتي', nameEn: 'Poland', nameAr: 'بولندا', flag: '🇵🇱', region: 'europe' },
  { iso3: 'SWE', iso2: 'SE', currency: 'SEK', symbolEn: 'SEK', symbolAr: 'كرونة سويدية', nameEn: 'Sweden', nameAr: 'السويد', flag: '🇸🇪', region: 'europe' },
  { iso3: 'NOR', iso2: 'NO', currency: 'NOK', symbolEn: 'NOK', symbolAr: 'كرونة نرويجية', nameEn: 'Norway', nameAr: 'النرويج', flag: '🇳🇴', region: 'europe' },
  { iso3: 'ROU', iso2: 'RO', currency: 'RON', symbolEn: 'RON', symbolAr: 'ليو روماني', nameEn: 'Romania', nameAr: 'رومانيا', flag: '🇷🇴', region: 'europe' },
  { iso3: 'CZE', iso2: 'CZ', currency: 'CZK', symbolEn: 'CZK', symbolAr: 'كرونة تشيكية', nameEn: 'Czechia', nameAr: 'التشيك', flag: '🇨🇿', region: 'europe' },
  { iso3: 'HUN', iso2: 'HU', currency: 'HUF', symbolEn: 'HUF', symbolAr: 'فورنت', nameEn: 'Hungary', nameAr: 'المجر', flag: '🇭🇺', region: 'europe' },
  { iso3: 'UKR', iso2: 'UA', currency: 'UAH', symbolEn: 'UAH', symbolAr: 'هريفنيا', nameEn: 'Ukraine', nameAr: 'أوكرانيا', flag: '🇺🇦', region: 'europe' },

  // Asia-Pacific
  { iso3: 'IND', iso2: 'IN', currency: 'INR', symbolEn: '₹', symbolAr: 'روبية هندية', nameEn: 'India', nameAr: 'الهند', flag: '🇮🇳', region: 'asia_pacific' },
  { iso3: 'PAK', iso2: 'PK', currency: 'PKR', symbolEn: 'PKR', symbolAr: 'روبية باكستانية', nameEn: 'Pakistan', nameAr: 'باكستان', flag: '🇵🇰', region: 'asia_pacific' },
  { iso3: 'BGD', iso2: 'BD', currency: 'BDT', symbolEn: 'BDT', symbolAr: 'تاكا', nameEn: 'Bangladesh', nameAr: 'بنغلاديش', flag: '🇧🇩', region: 'asia_pacific' },
  { iso3: 'LKA', iso2: 'LK', currency: 'LKR', symbolEn: 'LKR', symbolAr: 'روبية سريلانكية', nameEn: 'Sri Lanka', nameAr: 'سريلانكا', flag: '🇱🇰', region: 'asia_pacific' },
  { iso3: 'JPN', iso2: 'JP', currency: 'JPY', symbolEn: '¥', symbolAr: 'ين', nameEn: 'Japan', nameAr: 'اليابان', flag: '🇯🇵', region: 'asia_pacific' },
  { iso3: 'KOR', iso2: 'KR', currency: 'KRW', symbolEn: '₩', symbolAr: 'وون', nameEn: 'South Korea', nameAr: 'كوريا الجنوبية', flag: '🇰🇷', region: 'asia_pacific' },
  { iso3: 'CHN', iso2: 'CN', currency: 'CNY', symbolEn: 'CN¥', symbolAr: 'يوان', nameEn: 'China', nameAr: 'الصين', flag: '🇨🇳', region: 'asia_pacific' },
  { iso3: 'AUS', iso2: 'AU', currency: 'AUD', symbolEn: 'A$', symbolAr: 'د.أسترالي', nameEn: 'Australia', nameAr: 'أستراليا', flag: '🇦🇺', region: 'asia_pacific' },
  { iso3: 'NZL', iso2: 'NZ', currency: 'NZD', symbolEn: 'NZ$', symbolAr: 'د.نيوزيلندي', nameEn: 'New Zealand', nameAr: 'نيوزيلندا', flag: '🇳🇿', region: 'asia_pacific' },
  { iso3: 'SGP', iso2: 'SG', currency: 'SGD', symbolEn: 'S$', symbolAr: 'د.سنغافوري', nameEn: 'Singapore', nameAr: 'سنغافورة', flag: '🇸🇬', region: 'asia_pacific' },
  { iso3: 'HKG', iso2: 'HK', currency: 'HKD', symbolEn: 'HK$', symbolAr: 'د.هونغ كونغ', nameEn: 'Hong Kong', nameAr: 'هونغ كونغ', flag: '🇭🇰', region: 'asia_pacific' },
  { iso3: 'TWN', iso2: 'TW', currency: 'TWD', symbolEn: 'NT$', symbolAr: 'د.تايواني', nameEn: 'Taiwan', nameAr: 'تايوان', flag: '🇹🇼', region: 'asia_pacific' },
  { iso3: 'IDN', iso2: 'ID', currency: 'IDR', symbolEn: 'IDR', symbolAr: 'روبية إندونيسية', nameEn: 'Indonesia', nameAr: 'إندونيسيا', flag: '🇮🇩', region: 'asia_pacific' },
  { iso3: 'MYS', iso2: 'MY', currency: 'MYR', symbolEn: 'RM', symbolAr: 'رينغيت', nameEn: 'Malaysia', nameAr: 'ماليزيا', flag: '🇲🇾', region: 'asia_pacific' },
  { iso3: 'PHL', iso2: 'PH', currency: 'PHP', symbolEn: '₱', symbolAr: 'بيزو فلبيني', nameEn: 'Philippines', nameAr: 'الفلبين', flag: '🇵🇭', region: 'asia_pacific' },
  { iso3: 'VNM', iso2: 'VN', currency: 'VND', symbolEn: '₫', symbolAr: 'دونغ', nameEn: 'Vietnam', nameAr: 'فيتنام', flag: '🇻🇳', region: 'asia_pacific' },
  { iso3: 'THA', iso2: 'TH', currency: 'THB', symbolEn: '฿', symbolAr: 'بات', nameEn: 'Thailand', nameAr: 'تايلاند', flag: '🇹🇭', region: 'asia_pacific' },

  // Africa
  { iso3: 'NGA', iso2: 'NG', currency: 'NGN', symbolEn: '₦', symbolAr: 'نايرا', nameEn: 'Nigeria', nameAr: 'نيجيريا', flag: '🇳🇬', region: 'africa' },
  { iso3: 'ZAF', iso2: 'ZA', currency: 'ZAR', symbolEn: 'ZAR', symbolAr: 'راند', nameEn: 'South Africa', nameAr: 'جنوب أفريقيا', flag: '🇿🇦', region: 'africa' },
  { iso3: 'KEN', iso2: 'KE', currency: 'KES', symbolEn: 'KES', symbolAr: 'شلن كيني', nameEn: 'Kenya', nameAr: 'كينيا', flag: '🇰🇪', region: 'africa' },
  { iso3: 'GHA', iso2: 'GH', currency: 'GHS', symbolEn: 'GHS', symbolAr: 'سيدي', nameEn: 'Ghana', nameAr: 'غانا', flag: '🇬🇭', region: 'africa' },
  { iso3: 'ETH', iso2: 'ET', currency: 'ETB', symbolEn: 'ETB', symbolAr: 'بير إثيوبي', nameEn: 'Ethiopia', nameAr: 'إثيوبيا', flag: '🇪🇹', region: 'africa' },
];

export const COUNTRY_BY_ISO3: Record<string, CountryConfig> = Object.fromEntries(
  COUNTRIES.map((c) => [c.iso3, c])
);

export const UNIQUE_CURRENCIES = Array.from(
  new Map(
    COUNTRIES.map((c) => [
      c.currency,
      {
        code: c.currency,
        symbolEn: c.symbolEn,
        symbolAr: c.symbolAr,
        flag: c.currency === 'EUR' ? '🇪🇺' : c.flag,
      },
    ])
  ).values()
);

export function getCurrencySymbol(code: string, lang: 'en' | 'ar'): string {
  const match = UNIQUE_CURRENCIES.find((c) => c.code === code.toUpperCase());
  if (!match) return code.toUpperCase();
  return lang === 'ar' ? match.symbolAr : match.symbolEn;
}

export interface PresetScenario {
  id: string;
  labelEn: string;
  labelAr: string;
  input: ValuationInput;
}

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'egypt-2022-laptop',
    labelEn: '2022 Laptop · Egypt',
    labelAr: 'لابتوب ٢٠٢٢ · مصر',
    input: {
      itemTitle: 'Lenovo ThinkPad X1 Carbon Gen 10',
      category: 'laptops',
      country: 'EGY',
      sellCurrency: 'EGP',
      buyCurrency: 'EGP',
      purchasePrice: 20000,
      purchaseDate: '2022-02-15',
      replacementPriceNow: null,
      condition: 'good',
      usage: 'normal',
      hasBoxAccessories: true,
      hasWarranty: false,
      chipValues: getDefaultChipValues('laptops'),
      overrides: {
        fxBuyOverride: null,
        fxSellOverride: null,
        customsTariffShiftPct: 0,
        fxWeightOverride: null,
        replacementWeightOverride: null,
        annualDecayOverride: null,
      },
    },
  },
  {
    id: 'egypt-2024-parallel',
    labelEn: 'Jan 2024 Parallel FX · Egypt',
    labelAr: 'يناير ٢٠٢٤ سوق موازي · مصر',
    input: {
      itemTitle: 'MacBook Air M2 16GB',
      category: 'laptops',
      country: 'EGY',
      sellCurrency: 'EGP',
      buyCurrency: 'EGP',
      purchasePrice: 65000,
      purchaseDate: '2024-01-20',
      replacementPriceNow: null,
      condition: 'like_new',
      usage: 'light',
      hasBoxAccessories: true,
      hasWarranty: false,
      chipValues: { battery: '90plus', cosmetic: 'pristine' },
      overrides: {
        fxBuyOverride: null,
        fxSellOverride: null,
        customsTariffShiftPct: 0,
        fxWeightOverride: null,
        replacementWeightOverride: null,
        annualDecayOverride: null,
      },
    },
  },
  {
    id: 'uae-to-egypt-phone',
    labelEn: 'Bought in AED → Selling in EGP',
    labelAr: 'مشترى بالدرهم ← بيع بالمصري',
    input: {
      itemTitle: 'iPhone 15 Pro 256GB',
      category: 'smartphones',
      country: 'EGY',
      sellCurrency: 'EGP',
      buyCurrency: 'AED',
      purchasePrice: 4300,
      purchaseDate: '2024-02-10',
      replacementPriceNow: null,
      condition: 'good',
      usage: 'normal',
      hasBoxAccessories: true,
      hasWarranty: false,
      chipValues: { battery: '80_89', screen: 'original' },
      overrides: {
        fxBuyOverride: null,
        fxSellOverride: null,
        customsTariffShiftPct: 0,
        fxWeightOverride: null,
        replacementWeightOverride: null,
        annualDecayOverride: null,
      },
    },
  },
  {
    id: 'egypt-local-sofa',
    labelEn: 'Local Furniture · Egypt',
    labelAr: 'أثاث محلي · مصر',
    input: {
      itemTitle: 'Solid Beech L-Shape Sofa',
      category: 'furniture',
      country: 'EGY',
      sellCurrency: 'EGP',
      buyCurrency: 'EGP',
      purchasePrice: 18000,
      purchaseDate: '2022-06-01',
      replacementPriceNow: null,
      condition: 'good',
      usage: 'normal',
      hasBoxAccessories: false,
      hasWarranty: false,
      chipValues: { material: 'solid_wood' },
      overrides: {
        fxBuyOverride: null,
        fxSellOverride: null,
        customsTariffShiftPct: 0,
        fxWeightOverride: null,
        replacementWeightOverride: null,
        annualDecayOverride: null,
      },
    },
  },
  {
    id: 'usa-2022-macbook',
    labelEn: '2022 Laptop · USA',
    labelAr: 'لابتوب ٢٠٢٢ · أمريكا',
    input: {
      itemTitle: 'Dell XPS 15 OLED',
      category: 'laptops',
      country: 'USA',
      sellCurrency: 'USD',
      buyCurrency: 'USD',
      purchasePrice: 1500,
      purchaseDate: '2022-05-15',
      replacementPriceNow: null,
      condition: 'good',
      usage: 'normal',
      hasBoxAccessories: true,
      hasWarranty: false,
      chipValues: getDefaultChipValues('laptops'),
      overrides: {
        fxBuyOverride: null,
        fxSellOverride: null,
        customsTariffShiftPct: 0,
        fxWeightOverride: null,
        replacementWeightOverride: null,
        annualDecayOverride: null,
      },
    },
  },
];
