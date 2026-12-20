/**
 * صفحة «تطبيق الإصلاحات»: ما تأخذه، وما نفعله، والأسئلة الشائعة، وزرّ الدفع.
 * كلّها في HTML الخادم — الأسئلة `<details>` تُفتح وتُغلق بلا JavaScript،
 * وFAQPage من النصّ نفسه.
 */

import { SiteFooter, SiteHeader } from '@/components/Chrome';
import { FIX_PLAN, fixFaqJsonLd } from '@/lib/fix-plan';
import { POSITIONING_TEXT } from '@/lib/positioning';

const PAY = '/api/billing/creem/checkout?plan=fix&locale=ar&go=1';

export default function FixPlanPage({ unavailable = false }: { unavailable?: boolean }) {
  const p = FIX_PLAN;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(fixFaqJsonLd()).replace(/</g, '\\u003c') }} />
      <SiteHeader lang="ar" other="/en" />
      <main id="main" className="container legal-page fix-page">
        <span className="eyebrow">AITCHEK · Fix Plan</span>
        <h1>{p.h1}</h1>
        <p className="landing-lead">{p.lead}</p>

        <div className="fix-price">
          <bdi className="fix-amount">{p.price}</bdi>
          <span className="micro">{p.priceNote}</span>
          <a className="button primary" href={PAY} rel="nofollow">
            {p.cta}
          </a>
        </div>
        {unavailable && (
          <p className="form-error" role="alert">
            الدفع غير متاح الآن. جرّب بعد قليل، أو راسلنا على support@aitchek.online.
          </p>
        )}

        <section className="fix-block" aria-labelledby="fix-get">
          <h2 id="fix-get">{p.getTitle}</h2>
          <ul className="fix-get">
            {p.get.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>

        <section className="fix-block" aria-labelledby="fix-steps">
          <h2 id="fix-steps">{p.stepsTitle}</h2>
          <ol className="fix-steps">
            {p.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>

        <section className="fix-block" aria-labelledby="fix-faq">
          <h2 id="fix-faq">{p.faqTitle}</h2>
          <div className="fix-faq">
            {p.faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="fix-cta">
          <a className="button primary" href={PAY} rel="nofollow">
            {p.cta}
          </a>
          <p className="micro">{p.ctaNote}</p>
        </div>

        <p className="guide-note landing-positioning">{POSITIONING_TEXT.ar}</p>
      </main>
      <SiteFooter lang="ar" />
    </>
  );
}
