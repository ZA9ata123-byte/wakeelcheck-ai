/**
 * صفحة نيّة شراء (بديل Peec/Otterly، ومكمّل Semrush): الجواب في الفقرة الأولى
 * ثم الفحص، وأقسامٌ قصيرة، وأسئلةٌ شائعة، ومصادر — كلّها في HTML الخادم.
 */

import { SiteFooter, SiteHeader } from '@/components/Chrome';
import ScanHandoff from '@/components/ScanHandoff';
import { POSITIONING_TEXT } from '@/lib/positioning';
import type { IntentPage } from '@/lib/intents';
import { landingJsonLd } from '@/lib/seo';
import { FOUNDER } from '@/lib/about-copy';

const T = {
  ar: { cta: 'افحص متجري مجاناً', error: 'اكتب رابط متجرك، مثل yourstore.com', note: 'الفحص الأوّل مجاني وبلا تسجيل. قد يستغرق دقيقة.', faq: 'أسئلة شائعة', again: 'افحص متجرك مجاناً', relatedLabel: 'صفحات مرتبطة', related: 'اقرأ أيضاً', sources: 'المصادر', by: 'كتبها', updated: 'آخر تحديث', about: '/about' },
  en: { cta: 'Scan my site free', error: 'Enter your website, such as yoursite.com', note: 'The first scan is free, with no signup. It can take a minute.', faq: 'Frequently asked questions', again: 'Scan your site for free', relatedLabel: 'Related pages', related: 'Read next', sources: 'Sources', by: 'Written by', updated: 'Last updated', about: '/en/about' },
} as const;

export default function IntentLanding({ page }: { page: IntentPage }) {
  const { lang } = page;
  const t = T[lang];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(landingJsonLd(page, lang)).replace(/</g, '\\u003c') }} />
      <SiteHeader lang={lang} other={page.other ?? (lang === 'ar' ? '/en' : '/')} />
      <main id="main" className="container legal-page guide-page landing-page">
        <span className="eyebrow">AITCHEK</span>
        <h1>{page.h1}</h1>
        <p className="landing-lead">{page.lead}</p>
        <ScanHandoff lang={lang} cta={t.cta} error={t.error} note={t.note} />
        <p className="guide-note landing-positioning">{POSITIONING_TEXT[lang]}</p>

        {page.sections.map((s) => (
          <section key={s.h2}>
            <h2>{s.h2}</h2>
            <ul className="landing-checks">
              {s.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}

        <h2>{t.faq}</h2>
        <div className="landing-faq">
          {page.faq.map((f) => (
            <section key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </section>
          ))}
        </div>

        <a className="button primary guide-cta" href="#landing-domain">
          {t.again}
        </a>

        <nav className="guide-related" aria-label={t.relatedLabel}>
          <h2>{t.related}</h2>
          <ul>
            {page.related.map((r) => (
              <li key={r.href}>
                <a href={r.href}>{r.text}</a>
              </li>
            ))}
          </ul>
        </nav>

        <section className="guide-sources">
          <h2>{t.sources}</h2>
          <ol>
            {page.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="noopener" target="_blank">
                  {s.label}
                </a>
              </li>
            ))}
          </ol>
        </section>
        <p className="micro">
          {t.by}{' '}
          <a href={t.about} rel="author">
            <bdi dir="ltr">{FOUNDER.name}</bdi>
          </a>
          {' · '}{t.updated}: <time dateTime={page.updated}>{page.updated}</time>
        </p>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
