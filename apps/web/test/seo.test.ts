import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEATURED_GUIDES, footerLinks } from '../lib/site-links';
import { PAGES, SEO_DESCRIPTION, SITE, alternatesFor, guideAuthorJsonLd, jsonLd, robotsRules, sitemapEntries } from '../lib/seo';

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
  // صفحات سلة وزد عربية فقط: رابطٌ واحد لكلّ منها، والباقي بلغتيه.
  const expected = PAGES.reduce((n, p) => n + (p.en === null || p.ar === null ? 1 : 2), 0);
  assert.equal(urls.length, expected);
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

test('دليل زواحف الذكاء الاصطناعي: OAI-SearchBot وGPTBot في العنوان، ويقود إلى الفاحص المجاني', async () => {
  const { guideBySlug, guideCta } = await import('../lib/guides');
  const g = guideBySlug('ai-crawlers-search-vs-training');
  assert.ok(g, 'الدليل موجود');
  // Search Console: «what is oai searchbot» و«oai-searchbot» — الاسمان في العنوان حرفياً.
  for (const lang of ['ar', 'en'] as const) {
    assert.match(g[lang].title, /OAI-SearchBot/);
    assert.match(g[lang].title, /GPTBot/);
    // الفرق بين البحث والتدريب هو جوهر الجواب.
    assert.match(g[lang].answer, /GPTBot/);
  }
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

test('دليل الزواحف يجيب عن سؤال كلّ زاحفٍ باسمه: «What is …?» عنوانٌ داخله، بعد دمج صفحاتها فيه', async () => {
  // كانت صفحةً لكلّ زاحف (27–28 نوفمبر)؛ دُمجت في 16 ديسمبر لأنّ قوقل لم يفهرس
  // أغلبها. السؤال باقٍ عنواناً داخل الدليل، والرابط القديم يُحوَّل إليه بـ301.
  const { guideBySlug } = await import('../lib/guides');
  const g = guideBySlug('ai-crawlers-search-vs-training');
  assert.ok(g);
  const h2 = (lang: 'ar' | 'en') => g[lang].blocks.flatMap((b) => (b.kind === 'h2' ? [b.text] : []));
  for (const bot of ['OAI-SearchBot', 'GPTBot', 'ChatGPT-User', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
    assert.ok(h2('en').some((t) => t.startsWith(`What is ${bot}?`)), bot);
    assert.ok(h2('ar').some((t) => t.includes(bot)), bot);
  }
  for (const host of ['openai.com', 'claude.com', 'perplexity.ai', 'developers.google.com']) {
    assert.ok(g.sources.some((s) => s.url.includes(host)), host);
  }
});

test('خمسة عشر دليلاً لكلّ لغة، وكلّ رابطٍ قديم يُحوَّل بـ301 إلى دليلٍ حيّ بلغته', async () => {
  const { GUIDES, guideBySlug } = await import('../lib/guides');
  const { MERGED_GUIDES, guideRedirects } = await import('../lib/guide-redirects');
  assert.equal(GUIDES.length, 15);
  for (const [from, to] of Object.entries(MERGED_GUIDES)) {
    assert.equal(guideBySlug(from), undefined, `${from} لم يعد صفحة`);
    assert.ok(guideBySlug(to), `${from} → ${to}`);
  }
  const r = guideRedirects();
  assert.equal(r.length, Object.keys(MERGED_GUIDES).length * 2);
  assert.ok(r.every((x) => x.statusCode === 301));
  assert.ok(r.some((x) => x.source === '/guides/what-is-gptbot' && x.destination === '/guides/ai-crawlers-search-vs-training'));
  assert.ok(r.some((x) => x.source === '/en/guides/ai-seo' && x.destination === '/en/guides/generative-engine-optimization'));
  // ولا رابط داخلي يمرّ بتحويل: الأدلة تربط بالبيت الجديد مباشرةً.
  for (const g of GUIDES) {
    for (const lang of ['ar', 'en'] as const) {
      for (const b of g[lang].blocks) {
        if (b.kind !== 'link') continue;
        const slug = b.href.split('/').pop() ?? '';
        assert.ok(!(slug in MERGED_GUIDES), `${g.slug}: ${b.href}`);
      }
    }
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
  // «generative engine optimization tools» 880 شهرياً، +59% (DataForSEO، 7 ديسمبر 2026)
  // و«llm visibility» 320، +53%. وأوّل 60 حرفاً هي ما يعرضه Google.
  assert.match(g.en.title.slice(0, 60), /GEO tools.*generative engine optimization/i);
  assert.doesNotMatch(g.en.title, /online stores/, 'لأيّ موقع، لا للمتاجر وحدها');
  assert.match(JSON.stringify(g.en.blocks), /What does a generative engine optimization tool do\?/);
  assert.match(JSON.stringify(g.en.blocks), /LLM visibility/);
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

// 22 ديسمبر: القائمة كانت تعيد الأدلة الأولى نفسها في كل صفحة، فبقي أغلب
// الأدلة بلا رابطٍ من نصّ دليلٍ آخر (التذييل وحده). الآن لكل دليل أقرباؤه.
test('أدلّةٌ مرتبطة: بلا تكرار ولا الدليل نفسه، وكل دليل تصله ثلاثة أدلة على الأقل', async () => {
  const { GUIDES, RELATED, guideBySlug, relatedGuides } = await import('../lib/guides');
  const inbound = new Map(GUIDES.map((g) => [g.slug, 0]));
  for (const g of GUIDES) {
    assert.ok((RELATED[g.slug]?.length ?? 0) >= 3, `${g.slug}: أضف أقرباءه في RELATED`);
    for (const r of RELATED[g.slug] ?? []) assert.ok(guideBySlug(r), `${g.slug} → ${r}`);
    const rel = relatedGuides(g.slug).map((r) => r.slug);
    assert.ok(!rel.includes(g.slug), g.slug);
    assert.equal(new Set(rel).size, rel.length, g.slug);
    for (const r of rel) inbound.set(r, (inbound.get(r) ?? 0) + 1);
  }
  for (const [slug, n] of inbound) assert.ok(n >= 3, `${slug}: ${n} روابط فقط`);
});

// Search Console (لقطة الرئيس، 21 ديسمبر): appear-in-chatgpt في الترتيب 13،
// وai-shopping-agents الإنجليزي في 11 — على عتبة الصفحة الأولى. رابطٌ من داخل
// نصّ كلّ دليل وكلّ أداة والرئيسية يقول لـGoogle إنهما الأهمّ.
test('الدليلان القريبان من الصفحة الأولى أوّلُ «أدلّة مرتبطة» في كل دليل', async () => {
  const { GUIDES, guideBySlug, relatedGuides } = await import('../lib/guides');
  for (const f of FEATURED_GUIDES) assert.ok(guideBySlug(f), f);
  for (const g of GUIDES) {
    const want = FEATURED_GUIDES.filter((f) => f !== g.slug);
    assert.deepEqual(relatedGuides(g.slug).slice(0, want.length).map((r) => r.slug), want, g.slug);
  }
});

test('تذييل كل صفحة يربط كلّ صفحة في خريطة الموقع (غير الأدلة، فلها قائمتها)', () => {
  for (const lang of ['ar', 'en'] as const) {
    const hrefs = new Set(footerLinks(lang).map((l) => l.href));
    for (const p of PAGES) {
      const path = lang === 'ar' ? (p.ar ?? p.en) : (p.en ?? p.ar);
      if (path === null || path === '/' || path === '/en' || /\/guides\//.test(path)) continue;
      assert.ok(hrefs.has(path), `${lang}: ${path}`);
    }
  }
});

test('مسار الصفحة (BreadcrumbList): الرئيسية ← الأدلة ← الدليل، بروابط مطلقة بلغته', async () => {
  const { breadcrumbJsonLd } = await import('../lib/seo');
  const { guideBySlug } = await import('../lib/guides');
  const g = guideBySlug('ai-crawlers-search-vs-training');
  assert.ok(g);
  const ld = breadcrumbJsonLd(g, 'en');
  assert.equal(ld['@type'], 'BreadcrumbList');
  assert.deepEqual(
    ld.itemListElement.map((i) => i.item),
    [`${SITE}/en`, `${SITE}/en/guides`, `${SITE}/en/guides/ai-crawlers-search-vs-training`]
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

test('دليل GEO يجمع AI SEO وAEO وGEO مقابل SEO: الأسماء في العنوان، وكلٌّ بعنوانٍ داخله', async () => {
  // دُمجت صفحات ai-seo وgeo-vs-seo وaeo-vs-geo فيه (16 ديسمبر): صفحةٌ أقوى بدل أربع خفيفة.
  const { guideBySlug } = await import('../lib/guides');
  const g = guideBySlug('generative-engine-optimization');
  assert.ok(g);
  for (const lang of ['ar', 'en'] as const) {
    for (const name of ['AI SEO', 'AEO', 'SEO']) assert.match(g[lang].title, new RegExp(name));
    const h2 = g[lang].blocks.flatMap((b) => (b.kind === 'h2' ? [b.text] : []));
    assert.ok(h2.some((t) => /AI SEO/.test(t)), 'AI SEO');
    assert.ok(h2.some((t) => /AEO/.test(t)), 'AEO');
  }
  for (const host of ['arxiv.org', 'developers.google.com']) {
    assert.ok(g.sources.some((s) => s.url.includes(host)), host);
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
  assert.match(guideBySlug('generative-engine-optimization')?.en.title ?? '', /AI search optimization/);
  assert.match(guideBySlug('appear-in-chatgpt')?.en.title ?? '', /rank in ChatGPT/);
});

test('كاتب الأدلة شخصٌ باسمه، يربط بصفحة «من نحن» بلغتها وبحسابه، ويعمل في AITCHEK', () => {
  // E-E-A-T: Article بلا كاتبٍ حقيقي أضعف من Article بكاتب. الاسم من «من نحن» حرفياً.
  for (const lang of ['ar', 'en'] as const) {
    const a = guideAuthorJsonLd(lang);
    assert.equal(a['@type'], 'Person');
    assert.equal(a.name, 'Boussetta Mohamed');
    assert.equal(a.url, `${SITE}${lang === 'ar' ? '/about' : '/en/about'}`);
    assert.ok(a.sameAs.every((u) => u.startsWith('https://')));
    assert.equal(a.worksFor.name, 'AITCHEK');
  }
});

// تقرير 14 ديسمبر: «ai search visibility» 480 شهرياً، +82% (DataForSEO، 7 ديسمبر).
test('وصف الصفحة الإنجليزية يحمل «AI search visibility» ويبقى في طول ما يعرضه Google', () => {
  const en = SEO_DESCRIPTION.en;
  assert.match(en, /AI search visibility/i);
  assert.match(en, /ChatGPT/);
  assert.match(en, /Google AI Mode/);
  assert.ok(en.length <= 170, `طوله ${en.length}`);
});

// /fix ديناميكية (searchParams)، فكان Next 15 يبثّ عنوانها وcanonical داخل
// <body> لا <head> — حتى لـGooglebot. كل زائر يأخذ الوصف كاملاً في <head>.
test('الوصف الوصفي (العنوان وcanonical) في <head> لكل زائر، لا يُبثّ لاحقاً', async () => {
  const { default: config } = await import('../next.config');
  const bots = config.htmlLimitedBots;
  assert.ok(bots instanceof RegExp, 'htmlLimitedBots غير مضبوط');
  for (const ua of [
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
    'Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36',
  ]) assert.ok(bots.test(ua), ua);
});

// 22 ديسمبر: كل دليل يُشارَك على X كان يظهر بعنوان الرئيسية وصورتها — `twitter`
// في التخطيط الجذري يورَّث كاملاً ويغلب openGraph الصفحة. بنوع البطاقة وحده
// يملأ Next العنوان والوصف والصورة من openGraph كل صفحة.
test('بطاقة X تأخذ عنوان كل صفحة وصورتها: التخطيط الجذري لا يثبّتهما', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const group of ['(ar)', '(en)']) {
    const src = await readFile(new URL(`../app/${group}/layout.tsx`, import.meta.url), 'utf8');
    const twitter = /twitter: \{([^}]*)\}/.exec(src)?.[1] ?? '';
    assert.match(twitter, /summary_large_image/, group);
    assert.doesNotMatch(twitter, /title|description|images/, group);
  }
});
