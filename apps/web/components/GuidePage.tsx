/**
 * دليلٌ واحد: الجواب أولاً، ثم الخطوات، ثم المصادر — وبيانات Article منظّمة.
 * بلا JavaScript: ما يقرؤه الزاحف هو ما يراه القارئ.
 */

import { SiteFooter, SiteHeader } from '@/components/Chrome';
import { SITE, breadcrumbJsonLd, guideAuthorJsonLd } from '@/lib/seo';
import { FOUNDER } from '@/lib/about-copy';
import { guideCta, guideImage, guidePath, relatedGuides, type Guide } from '@/lib/guides';

type Lang = 'ar' | 'en';

const T = {
  ar: { short: 'الجواب باختصار', sources: 'المصادر', by: 'بقلم', published: 'نُشر', updated: 'آخر تحديث', related: 'أدلّة مرتبطة', cta: 'افحص متجرك مجاناً', tool: 'افحص robots.txt لمتجرك مجاناً', guides: 'كلّ الأدلة' },
  en: { short: 'The short answer', sources: 'Sources', by: 'By', published: 'Published', updated: 'Last updated', related: 'Related guides', cta: 'Scan your store for free', tool: 'Check your store’s robots.txt for free', guides: 'All guides' },
} as const;

export function articleJsonLd(guide: Guide, lang: Lang) {
  const body = guide[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: body.title,
    description: body.description,
    inLanguage: lang,
    datePublished: guide.published,
    dateModified: guide.updated,
    mainEntityOfPage: `${SITE}${guidePath(guide.slug, lang)}`,
    author: guideAuthorJsonLd(lang),
    publisher: { '@type': 'Organization', name: 'AITCHEK', logo: { '@type': 'ImageObject', url: `${SITE}/brand/logo-512.png` } },
    image: `${SITE}${guideImage(guide, lang)}`,
    citation: guide.sources.map((s) => s.url),
  };
}

export default function GuidePage({ guide, lang }: { guide: Guide; lang: Lang }) {
  const body = guide[lang];
  const t = T[lang];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(guide, lang)).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(guide, lang)).replace(/</g, '\\u003c') }}
      />
      <SiteHeader lang={lang} other={guidePath(guide.slug, lang === 'ar' ? 'en' : 'ar')} />
      <main id="main" className="container legal-page guide-page">
        <a className="eyebrow" href={lang === 'ar' ? '/guides' : '/en/guides'}>
          {t.guides}
        </a>
        <h1>{body.title}</h1>
        <p className="micro">
          {t.by}{' '}
          <a href={lang === 'ar' ? '/about' : '/en/about'} rel="author">
            <bdi dir="ltr">{FOUNDER.name}</bdi>
          </a>
          {' · '}
          {t.published}: <time dateTime={guide.published}>{guide.published}</time>
          {guide.updated !== guide.published ? (
            <>
              {' · '}
              {t.updated}: <time dateTime={guide.updated}>{guide.updated}</time>
            </>
          ) : null}
        </p>
        {guide.image ? <img className="guide-cover" src={guide.image[lang]} alt={body.title} width={1200} height={630} /> : null}
        <section className="guide-answer" aria-label={t.short}>
          <h2>{t.short}</h2>
          <p>{body.answer}</p>
        </section>
        {body.blocks.map((b, i) =>
          b.kind === 'h2' ? (
            <h2 key={i}>{b.text}</h2>
          ) : b.kind === 'p' ? (
            <p key={i}>{b.text}</p>
          ) : b.kind === 'code' ? (
            <pre key={i}>
              <code>{b.text}</code>
            </pre>
          ) : b.kind === 'link' ? (
            <p key={i}>
              <a className="text-button" href={b.href}>
                {b.text}
              </a>
            </p>
          ) : b.kind === 'note' ? (
            <p key={i} className="guide-note">
              {b.text}
            </p>
          ) : b.kind === 'ol' ? (
            <ol key={i}>{b.items.map((x) => <li key={x}>{x}</li>)}</ol>
          ) : (
            <ul key={i}>{b.items.map((x) => <li key={x}>{x}</li>)}</ul>
          )
        )}
        <a className="button primary guide-cta" href={guideCta(guide, lang)}>
          {guide.cta === 'crawler-tool' ? t.tool : t.cta}
        </a>
        <nav className="guide-related" aria-label={t.related}>
          <h2>{t.related}</h2>
          <ul>
            {relatedGuides(guide.slug).map((r) => (
              <li key={r.slug}>
                <a href={guidePath(r.slug, lang)}>{r[lang].title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <section className="guide-sources">
          <h2>{t.sources}</h2>
          <ol>
            {guide.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="noopener" target="_blank" dir="ltr">
                  {s.label}
                </a>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}

export function GuidesIndex({ lang, guides }: { lang: Lang; guides: readonly Guide[] }) {
  const title = lang === 'ar' ? 'أدلة الظهور في إجابات الذكاء الاصطناعي' : 'Guides to appearing in AI answers';
  const sub =
    lang === 'ar'
      ? 'كيف يقرأ ChatGPT وGoogle وClaude متجرك، وكيف يذكرونه — بخطوات ومصادر رسمية.'
      : 'How ChatGPT, Google and Claude read your store, and how they come to name it — with steps and official sources.';
  return (
    <>
      <SiteHeader lang={lang} other={lang === 'ar' ? '/en/guides' : '/guides'} />
      <main id="main" className="container legal-page guide-page">
        <span className="eyebrow">AITCHEK</span>
        <h1>{title}</h1>
        <p>{sub}</p>
        <div className="guide-list">
          {guides.map((g) => (
            <a key={g.slug} className="guide-card" href={guidePath(g.slug, lang)}>
              <h2>{g[lang].title}</h2>
              <p>{g[lang].description}</p>
            </a>
          ))}
        </div>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
