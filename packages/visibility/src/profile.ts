/**
 * توصيف المتجر وتوليد أسئلة الشراء.
 *
 * التوصيف يبدأ باستدلالات مجانية (المنصة، العملة، اللغة، روابط المنتجات)
 * ولا يستدعي النموذج إلا لما لا يُستنتج من الوسوم: تخصص المتجر ومدينته.
 */

import * as cheerio from 'cheerio';
import type { BusinessType, BuyingQuestion, Platform, QuestionIntent, StoreProfile } from '@wakeelcheck/core';
import { parseJson, type LlmProvider } from '@wakeelcheck/llm';

// ── بصمات المنصات ────────────────────────────────────────────

/**
 * بصمات المنصّة في كود الصفحة، لا في كلامها.
 *
 * 17 ديسمبر 2026: ثلاث شركات خدمات قُرئت «magento» لأن `mage/` تطابق داخل
 * `image/`. وشركة تخدم متاجر سلة وزد تذكر `salla.sa` في روابطها، فلا يكفي
 * ذكر الاسم: البصمة أصلٌ يُحمَّل من المنصّة أو كائنٌ في الصفحة.
 */
const PLATFORM_SIGNS: readonly [Platform, RegExp][] = [
  ['salla', /window\.Salla\b|cdn\.salla\.(sa|network)|salla\.network\/|salla-theme/i],
  ['zid', /window\.zid\b|cdn\.zid\.(sa|store)|media\.zid\.store|zid-theme/i],
  ['shopify', /cdn\.shopify\.com|\.myshopify\.com|Shopify\.theme/i],
  ['woocommerce', /wp-content\/plugins\/woocommerce|wc-ajax|woocommerce-(page|cart|product)\b/i],
  ['magento', /Magento_[A-Z]|static\/version\d+\/frontend\/|mage\/cookies|"Magento\//],
];

export function detectPlatform(html: string): Platform {
  for (const [platform, sign] of PLATFORM_SIGNS) {
    if (sign.test(html)) return platform;
  }
  return 'custom';
}

// ── روابط المنتجات ───────────────────────────────────────────

const PRODUCT_PATH = /\/(product|products|p|item|shop)\/[^/?#]+/i;

/**
 * يجمع روابط منتجات من الصفحة وخريطة الموقع.
 *
 * هذا ما يجعل الإصلاح الثاني ممكناً: قواعد المنتج تحتاج صفحات منتجات
 * فعلية، ولا يصحّ تقييمها على الرئيسية.
 */
export function findProductUrls(
  html: string,
  baseUrl: string,
  sitemapXml: string | null,
  limit = 5
): string[] {
  const found = new Set<string>();

  const push = (raw: string): void => {
    if (found.size >= limit) return;
    try {
      const url = new URL(raw, baseUrl);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
      if (new URL(baseUrl).hostname !== url.hostname) return; // نطاقنا فقط
      if (!PRODUCT_PATH.test(url.pathname)) return;
      url.hash = '';
      found.add(url.toString());
    } catch {
      // رابط معطوب — نتجاهله
    }
  };

  // خريطة الموقع أدقّ من روابط الصفحة: مقصودة للفهرسة لا للتنقّل.
  if (sitemapXml !== null) {
    for (const match of sitemapXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
      push(match[1] ?? '');
    }
  }

  if (found.size < limit) {
    const $ = cheerio.load(html || '<html></html>');
    $('a[href]').each((_i, el) => {
      push($(el).attr('href') ?? '');
    });
  }

  return [...found].slice(0, limit);
}

// ── التوصيف ──────────────────────────────────────────────────

// ── العملة والبلد ─────────────────────────────────────────────
//
// `\b` لا يعمل مع العربية (L-004): «ر.?س» بلا حدودٍ طابق «مدارس» و«فارس»،
// فقُرئ متجرٌ كويتيّ سعودياً وسُئل عن الرياض. الرموز العربية تُطابَق هنا
// بشرط ألّا يجاورها حرفٌ عربيّ، والدليل البنيويّ (`priceCurrency`) أوّلاً.

const AR = '؀-ۿ';
const solo = (core: string): RegExp => new RegExp(`(?<![${AR}])(?:${core})(?![${AR}])`);

const CURRENCY_STRUCTURED =
  /"(?:priceCurrency|currency|currency_code|currencyCode)"\s*:\s*"([A-Z]{3})"|product:price:currency"\s+content="([A-Z]{3})"/;

const CURRENCY_SIGNS: readonly [string, RegExp][] = [
  ['KWD', solo(String.raw`د\.?\s?ك|دينار كويتي`)],
  ['SAR', solo(String.raw`ر\.?\s?س|ريال سعودي`)],
  ['AED', solo(String.raw`د\.?\s?إ|درهم إماراتي`)],
  ['QAR', solo(String.raw`ر\.?\s?ق|ريال قطري`)],
  ['BHD', solo(String.raw`د\.?\s?ب|دينار بحريني`)],
  ['OMR', solo(String.raw`ر\.?\s?ع|ريال عماني|ريال عُماني`)],
  ['MAD', solo(String.raw`د\.?\s?م|درهم مغربي`)],
  ['KWD', /\bKWD\b/],
  ['SAR', /\bSAR\b/],
  ['AED', /\bAED\b/],
  ['USD', /\bUSD\b|\$\s?\d/],
  ['EUR', /\bEUR\b|€/],
];

export function detectCurrency(html: string): string | null {
  const m = CURRENCY_STRUCTURED.exec(html);
  const structured = m?.[1] ?? m?.[2];
  if (structured !== undefined) return structured;
  return CURRENCY_SIGNS.find(([, sign]) => sign.test(html))?.[0] ?? null;
}

interface Country {
  code: string;
  ar: string;
  en: string;
  /** `null`: لا يُستدلّ بالهاتف — ‎+1 مشترك، والبادئات القصيرة تطابق أرقام المعرّفات. */
  phone: string | null;
  /** `null` حين تتشاركها بلدان (اليورو): العملة وحدها لا تدلّ على بلد. */
  currency: string | null;
}

/**
 * الخليج والعرب أوّلاً، ثم أسواقٌ فحصناها فعلاً بلا بلد (rinato.studio في
 * إيطاليا، 17 ديسمبر 2026). بلدٌ خارج القائمة يبقى كما كُتب في الصفحة.
 */
const COUNTRIES: readonly Country[] = [
  { code: 'kw', ar: 'الكويت', en: 'Kuwait', phone: '965', currency: 'KWD' },
  { code: 'sa', ar: 'السعودية', en: 'Saudi Arabia', phone: '966', currency: 'SAR' },
  { code: 'ae', ar: 'الإمارات', en: 'the UAE', phone: '971', currency: 'AED' },
  { code: 'qa', ar: 'قطر', en: 'Qatar', phone: '974', currency: 'QAR' },
  { code: 'bh', ar: 'البحرين', en: 'Bahrain', phone: '973', currency: 'BHD' },
  { code: 'om', ar: 'عُمان', en: 'Oman', phone: '968', currency: 'OMR' },
  { code: 'ma', ar: 'المغرب', en: 'Morocco', phone: '212', currency: 'MAD' },
  { code: 'jo', ar: 'الأردن', en: 'Jordan', phone: '962', currency: 'JOD' },
  { code: 'eg', ar: 'مصر', en: 'Egypt', phone: '20', currency: 'EGP' },
  { code: 'iq', ar: 'العراق', en: 'Iraq', phone: '964', currency: 'IQD' },
  { code: 'lb', ar: 'لبنان', en: 'Lebanon', phone: '961', currency: 'LBP' },
  { code: 'dz', ar: 'الجزائر', en: 'Algeria', phone: '213', currency: 'DZD' },
  { code: 'tn', ar: 'تونس', en: 'Tunisia', phone: '216', currency: 'TND' },
  { code: 'tr', ar: 'تركيا', en: 'Turkey', phone: '90', currency: 'TRY' },
  { code: 'it', ar: 'إيطاليا', en: 'Italy', phone: '39', currency: null },
  { code: 'fr', ar: 'فرنسا', en: 'France', phone: '33', currency: null },
  { code: 'es', ar: 'إسبانيا', en: 'Spain', phone: '34', currency: null },
  { code: 'de', ar: 'ألمانيا', en: 'Germany', phone: '49', currency: null },
  { code: 'uk', ar: 'بريطانيا', en: 'the UK', phone: '44', currency: 'GBP' },
  // 25 ديسمبر 2026: «يعمل لأيّ موقع في العالم» تصدق حين يُسأل Google من بلد الموقع.
  { code: 'us', ar: 'أمريكا', en: 'the US', phone: null, currency: null },
  { code: 'ca', ar: 'كندا', en: 'Canada', phone: null, currency: null },
  { code: 'au', ar: 'أستراليا', en: 'Australia', phone: null, currency: null },
  { code: 'nz', ar: 'نيوزيلندا', en: 'New Zealand', phone: null, currency: null },
  { code: 'ie', ar: 'أيرلندا', en: 'Ireland', phone: null, currency: null },
  { code: 'nl', ar: 'هولندا', en: 'the Netherlands', phone: null, currency: null },
  { code: 'be', ar: 'بلجيكا', en: 'Belgium', phone: null, currency: null },
  { code: 'at', ar: 'النمسا', en: 'Austria', phone: null, currency: null },
  { code: 'ch', ar: 'سويسرا', en: 'Switzerland', phone: null, currency: null },
  { code: 'pt', ar: 'البرتغال', en: 'Portugal', phone: null, currency: null },
  { code: 'se', ar: 'السويد', en: 'Sweden', phone: null, currency: null },
  { code: 'no', ar: 'النرويج', en: 'Norway', phone: null, currency: null },
  { code: 'dk', ar: 'الدنمارك', en: 'Denmark', phone: null, currency: null },
  { code: 'fi', ar: 'فنلندا', en: 'Finland', phone: null, currency: null },
  { code: 'pl', ar: 'بولندا', en: 'Poland', phone: null, currency: null },
  { code: 'gr', ar: 'اليونان', en: 'Greece', phone: null, currency: null },
  { code: 'in', ar: 'الهند', en: 'India', phone: null, currency: null },
  { code: 'pk', ar: 'باكستان', en: 'Pakistan', phone: null, currency: null },
  { code: 'id', ar: 'إندونيسيا', en: 'Indonesia', phone: null, currency: null },
  { code: 'my', ar: 'ماليزيا', en: 'Malaysia', phone: null, currency: null },
  { code: 'sg', ar: 'سنغافورة', en: 'Singapore', phone: null, currency: null },
  { code: 'za', ar: 'جنوب أفريقيا', en: 'South Africa', phone: null, currency: null },
  { code: 'ng', ar: 'نيجيريا', en: 'Nigeria', phone: null, currency: null },
  { code: 'br', ar: 'البرازيل', en: 'Brazil', phone: null, currency: null },
  { code: 'mx', ar: 'المكسيك', en: 'Mexico', phone: null, currency: null },
];

const COUNTRY_ALIASES: Readonly<Record<string, string>> = {
  gb: 'uk', 'united kingdom': 'uk', england: 'uk', uae: 'ae', 'united arab emirates': 'ae', ksa: 'sa',
  usa: 'us', 'united states': 'us', 'united states of america': 'us',
};

/** «الكويت» ← «kw». */
export function countryCode(country: string | null): string | null {
  return COUNTRIES.find((c) => c.ar === country)?.code ?? null;
}

/** اسم البلد بلغة السؤال: «الكويت» ← «Kuwait» للإنجليزية. خارج القائمة: كما هو. */
export function countryName(country: string, lang: 'ar' | 'en'): string {
  const c = COUNTRIES.find((x) => x.ar === country || x.en === country);
  return c === undefined ? country : c[lang];
}

/** «IT» أو «Italy» أو «إيطاليا» ← «إيطاليا». غير معروف ← `null`. */
export function countryFrom(value: string): string | null {
  const v = value.trim().toLowerCase();
  const code = COUNTRY_ALIASES[v] ?? v;
  const c = COUNTRIES.find((x) => x.code === code || x.en.toLowerCase().replace(/^the /, '') === v || x.ar === value.trim());
  return c?.ar ?? null;
}

/** العنوان في JSON-LD: `addressCountry` و`addressLocality` — أصدق ما في الصفحة. */
export function detectAddress(html: string): { country: string | null; city: string | null } {
  const country = /"addressCountry"\s*:\s*(?:"([^"]{2,60})"|\{[^}]*"name"\s*:\s*"([^"]{2,60})")/.exec(html);
  const city = /"addressLocality"\s*:\s*"([^"]{2,60})"/.exec(html);
  const raw = country?.[1] ?? country?.[2] ?? null;
  return { country: raw === null ? null : countryFrom(raw), city: city?.[1]?.trim() ?? null };
}

