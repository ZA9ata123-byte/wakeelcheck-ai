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
import { INTENTS } from './intents';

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
export type SitePage = { ar: string; en: string | null; priority: number; updated: string };

export const PAGES: readonly SitePage[] = [
  { ar: '/', en: '/en', priority: 1, updated: '2026-12-22' },
  ...LANDINGS.map((l) => ({ ar: l.path, en: null, priority: 0.9, updated: l.updated })),
  // صفحة خطة الإصلاح (20 ديسمبر 2026) — بالعربية وحدها.
  { ar: '/fix', en: null, priority: 0.8, updated: '2026-12-20' },
  ...INTENTS.map((p) => ({ ar: p.path, en: null, priority: 0.9, updated: p.updated })),
  { ar: '/tools', en: '/en/tools', priority: 0.9, updated: '2026-12-21' },
  { ar: '/tools/ai-crawlers', en: '/en/tools/ai-crawlers', priority: 0.9, updated: '2026-12-21' },
  { ar: '/tools/llms-txt', en: '/en/tools/llms-txt', priority: 0.9, updated: '2026-12-21' },
  { ar: '/tools/robots-txt-generator', en: '/en/tools/robots-txt-generator', priority: 0.9, updated: '2026-12-21' },
  { ar: '/guides', en: '/en/guides', priority: 0.8, updated: GUIDES.map((g) => g.updated).sort().at(-1) ?? '2026-11-11' },
  ...GUIDES.map((g) => ({ ar: guidePath(g.slug, 'ar'), en: guidePath(g.slug, 'en'), priority: 0.8, updated: g.updated })),
  { ar: '/about', en: '/en/about', priority: 0.5, updated: '2026-11-28' },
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
export function alternatesFor(page: { ar: string; en: string | null }, lang: Lang): { canonical: string; languages: Record<string, string> } {
  if (page.en === null) return { canonical: abs(page.ar), languages: { ar: abs(page.ar), 'x-default': abs(page.ar) } };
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
    const en = page.en;
    if (en === null) {
      return [{ url: abs(page.ar), lastModified, changeFrequency: 'weekly' as const, priority: page.priority, alternates: { languages: { ar: abs(page.ar) } } }];
    }
    return (['ar', 'en'] as const).map((lang) => ({
      url: abs(lang === 'ar' ? page.ar : en),
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: page.priority,
      alternates: { languages: { ar: abs(page.ar), en: abs(en) } },
    }));
  });
}

const DESCRIPTION: Record<Lang, string> = {
  // جملة التموقع نفسها (20 ديسمبر 2026) — lib/positioning.ts.
  ar: POSITIONING_TEXT.ar,
  // «AI search visibility»: 480 شهرياً، +82% (DataForSEO، 7 ديسمبر) — تقرير 14 ديسمبر.
  en: 'Track your AI search visibility: the exact answer ChatGPT and Google AI Mode give your customers, who they name instead of you, and the fix. Free scan.',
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
export function landingJsonLd(landing: Pick<Landing, 'path' | 'title' | 'description' | 'published' | 'updated' | 'h1' | 'faq'>) {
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
        inLanguage: 'ar',
        datePublished: landing.published,
        dateModified: landing.updated,
        isPartOf: { '@id': `${SITE}/#site` },
        about: { '@type': 'SoftwareApplication', name: 'AITCHEK', url: SITE },
        publisher: { '@id': `${SITE}/#org` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: 'ar',
        mainEntity: landing.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE },
          { '@type': 'ListItem', position: 2, name: landing.h1, item: url },
        ],
      },
    ],
  };
}
