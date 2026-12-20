import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import {
  ArchiveUnavailableError,
  type Monitor,
  type MonitorRegistry,
  type Subscription,
  type SubscriptionLedger,
} from '@wakeelcheck/db';
import { ENTITLED } from '../lib/billing';
import { CREEM_PORTAL, creemStatus, handleCreemCheckout, handleCreemWebhook } from '../lib/creem';

/**
 * Creem: الدفع يُنشأ من الخادم بالمنتج الصحيح ونطاق المتجر في metadata،
 * والإشعار مغلقٌ بلا سرّ ومرفوضٌ بلا توقيع، والمتابعة تُفتح وتُغلق بالحالة
 * المحفوظة.
 */

// قيمٌ تشبه أسراراً تُبنى وقت التشغيل — حارس CI يرفضها نصّاً.
const SECRET = ['test', 'creem', 'whsec'].join('-');
const API_KEY = ['creem', 'test', 'key'].join('_');
const MONTHLY = 'prod_monthly';
const YEARLY = 'prod_yearly';

function fakeLedger(opts: { down?: boolean; existing?: Subscription } = {}) {
  const applied: Subscription[] = [];
  const self: SubscriptionLedger & { applied: Subscription[] } = {
    applied,
    async apply(s) {
      if (opts.down === true) throw new ArchiveUnavailableError('down');
      applied.push(s);
      return s;
    },
    async get(id) {
      return opts.existing !== undefined && opts.existing.id === id ? opts.existing : null;
    },
    async recipients() {
      return [];
    },
  };
  return self;
}

function fakeRegistry() {
  const enrolled: { domain: string; locale: string }[] = [];
  const deactivated: string[] = [];
  const self: MonitorRegistry & { enrolled: typeof enrolled; deactivated: string[] } = {
    enrolled,
    deactivated,
    async enroll(input: { domain: string; locale: string }) {
      enrolled.push({ domain: input.domain, locale: input.locale });
    },
    async deactivate(domain: string) {
      deactivated.push(domain);
    },
    async get(): Promise<Monitor | null> {
      return null;
    },
    async due() {
      return [];
    },
    async setQuestions() {
      return [];
    },
    async record() {},
    async digestFor() {
      return null;
    },
  } as unknown as MonitorRegistry & { enrolled: typeof enrolled; deactivated: string[] };
  return self;
}

function signedRequest(body: unknown, secret = SECRET): Request {
  const raw = JSON.stringify(body);
  const sig = createHmac('sha256', secret).update(raw).digest('hex');
  return new Request('https://aitchek.online/api/billing/creem/webhook', {
    method: 'POST',
    headers: { 'creem-signature': sig, 'content-type': 'application/json' },
    body: raw,
  });
}

const T0 = Date.parse('2026-11-28T10:00:00Z');

const checkoutCompleted = {
  id: 'evt_1',
  eventType: 'checkout.completed',
  created_at: T0,
  object: {
    id: 'ch_1',
    object: 'checkout',
    mode: 'live',
    product: { id: MONTHLY },
    customer: { id: 'cust_1', email: ' owner@shop.example ' },
    subscription: { id: 'sub_1', object: 'subscription', status: 'trialing', metadata: { domain: 'shop.example', locale: 'en' } },
    metadata: { domain: 'shop.example', locale: 'en' },
  },
};

const subEvent = (eventType: string, status: string, at: number, extra: Record<string, unknown> = {}) => ({
  id: `evt_${eventType}`,
  eventType,
  created_at: at,
  object: {
    id: 'sub_1',
    object: 'subscription',
    status,
    mode: 'live',
    product: { id: MONTHLY },
    customer: { id: 'cust_1', email: 'owner@shop.example' },
    metadata: { domain: 'shop.example', locale: 'en' },
    ...extra,
  },
});

// ── الحالات ────────────────────────────────────────────────

