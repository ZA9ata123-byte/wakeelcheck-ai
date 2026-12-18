/**
 * الشريط والتذييل للصفحات الثابتة (الأدلة والصفحات القانونية) — بأصناف
 * الحزمة نفسها، وبلا JavaScript.
 */

import { SUPPORT_EMAIL, legalNav } from '@/lib/legal-copy';
import { CREEM_PORTAL } from '@/lib/creem-public';
import { GUIDES, guidePath } from '@/lib/guides';

type Lang = 'ar' | 'en';

const NAV = {
  ar: { guides: 'الأدلة', home: 'افحص متجرك', tool: 'الأدوات المجانية' },
  en: { guides: 'Guides', home: 'Scan my store', tool: 'Free tools' },
} as const;

export const homeOf = (lang: Lang): string => (lang === 'ar' ? '/' : '/en');
export const guidesOf = (lang: Lang): string => (lang === 'ar' ? '/guides' : '/en/guides');
const legalOf = (lang: Lang, k: string): string => (lang === 'ar' ? `/${k}` : `/en/${k}`);

export function SiteHeader({ lang, other }: { lang: Lang; other: string }) {
  return (
    <header className="header">
      <div className="container header-inner">
        <a className="brand" href={homeOf(lang)} aria-label={NAV[lang].home}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark.svg" width={40} height={40} alt="" />
          <span>
            {lang === 'ar' ? (
              <>
                <span className="brand-ar">وكيل تشيك</span>
                <span className="brand-small">AITCHEK</span>
              </>
            ) : (
              <span className="brand-name">AITCHEK</span>
            )}
          </span>
        </a>
        <nav className="nav" aria-label={NAV[lang].guides}>
          <a href={guidesOf(lang)}>{NAV[lang].guides}</a>
          <a href={lang === 'ar' ? '/tools' : '/en/tools'}>{NAV[lang].tool}</a>
          <a href={homeOf(lang)}>{NAV[lang].home}</a>
        </nav>
        <div className="header-tools">
          <a className="lang-switch" href={other} hrefLang={lang === 'ar' ? 'en' : 'ar'}>
            {lang === 'ar' ? 'EN' : 'AR'}
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ lang }: { lang: Lang }) {
  const nav = legalNav[lang];
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <span className="eyebrow">AITCHEK</span>
          <nav className="footer-links" aria-label={nav.terms}>
            <a href={guidesOf(lang)}>{NAV[lang].guides}</a>
            <a href={lang === 'ar' ? '/tools' : '/en/tools'}>{NAV[lang].tool}</a>
            {/* صفحتا المنصّتين بالعربية وحدها: جمهورهما تجّار الخليج. */}
            <a href="/salla">{lang === 'ar' ? 'متاجر سلة في ChatGPT' : 'Salla stores (Arabic)'}</a>
            <a href="/zid">{lang === 'ar' ? 'متاجر زد في ChatGPT' : 'Zid stores (Arabic)'}</a>
            <a href="/alternatives/peec-ai-otterly">{lang === 'ar' ? 'بديل عربي لـ Peec AI وOtterly' : 'Peec AI and Otterly alternative (Arabic)'}</a>
            <a href="/semrush-ai-visibility">{lang === 'ar' ? 'Semrush وظهورك في ChatGPT' : 'Semrush and ChatGPT visibility (Arabic)'}</a>
            <a href={lang === 'ar' ? '/tools/llms-txt' : '/en/tools/llms-txt'}>{lang === 'ar' ? 'فاحص llms.txt' : 'llms.txt checker'}</a>
            <a href={lang === 'ar' ? '/tools/robots-txt-generator' : '/en/tools/robots-txt-generator'}>{lang === 'ar' ? 'مولّد robots.txt' : 'robots.txt generator'}</a>
            <a href={lang === 'ar' ? '/about' : '/en/about'}>{lang === 'ar' ? 'من نحن' : 'About'}</a>
            <a href={lang === 'ar' ? '/partners' : '/en/partners'}>{lang === 'ar' ? 'الشركاء' : 'Partners'}</a>
            {(['terms', 'privacy', 'refund'] as const).map((k) => (
              <a key={k} href={legalOf(lang, k)}>
                {nav[k]}
              </a>
            ))}
            <a href={CREEM_PORTAL} rel="noopener">{nav.manage}</a>
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </nav>
          <GuideLinks lang={lang} />
        </div>
      </div>
    </footer>
  );
}

/**
 * كلّ دليلٍ برابطه في تذييل كلّ صفحة. Google وجد أغلب الأدلة ولم يزحف إليها
 * («Discovered – currently not indexed»): كانت على بُعد نقرتين من كلّ صفحة، عبر
 * فهرس الأدلة وحده. رابطٌ من كلّ صفحة يقول إنها مهمّة.
 */
export function GuideLinks({ lang, guides = GUIDES.map((g) => ({ href: guidePath(g.slug, lang), title: g[lang].title })) }: { lang: Lang; guides?: readonly { href: string; title: string }[] }) {
  return (
    <nav className="footer-links footer-guides" aria-label={NAV[lang].guides}>
      {guides.map((g) => (
        <a key={g.href} href={g.href}>
          {g.title}
        </a>
      ))}
    </nav>
  );
}
