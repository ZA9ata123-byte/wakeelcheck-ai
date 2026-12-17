/**
 * صفحة منصّة (سلة، زد): الجواب والفحص أولاً، ثم ما نفحصه، ومثالٌ حقيقي بلا اسم،
 * والإصلاح من داخل لوحة المنصّة، وأسئلةٌ شائعة — وكلّها في HTML الخادم.
 * JavaScript الوحيد نموذج الفحص، وبدونه يعمل نموذجاً عادياً.
 */

import { SiteFooter, SiteHeader } from '@/components/Chrome';
import ScanHandoff from '@/components/ScanHandoff';
import { POSITIONING, type Landing } from '@/lib/landings';
import { landingJsonLd } from '@/lib/seo';
import { FOUNDER } from '@/lib/about-copy';

export default function PlatformLanding({ landing }: { landing: Landing }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(landingJsonLd(landing)).replace(/</g, '\\u003c') }} />
      <SiteHeader lang="ar" other="/en" />
      <main id="main" className="container legal-page guide-page landing-page">
        <span className="eyebrow">AITCHEK · {landing.platform === 'salla' ? 'Salla' : 'Zid'}</span>
        <h1>{landing.h1}</h1>
        <p className="landing-lead">{landing.lead}</p>
        <ScanHandoff cta="افحص متجري مجاناً" error="اكتب رابط متجرك، مثل yourstore.com" note="الفحص الأوّل مجاني وبلا تسجيل. قد يستغرق دقيقة." />
        <p className="guide-note landing-positioning">{POSITIONING}</p>

        <h2>{landing.checksTitle}</h2>
        <ul className="landing-checks">
          {landing.checks.map((c) => (
            <li key={c.label}>
              <strong>{c.label}:</strong> {c.text}
            </li>
          ))}
        </ul>

        <h2>{landing.example.title}</h2>
        {landing.example.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}

        <h2>{landing.fixesTitle}</h2>
        <ol>
          {landing.fixes.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ol>
        <p className="micro">{landing.fixesNote}</p>

        <h2>أسئلة شائعة</h2>
        <div className="landing-faq">
          {landing.faq.map((f) => (
            <section key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </section>
          ))}
        </div>

        <a className="button primary guide-cta" href="#landing-domain">
          افحص متجرك على {landing.name} مجاناً
        </a>

        <nav className="guide-related" aria-label="صفحات مرتبطة">
          <h2>اقرأ أيضاً</h2>
          <ul>
            {landing.related.map((r) => (
              <li key={r.href}>
                <a href={r.href}>{r.text}</a>
              </li>
            ))}
          </ul>
        </nav>

        <section className="guide-sources">
          <h2>المصادر</h2>
          <ol>
            {landing.sources.map((s) => (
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
          {' · '}آخر تحديث: <time dateTime={landing.updated}>{landing.updated}</time>
        </p>
      </main>
      <SiteFooter lang="ar" />
    </>
  );
}