/**
 * لغة الصفحة ببلد المتجر: «ar» + الكويت ← «ar-KW».
 *
 * البلد يغلب منطقة اللغة: صفحةٌ بـ`lang="ar-SA"` ورقمٍ كويتيّ متجرٌ كويتيّ.
 * المحرّكات تقرأ المنطقة لتسأل من البلد الصحيح — Google في الكويت لا يجيب
 * كما يجيب في الرياض.
 */
export function regionalLocale(locale: string, country: string | null): string {
  const code = countryCode(country);
  if (code === null) return locale;
  const lang = locale.split(/[-_]/)[0] || 'ar';
  return `${lang}-${code.toUpperCase()}`;
}

/**
 * البلد من أدلّة الصفحة، بالترتيب: نطاق البلد (‎.kw)، ثم رقم الهاتف أو
 * واتساب (+965)، ثم لغة الصفحة (ar-KW)، ثم العملة. الهاتف قبل العملة: متجرٌ
 * كويتيّ قد يعرض الريال لزبائنه في السعودية، ورقمه يبقى كويتياً.
 */
export function detectCountry(html: string, domain: string, lang: string | null, currency: string | null): string | null {
  const host = domain.toLowerCase();
  const byTld = COUNTRIES.find((c) => host.endsWith(`.${c.code}`) || (c.code === 'uk' && host.endsWith('.co.uk')));
  if (byTld !== undefined) return byTld.ar;

  // العنوان المعلن في البيانات المنظّمة: صريحٌ لا استنتاج.
  const address = detectAddress(html).country;
  if (address !== null) return address;

  let best: { c: Country; n: number } | null = null;
  for (const c of COUNTRIES) {
    if (c.phone === null) continue;
    // مصر (+20) بلا تكملةٍ صارمة تطابق أيّ رقم: تُشترط صيغة الجوال المصريّ.
    const tail = c.phone === '20' ? String.raw`1\d{9}` : c.phone.length === 2 ? String.raw`\d{8,10}` : String.raw`\d{7,9}`;
    const re = new RegExp(String.raw`(?:\+|%2B|00|wa\.me/|phone=)\s?${c.phone}[\s-]?${tail}`, 'g');
    const n = html.match(re)?.length ?? 0;
    if (n > 0 && (best === null || n > best.n)) best = { c, n };
  }
  if (best !== null) return best.c.ar;

  const region = lang?.split(/[-_]/)[1]?.toLowerCase();
  // `en-US` قيمةٌ افتراضية في قوالب كثيرة، فليست دليلاً على أمريكا.
  const byLang = region === 'us' ? undefined : COUNTRIES.find((c) => c.code === region);
  if (byLang !== undefined) return byLang.ar;

  if (currency === null) return null;
  return COUNTRIES.find((c) => c.currency === currency)?.ar ?? null;
}

