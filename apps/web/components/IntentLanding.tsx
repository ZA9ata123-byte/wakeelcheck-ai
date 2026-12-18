/**
 * صفحة نيّة شراء (بديل Peec/Otterly، ومكمّل Semrush): الجواب في الفقرة الأولى
 * ثم الفحص، وأقسامٌ قصيرة، وأسئلةٌ شائعة، ومصادر — كلّها في HTML الخادم.
 */

import { SiteFooter, SiteHeader } from '@/components/Chrome';
import ScanHandoff from '@/components/ScanHandoff';
import { POSITIONING } from '@/lib/landings';
import type { IntentPage } from '@/lib/intents';
import { landingJsonLd } from '@/lib/seo';
import { FOUNDER } from '@/lib/about-copy';

export default function IntentLanding({ page }: { page: IntentPage }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(landingJsonLd(page)).replace(/</g, '\\u003c') }} />
      <SiteHeader lang="ar" other="/en" />
      <main id="main" className="container legal-page guide-page landing-page">
        <span className="eyebrow">AITCHEK</span>
        <h1>{page.h1}</h1>
        <p className="landing-lead">{page.lead}</p>
        <ScanHandoff cta="افحص متجري مجاناً" error="اكتب رابط متجرك، مثل yourstore.com" note="الفحص الأوّل مجاني وبلا تسجيل. قد يستغرق دقيقة." />
        <p className="guide-note landing-positioning">{POSITIONING}</p>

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

        <h2>أسئلة شائعة</h2>
        <div className="landing-faq">
          {page.faq.map((f) => (
            <section key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </section>
          ))}
        </div>

        <a className="button primary guide-cta" href="#landing-domain">
          افحص متجرك مجاناً
        </a>

        <nav className="guide-related" aria-label="صفحات مرتبطة">
          <h2>اقرأ أيضاً</h2>
          <ul>
            {page.related.map((r) => (
              <li key={r.href}>
                <a href={r.href}>{r.text}</a>
              </li>
            ))}
          </ul>
        </nav>

        <section className="guide-sources">
          <h2>المصادر</h2>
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
          كتبها{' '}
          <a href="/about" rel="author">
            <bdi dir="ltr">{FOUNDER.name}</bdi>
          </a>
          {' · '}آخر تحديث: <time dateTime={page.updated}>{page.updated}</time>
        </p>
      </main>
      <SiteFooter lang="ar" />
    </>
  );
}