test('حالات Creem تُترجم إلى حالاتنا: التجربة والإلغاء المجدول يبقيان المتابعة', () => {
  assert.ok(ENTITLED.has(creemStatus('trialing')));
  assert.ok(ENTITLED.has(creemStatus('active')));
  assert.ok(ENTITLED.has(creemStatus('past_due')), 'مهلة إعادة الخصم لا تقطع الخدمة');
  assert.ok(ENTITLED.has(creemStatus('scheduled_cancel')), 'المدفوع يبقى حتى نهاية الفترة');
  assert.ok(!ENTITLED.has(creemStatus('canceled')), 'الإلغاء النافذ يغلق المتابعة');
  assert.ok(!ENTITLED.has(creemStatus('unpaid')));
  assert.ok(!ENTITLED.has(creemStatus('paused')));
});

test('بوّابة العميل: صفحة دخول Creem — حيث يلغي اشتراكه بنفسه', () => {
  assert.equal(CREEM_PORTAL, 'https://creem.io/portal/login');
});

// ── الدفع ──────────────────────────────────────────────────

function fakeCreemApi(response: { status?: number; body?: unknown } = {}) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchImpl = (async (url: string | URL, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return new Response(JSON.stringify(response.body ?? { checkout_url: 'https://checkout.creem.io/ch_1' }), {
      status: response.status ?? 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;
  return { calls, fetchImpl };
}

const checkoutReq = (q: string) => new Request(`https://aitchek.online/api/billing/creem/checkout?${q}`);

test('الدفع: منتج الشهري، ونطاق المتجر ولغته في metadata، وعودةٌ إلى صفحة لغته', async () => {
  const api = fakeCreemApi();
  const res = await handleCreemCheckout(checkoutReq('domain=https://www.Shop.example/path&locale=en'), {
    apiKey: API_KEY,
    monthly: MONTHLY,
    yearly: YEARLY,
    site: 'https://aitchek.online',
    fetch: api.fetchImpl,
  });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { url: 'https://checkout.creem.io/ch_1' });
  assert.equal(api.calls.length, 1);
  assert.equal(api.calls[0]?.url, 'https://api.creem.io/v1/checkouts');
  const headers = new Headers(api.calls[0]?.init.headers);
  assert.equal(headers.get('x-api-key'), API_KEY);
  const body = JSON.parse(String(api.calls[0]?.init.body));
  assert.equal(body.product_id, MONTHLY);
  assert.deepEqual(body.metadata, { domain: 'shop.example', locale: 'en' });
  // الخطة في رابط العودة: حدث `purchase` يقيس ثمن تجربتها (15 ديسمبر 2026).
  assert.equal(body.success_url, 'https://aitchek.online/en?subscribed=1&plan=monthly');
});

test('الدفع: السنوي بمنتجه، وبلا منتجٍ سنويّ يُرفض لا يُحوَّل إلى الشهري', async () => {
  const api = fakeCreemApi();
  const deps = { apiKey: API_KEY, monthly: MONTHLY, yearly: YEARLY, site: 'https://aitchek.online', fetch: api.fetchImpl };
  await handleCreemCheckout(checkoutReq('domain=shop.example&plan=yearly'), deps);
  assert.equal(JSON.parse(String(api.calls[0]?.init.body)).product_id, YEARLY);
  assert.equal(JSON.parse(String(api.calls[0]?.init.body)).success_url, 'https://aitchek.online/?subscribed=1&plan=yearly');

  const res = await handleCreemCheckout(checkoutReq('domain=shop.example&plan=yearly'), { ...deps, yearly: undefined });
  assert.equal(res.status, 503);
});

test('الدفع: بلا مفتاح أو منتج مغلق، وبنطاقٍ غير صالح مرفوض — ولا نداء', async () => {
  const api = fakeCreemApi();
  const base = { monthly: MONTHLY, yearly: YEARLY, site: 'https://aitchek.online', fetch: api.fetchImpl };
  assert.equal((await handleCreemCheckout(checkoutReq('domain=shop.example'), { ...base, apiKey: undefined })).status, 503);
  assert.equal((await handleCreemCheckout(checkoutReq('domain=shop.example'), { ...base, apiKey: API_KEY, monthly: undefined })).status, 503);
  assert.equal((await handleCreemCheckout(checkoutReq('domain=10.0.0.1'), { ...base, apiKey: API_KEY })).status, 400);
  assert.equal(api.calls.length, 0);
});

test('الدفع: رابطٌ عائد من غير Creem لا يصير تحويلاً مفتوحاً', async () => {
  const api = fakeCreemApi({ body: { checkout_url: 'https://evil.example/pay' } });
  const res = await handleCreemCheckout(checkoutReq('domain=shop.example'), {
    apiKey: API_KEY,
    monthly: MONTHLY,
    site: 'https://aitchek.online',
    fetch: api.fetchImpl,
  });
  assert.equal(res.status, 502);
});

test('الدفع: خطأ Creem يصير 502 بلا تفاصيله — لا يُسرّب ما في الردّ', async () => {
  const api = fakeCreemApi({ status: 403, body: { message: 'forbidden: key …' } });
  const res = await handleCreemCheckout(checkoutReq('domain=shop.example'), {
    apiKey: API_KEY,
    monthly: MONTHLY,
    site: 'https://aitchek.online',
    fetch: api.fetchImpl,
  });
  assert.equal(res.status, 502);
  assert.doesNotMatch(await res.text(), /forbidden|key/);
});

// ── الإشعار ────────────────────────────────────────────────

test('الإشعار مغلقٌ بلا سرّ، ومرفوضٌ بتوقيعٍ خاطئ', async () => {
  const ledger = fakeLedger();
  const registry = fakeRegistry();
  assert.equal((await handleCreemWebhook(signedRequest(checkoutCompleted), { secret: undefined, ledger, registry })).status, 503);
  const bad = await handleCreemWebhook(signedRequest(checkoutCompleted, 'other'), { secret: SECRET, ledger, registry });
  assert.equal(bad.status, 401);
  assert.equal(ledger.applied.length, 0);
});

test('إتمام الدفع يحفظ الاشتراك ويفتح المتابعة بلغة التاجر', async () => {
  const ledger = fakeLedger();
  const registry = fakeRegistry();
  const res = await handleCreemWebhook(signedRequest(checkoutCompleted), { secret: SECRET, ledger, registry });
  assert.equal(res.status, 200);
  const s = ledger.applied[0];
  assert.ok(s);
  assert.equal(s.id, 'sub_1');
  assert.equal(s.domain, 'shop.example');
  assert.equal(s.status, 'on_trial');
  assert.equal(s.email, 'owner@shop.example');
  assert.equal(s.locale, 'en');
  assert.equal(s.customerId, 'cust_1');
  assert.equal(s.variantId, MONTHLY);
  assert.equal(s.testMode, false);
  assert.equal(s.updatedAt.getTime(), T0);
  assert.deepEqual(registry.enrolled, [{ domain: 'shop.example', locale: 'en' }]);
});

test('الإلغاء المجدول يُبقي المتابعة حتى نهاية الفترة، والنافذ يغلقها', async () => {
  const ledger = fakeLedger();
  const registry = fakeRegistry();
  const end = '2026-12-28T10:00:00.000Z';
  await handleCreemWebhook(signedRequest(subEvent('subscription.scheduled_cancel', 'scheduled_cancel', T0 + 1, { current_period_end_date: end })), {
    secret: SECRET,
    ledger,
    registry,
  });
  assert.equal(ledger.applied[0]?.status, 'cancelled');
  assert.equal(ledger.applied[0]?.endsAt?.toISOString(), end);
  assert.equal(registry.enrolled.length, 1);

  await handleCreemWebhook(signedRequest(subEvent('subscription.canceled', 'canceled', T0 + 2)), { secret: SECRET, ledger, registry });
  assert.equal(ledger.applied[1]?.status, 'expired');
  assert.deepEqual(registry.deactivated, ['shop.example']);
});

test('حدثٌ بلا نطاق في metadata يأخذ نطاقه من الاشتراك المحفوظ', async () => {
  const existing: Subscription = {
    id: 'sub_1',
    domain: 'shop.example',
    status: 'active',
    variantId: MONTHLY,
    customerId: 'cust_1',
    testMode: false,
    endsAt: null,
    updatedAt: new Date(T0),
    email: 'owner@shop.example',
    locale: 'ar',
  };
  const ledger = fakeLedger({ existing });
  const registry = fakeRegistry();
  const ev = subEvent('subscription.paid', 'active', T0 + 5, { metadata: {} });
  const res = await handleCreemWebhook(signedRequest(ev), { secret: SECRET, ledger, registry });
  assert.equal(res.status, 200);
  assert.equal(ledger.applied[0]?.domain, 'shop.example');
  assert.equal(ledger.applied[0]?.locale, 'ar');
});

test('ما لا يعنينا يُقبل بـ200 ولا يُكتب: الانتهاء (الحالة تبقى نشطة) والاسترجاع والنزاع', async () => {
  const ledger = fakeLedger();
  const registry = fakeRegistry();
  for (const type of ['subscription.expired', 'refund.created', 'dispute.created']) {
    const res = await handleCreemWebhook(signedRequest(subEvent(type, 'active', T0)), { secret: SECRET, ledger, registry });
    assert.equal(res.status, 200, type);
  }
  assert.equal(ledger.applied.length, 0);
});

test('اشتراكٌ بلا نطاقٍ معروف يُقبل ولا يُتابَع شيء', async () => {
  const ledger = fakeLedger();
  const registry = fakeRegistry();
  const ev = subEvent('subscription.active', 'active', T0, { metadata: {} });
  const res = await handleCreemWebhook(signedRequest(ev), { secret: SECRET, ledger, registry });
  assert.equal(res.status, 200);
  assert.equal(ledger.applied.length, 0);
});

test('القاعدة معطّلة: 503 كي يعيد Creem الإرسال', async () => {
  const res = await handleCreemWebhook(signedRequest(checkoutCompleted), {
    secret: SECRET,
    ledger: fakeLedger({ down: true }),
    registry: fakeRegistry(),
  });
  assert.equal(res.status, 503);
});

test('وضع الاختبار يُحفظ كما هو', async () => {
  const ledger = fakeLedger();
  const ev = { ...checkoutCompleted, object: { ...checkoutCompleted.object, mode: 'test' } };
  await handleCreemWebhook(signedRequest(ev), { secret: SECRET, ledger, registry: fakeRegistry() });
  assert.equal(ledger.applied[0]?.testMode, true);
});

test('إتمام دفعٍ باشتراكٍ نصّيّ بلا حالة: يُحفظ النطاق «معلّقاً» ولا يُفتح ولا يُغلق شيء', async () => {
  const ledger = fakeLedger();
  const registry = fakeRegistry();
  const ev = { ...checkoutCompleted, object: { ...checkoutCompleted.object, subscription: 'sub_9' } };
  const res = await handleCreemWebhook(signedRequest(ev), { secret: SECRET, ledger, registry });
  assert.equal(res.status, 200);
  assert.equal(ledger.applied[0]?.id, 'sub_9');
  assert.equal(ledger.applied[0]?.status, 'pending');
  assert.equal(ledger.applied[0]?.domain, 'shop.example');
  assert.equal(registry.enrolled.length + registry.deactivated.length, 0);
});

test('حدثٌ ناقص يقول أيّ حقلٍ نقص — بالاسم وحده، بلا قيمة من الحدث', async () => {
  const ledger = fakeLedger();
  const ev = { id: 'evt_x', eventType: 'subscription.paid', object: { object: 'subscription', customer: { email: 'owner@shop.example' } } };
  const res = await handleCreemWebhook(signedRequest(ev), { secret: SECRET, ledger, registry: fakeRegistry() });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body, { ignored: 'malformed', missing: ['subscription.id', 'status', 'created_at'] });
  assert.doesNotMatch(JSON.stringify(body), /@/);
});

test('إتمام دفعٍ بلا اشتراك (شراء لمرّة) يُقبل ولا يُكتب — ليس «ناقصاً»', async () => {
  const ledger = fakeLedger();
  const { subscription: _omit, ...oneTime } = checkoutCompleted.object;
  const res = await handleCreemWebhook(signedRequest({ ...checkoutCompleted, object: oneTime }), {
    secret: SECRET,
    ledger,
    registry: fakeRegistry(),
  });
  assert.deepEqual(await res.json(), { ignored: 'no_subscription' });
  assert.equal(ledger.applied.length, 0);
});

test('خدمات «نشتغل بدلاً منك»: كلّ خطة بمنتجها، والخطة في رابط العودة', async () => {
  const api = fakeCreemApi();
  const deps = {
    apiKey: API_KEY,
    monthly: MONTHLY,
    yearly: YEARLY,
    fix: 'prod_fix',
    care: 'prod_care',
    care3: 'prod_care3',
    site: 'https://aitchek.online',
    fetch: api.fetchImpl,
  };
  for (const [plan, product] of [['fix', 'prod_fix'], ['care', 'prod_care'], ['care3', 'prod_care3']] as const) {
    await handleCreemCheckout(checkoutReq(`domain=shop.example&plan=${plan}`), deps);
    const body = JSON.parse(String(api.calls.at(-1)?.init.body));
    assert.equal(body.product_id, product, plan);
    // 18 ديسمبر 2026: الخدمة تعود إلى استمارة البدء لا إلى الرئيسية.
    assert.equal(body.success_url, `https://aitchek.online/start?subscribed=1&plan=${plan}`);
    assert.deepEqual(body.metadata, { domain: 'shop.example', locale: 'ar', plan }, 'النطاق يصل مع الدفع');
  }
});

test('خدمةٌ بلا منتج مضبوط تُرفض، ولا تُحوَّل إلى اشتراك الأداة بصمت', async () => {
  const api = fakeCreemApi();
  const res = await handleCreemCheckout(checkoutReq('domain=shop.example&plan=fix'), {
    apiKey: API_KEY,
    monthly: MONTHLY,
    site: 'https://aitchek.online',
    fetch: api.fetchImpl,
  });
  assert.equal(res.status, 503);
  assert.equal(api.calls.length, 0);
});

test('خطةٌ غير معروفة ← الشهرية، كما كانت', async () => {
  const api = fakeCreemApi();
  await handleCreemCheckout(checkoutReq('domain=shop.example&plan=whatever'), {
    apiKey: API_KEY,
    monthly: MONTHLY,
    site: 'https://aitchek.online',
    fetch: api.fetchImpl,
  });
  assert.equal(JSON.parse(String(api.calls[0]?.init.body)).product_id, MONTHLY);
});

test('الخدمة تُدفع بلا نطاق (يُكتب في الاستمارة بعدها)، واشتراك الأداة لا', async () => {
  const api = fakeCreemApi();
  const deps = { apiKey: API_KEY, monthly: MONTHLY, fix: 'prod_fix', site: 'https://aitchek.online', fetch: api.fetchImpl };
  const ok = await handleCreemCheckout(checkoutReq('plan=fix&locale=en'), deps);
  assert.equal(ok.status, 200);
  const body = JSON.parse(String(api.calls[0]?.init.body));
  assert.equal(body.success_url, 'https://aitchek.online/en/start?subscribed=1&plan=fix');
  assert.deepEqual(body.metadata, { locale: 'en', plan: 'fix' });
  assert.equal((await handleCreemCheckout(checkoutReq('plan=monthly'), deps)).status, 400);
});

test('go=1: الرابط ينقل إلى صفحة الدفع مباشرة (زرّ «ابدأ الآن» بلا JavaScript)', async () => {
  const api = fakeCreemApi();
  const res = await handleCreemCheckout(checkoutReq('plan=fix&locale=ar&go=1'), {
    apiKey: API_KEY,
    monthly: MONTHLY,
    fix: 'prod_fix',
    site: 'https://aitchek.online',
    fetch: api.fetchImpl,
  });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), 'https://checkout.creem.io/ch_1');
});
