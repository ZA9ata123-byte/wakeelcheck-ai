/**
 * الروابط الداخلية الثابتة — مصدرٌ واحد لتذييل الرئيسية (Studio) وتذييل باقي
 * الصفحات (Chrome)، فلا تنسى إحداهما صفحةً جديدة. اختبارٌ في seo.test يتحقّق أن
 * كل صفحة في خريطة الموقع مربوطة من هنا.
 *
 * لا يستورد lib/guides: Studio مكوّن عميل، والأدلة نصوص كبيرة.
 */
import { legalNav } from './legal-copy';

export type Lang = 'ar' | 'en';
export type SiteLink = { href: string; label: string };

/**
 * أقرب دليلين إلى الصفحة الأولى في Google (Search Console، لقطة الرئيس 21
 * ديسمبر 2026): appear-in-chatgpt بالعربية في الترتيب 13، وai-shopping-agents
 * بالإنجليزية في 11. يُربطان من الرئيسية والأدوات وأوّل «أدلّة مرتبطة».
 */
export const FEATURED_GUIDES = ['appear-in-chatgpt', 'ai-shopping-agents'] as const;

const L = (lang: Lang, ar: string, en: string) => (lang === 'ar' ? ar : en);
const P = (lang: Lang, path: string) => (lang === 'ar' ? path : `/en${path}`);

export function footerLinks(lang: Lang): SiteLink[] {
  const nav = legalNav[lang];
  return [
    { href: P(lang, '/guides'), label: L(lang, 'الأدلة', 'Guides') },
    { href: P(lang, '/tools'), label: L(lang, 'الأدوات المجانية', 'Free tools') },
    // صفحات بالعربية وحدها: جمهورها تجّار الخليج.
    { href: '/fix', label: L(lang, 'خطة الإصلاح: نصلحه لك', 'Fix Plan: we fix it for you (Arabic)') },
    { href: '/salla', label: L(lang, 'متاجر سلة في ChatGPT', 'Salla stores (Arabic)') },
    { href: '/zid', label: L(lang, 'متاجر زد في ChatGPT', 'Zid stores (Arabic)') },
    { href: P(lang, '/alternatives/peec-ai-otterly'), label: L(lang, 'بديل عربي لـ Peec AI وOtterly', 'Peec AI vs Otterly') },
    // بالإنجليزية وحدهما: سؤالان إنجليزيان (25 ديسمبر 2026).
    { href: '/en/alternatives/peec-ai', label: L(lang, 'بديل Peec AI (بالإنجليزية)', 'Peec AI alternative') },
    { href: '/en/alternatives/otterly', label: L(lang, 'بديل Otterly (بالإنجليزية)', 'Otterly alternative') },
    { href: P(lang, '/semrush-ai-visibility'), label: L(lang, 'Semrush وظهورك في ChatGPT', 'Semrush and AI visibility') },
    { href: P(lang, '/tools/ai-crawlers'), label: L(lang, 'فاحص زواحف الذكاء الاصطناعي', 'AI crawler checker') },
    { href: P(lang, '/tools/llms-txt'), label: L(lang, 'فاحص llms.txt', 'llms.txt checker') },
    { href: P(lang, '/tools/robots-txt-generator'), label: L(lang, 'مولّد robots.txt', 'robots.txt generator') },
    { href: P(lang, '/about'), label: L(lang, 'من نحن', 'About') },
    { href: P(lang, '/partners'), label: L(lang, 'الشركاء', 'Partners') },
    { href: P(lang, '/terms'), label: nav.terms },
    { href: P(lang, '/privacy'), label: nav.privacy },
    { href: P(lang, '/refund'), label: nav.refund },
  ];
}
