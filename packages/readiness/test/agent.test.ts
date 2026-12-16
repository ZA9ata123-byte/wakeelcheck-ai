import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AGENT_GROUPS } from '@wakeelcheck/core';
import { AGENT_RULES } from '../src/rules/agent.ts';
import { parseRobots } from '../src/robots.ts';
import { runReadiness } from '../src/run.ts';
import { hasCapability, parseUcp } from '../src/ucp.ts';
import type { PageSnapshot, ScanContext } from '../src/context.ts';

// ── ملفات UCP بشكل ما رأيناه على متاجر حقيقية في 16 ديسمبر 2026 ──────
// (القيم الطويلة والمفاتيح محذوفة؛ الأسماء والتداخل كما هي.)

const SALLA_UCP = JSON.stringify({
  ucp: {
    version: '2026-08-25',
    services: {
      'dev.ucp.shopping': [
        { version: '2026-08-25', transport: 'rest', endpoint: 'https://shop.sa/_app/ucp' },
        { version: '2026-08-25', transport: 'mcp', endpoint: 'https://shop.sa/_app/ucp/mcp' },
        { version: '2026-08-25', transport: 'embedded' },
      ],
      'dev.ucp.common': [{ version: '2026-08-25', transport: 'rest', endpoint: 'https://shop.sa/_app/ucp' }],
    },
    capabilities: {
      'dev.ucp.shopping.checkout': [{ version: '2026-08-25' }],
      'dev.ucp.shopping.cart': [{ version: '2026-08-25' }],
      'dev.ucp.shopping.catalog.search': [{ version: '2026-08-25' }],
      'dev.ucp.shopping.catalog.lookup': [{ version: '2026-08-25' }],
      'dev.ucp.shopping.order': [{ version: '2026-08-25' }],
      'dev.ucp.common.location.search': [{ version: '2026-08-25' }],
    },
    payment_handlers: {
      'com.apple.pay': [{ id: 'apple_pay', type: 'apple_pay', name: 'Apple Pay', version: '2026-08-25' }],
    },
  },
  signing_keys: [{ kid: 'k1', kty: 'EC' }],
});

const ZID_UCP = JSON.stringify({
  ucp: {
    version: '2026-08-25',
    services: {
      'dev.ucp.shopping': [{ version: '2026-08-25', transport: 'rest', endpoint: 'https://shop.sa/api/v1/ucp' }],
    },
    capabilities: {
      'dev.ucp.shopping.catalog.search': [{ version: '2026-08-25' }],
      'dev.ucp.shopping.catalog.lookup': [{ version: '2026-08-25' }],
      'dev.ucp.shopping.permalink': [{ version: '2026-08-25', config: { endpoint: 'https://shop.sa/buy' } }],
    },
    payment_handlers: {},
  },
});

// ── صفحات ────────────────────────────────────────────────────

function page(html: string, url = 'https://shop.sa/p/1'): PageSnapshot {
  return { url, status: 200, headers: {}, html };
}

const GOOD_PRODUCT = page(`<!doctype html><html lang="ar"><head>
<script type="application/ld+json">{
  "@context":"https://schema.org","@type":"Product","name":"عباية سوداء",
  "image":["https://shop.sa/a.jpg"],"description":"عباية كريب بقصّة واسعة",
  "sku":"ABY-1042","gtin13":"6281234567890",
  "offers":{"@type":"Offer","price":"299.00","priceCurrency":"SAR",
    "availability":"https://schema.org/InStock",
    "shippingDetails":{"@type":"OfferShippingDetails",
      "shippingRate":{"@type":"MonetaryAmount","value":"25","currency":"SAR"}},
    "hasMerchantReturnPolicy":{"@type":"MerchantReturnPolicy","merchantReturnDays":7}}
}</script></head><body><h1>عباية سوداء</h1></body></html>`);

/** منتج بلا معرّف ولا وصف ولا شحن ولا إرجاع — لكنه يحمل Product وسعراً. */
const THIN_PRODUCT = page(`<!doctype html><html><head>
<script type="application/ld+json">{"@type":"Product","name":"منتج",
  "offers":{"@type":"Offer","price":"99","priceCurrency":"SAR"}}</script>
</head><body><h1>منتج</h1></body></html>`);

const HOME = page('<!doctype html><html><body><h1>الرئيسية</h1></body></html>', 'https://shop.sa/');

/** رئيسية تعلن الشحن والإرجاع مرّة واحدة على مستوى المتجر، كما تجيز Google. */
const HOME_WITH_POLICIES = page(
  `<!doctype html><html><head><script type="application/ld+json">{
   "@type":"Organization","name":"متجر","url":"https://shop.sa",
   "hasShippingService":{"@type":"ShippingService","name":"توصيل"},
   "hasMerchantReturnPolicy":{"@type":"MerchantReturnPolicy","merchantReturnDays":7}
   }</script></head><body><h1>الرئيسية</h1></body></html>`,
  'https://shop.sa/'
);

