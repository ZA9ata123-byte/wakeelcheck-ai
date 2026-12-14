import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, SITE, alternatesFor, jsonLd, robotsRules, sitemapEntries } from '../lib/seo';

/**
 * موقعنا أوّل من يجتاز قواعدنا: زواحف البحث المباشر مرحَّبٌ بها بالاسم،
 * والخريطة بالصفحات القابلة للفهرسة وحدها، ولا نجوم بلا مراجعات.
 */

test('زواحف البحث المباشر مرحَّبٌ بها بالاسم، ولا يُحظر منها شيء', () => {
  const { rules, sitemap } = robotsRules();
  for (const bot of ['OAI-SearchBot', 'Googlebot', 'Bingbot', 'PerplexityBot', 'Claude-SearchBot']) {
    const r = rules.find((x) => x.userAgent === bot);
    assert.ok(r, bot);
    assert.equal(r.allow, '/');
    assert.ok(!r.disallow.includes('/'), `${bot} is not blocked`);
  }
  assert.equal(sitemap, `${SITE}/sitemap.xml`);
});

test('واجهات البرمجة خارج الفهرسة، والصفحات داخلها', () => {
  const star = robotsRules().rules.find((r) => r.userAgent === '*');
  assert.deepEqual(star?.disallow, ['/api/']);
});

test('الخريطة: كلّ صفحة بلغتيها، بلا /api ولا تكرار', () => {
  const urls = sitemapEntries(new Date('2026-11-11T00:00:00Z')).map((e) => e.url);
  assert.equal(urls.length, PAGES.length * 2);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.includes(SITE));
  assert.ok(urls.includes(`${SITE}/en`));
  assert.ok(urls.every((u) => u.startsWith(SITE) && !u.includes('/api')));
});

test('canonical لكلّ لغة، والعربية افتراضية', () => {
  const ar = alternatesFor({ ar: '/terms', en: '/en/terms' }, 'ar');
  const en = alternatesFor({ ar: '/terms', en: '/en/terms' }, 'en');
  assert.equal(ar.canonical, `${SITE}/terms`);
  assert.equal(en.canonical, `${SITE}/en/terms`);
  assert.equal(en.languages['x-default'], `${SITE}/en/terms`);
});

test('البيانات المنظّمة: السعر الحقيقي، ولا تقييمات ولا FAQ ولا HowTo', () => {
  const text = JSON.stringify(jsonLd('ar'));
  assert.match(text, /"price":"39"/);
  assert.doesNotMatch(text, /AggregateRating|Review|FAQPage|HowTo/);
});

test('الأدلة في الخريطة بلغتيها، وكلّ دليلٍ بجوابٍ ومصادر', async () => {
  const { GUIDES, guidePath } = await import('../lib/guides');
  const urls = sitemapEntries(new Date()).map((e) => e.url);
  for (const g of GUIDES) {
    assert.ok(urls.includes(`${SITE}${guidePath(g.slug, 'ar')}`), g.slug);
    assert.ok(urls.includes(`${SITE}${guidePath(g.slug, 'en')}`), g.slug);
    for (const lang of ['ar', 'en'] as const) {
      assert.ok(g[lang].answer.length > 80, 'الجواب في أوّل الصفحة');
      assert.ok(g[lang].answer.split(/\s+/).length <= 90, 'جوابٌ يُقتبس، لا مقالة');
    }
    assert.ok(g.sources.length > 0 && g.sources.every((s) => s.url.startsWith('https://')));
  }
});

test('دليل OAI-SearchBot: عنوانه يطابق ما يبحث عنه الناس، ويقود إلى الفاحص المجاني', async () => {
  const { guideBySlug, guideCta } = await import('../lib/guides');
  const g = guideBySlug('what-is-oai-searchbot');
  assert.ok(g, 'الدليل موجود');
  // Search Console: «what is oai searchbot» و«oai-searchbot» — العنوان يقول ذلك حرفياً.
  assert.match(g.en.title, /^What is OAI-SearchBot\?/);
  assert.match(g.ar.title, /OAI-SearchBot/);
  // الفرق عن GPTBot هو جوهر الجواب.
  for (const lang of ['ar', 'en'] as const) assert.match(g[lang].answer, /GPTBot/);
  assert.equal(guideCta(g, 'ar'), '/tools/ai-crawlers');
  assert.equal(guideCta(g, 'en'), '/en/tools/ai-crawlers');
});

