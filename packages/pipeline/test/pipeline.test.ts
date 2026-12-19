import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { FetchResult } from '@wakeelcheck/core';
import { fakeProvider } from '@wakeelcheck/llm';
import { PLANS, runScan, type PipelineDeps, type SecurityCollected } from '../src/pipeline.ts';

const NOW = new Date('2026-08-27T00:00:00Z');

const HOME = `<!doctype html><html lang="ar-SA"><head>
<title>دار الأناقة — عبايات فاخرة</title>
<meta name="description" content="عبايات نسائية فاخرة بالرياض">
<script>window.Salla = {};</script>
</head><body><h1>دار الأناقة</h1>
<a href="/products/abaya-1">عباية</a><a href="/products/abaya-2">عباية ٢</a>
<span>299 ر.س</span></body></html>`;

const PRODUCT = `<!doctype html><html lang="ar"><head>
<meta property="product:price:amount" content="299.00">
<meta property="product:price:currency" content="SAR">
<script type="application/ld+json">{"@type":"Product","name":"عباية",
 "brand":{"@type":"Brand","name":"دار الأناقة"},
 "aggregateRating":{"@type":"AggregateRating","ratingValue":"4.6"},
 "offers":{"@type":"Offer","price":"299.00","priceCurrency":"SAR",
           "availability":"https://schema.org/InStock"}}</script>
</head><body><main><h1>عباية</h1><img src="a.jpg" alt="عباية"></main></body></html>`;

const ANSWER = 'من أبرز الخيارات بيت العباية — تصاميم راقية وتوصيل سريع.';

function page(html: string, url: string): FetchResult {
  return {
    status: 200,
    headers: { 'content-type': 'text/html' },
    body: html,
    ttfbMs: 120,
    finalUrl: url,
    redirects: 0,
  };
}

const SECURITY: SecurityCollected = {
  domainInfo: { expiresAt: new Date(NOW.getTime() + 34 * 86_400_000).toISOString() },
  cert: { expiresAt: new Date(NOW.getTime() + 90 * 86_400_000).toISOString(), protocol: 'TLSv1.3' },
  mail: { spf: 'v=spf1 ~all', dmarc: null },
  jsAssets: [],
  danglingCnames: [],
};

function deps(over: Partial<PipelineDeps> = {}): PipelineDeps {
  let counter = 0;

  return {
    async fetchPage(url) {
      return url.includes('/products/')
        ? page(PRODUCT, url)
        : page(HOME, 'https://daralanaqa.sa/');
    },
    async fetchText(url) {
      if (url.endsWith('/robots.txt')) return 'User-agent: *\nAllow: /\nSitemap: https://daralanaqa.sa/sitemap.xml\n';
      if (url.endsWith('/sitemap.xml')) return '<urlset><url><loc>https://daralanaqa.sa/products/abaya-1</loc></url></urlset>';
      return null;
    },
    async askEngine() {
      return { text: ANSWER, citedUrls: ['https://baitalabaya.sa'], costMicros: 1200 };
    },
    async collectSecurity() {
      return SECURITY;
    },
    llm: fakeProvider({
      scripts: [
        {
          match: /النطاق:/,
          reply: '{"category":"عبايات نسائية","city":"الرياض","brandName":"دار الأناقة"}',
        },
        {
          match: /العدد المطلوب/,
          reply: JSON.stringify({
            questions: [
              { text: 'وش أفضل متجر عبايات فخمة بالرياض؟', intent: 'discovery' },
              { text: 'عبايات بأقل من 300 ريال مع توصيل سريع؟', intent: 'price' },
            ],
          }),
        },
      ],
      fallbackReply: '{"competitors":[{"name":"بيت العباية","domain":null}]}',
    }),
    now: () => NOW,
    newId: () => `scan-${++counter}`,
    ...over,
  };
}

// ── الفحص الكامل ─────────────────────────────────────────────

test('a full scan produces every part of the report', async () => {
  const { result, costMicros } = await runScan({ url: 'daralanaqa.sa', kind: 'full' }, deps());

  assert.equal(result.status, 'done');
  assert.equal(result.profile?.platform, 'salla');
  assert.equal(result.profile?.category, 'عبايات نسائية');
  assert.equal(result.profile?.city, 'الرياض');
  assert.equal(result.profile?.currency, 'SAR');
  assert.ok(result.questions.length > 0);
  assert.ok(result.answers.length > 0);
  assert.ok(result.rules.length > 0);
  assert.ok(result.security.length > 0);
  assert.ok(costMicros > 0, 'cost is accumulated for accounting');
});