const PROFILE_SYSTEM = `تقرأ صفحة نشاط تجاري على الإنترنت: متجر، أو شركة خدمات، أو تطبيق. وتستخرج ما يقدّمه.

أعِد JSON فقط: {"type":"store|service|app","category":"...","city":"..."|null,"country":"..."|null,"brandName":"..."|null}

- type:
  store: يبيع منتجات تُشترى من الموقع نفسه (سلّة، أسعار منتجات، صفحات منتجات).
  service: يقدّم خدمة تُطلب: وكالة، تسويق، SEO، برمجة، تصميم، استشارات، تدريب، عيادة، صيانة.
  app: المنتج الأساسي تطبيقٌ يُحمَّل (App Store، Google Play) أو برنامجٌ يُشترك فيه.
- category: ما يقدّمه بالدقّة وبكلمات عميله، لا تصنيفاً عامّاً.
  نعم: "خدمات SEO وشات بوت للمتاجر الإلكترونية" · "تطبيق تمارين منزلية" · "عبايات نسائية".
  لا: "حلول ومنتجات رقمية واستشارات" · "صحة ولياقة" · "متجر إلكتروني".
- city: المدينة إن ذُكرت صراحةً في الصفحة (العنوان، التذييل، الهاتف)، وإلا null.
- country: البلد بالإنجليزية إن ذُكر صراحةً في الصفحة (العنوان، التذييل)، وإلا null. لا تستنتجه من اللغة.
- brandName: اسم النشاط كما يكتبه هو، وإلا null.`;