test('الدليل بلا وجهةٍ محدّدة يقود إلى الفحص في الرئيسية', async () => {
  const { guideBySlug, guideCta } = await import('../lib/guides');
  const g = guideBySlug('appear-in-chatgpt');
  assert.ok(g);
  assert.equal(guideCta(g, 'ar'), '/');
  assert.equal(guideCta(g, 'en'), '/en');
});

test('صفحة لكلّ زاحف يُبحث عنه: العنوان هو السؤال، والجواب يقول بحثٌ أم تدريب', async () => {
  const { guideBySlug, guideCta } = await import('../lib/guides');
  const cases = [
    ['what-is-gptbot', 'GPTBot'],
    ['what-is-claudebot', 'ClaudeBot'],
    ['what-is-perplexitybot', 'PerplexityBot'],
    ['what-is-google-extended', 'Google-Extended'],
    ['what-is-chatgpt-user', 'ChatGPT-User'],
  ] as const;
  for (const [slug, bot] of cases) {
    const g = guideBySlug(slug);
    assert.ok(g, slug);
    assert.ok(g.en.title.startsWith(`What is ${bot}?`), slug);
    assert.ok(g.ar.title.includes(bot), slug);
    for (const lang of ['ar', 'en'] as const) {
      assert.match(g[lang].answer, lang === 'ar' ? /بحث|تدريب/ : /search|train/i, `${slug} ${lang}`);
    }
    assert.equal(guideCta(g, 'en'), '/en/tools/ai-crawlers');
    assert.ok(g.sources.length > 0);
  }
});

test('اسمٌ واحد للكيان: AITCHEK، والأسماء الأخرى بدائل', () => {
  for (const lang of ['ar', 'en'] as const) {
    const org = (jsonLd(lang)['@graph'] as { '@type': string; name?: string; alternateName?: string[] }[]).find((n) => n['@type'] === 'Organization');
    assert.equal(org?.name, 'AITCHEK');
    assert.ok(org?.alternateName?.includes('وكيل تشيك'));
  }
});

test('دليل GEO: الاسم الذي يُبحث عنه في العنوان، والجواب يعرّفه في أوّل فقرة', async () => {
  const { guideBySlug, guideCta } = await import('../lib/guides');
  const g = guideBySlug('generative-engine-optimization');
  assert.ok(g);
  assert.match(g.en.title, /Generative Engine Optimization/);
  assert.match(g.en.title, /GEO/);
  assert.match(g.ar.title, /GEO/);
  for (const lang of ['ar', 'en'] as const) assert.match(g[lang].answer, /ChatGPT/);
  assert.equal(guideCta(g, 'en'), '/en', 'يقود إلى الفحص: هو قياس GEO');
  assert.ok(g.sources.some((s) => s.url.includes('arxiv.org')), 'مصدر المصطلح');
});

test('llms.txt: اسمٌ واحد، ووصف، وكلّ دليلٍ وأداةٍ برابطه المطلق', async () => {
  const { llmsTxt } = await import('../lib/llms');
  const { GUIDES, guidePath } = await import('../lib/guides');
  const text = llmsTxt();
  assert.ok(text.startsWith('# AITCHEK\n'), 'عنوانٌ واحد في أوّل سطر');
  assert.match(text, /^> /m, 'ملخّص');
  for (const g of GUIDES) assert.ok(text.includes(`${SITE}${guidePath(g.slug, 'en')}`), g.slug);
  assert.ok(text.includes(`${SITE}/en/tools/ai-crawlers`));
  assert.doesNotMatch(text, /WakeelCheck|Lemon Squeezy|days free/, 'لا اسمٌ قديم ولا منصّة مغلقة ولا تجربة مجانية انتهت');
  assert.match(text, /\$1 \(monthly\)/, 'السعر كما في صفحة الأسعار');
});