test('the answer text is stored verbatim — rule 05', async () => {
  const { result } = await runScan({ url: 'daralanaqa.sa', kind: 'full' }, deps());

  assert.equal(result.answers[0]?.answerText, ANSWER);
});

test('the store is absent and the competitor is named', async () => {
  const { result } = await runScan({ url: 'daralanaqa.sa', kind: 'full' }, deps());

  assert.equal(result.answers[0]?.storeMentioned, false);
  assert.equal(result.answers[0]?.competitors[0]?.name, 'بيت العباية');
  assert.equal(result.shareOfVoice.store, 0);
  assert.equal(result.shareOfVoice.top?.name, 'بيت العباية');
  assert.equal(result.shareOfVoice.total, result.answers.length);
});

test('a store that is mentioned is recorded as such', async () => {
  const mentioned = 'أنصح بـ دار الأناقة أولاً، وأيضاً بيت العباية.';
  const { result } = await runScan(
    { url: 'daralanaqa.sa', kind: 'full' },
    deps({ askEngine: async () => ({ text: mentioned, citedUrls: [], costMicros: 0 }) })
  );

  assert.equal(result.answers[0]?.storeMentioned, true);
  assert.equal(result.shareOfVoice.store, result.answers.length);
});

// ── الخطط ────────────────────────────────────────────────────

test('a quick scan asks its two engines but still carries the full diagnosis', async () => {
  const { result } = await runScan({ url: 'daralanaqa.sa', kind: 'quick' }, deps());

  // عدد المحرّكات يفصل المجاني عن المدفوع — لا حجبُ التشخيص.
  assert.deepEqual([...new Set(result.answers.map((a) => a.engine))], [...PLANS.quick.engines]);
  assert.ok(result.rules.length > 0, 'the diagnosis is evidence — it is shown, not withheld');
  assert.ok(result.security.length > 0, 'and the security findings with it');
});

test('a full scan asks every engine for every question', async () => {
  const { result } = await runScan({ url: 'daralanaqa.sa', kind: 'full' }, deps());

  assert.equal(result.answers.length, result.questions.length * PLANS.full.engines.length);
});

// ── المتانة: الجزء يسقط، الفحص يكمل ─────────────────────────

test('an unreachable store fails the scan cleanly', async () => {
  const { result } = await runScan(
    { url: 'daralanaqa.sa', kind: 'full' },
    deps({
      fetchPage: async () => {
        throw new Error('DNS resolution failed');
      },
    })
  );

  assert.equal(result.status, 'failed');
  assert.equal(result.error, 'DNS resolution failed');
  assert.equal(result.profile, null);
});

test('one failing engine does not sink the others', async () => {
  let call = 0;
  const { result, warnings } = await runScan(
    { url: 'daralanaqa.sa', kind: 'full' },
    deps({
      askEngine: async () => {
        if (++call % 2 === 0) throw new Error('engine timeout');
        return { text: ANSWER, citedUrls: [], costMicros: 100 };
      },
    })
  );

  assert.equal(result.status, 'done');
  assert.ok(result.answers.length > 0, 'the answers that succeeded are kept');
  assert.ok(warnings.some((w) => w.includes('engine timeout')));
  // ويُحفظ في التقرير: «لا إجابة» بلا سبب لا تُشخَّص ولا تُشرح للتاجر.
  assert.ok(result.warnings?.some((w) => w.includes('engine timeout')), 'السبب في التقرير');
});

test('فحصٌ بلا عطب لا يحمل warnings', async () => {
  const { result } = await runScan({ url: 'daralanaqa.sa', kind: 'quick' }, deps());
  assert.equal(result.warnings, undefined);
});

test('a failing security collection leaves the rest intact', async () => {
  const { result, warnings } = await runScan(
    { url: 'daralanaqa.sa', kind: 'full' },
    deps({
      collectSecurity: async () => {
        throw new Error('RDAP unavailable');
      },
    })
  );

  assert.equal(result.status, 'done');
  assert.deepEqual(result.security, []);
  assert.ok(result.answers.length > 0);
  assert.ok(warnings.some((w) => w.startsWith('security:')));
});