/** روابط متاجر التطبيقات: دليلٌ أنّ المنتج تطبيق. */
const APP_LINK = /apps\.apple\.com\/|play\.google\.com\/store\/apps/i;
const TYPES: readonly BusinessType[] = ['store', 'service', 'app'];

/**
 * النوع: منصّة متجرٍ معروفة تحسم «متجر» مهما قال النموذج — المتاجر لا تتغيّر
 * عمّا كانت. وبلا منصّة يُؤخذ قول النموذج، وبلا نموذج: روابط التطبيقات ← تطبيق،
 * وإلا متجر كما كان قبل الأنواع.
 */
export function decideType(platform: Platform, said: unknown, html: string): BusinessType {
  if (platform !== 'custom') return 'store';
  if (typeof said === 'string' && (TYPES as readonly string[]).includes(said)) return said as BusinessType;
  return APP_LINK.test(html) ? 'app' : 'store';
}

export interface ProfileResult {
  profile: StoreProfile;
  brandName: string | null;
  costMicros: number;
}

interface ProfileShape {
  type?: unknown;
  country?: unknown;
  category?: unknown;
  city?: unknown;
  brandName?: unknown;
}

/**
 * لغة المتجر: ما أعلنه `<html lang>`، وإلا فنصّ الصفحة نفسها — حروفٌ عربية
 * ← `ar-SA` (السوق الأوّل، والبلد يصحّحها لاحقاً)، وإلا ← `en`.
 *
 * كان الافتراض `ar-SA` دائماً، فسُئل عن متجرٍ إيطاليّ بالإنجليزية بالعربية
 * ومن السعودية (8 ديسمبر 2026). جوابٌ بلغةٍ لا يتكلّمها زبون المتجر ليس دليلاً.
 */
