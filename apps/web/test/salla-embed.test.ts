import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { ArchiveUnavailableError, type SallaStore, type SallaStoreBook } from '@wakeelcheck/db';
import { memoryStore } from '@wakeelcheck/limits';
import {
  SALLA_INTROSPECT,
  handleSallaScan,
  handleSallaSession,
  identityFrom,
  introspectToken,
  openSession,
  ownStoreUrl,
  signSession,
  SallaUnavailableError,
  type SallaScanDeps,
} from '../lib/salla-embed';
import { isSallaOrigin } from '../lib/salla-bridge';
import type { StartInput } from '../lib/scan-post';

/**
 * تطبيق سلة — الصفحة داخل اللوحة: رمز الإطار يُسأل عنه سلة، والجلسة موقّعة
 * وتنتهي، والفحص بمتجرٍ مثبّت فقط، بدومينه الخاصّ، ومحدودٌ بالمتجر.
 */

const KEY = randomBytes(32);
const APP_ID = '1234567890';
const NOW = new Date('2026-12-17T10:00:00Z');
// يشبه رمز سلة ويُبنى وقت التشغيل — حارس CI يرفض الأسرار نصّاً.
const EM_TOKEN = ['em', 'tok', 'abcdef123456'].join('_');

function storeRow(over: Partial<SallaStore> = {}): SallaStore {
  return {
    merchantId: '777',
    storeId: '777',
    url: 'https://shop.example.com',
    domain: 'shop.example.com',
    name: 'متجر المثال',
    accessToken: 'v1:x',
    refreshToken: 'v1:y',
    expiresAt: new Date('2026-12-30T00:00:00Z'),
    scope: 'offline_access',
    authorizedAt: new Date('2026-12-16T00:00:00Z'),
    installedAt: new Date('2026-12-16T00:00:00Z'),
    uninstalledAt: null,
    ...over,
  };
}

function bookWith(rows: SallaStore[], opts: { down?: boolean } = {}): SallaStoreBook {
  const byId = new Map(rows.map((r) => [r.merchantId, r]));
  const no = (): never => {
    throw new Error('not used');
  };
  return {
    authorize: no,
    setStoreInfo: no,
    uninstall: no,
    claimRefresh: no,
    saveRefreshed: no,
    async get(id) {
      if (opts.down) throw new ArchiveUnavailableError('down');
      return byId.get(id) ?? null;
    },
  } as SallaStoreBook;
}

function introspectFetch(
  reply: { status: number; body?: unknown } | 'throw',
  seen: { url?: string; init?: RequestInit } = {}
): typeof fetch {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    seen.url = String(url);
    if (init !== undefined) seen.init = init;
    if (reply === 'throw') throw new TypeError('network');
    return new Response(JSON.stringify(reply.body ?? {}), { status: reply.status });
  }) as typeof fetch;
}

const okIntrospect = (merchant: number | string = 777, exp = '2026-12-17T10:30:00Z') => ({
  status: 200,
  body: { status: 200, success: true, data: { merchant_id: merchant, user_id: 42, exp } },
});

