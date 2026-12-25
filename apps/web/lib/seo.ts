/**
 * ظهور الموقع نفسه — في Google وBing وإجابات الذكاء الاصطناعي.
 *
 * نبيع للتجّار «كن مقروءاً للوكلاء»، فأوّل متجرٍ يجتاز قواعدنا موقعنا:
 * robots.txt يرحّب بزواحف البحث المباشر بالاسم، وخريطة موقع بالصفحات
 * القابلة للفهرسة وحدها، ورابط canonical ولغات بديلة لكلّ صفحة، وبيانات
 * منظّمة بلا تقييمات — لا مراجعات حقيقية بعد، فلا نجوم.
 *
 * كلّ ما هنا بيانات خالصة، يُختبر بلا Next.
 */

import { GUIDES, guidePath, type Guide } from './guides';
import { FOUNDER } from './about-copy';
import { POSITIONING_TEXT } from './positioning';
import { LANDINGS, type Landing } from './landings';
import { INTENTS, type IntentPage } from './intents';
import { INTENTS_EN } from './intents-en';

export const SITE = 'https://aitchek.online';

export type Lang = 'ar' | 'en';

/**
 * حسابات AITCHEK الرسمية — في sameAs ليعرف Google والنماذج أنها الكيان نفسه.
 * روابط الحساب نفسه، بلا وسوم تتبّع ولا روابط مشاركة.
 */