export function inferLocale(lang: string | undefined, text: string): string {
  if (lang !== undefined && lang.trim().length >= 2) return lang.trim();
  return /[\u0600-\u06FF]/.test(text) ? 'ar-SA' : 'en';
}

export async function buildProfile(
  html: string,
  domain: string,
  baseUrl: string,
  sitemapXml: string | null,
  llm: LlmProvider,
  productLimit = 5
): Promise<ProfileResult> {
  const $ = cheerio.load(html || '<html></html>');

  const currency = detectCurrency(html);
  const lang = $('html').attr('lang')?.trim();

  // مقتطف مركّز بدل الصفحة كاملة: أرخص، وأدقّ لأن الضجيج أقل.
  const excerpt = [
    $('title').text(),
    $('meta[name="description"]').attr('content') ?? '',
    $('meta[property="og:site_name"]').attr('content') ?? '',
    $('h1').first().text(),
    $('h2').slice(0, 4).text(),
  ]
    .join('\n')
    .replace(/\s+/g, ' ')
    .slice(0, 1200);
  // العنوان والتذييل: أين يكون المكان صراحةً («Milano, Italy»، رقمٌ بمفتاح بلده).
  const whereabouts = [$('address').text(), $('footer').text()].join(' ').replace(/\s+/g, ' ').trim().slice(0, 500);
  const platform = detectPlatform(html);
  const productUrls = findProductUrls(html, baseUrl, sitemapXml, productLimit);
  const locale = inferLocale(lang, excerpt);

  let category = 'متجر إلكتروني';
  let city: string | null = null;
  let brandName: string | null = null;
  let said: unknown = undefined;
  let saidCountry: string | null = null;
  let costMicros = 0;

  try {
    const response = await llm.complete({
      system: PROFILE_SYSTEM,
      user: [
        `النطاق: ${domain}`,
        excerpt,
        whereabouts === '' ? '' : `العنوان والتذييل: ${whereabouts}`,
        `روابط App Store أو Google Play: ${APP_LINK.test(html) ? 'نعم' : 'لا'}`,
        `صفحات منتجات وُجدت: ${productUrls.length}`,
      ]
        .filter((x) => x !== '')
        .join('\n'),
      json: true,
      temperature: 0,
      maxTokens: 300,
    });
    costMicros = response.costMicros;

    const parsed = parseJson<ProfileShape>(response.text);
    if (typeof parsed.category === 'string' && parsed.category.trim().length > 0) {
      category = parsed.category.trim();
    }
    if (typeof parsed.city === 'string' && parsed.city.trim().length > 0) {
      city = parsed.city.trim();
    }
    if (typeof parsed.brandName === 'string' && parsed.brandName.trim().length > 0) {
      brandName = parsed.brandName.trim();
    }
    said = parsed.type;
    if (typeof parsed.country === 'string' && parsed.country.trim().length > 1) saidCountry = parsed.country.trim();
  } catch {
    // فشل التوصيف لا يُسقط الفحص — نكمل بالاستدلالات المجانية.
  }

  const type = decideType(platform, said, html);
  const address = detectAddress(html);
  // البلد: أدلّة الصفحة أوّلاً، ثم ما قرأه النموذج صراحةً في العنوان والتذييل.
  const country =
    detectCountry(html, domain, lang ?? null, currency) ?? (saidCountry === null ? null : countryFrom(saidCountry) ?? saidCountry);
  if (type !== 'store' && category === 'متجر إلكتروني') category = type === 'app' ? 'تطبيق' : 'خدمات';

  return {
    profile: {
      domain,
      type,
      platform,
      category,
      city: city ?? address.city,
      country,
      locale,
      currency,
      productUrls,
    },
    brandName,
    costMicros,
  };
}