const sessionReq = (body: unknown) =>
  new Request('https://aitchek.online/api/salla/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

// ── الرمز ────────────────────────────────────────────────────

test('identityFrom يقرأ ردّ سلة ويرفض ما لا يُفهم', () => {
  const id = identityFrom(okIntrospect().body);
  assert.deepEqual(id, { merchantId: '777', userId: '42', expiresAt: new Date('2026-12-17T10:30:00Z') });
  assert.equal(identityFrom({ success: false, data: { merchant_id: 1, exp: '2026-12-17T10:30:00Z' } }), null);
  assert.equal(identityFrom({ success: true, data: { merchant_id: 'abc', exp: '2026-12-17T10:30:00Z' } }), null);
  assert.equal(identityFrom({ success: true, data: { merchant_id: 1, exp: 'soon' } }), null);
  assert.equal(identityFrom(null), null);
});

test('introspectToken يرسل الرمز وترويسة S-Source كما ترسلها حزمة سلة', async () => {
  const seen: { url?: string; init?: RequestInit } = {};
  const id = await introspectToken(EM_TOKEN, APP_ID, introspectFetch(okIntrospect(), seen));
  assert.equal(id?.merchantId, '777');
  assert.equal(seen.url, SALLA_INTROSPECT);
  assert.equal((seen.init?.headers as Record<string, string>)['S-Source'], APP_ID);
  const sent = JSON.parse(String(seen.init?.body)) as Record<string, unknown>;
  assert.equal(sent['token'], EM_TOKEN);
  assert.equal(sent['subject'], 'embedded-page');
});

test('introspectToken: رمزٌ مرفوض null، وسلة الساقطة خطأٌ لا «رمزٌ كاذب»', async () => {
  assert.equal(await introspectToken(EM_TOKEN, APP_ID, introspectFetch({ status: 401 })), null);
  await assert.rejects(introspectToken(EM_TOKEN, APP_ID, introspectFetch({ status: 502 })), SallaUnavailableError);
  await assert.rejects(introspectToken(EM_TOKEN, APP_ID, introspectFetch('throw')), SallaUnavailableError);
});

// ── الجلسة ───────────────────────────────────────────────────

test('الجلسة: تُفتح بمفتاحها، وتُرفض معدّلةً أو منتهيةً أو بمفتاحٍ آخر', () => {
  const s = signSession('777', new Date(NOW.getTime() + 60_000), KEY);
  assert.equal(openSession(s, KEY, NOW), '777');
  assert.equal(openSession(s, KEY, new Date(NOW.getTime() + 61_000)), null);
  assert.equal(openSession(s, randomBytes(32), NOW), null);

  const [p, payload, sig] = s.split('.');
  const forged = Buffer.from(JSON.stringify({ m: '888', e: NOW.getTime() + 60_000 })).toString('base64url');
  assert.equal(openSession(`${p}.${forged}.${sig}`, KEY, NOW), null);
  assert.equal(openSession(`${p}.${payload}`, KEY, NOW), null);
  assert.equal(openSession('garbage', KEY, NOW), null);
});

// ── المتجر ───────────────────────────────────────────────────

test('ownStoreUrl: الدومين الخاصّ يُفحص، ورابط سلة المشترك لا', () => {
  assert.equal(ownStoreUrl({ url: 'https://shop.example.com' }), 'https://shop.example.com');
  assert.equal(ownStoreUrl({ url: 'https://www.shop.example.com/' }), 'https://www.shop.example.com');
  assert.equal(ownStoreUrl({ url: 'https://salla.sa/my-store' }), null);
  assert.equal(ownStoreUrl({ url: 'https://demo.salla.group/ar/merchant-store' }), null);
  assert.equal(ownStoreUrl({ url: 'https://shop.example.com/ar' }), null);
  assert.equal(ownStoreUrl({ url: null }), null);
});

// ── POST /api/salla/session ──────────────────────────────────

test('session: بلا معرّف التطبيق أو المفتاح أو القاعدة مغلق', async () => {
  const base = { appId: APP_ID, key: KEY, book: bookWith([storeRow()]), now: () => NOW, fetch: introspectFetch(okIntrospect()) };
  for (const over of [{ appId: undefined }, { appId: ' ' }, { key: null }, { book: null }]) {
    const res = await handleSallaSession(sessionReq({ token: EM_TOKEN }), { ...base, ...over });
    assert.equal(res.status, 503);
  }
});

test('session: جسمٌ معطوب أو بلا رمز 400', async () => {
  const deps = { appId: APP_ID, key: KEY, book: bookWith([storeRow()]), now: () => NOW, fetch: introspectFetch(okIntrospect()) };
  assert.equal((await handleSallaSession(sessionReq('{'), deps)).status, 400);
  assert.equal((await handleSallaSession(sessionReq({}), deps)).status, 400);
});

test('session: رمزٌ مرفوض أو منتهٍ 401، وسلة الساقطة 503', async () => {
  const base = { appId: APP_ID, key: KEY, book: bookWith([storeRow()]), now: () => NOW };
  assert.equal((await handleSallaSession(sessionReq({ token: EM_TOKEN }), { ...base, fetch: introspectFetch({ status: 401 }) })).status, 401);
  const expired = introspectFetch(okIntrospect(777, '2026-12-17T09:59:00Z'));
  assert.equal((await handleSallaSession(sessionReq({ token: EM_TOKEN }), { ...base, fetch: expired })).status, 401);
  assert.equal((await handleSallaSession(sessionReq({ token: EM_TOKEN }), { ...base, fetch: introspectFetch('throw') })).status, 503);
});

test('session: متجرٌ غير مثبّت أو أُزيل 404، والقاعدة الساقطة 503', async () => {
  const f = introspectFetch(okIntrospect());
  const none = await handleSallaSession(sessionReq({ token: EM_TOKEN }), { appId: APP_ID, key: KEY, book: bookWith([]), now: () => NOW, fetch: f });
  assert.equal(none.status, 404);
  const gone = bookWith([storeRow({ uninstalledAt: new Date('2026-12-16T12:00:00Z') })]);
  assert.equal((await handleSallaSession(sessionReq({ token: EM_TOKEN }), { appId: APP_ID, key: KEY, book: gone, now: () => NOW, fetch: f })).status, 404);
  const down = bookWith([storeRow()], { down: true });
  assert.equal((await handleSallaSession(sessionReq({ token: EM_TOKEN }), { appId: APP_ID, key: KEY, book: down, now: () => NOW, fetch: f })).status, 503);
});

test('session: متجرٌ مثبّت ← جلسةٌ تُفتح بمعرّفه، والمتجر بلا مفاتيحه', async () => {
  const res = await handleSallaSession(sessionReq({ token: EM_TOKEN }), {
    appId: APP_ID, key: KEY, book: bookWith([storeRow()]), now: () => NOW, fetch: introspectFetch(okIntrospect()),
  });
  assert.equal(res.status, 200);
  const body = (await res.json()) as { session: string; store: Record<string, unknown> };
  assert.equal(openSession(body.session, KEY, NOW), '777');
  assert.deepEqual(body.store, { name: 'متجر المثال', url: 'https://shop.example.com', scanUrl: 'https://shop.example.com' });
  assert.ok(!JSON.stringify(body).includes('v1:'), 'لا مفتاح وصولٍ في الردّ');
});

// ── POST /api/salla/scan ─────────────────────────────────────

function scanDeps(rows: SallaStore[], over: Partial<SallaScanDeps> = {}) {
  const started: StartInput[] = [];
  const deps: SallaScanDeps = {
    key: KEY,
    book: bookWith(rows),
    store: memoryStore(),
    start(input) {
      started.push(input);
      return { scanId: `scan-${started.length}`, demo: false, settled: Promise.resolve() };
    },
    schedule: () => undefined,
    env: () => undefined,
    now: () => NOW,
    ...over,
  };
  return { deps, started };
}

const scanReq = (body: unknown, session?: string) =>
  new Request('https://aitchek.online/api/salla/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(session === undefined ? {} : { Authorization: `Bearer ${session}` }) },
    body: JSON.stringify(body),
  });