export const SOCIAL: readonly { name: string; url: string }[] = [
  { name: 'X', url: 'https://x.com/aitchek4_' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/aitchek-ait-421a82452' },
  { name: 'Instagram', url: 'https://www.instagram.com/aitchek_' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@aitchek_vv' },
  { name: 'Reddit', url: 'https://www.reddit.com/user/aitchek' },
  { name: 'YouTube', url: 'https://www.youtube.com/@aitchekait' },
];

/**
 * صفحةٌ قابلة للفهرسة: مسارها العربيّ، والإنجليزيّ إن كان لها نظير (`null` لصفحةٍ
 * بالعربية وحدها، كصفحتَي سلة وزد)، وتاريخ آخر تعديلٍ حقيقيّ: Google يتجاهل
 * lastmod إن كان «الآن» دائماً.
 */
export type SitePage = { priority: number; updated: string } & ({ ar: string; en: string | null } | { ar: null; en: string });

/** صفحات النيّة: الإنجليزية نظيرة العربية حين تشير إليها، ووحدها حين لا نظير. */
const INTENT_PAGES: readonly SitePage[] = [
  ...INTENTS.map((p) => ({ ar: p.path, en: p.other, priority: 0.9, updated: p.updated })),
  ...INTENTS_EN.filter((p) => p.other === null).map((p) => ({ ar: null, en: p.path, priority: 0.9, updated: p.updated })),
];

export const PAGES: readonly SitePage[] = [
  { ar: '/', en: '/en', priority: 1, updated: '2026-12-25' },
  ...LANDINGS.map((l) => ({ ar: l.path, en: null, priority: 0.9, updated: l.updated })),
  // صفحة خطة الإصلاح (20 ديسمبر 2026) — بالعربية وحدها.
  { ar: '/fix', en: null, priority: 0.8, updated: '2026-12-20' },
  ...INTENT_PAGES,
  { ar: '/tools', en: '/en/tools', priority: 0.9, updated: '2026-12-21' },
  { ar: '/tools/ai-crawlers', en: '/en/tools/ai-crawlers', priority: 0.9, updated: '2026-12-21' },
  { ar: '/tools/llms-txt', en: '/en/tools/llms-txt', priority: 0.9, updated: '2026-12-21' },
  { ar: '/tools/robots-txt-generator', en: '/en/tools/robots-txt-generator', priority: 0.9, updated: '2026-12-21' },
  { ar: '/guides', en: '/en/guides', priority: 0.8, updated: GUIDES.map((g) => g.updated).sort().at(-1) ?? '2026-11-11' },
  ...GUIDES.map((g) => ({ ar: guidePath(g.slug, 'ar'), en: guidePath(g.slug, 'en'), priority: 0.8, updated: g.updated })),
  { ar: '/about', en: '/en/about', priority: 0.5, updated: '2026-12-25' },
  { ar: '/partners', en: '/en/partners', priority: 0.5, updated: '2026-11-28' },
  { ar: '/terms', en: '/en/terms', priority: 0.3, updated: '2026-11-28' },
  { ar: '/privacy', en: '/en/privacy', priority: 0.3, updated: '2026-12-23' },
  { ar: '/refund', en: '/en/refund', priority: 0.3, updated: '2026-12-22' },
];

const abs = (path: string): string => `${SITE}${path === '/' ? '' : path}` || SITE;

/**
 * canonical ولغات بديلة لصفحةٍ بمسارها في اللغتين. x-default إنجليزي: نستهدف
 * العالم، وزائرٌ بلغةٍ ليست عندنا (فرنسية، إسبانية…) يقرأ الإنجليزية أغلب الظنّ.
 * وصفحةٌ بالعربية وحدها: canonical لنفسها، ولا hreflang يشير إلى صفحةٍ غير موجودة.
 */
export function alternatesFor(page: { ar: string | null; en: string | null }, lang: Lang): { canonical: string; languages: Record<string, string> } {
  if (page.ar === null || page.en === null) {
    const only: Lang = page.ar === null ? 'en' : 'ar';
    const url = abs(page.ar ?? page.en ?? '/');
    return { canonical: url, languages: { [only]: url, 'x-default': url } };
  }
  return {
    canonical: abs(lang === 'ar' ? page.ar : page.en),
    languages: { ar: abs(page.ar), en: abs(page.en), 'x-default': abs(page.en) },
  };
}

/**
 * زواحف البحث المباشر تُذكر بالاسم مرحَّباً بها — هي ما يقرّر الظهور في
 * الإجابات. وزواحف التدريب لا تُمنع: لا ضرر في أن يعرفنا النموذج.
 */
export const WELCOMED_BOTS: readonly string[] = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Googlebot',
  'Bingbot',
  'PerplexityBot',
  'Claude-SearchBot',
  'Claude-User',
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
];

/** ما لا يُفهرس: واجهات البرمجة — لا محتوى فيها لقارئ. */
export const DISALLOWED: readonly string[] = ['/api/'];

export function robotsRules() {
  return {
    rules: [
      ...WELCOMED_BOTS.map((userAgent) => ({ userAgent, allow: '/', disallow: [...DISALLOWED] })),
      { userAgent: '*', allow: '/', disallow: [...DISALLOWED] },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}

export function sitemapEntries(now: Date) {
  return PAGES.flatMap((page) => {
    const lastModified = new Date(Math.min(Date.parse(`${page.updated}T00:00:00Z`), now.getTime()));
    const { ar, en } = page;
    if (ar === null || en === null) {
      const url = abs(ar ?? en ?? '/');
      const languages: Record<string, string> = ar === null ? { en: url } : { ar: url };
      return [{ url, lastModified, changeFrequency: 'weekly' as const, priority: page.priority, alternates: { languages } }];
    }
    return (['ar', 'en'] as const).map((lang) => ({
      url: abs(lang === 'ar' ? ar : en),
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: page.priority,
      alternates: { languages: { ar: abs(ar), en: abs(en) } as Record<string, string> },
    }));
  });
}

const DESCRIPTION: Record<Lang, string> = {
  // جملة التموقع نفسها (20 ديسمبر 2026) — lib/positioning.ts.
  ar: POSITIONING_TEXT.ar,
  // «AI search visibility»: 480 شهرياً، +82% (DataForSEO، 7 ديسمبر) — تقرير 14 ديسمبر.
  // «لأيّ موقع في العالم»: الإجابات الإنجليزية كانت تقدّمنا أداةً خليجية (قياس 25 ديسمبر).
  en: 'Track your AI search visibility: what ChatGPT and Google AI Mode tell your customers, and who they name instead. Any website, store or service, worldwide. Free scan.',
};

/**
 * Organization وWebSite وSoftwareApplication — بلا AggregateRating ولا
 * FAQ ولا HowTo: لا مراجعات حقيقية بعد، وGoogle قلّص الأخيرين.
 */
export function jsonLd(lang: Lang) {
  const url = abs(lang === 'ar' ? '/' : '/en');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE}/#org`,
        name: 'AITCHEK',
        alternateName: ['وكيل تشيك', 'WakeelCheck'],
        url: SITE,
        logo: `${SITE}/brand/logo-512.png`,
        email: 'support@aitchek.online',
        areaServed: lang === 'ar' ? 'العالم' : 'Worldwide',
        sameAs: SOCIAL.map((x) => x.url),
        founder: { '@type': 'Person', name: FOUNDER.name, url: `${SITE}${lang === 'ar' ? '/about' : '/en/about'}`, sameAs: [FOUNDER.x] },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#site`,
        url: SITE,
        name: lang === 'ar' ? 'وكيل تشيك' : 'AITCHEK',
        inLanguage: ['ar', 'en'],
        publisher: { '@id': `${SITE}/#org` },
      },
      {
        '@type': 'SoftwareApplication',
        name: 'AITCHEK',
        url,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: lang,
        description: DESCRIPTION[lang],
        publisher: { '@id': `${SITE}/#org` },
        offers: [
          { '@type': 'Offer', name: lang === 'ar' ? 'الفحص المجاني' : 'Free scan', price: '0', priceCurrency: 'USD' },
          {
            '@type': 'Offer',
            name: lang === 'ar' ? 'المتابعة كلّ 3 أيام' : 'Monitoring every 3 days',
            price: '39',
            priceCurrency: 'USD',
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              price: '39',
              priceCurrency: 'USD',
              billingDuration: 'P1M',
            },
          },
        ],
      },
    ],
  };
}

