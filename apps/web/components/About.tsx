/**
 * «من نحن» — بلا JavaScript، وبيانات AboutPage تشير إلى كيان المنظّمة نفسه.
 */

import { SUPPORT_EMAIL } from '@/lib/legal-copy';
import { ABOUT } from '@/lib/about-copy';
import { SITE, SOCIAL } from '@/lib/seo';
import { SiteFooter, SiteHeader } from '@/components/Chrome';

export function aboutJsonLd(lang: 'ar' | 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    url: `${SITE}${lang === 'ar' ? '/about' : '/en/about'}`,
    name: ABOUT[lang].title,
    inLanguage: lang,
    about: { '@id': `${SITE}/#org` },
  };
}

export default function About({ lang }: { lang: 'ar' | 'en' }) {
  const c = ABOUT[lang];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd(lang)).replace(/</g, '\\u003c') }} />
      <SiteHeader lang={lang} other={lang === 'ar' ? '/en/about' : '/about'} />
      <main id="main" className="container legal-page">
        <span className="eyebrow">AITCHEK</span>
        <h1>{c.title}</h1>
        <p>{c.lead}</p>
        {c.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.p.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
        <p>
          {c.contact}: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </p>
        <p className="social-links">
          {SOCIAL.map((x) => (
            <a key={x.name} href={x.url} rel="me noopener" target="_blank">
              {x.name}
            </a>
          ))}
        </p>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