const live = (merchant = '777') => signSession(merchant, new Date(NOW.getTime() + 3_600_000), KEY);

test('scan: بلا جلسة أو بجلسةٍ معطوبة 401، وبلا مفتاح 503', async () => {
  const { deps } = scanDeps([storeRow()]);
  assert.equal((await handleSallaScan(scanReq({}), deps)).status, 401);
  assert.equal((await handleSallaScan(scanReq({}, 'x.y.z'), deps)).status, 401);
  assert.equal((await handleSallaScan(scanReq({}, live()), { ...deps, key: null })).status, 503);
});

test('scan: متجرٌ أُزيل 404 ولو كانت جلسته سليمة', async () => {
  const { deps, started } = scanDeps([storeRow({ uninstalledAt: NOW })]);
  assert.equal((await handleSallaScan(scanReq({}, live()), deps)).status, 404);
  assert.equal(started.length, 0);
});

test('scan: دومين المتجر الخاصّ يغلب ما تكتبه الواجهة', async () => {
  const { deps, started } = scanDeps([storeRow()]);
  const res = await handleSallaScan(scanReq({ url: 'https://rival.example.org' }, live()), deps);
  assert.equal(res.status, 202);
  assert.equal(started[0]?.domain, 'shop.example.com');
  assert.equal(started[0]?.kind, 'quick');
});

test('scan: متجرٌ على رابط سلة المشترك يحتاج دومينه، ولا يُقبل مضيف سلة', async () => {
  const shared = storeRow({ url: 'https://salla.sa/my-store', domain: 'salla.sa' });
  const { deps, started } = scanDeps([shared]);
  assert.equal((await handleSallaScan(scanReq({}, live()), deps)).status, 400);
  const salla = await handleSallaScan(scanReq({ url: 'https://salla.sa/my-store' }, live()), deps);
  assert.equal(salla.status, 400);
  assert.equal(((await salla.json()) as { error: string }).error, 'own_domain_required');
  assert.equal((await handleSallaScan(scanReq({ url: 'not a url' }, live()), deps)).status, 400);

  const ok = await handleSallaScan(scanReq({ url: 'www.mine.example' }, live()), deps);
  assert.equal(ok.status, 202);
  assert.equal(started[0]?.domain, 'mine.example');
});

test('scan: الحدّ بالمتجر — الفحص الرابع في اليوم 429', async () => {
  const shared = storeRow({ url: 'https://salla.sa/my-store', domain: 'salla.sa' });
  const { deps } = scanDeps([shared]);
  for (const d of ['a.example', 'b.example', 'c.example']) {
    assert.equal((await handleSallaScan(scanReq({ url: d }, live()), deps)).status, 202);
  }
  const fourth = await handleSallaScan(scanReq({ url: 'd.example' }, live()), deps);
  assert.equal(fourth.status, 429);
});

test('isSallaOrigin: أصول سلة وحدها، وبـhttps', () => {
  assert.equal(isSallaOrigin('https://s.salla.sa'), true);
  assert.equal(isSallaOrigin('https://demo.salla.group'), true);
  assert.equal(isSallaOrigin('http://s.salla.sa'), false);
  assert.equal(isSallaOrigin('https://salla.sa.evil.example'), false);
  assert.equal(isSallaOrigin('https://evilsalla.sa'), false);
  assert.equal(isSallaOrigin('null'), false);
});