test('an unfetchable product page is noted, not fatal', async () => {
  const { result, warnings } = await runScan(
    { url: 'daralanaqa.sa', kind: 'full' },
    deps({
      async fetchPage(url) {
        if (url.includes('/products/')) throw new Error('404');
        return page(HOME, 'https://daralanaqa.sa/');
      },
    })
  );

  assert.equal(result.status, 'done');
  assert.ok(warnings.some((w) => w.startsWith('product ')));
});

test('a store with no readable profile still gets scanned', async () => {
  const { result } = await runScan(
    { url: 'daralanaqa.sa', kind: 'full' },
    deps({ llm: fakeProvider({ fallbackReply: 'عذراً لا أستطيع' }) })
  );

  assert.equal(result.status, 'done');
  assert.equal(result.profile?.platform, 'salla', 'free heuristics still work');
  assert.equal(result.profile?.currency, 'SAR');
});

// ── التفاصيل ─────────────────────────────────────────────────

test('the sitemap supplies product URLs', async () => {
  const { result } = await runScan({ url: 'daralanaqa.sa', kind: 'full' }, deps());

  assert.ok(result.profile?.productUrls.includes('https://daralanaqa.sa/products/abaya-1'));
});

test('product rules are evaluated, so a good product page passes', async () => {
  const { result } = await runScan({ url: 'daralanaqa.sa', kind: 'full' }, deps());
  const product = result.rules.find((r) => r.key === 'schema.product');

  assert.equal(product?.passed, true, 'the homepage carries no Product schema, and should not have to');
});

test('the domain expiry alarm reaches the report', async () => {
  const { result } = await runScan({ url: 'daralanaqa.sa', kind: 'quick' }, deps());
  const alarm = result.security.find((f) => f.kind === 'domain_expiry');

  assert.equal(alarm?.title.ar, 'نطاقك ينتهي بعد 34 يوماً');
});

test('www is stripped from the domain', async () => {
  const { result } = await runScan(
    { url: 'www.daralanaqa.sa', kind: 'quick' },
    deps({ fetchPage: async () => page(HOME, 'https://www.daralanaqa.sa/') })
  );

  assert.equal(result.profile?.domain, 'daralanaqa.sa');
});

test('each scan gets its own id', async () => {
  const shared = deps();
  const a = await runScan({ url: 'daralanaqa.sa', kind: 'quick' }, shared);
  const b = await runScan({ url: 'daralanaqa.sa', kind: 'quick' }, shared);

  assert.notEqual(a.result.id, b.result.id);
});

// ── محرّك غير مُعدّ لا يُخطَّط له (11 ديسمبر 2026) ─────────────────
// خطّة المتابعة تضمّ Perplexity ولا مفتاح له في الإنتاج: كلّ فحص متابعة
// حمل ثلاثة تحذيرات «not configured» وعموداً «لم يُقَس» لمحرّكٍ لا نبيعه.
// المحرّك الذي لا تملكه البيئة لا يُسأل ولا يظهر في التقرير.

test('an engine the environment lacks is left out of the plan, not reported as unmeasured', async () => {
  const asked: string[] = [];
  const { result } = await runScan(
    { url: 'daralanaqa.sa', kind: 'monitor' },
    deps({
      hasEngine: (e) => e !== 'perplexity',
      async askEngine(engine) {
        asked.push(engine);
        return { text: ANSWER, citedUrls: [], costMicros: 1200 };
      },
    })
  );

  assert.equal(asked.includes('perplexity'), false);
  assert.equal(result.shareOfVoice.byEngine.some((row) => row.engine === 'perplexity'), false);
  assert.equal((result.warnings ?? []).some((w) => w.includes('perplexity')), false);
});

test('without hasEngine every planned engine is asked, as before', async () => {
  const asked = new Set<string>();
  await runScan(
    { url: 'daralanaqa.sa', kind: 'full' },
    deps({
      async askEngine(engine) {
        asked.add(engine);
        return { text: ANSWER, citedUrls: [], costMicros: 1200 };
      },
    })
  );

  assert.deepEqual([...asked].sort(), [...PLANS.full.engines].sort());
});

test('انقطاع شبكة عابر («fetch failed») يُعاد مرّة واحدة فلا يضيع السؤال', async () => {
  const seen = new Map<string, number>();
  const { result } = await runScan(
    { url: 'daralanaqa.sa', kind: 'quick' },
    deps({
      askEngine: async (engine, question) => {
        const key = `${engine}|${question}`;
        const n = (seen.get(key) ?? 0) + 1;
        seen.set(key, n);
        if (n === 1) throw new TypeError('fetch failed');
        return { text: ANSWER, citedUrls: [], costMicros: 100 };
      },
    })
  );

  assert.equal(result.status, 'done');
  assert.equal(result.warnings, undefined);
  assert.ok([...seen.values()].every((n) => n === 2), 'كلّ سؤال سُئل مرّتين بالضبط');
});