test('صفحة المقارنة: أسماء المنافسين في العنوان، ومصادرها صفحات أسعارهم، وتاريخٌ لأنّ الأسعار تتغيّر', async () => {
  const { guideBySlug } = await import('../lib/guides');
  const g = guideBySlug('ai-visibility-tools-compared');
  assert.ok(g);
  // «geo tools» 1,000 بحث شهرياً (+166%) و«aeo tools» 480 — الصنف قبل الأسماء.
  assert.match(g.en.title, /GEO tools/);
  assert.match(g.ar.title, /GEO/);
  for (const name of ['Profound', 'Peec AI', 'Otterly']) {
    assert.ok(g.en.title.includes(name), name);
    assert.ok(g.ar.title.includes(name), name);
  }
  for (const host of ['tryprofound.com', 'peec.ai', 'otterly.ai']) {
    assert.ok(g.sources.some((s) => s.url.includes(host)), host);
  }
  for (const lang of ['ar', 'en'] as const) {
    const all = JSON.stringify(g[lang]);
    assert.match(all, /2026/, 'تاريخ الأسعار');
    // الصدق: نقول ما ينقصنا، لا ما نتفوّق فيه وحده.
    assert.match(all, lang === 'ar' ? /أقلّ|لا نقدّم/ : /fewer|do not offer/);
  }
});

test('أدلّةٌ مرتبطة: ثلاثة غير الدليل نفسه، ومن مجموعته أولاً', async () => {
  const { GUIDES, relatedGuides } = await import('../lib/guides');
  for (const g of GUIDES) {
    const rel = relatedGuides(g.slug);
    assert.equal(rel.length, 3, g.slug);
    assert.ok(rel.every((r) => r.slug !== g.slug));
    assert.equal(new Set(rel.map((r) => r.slug)).size, 3);
  }
  const rel = relatedGuides('what-is-gptbot');
  assert.equal(rel[0]?.cta, 'crawler-tool', 'دليل زاحف يقترح زواحف أخرى أولاً');
});

test('مسار الصفحة (BreadcrumbList): الرئيسية ← الأدلة ← الدليل، بروابط مطلقة بلغته', async () => {
  const { breadcrumbJsonLd } = await import('../lib/seo');
  const { guideBySlug } = await import('../lib/guides');
  const g = guideBySlug('what-is-gptbot');
  assert.ok(g);
  const ld = breadcrumbJsonLd(g, 'en');
  assert.equal(ld['@type'], 'BreadcrumbList');
  assert.deepEqual(
    ld.itemListElement.map((i) => i.item),
    [`${SITE}/en`, `${SITE}/en/guides`, `${SITE}/en/guides/what-is-gptbot`]
  );
  assert.deepEqual(ld.itemListElement.map((i) => i.position), [1, 2, 3]);
});

test('دليل Google AI Mode وAI Overviews: الاسمان في العنوان، والمصدر توثيق Google', async () => {
  const { guideBySlug } = await import('../lib/guides');
  const g = guideBySlug('google-ai-mode-and-ai-overviews');
  assert.ok(g);
  for (const lang of ['ar', 'en'] as const) {
    assert.match(g[lang].title, /AI Mode/);
    assert.match(g[lang].title, /AI Overviews/);
    assert.match(g[lang].answer, /Googlebot/);
  }
  const official = ['https://developers.google.com/', 'https://blog.google/', 'https://support.google.com/'];
  assert.ok(g.sources.every((s) => official.some((host) => s.url.startsWith(host))));
});

test('صفحة «من نحن» في الخريطة بلغتيها', () => {
  const urls = sitemapEntries(new Date()).map((e) => e.url);
  assert.ok(urls.includes(`${SITE}/about`));
  assert.ok(urls.includes(`${SITE}/en/about`));
});

test('صفحات المنصّات: اسم المنصّة في العنوان، ومصدرها الرسمي، وتقود إلى الفحص', async () => {
  const { guideBySlug, guideCta } = await import('../lib/guides');
  const cases = [
    ['shopify-ai-visibility', 'Shopify', 'Shopify', ['shopify.dev', 'shopify.com']],
    ['salla-ai-visibility', 'سلة', 'Salla', ['help.salla.sa']],
  ] as const;
  for (const [slug, ar, en, hosts] of cases) {
    const g = guideBySlug(slug);
    assert.ok(g, slug);
    assert.ok(g.ar.title.includes(ar), slug);
    assert.ok(g.en.title.includes(en), slug);
    for (const h of hosts) assert.ok(g.sources.some((s) => s.url.includes(h)), `${slug} ${h}`);
    assert.equal(guideCta(g, 'ar'), '/');
  }
});