// ── أسئلة الشراء ─────────────────────────────────────────────

const QUESTION_RULES = `- لا يخاطب السائل البائع: لا «عندكم» ولا «هل لديكم» ولا "do you have" ولا "your sizes". هذا سؤالٌ لبائع، والمساعد يجيب عنه متقمّصاً النشاط فلا يقيس شيئاً.
- اذكر ما يُطلب بالدقّة كما هو معطى، والبلد أو المدينة المعطاة. لا تذكر مكاناً غير المعطى. وإن قيل «غير معروف» فاكتب سؤالاً بلا مكان.
- اكتب باللغة المعطاة. بالعربية: بلهجة السوق المحلية، لا بالفصحى الرسمية.
- لا تذكر اسم النشاط ولا نطاقه إطلاقاً — نريد أسئلة يسألها من لا يعرفه.`;

/**
 * الأسئلة بنوع النشاط. 17 ديسمبر 2026: شركة SEO سُئل عنها «وش المتاجر اللي
 * تنصحون فيها لشراء منتجات رقمية» فجاء جرير — سؤال متجرٍ عن شركة خدمات.
 */
const QUESTIONS_SYSTEM: Record<BusinessType, string> = {
  store: `تكتب أسئلة يسألها متسوّق حقيقي لمساعد ذكاء اصطناعي (مثل ChatGPT) قبل الشراء.

أعِد JSON فقط: {"questions":[{"text":"...","intent":"discovery|price|shipping|comparison"}]}

- المتسوّق لا يعرف المتجر بعد. يسأل المساعد من أين يشتري وأيّ متجر يرشّح — كلّ سؤال يطلب ترشيح متاجر أو مكان شراء.
  أمثلة: «وين ألقى عبايات سوداء ناعمة بالكويت؟» · «وش أفضل متجر أونلاين للعطور النسائية؟» · "Where can I buy modest dresses online in Kuwait?"
${QUESTION_RULES}
- نوّع النوايا: اكتشاف، سعر، شحن، مقارنة.`,
  service: `تكتب أسئلة يسألها شخصٌ يبحث عن شركة أو مزوّد خدمة، لمساعد ذكاء اصطناعي (مثل ChatGPT) قبل أن يتعاقد.

أعِد JSON فقط: {"questions":[{"text":"...","intent":"discovery|price|comparison"}]}

- السائل لا يعرف الشركة بعد. يطلب ترشيح شركات أو وكالات أو مزوّدين لهذه الخدمة بالذات — لا متاجر ولا منتجات.
  أمثلة: «وش أفضل شركة SEO للمتاجر الإلكترونية في السعودية؟» · «مين أحسن وكالة تسوي شات بوت لمتجري؟» · "Which branding agencies in Milan work with small fashion brands?"
${QUESTION_RULES}
- نوّع النوايا: اكتشاف، سعر، مقارنة.`,
  app: `تكتب أسئلة يسألها مستخدمٌ يبحث عن تطبيق، لمساعد ذكاء اصطناعي (مثل ChatGPT) قبل أن يحمّل.

أعِد JSON فقط: {"questions":[{"text":"...","intent":"discovery|price|comparison"}]}

- السائل لا يعرف التطبيق بعد. يطلب ترشيح تطبيقات لهذه الحاجة بالذات — لا متاجر ولا متاجر تطبيقات.
  أمثلة: «وش أفضل تطبيق تمارين منزلية بالعربي؟» · «أبي تطبيق يساعدني أنظم أكلي، وش تنصحني؟» · "What's the best home workout app for beginners?"
${QUESTION_RULES}
- نوّع النوايا: اكتشاف، سعر، مقارنة.`,
};