const OPEN_ROBOTS = 'User-agent: *\nAllow: /\n';

function ctx(over: Partial<ScanContext> = {}): ScanContext {
  return {
    domain: 'shop.sa',
    home: HOME,
    products: [GOOD_PRODUCT],
    robots: parseRobots(OPEN_ROBOTS),
    llmsTxt: null,
    sitemapFound: true,
    ucp: parseUcp(SALLA_UCP),
    ...over,
  };
}

function rule(key: string) {
  const found = AGENT_RULES.find((r) => r.key === key);
  assert.ok(found, `لا قاعدة بالمفتاح ${key}`);
  return found;
}

// ── parseUcp ─────────────────────────────────────────────────

test('parseUcp يقرأ ملف سلة: النسخة والقدرات والنقل ومعالج الدفع', () => {
  const p = parseUcp(SALLA_UCP);
  assert.ok(p);
  assert.equal(p.version, '2026-08-25');
  assert.ok(p.capabilities.includes('dev.ucp.shopping.checkout'));
  assert.deepEqual(p.transports.sort(), ['embedded', 'mcp', 'rest']);
  assert.deepEqual(p.paymentHandlers, ['Apple Pay']);
  assert.ok(hasCapability(p, 'shopping.catalog.search'));
});

test('parseUcp يقرأ ملف زد: بحث ورابط شراء، بلا معالج دفع', () => {
  const p = parseUcp(ZID_UCP);
  assert.ok(p);
  assert.ok(hasCapability(p, 'shopping.permalink'));
  assert.equal(hasCapability(p, 'shopping.checkout'), false);
  assert.deepEqual(p.paymentHandlers, []);
});

test('parseUcp يرفض ما ليس ملف UCP: HTML بحالة 200، وJSON بلا ucp، والفراغ', () => {
  assert.equal(parseUcp('<!doctype html><html><body>404</body></html>'), null);
  assert.equal(parseUcp('{"name":"shop"}'), null);
  assert.equal(parseUcp(''), null);
  assert.equal(parseUcp(null), null);
});

test('parseUcp يقبل القدرات والمعالجات مصفوفاتٍ أيضاً', () => {
  const p = parseUcp(
    JSON.stringify({
      ucp: {
        version: 'x',
        capabilities: [{ name: 'dev.ucp.shopping.checkout' }],
        payment_handlers: [{ id: 'card', type: 'card' }],
      },
    })
  );
  assert.ok(p);
  assert.ok(hasCapability(p, 'shopping.checkout'));
  assert.deepEqual(p.paymentHandlers, ['card']);
});

test('location.search ليس بحثاً في الكتالوج', () => {
  const p = parseUcp(
    JSON.stringify({ ucp: { version: 'x', capabilities: { 'dev.ucp.common.location.search': [] } } })
  );
  assert.equal(hasCapability(p, 'shopping.catalog.search'), false);
});

// ── كل قاعدة: حالة ناجحة وحالة راسبة ─────────────────────────

test('agent.ucp_profile', () => {
  assert.equal(rule('agent.ucp_profile').evaluate(ctx()).passed, true);
  const missing = rule('agent.ucp_profile').evaluate(ctx({ ucp: null }));
  assert.equal(missing.passed, false);
  assert.match(missing.evidence, /not found/);
  // سياقٌ لم يُجلب فيه الملف أصلاً (فحص المنافسين) يُقرأ «لا ملف».
  const { ucp: _notFetched, ...withoutUcp } = ctx();
  assert.equal(rule('agent.ucp_profile').evaluate(withoutUcp).passed, false);
});

test('agent.ucp_catalog', () => {
  assert.equal(rule('agent.ucp_catalog').evaluate(ctx({ ucp: parseUcp(ZID_UCP) })).passed, true);
  const noCatalog = parseUcp(JSON.stringify({ ucp: { version: 'x', capabilities: { 'dev.ucp.shopping.checkout': [] } } }));
  assert.equal(rule('agent.ucp_catalog').evaluate(ctx({ ucp: noCatalog })).passed, false);
  assert.equal(rule('agent.ucp_catalog').evaluate(ctx({ ucp: null })).passed, false);
});