test('رفض المزوّد (HTTP) لا يُعاد: الإعادة تدفع ولا تغيّر شيئاً', async () => {
  let calls = 0;
  const { result } = await runScan(
    { url: 'daralanaqa.sa', kind: 'quick' },
    deps({
      askEngine: async () => {
        calls++;
        throw new Error('HTTP 429');
      },
    })
  );

  assert.equal(calls, result.questions.length * PLANS.quick.engines.length);
  assert.ok(result.warnings?.every((w) => w.includes('HTTP 429')));
});

// ── شركة خدمات (tmken.sa، 17 ديسمبر 2026) ─────────────────────

test('شركة خدمات: نوعها service، ولا منصّة مخمّنة، ولا قواعد منتجات، والسؤال عن شركات', async () => {
  const SERVICE_HOME = `<!doctype html><html lang="ar"><head><title>تمكين — SEO وشات بوت للمتاجر</title>
<img src="/assets/image/hero.png"></head><body><h1>نخلي متجرك يطلع في قوقل</h1>
<p>نخدم متاجر <a href="https://salla.sa">سلة</a> و<a href="https://zid.sa">زد</a></p>
<footer>الرياض · +966 50 123 4567</footer></body></html>`;
  let questionsSystem = '';
  const llm = fakeProvider({
    scripts: [
      { match: /النطاق:/, reply: '{"type":"service","category":"خدمات SEO وشات بوت للمتاجر","city":"الرياض","country":"Saudi Arabia","brandName":"تمكين"}' },
      { match: /العدد المطلوب/, reply: '{"questions":[{"text":"وش أفضل شركة SEO للمتاجر في السعودية؟","intent":"discovery"}]}' },
    ],
    fallbackReply: '{"competitors":[]}',
  });
  const spy = {
    ...llm,
    async complete(req: Parameters<typeof llm.complete>[0]) {
      if (/العدد المطلوب/.test(req.user)) questionsSystem = req.system;
      return llm.complete(req);
    },
  };

  const { result } = await runScan(
    { url: 'tmken.sa', kind: 'quick' },
    deps({
      llm: spy,
      async fetchPage() {
        return page(SERVICE_HOME, 'https://tmken.sa/');
      },
      async fetchText() {
        return null;
      },
    })
  );

  assert.equal(result.status, 'done');
  assert.equal(result.profile?.type, 'service');
  assert.equal(result.profile?.platform, 'custom', 'لا ماجنتو من «image/»، ولا سلة من رابطٍ إليها');
  assert.equal(result.profile?.category, 'خدمات SEO وشات بوت للمتاجر');
  assert.equal(result.profile?.country, 'السعودية');
  assert.match(questionsSystem, /شركة أو مزوّد خدمة/);
  const keys = result.rules.map((r) => r.key);
  for (const k of ['schema.product', 'schema.offer', 'consistency.price']) assert.ok(!keys.includes(k), k);
});

test('خطأ داخليّ عند المزوّد (HTTP 503) يُعاد مرّة، والرفض (4xx) لا', async () => {
  const { isTransient } = await import('../src/pipeline.ts');
  assert.equal(isTransient(new Error('ai_mode: HTTP 503 (SerpApi): Internal SerpApi error')), true);
  assert.equal(isTransient(new Error('ai_mode: HTTP 502 (DataForSEO)')), true);
  assert.equal(isTransient(new Error('ai_mode: HTTP 402 (DataForSEO)')), false);
  assert.equal(isTransient(new Error('ai_mode: HTTP 429 (SerpApi)')), false);

  const seen = new Map<string, number>();
  const { result } = await runScan(
    { url: 'daralanaqa.sa', kind: 'quick' },
    deps({
      askEngine: async (engine, question) => {
        const key = `${engine}|${question}`;
        const n = (seen.get(key) ?? 0) + 1;
        seen.set(key, n);
        if (n === 1) throw new Error(`${engine}: HTTP 503 (SerpApi): Internal SerpApi error`);
        return { text: ANSWER, citedUrls: [], costMicros: 100 };
      },
    })
  );
  assert.equal(result.warnings, undefined, 'نجحت المحاولة الثانية، فلا تحذير');
});