/**
 * سؤالٌ يخاطب البائع لا المساعد — «عندكم المقاس؟»، "Do you have it in plus?".
 *
 * ChatGPT يجيب عنه متقمّصاً المتجر («نعم، لدينا…») فلا يُرشّح أحداً ولا
 * يقيس ظهور أحد. حدث فعلاً على أوّل فحصٍ حيّ. يُحذف مهما التزم النموذج.
 *
 * العربية بـ`includes`: `\b` لا يعمل معها (L-004)، وصيغ الجمع هذه لا تقع
 * داخل كلماتٍ أخرى.
 */
const SELLER_EN =
  /\b(do|does|can|could|will|would) you (have|sell|offer|ship|deliver|carry|stock|make)\b|\byour (store|shop|stock|sizes?|products?|collection|prices?|items?)\b/i;
const SELLER_AR = ['عندكم', 'لديكم', 'تبيعون', 'توفرون', 'توفّرون', 'توصلون', 'توصّلون', 'تشحنون', 'متجركم', 'منتجاتكم', 'أسعاركم', 'اسعاركم', 'مقاساتكم'];

export function addressesSeller(text: string): boolean {
  return SELLER_EN.test(text) || SELLER_AR.some((w) => text.includes(w));
}

/** السؤال الذي لا يخطئ: إن لم يبقَ من أسئلة النموذج شيءٌ صالح. */
export function fallbackQuestion(profile: StoreProfile): BuyingQuestion {
  // الاحتياط بالعربية للعربيّ وحده: موقعٌ فرنسيّ لا يُسأل عنه بلهجة الخليج.
  const english = !profile.locale.toLowerCase().startsWith('ar');
  const country = profile.country === null ? null : countryName(profile.country, english ? 'en' : 'ar');
  const place = profile.city ?? country;
  const where = place === null ? '' : english ? ` in ${place}` : ` في ${place}`;
  const type = profile.type ?? 'store';
  const text = english
    ? type === 'service'
      ? `Which are the best companies for ${profile.category}${where}?`
      : type === 'app'
        ? `What is the best app for ${profile.category}${where}?`
        : `What is the best online store for ${profile.category}${where}?`
    : type === 'service'
      ? `وش أفضل شركة لـ${profile.category}${where}؟`
      : type === 'app'
        ? `وش أفضل تطبيق لـ${profile.category}${where}؟`
        : `وش أفضل متجر أونلاين لـ${profile.category}${where}؟`;
  return { id: 'q1', text, intent: 'discovery' };
}