export const SEO_DESCRIPTION = DESCRIPTION;

/** مسار الدليل لـGoogle: الرئيسية ← الأدلة ← الدليل. */
/**
 * كاتب الأدلة: شخصٌ باسمه ورابط صفحته وحسابه، لا الشركة وحدها. محرّكات البحث
 * والإجابة تزن من كتب المحتوى (E-E-A-T)، والاسم منشورٌ في «من نحن» بإذنه.
 */
export function guideAuthorJsonLd(lang: Lang) {
  return {
    '@type': 'Person' as const,
    name: FOUNDER.name,
    url: `${SITE}${lang === 'ar' ? '/about' : '/en/about'}`,
    sameAs: [FOUNDER.x],
    jobTitle: lang === 'ar' ? 'مؤسّس AITCHEK' : 'Founder of AITCHEK',
    worksFor: { '@type': 'Organization' as const, name: 'AITCHEK', url: SITE },
  };
}

export function breadcrumbJsonLd(guide: Guide, lang: Lang) {
  const home = abs(lang === 'ar' ? '/' : '/en');
  const items = [
    { name: lang === 'ar' ? 'الرئيسية' : 'Home', item: home },
    { name: lang === 'ar' ? 'الأدلة' : 'Guides', item: abs(lang === 'ar' ? '/guides' : '/en/guides') },
    { name: guide[lang].title, item: abs(guidePath(guide.slug, lang)) },
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: x.item })),
  };
}

/**
 * صفحة منصّة (سلة، زد) أو صفحة نيّة (lib/intents): FAQPage بالأسئلة الظاهرة في الصفحة حرفاً — لا سؤال في
 * البيانات لا يراه القارئ — ومسارها من الرئيسية.
 */
export function landingJsonLd(landing: Pick<Landing, 'path' | 'title' | 'description' | 'published' | 'updated' | 'h1' | 'faq'>, lang: Lang = 'ar') {
  const url = abs(landing.path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: landing.title,
        description: landing.description,
        inLanguage: lang,
        datePublished: landing.published,
        dateModified: landing.updated,
        isPartOf: { '@id': `${SITE}/#site` },
        about: { '@type': 'SoftwareApplication', name: 'AITCHEK', url: SITE },
        publisher: { '@id': `${SITE}/#org` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: lang,
        mainEntity: landing.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: lang === 'ar' ? 'الرئيسية' : 'Home', item: abs(lang === 'ar' ? '/' : '/en') },
          { '@type': 'ListItem', position: 2, name: landing.h1, item: url },
        ],
      },
    ],
  };
}

/** وصف صفحة نيّة (بديل، مكمّل) بلغتها — للعربية والإنجليزية معاً. */
export function intentMetadata(page: IntentPage) {
  const images = [{ url: `/brand/og-${page.lang}.png`, width: 1200, height: 630 }];
  const pair = page.lang === 'ar' ? { ar: page.path, en: page.other } : { ar: page.other, en: page.path };
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: alternatesFor(pair, page.lang),
    openGraph: {
      type: 'website' as const,
      siteName: 'AITCHEK',
      locale: page.lang === 'ar' ? 'ar_AR' : 'en_US',
      title: page.title,
      description: page.description,
      url: `${SITE}${page.path}`,
      images,
    },
    twitter: { card: 'summary_large_image' as const, title: page.title, description: page.description, images: images.map((i) => i.url) },
  };
}