test('الخريطة: تاريخ التعديل الحقيقي لكلّ صفحة لا «الآن» — وإلا تجاهله Google', async () => {
  const { GUIDES, guidePath } = await import('../lib/guides');
  const later = new Date('2030-01-01T00:00:00Z');
  const entries = sitemapEntries(later);
  for (const g of GUIDES) {
    const e = entries.find((x) => x.url === `${SITE}${guidePath(g.slug, 'en')}`);
    assert.equal(new Date(e?.lastModified ?? 0).toISOString().slice(0, 10), g.updated, g.slug);
  }
  assert.ok(entries.every((e) => new Date(e.lastModified).getTime() < later.getTime()), 'لا صفحة بتاريخ اليوم');
});

test('دليل التجارة بالوكلاء: البروتوكولات الثلاثة بأسمائها، وكلٌّ بمصدر صاحبه', async () => {
  const { guideBySlug } = await import('../lib/guides');
  const g = guideBySlug('agentic-commerce');
  assert.ok(g);
  assert.match(g.en.title, /agentic commerce/i);
  for (const lang of ['ar', 'en'] as const) {
    const all = JSON.stringify(g[lang]);
    for (const p of ['ACP', 'UCP', 'AP2']) assert.ok(all.includes(p), `${lang} ${p}`);
  }
  for (const host of ['openai.com', 'stripe.com', 'developers.google.com', 'cloud.google.com']) {
    assert.ok(g.sources.some((s) => s.url.includes(host)), host);
  }
});

test('دليل AI SEO: يفرّق بين المعنيين، ويقول ما يجب أن تقيسه الأداة — ويربط بدليل GEO لا يكرّره', async () => {
  const { guideBySlug } = await import('../lib/guides');
  const g = guideBySlug('ai-seo');
  assert.ok(g);
  assert.match(g.en.title, /AI SEO/);
  assert.match(g.ar.title, /AI SEO/);
  for (const lang of ['ar', 'en'] as const) {
    const all = JSON.stringify(g[lang]);
    assert.match(all, /GEO/);
    assert.ok(g[lang].blocks.some((b) => b.kind === 'link' && b.href.endsWith('/guides/generative-engine-optimization')), 'رابطٌ إلى دليل GEO');
  }
});

test('الكيان مربوطٌ بحساباته الرسمية (sameAs) — روابط نظيفة بلا وسوم تتبّع', () => {
  const org = (jsonLd('en')['@graph'] as { '@type': string; sameAs?: string[] }[]).find((n) => n['@type'] === 'Organization');
  const same = org?.sameAs ?? [];
  for (const host of ['x.com', 'instagram.com', 'tiktok.com', 'linkedin.com', 'reddit.com', 'youtube.com']) {
    assert.ok(same.some((u) => new URL(u).hostname.endsWith(host)), host);
  }
  for (const u of same) {
    assert.equal(new URL(u).search, '', `بلا وسوم تتبّع: ${u}`);
    assert.ok(!u.includes('/share/'), `رابط مشاركة لا رابط الحساب: ${u}`);
  }
});

test('دليل AI citations: الاسم في العنوان، ومصادره توثيق OpenAI وGoogle والبحث الأكاديمي', async () => {
  const { guideBySlug } = await import('../lib/guides');
  const g = guideBySlug('ai-citations');
  assert.ok(g);
  assert.match(g.en.title, /AI citations/);
  for (const host of ['openai.com', 'developers.google.com', 'arxiv.org']) {
    assert.ok(g.sources.some((s) => s.url.includes(host)), host);
  }
});

test('عنوانا دليلين يحملان كلمتين صاعدتين (تقرير 7 و14 ديسمبر)', async () => {
  // DataForSEO، أمريكا، 7 ديسمبر 2026: «ai search optimization» 1,600 (+36%)،
  // و«how to rank in chatgpt» 170 (+100%). العنوان هو ما يُطابَق في النتيجة.
  const { guideBySlug } = await import('../lib/guides');
  assert.match(guideBySlug('ai-seo')?.en.title ?? '', /AI search optimization/);
  assert.match(guideBySlug('appear-in-chatgpt')?.en.title ?? '', /rank in ChatGPT/);
});