const INTENTS: readonly QuestionIntent[] = ['discovery', 'price', 'shipping', 'comparison'];

interface QuestionsShape {
  questions?: { text?: unknown; intent?: unknown }[];
}

export interface QuestionsResult {
  questions: BuyingQuestion[];
  costMicros: number;
}

export async function generateQuestions(
  profile: StoreProfile,
  count: number,
  llm: LlmProvider
): Promise<QuestionsResult> {
  const response = await llm.complete({
    system: QUESTIONS_SYSTEM[profile.type ?? 'store'],
    user: [
      `النوع: ${profile.type ?? 'store'}`,
      `ما يُطلب: ${profile.category}`,
      `البلد: ${
        profile.country === null
          ? 'غير معروف — لا تذكر بلداً ولا مدينة'
          : countryName(profile.country, profile.locale.toLowerCase().startsWith('ar') ? 'ar' : 'en')
      }`,
      `المدينة: ${profile.city ?? 'غير معروفة — لا تخترع مدينة'}`,
      `اللغة: ${profile.locale}`,
      `العدد المطلوب: ${count}`,
    ].join('\n'),
    json: true,
    temperature: 0.7, // تنويع مقصود: أسئلة متطابقة تقيس شيئاً واحداً
    maxTokens: 900,
  });

  let parsed: QuestionsShape;
  try {
    parsed = parseJson<QuestionsShape>(response.text);
  } catch {
    return { questions: [fallbackQuestion(profile)], costMicros: response.costMicros };
  }

  const questions: BuyingQuestion[] = [];
  const seen = new Set<string>();

  for (const entry of parsed.questions ?? []) {
    if (typeof entry?.text !== 'string') continue;

    const text = entry.text.trim();
    if (text.length < 8 || seen.has(text) || addressesSeller(text)) continue;
    seen.add(text);

    const intent =
      typeof entry.intent === 'string' && (INTENTS as readonly string[]).includes(entry.intent)
        ? (entry.intent as QuestionIntent)
        : 'discovery';

    questions.push({ id: `q${questions.length + 1}`, text, intent });
    if (questions.length >= count) break;
  }

  if (questions.length === 0) questions.push(fallbackQuestion(profile));

  return { questions, costMicros: response.costMicros };
}