test('agent.user_fetchers', () => {
  assert.equal(rule('agent.user_fetchers').evaluate(ctx()).passed, true);
  const r = rule('agent.user_fetchers').evaluate(
    ctx({ robots: parseRobots('User-agent: *\nAllow: /\n\nUser-agent: ChatGPT-User\nDisallow: /\n') })
  );
  assert.equal(r.passed, false);
  assert.match(r.evidence, /ChatGPT-User: blocked/);
  assert.match(r.fixSnippet ?? '', /User-agent: ChatGPT-User\nAllow: \//);
});

test('agent.user_fetchers يرسب حين يُحظر الجميع بـ *', () => {
  const r = rule('agent.user_fetchers').evaluate(ctx({ robots: parseRobots('User-agent: *\nDisallow: /\n') }));
  assert.equal(r.passed, false);
});

test('agent.product_ids', () => {
  assert.equal(rule('agent.product_ids').evaluate(ctx()).passed, true);
  assert.equal(rule('agent.product_ids').evaluate(ctx({ products: [THIN_PRODUCT] })).passed, false);
});

test('agent.product_ids: المعرّف على العرض يكفي', () => {
  const onOffer = page(`<script type="application/ld+json">{"@type":"Product","name":"x",
    "offers":{"@type":"Offer","sku":"S-1","price":"1"}}</script>`);
  assert.equal(rule('agent.product_ids').evaluate(ctx({ products: [onOffer] })).passed, true);
});

test('agent.product_basics', () => {
  assert.equal(rule('agent.product_basics').evaluate(ctx()).passed, true);
  assert.equal(rule('agent.product_basics').evaluate(ctx({ products: [THIN_PRODUCT] })).passed, false);
});

test('agent.shipping — على العرض أو على مستوى المتجر', () => {
  assert.equal(rule('agent.shipping').evaluate(ctx()).passed, true);
  assert.equal(
    rule('agent.shipping').evaluate(ctx({ home: HOME_WITH_POLICIES, products: [THIN_PRODUCT] })).passed,
    true
  );
  assert.equal(rule('agent.shipping').evaluate(ctx({ products: [THIN_PRODUCT] })).passed, false);
});

test('agent.returns — على العرض أو على مستوى المتجر', () => {
  assert.equal(rule('agent.returns').evaluate(ctx()).passed, true);
  assert.equal(
    rule('agent.returns').evaluate(ctx({ home: HOME_WITH_POLICIES, products: [THIN_PRODUCT] })).passed,
    true
  );
  assert.equal(rule('agent.returns').evaluate(ctx({ products: [THIN_PRODUCT] })).passed, false);
});

test('agent.ucp_checkout: سلة تنجح، وزد تُذكر برابط الشراء', () => {
  const salla = rule('agent.ucp_checkout').evaluate(ctx());
  assert.equal(salla.passed, true);
  assert.match(salla.detail.en, /Apple Pay/);

  const zid = rule('agent.ucp_checkout').evaluate(ctx({ ucp: parseUcp(ZID_UCP) }));
  assert.equal(zid.passed, false);
  assert.match(zid.detail.en, /buy link/);
});

test('agent.ucp_checkout: الدفع بلا معالج دفع لا يكفي', () => {
  const noHandler = parseUcp(
    JSON.stringify({ ucp: { version: 'x', capabilities: { 'dev.ucp.shopping.checkout': [] }, payment_handlers: {} } })
  );
  assert.equal(rule('agent.ucp_checkout').evaluate(ctx({ ucp: noHandler })).passed, false);
  assert.equal(rule('agent.ucp_checkout').evaluate(ctx({ ucp: null })).passed, false);
});

// ── خصائص السجلّ كله ─────────────────────────────────────────

test('كل قاعدة وكيل قابلة للإخفاق، وكلها تنجح على متجر مضبوط', () => {
  const empty = runReadiness(
    ctx({ home: HOME, products: [THIN_PRODUCT], ucp: null, robots: parseRobots('User-agent: *\nDisallow: /\n') }),
    AGENT_RULES
  );
  for (const r of empty.results) assert.equal(r.passed, false, `${r.key} نجحت على متجر بلا شيء`);
  assert.equal(empty.score, 0);

  const full = runReadiness(ctx(), AGENT_RULES);
  for (const r of full.results) assert.equal(r.passed, true, `${r.key} رسبت على متجر مضبوط`);
  assert.equal(full.score, 100);
});

test('الموسومة needs:products هي بالضبط ما يُخفق على رئيسية مثالية بلا منتجات', () => {
  const perfectHome = page(
    GOOD_PRODUCT.html.replace('</head>', HOME_WITH_POLICIES.html.match(/<script[\s\S]*?<\/script>/)?.[0] + '</head>'),
    'https://shop.sa/'
  );
  const failed = runReadiness(ctx({ home: perfectHome, products: [] }), AGENT_RULES)
    .results.filter((r) => !r.passed)
    .map((r) => r.key)
    .sort();
  const marked = AGENT_RULES.filter((r) => r.needs === 'products').map((r) => r.key).sort();
  assert.deepEqual(failed, marked);
  assert.ok(marked.length >= 2);
});

test('كل قاعدة وكيل في سطرٍ واحد بالضبط من أسطر البطاقة', () => {
  const grouped = AGENT_GROUPS.flatMap((g) => [...g.rules]).sort();
  const keys = AGENT_RULES.map((r) => r.key).sort();
  assert.deepEqual(grouped, keys);
  assert.equal(new Set(grouped).size, grouped.length);
});

test('مفاتيح الوكلاء لا تتقاطع مع الجاهزية الأساسية', async () => {
  const { ACTIVE_RULES } = await import('../src/rules/index.ts');
  const base = new Set(ACTIVE_RULES.map((r) => r.key));
  for (const r of AGENT_RULES) assert.equal(base.has(r.key), false, r.key);
});
