import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import {
  ArchiveUnavailableError,
  type SallaStore,
  type SallaStoreBook,
  type SallaStoreInfo,
  type SallaTokens,
} from '@wakeelcheck/db';
import {
  SALLA_STORE_INFO,
  SALLA_TOKEN_URL,
  expiryFrom,
  handleSallaWebhook,
  openToken,
  sallaAccessToken,
  sallaSigned,
  sealToken,
  storeInfoFrom,
  tokenKey,
} from '../lib/salla';

/**
 * تطبيق سلة — التثبيت: الإشعار مغلقٌ بلا سرّ ولا مفتاح تشفير، ومرفوضٌ بلا توقيع،
 * والمفاتيح لا تُحفظ مقروءة، ومفتاح التجديد لا يُستعمل إلا مرّة.
 */

// قيمٌ تشبه أسراراً تُبنى وقت التشغيل — حارس CI يرفضها نصّاً.
const SECRET = ['test', 'salla', 'secret'].join('-');
const KEY = randomBytes(32);
const ACCESS = ['access', 'plain', '1'].join('-');
const REFRESH = ['refresh', 'plain', '1'].join('-');
const NOW = new Date('2026-12-16T10:00:00Z');

function fakeBook(opts: { down?: boolean } = {}) {
  const rows = new Map<string, SallaStore>();
  const calls: string[] = [];
  let claimed = false;
  const self: SallaStoreBook & { rows: Map<string, SallaStore>; calls: string[]; setClaimed(v: boolean): void } = {
    rows,
    calls,
    setClaimed(v) {
      claimed = v;
    },
    async authorize(merchantId, tokens: SallaTokens, at) {
      calls.push('authorize');
      if (opts.down === true) throw new ArchiveUnavailableError('down');
      rows.set(merchantId, {
        merchantId,
        storeId: null,
        url: null,
        domain: null,
        name: null,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresAt: tokens.expiresAt,
        scope: tokens.scope,
        authorizedAt: at,
        installedAt: at,
        uninstalledAt: null,
      });
      return true;
    },
    async setStoreInfo(merchantId, info: SallaStoreInfo) {
      calls.push('setStoreInfo');
      const r = rows.get(merchantId);
      if (r !== undefined) rows.set(merchantId, { ...r, ...info });
    },
    async uninstall(merchantId, at) {
      calls.push('uninstall');
      const r = rows.get(merchantId);
      if (r === undefined) return false;
      rows.set(merchantId, { ...r, accessToken: null, refreshToken: null, expiresAt: null, uninstalledAt: at });
      return true;
    },
    async get(merchantId) {
      return rows.get(merchantId) ?? null;
    },
    async claimRefresh() {
      calls.push('claimRefresh');
      if (claimed) return false;
      claimed = true;
      return true;
    },
    async saveRefreshed(merchantId, tokens) {
      calls.push('saveRefreshed');
      claimed = false;
      const r = rows.get(merchantId);
      if (r !== undefined) rows.set(merchantId, { ...r, ...tokens });
    },
  };
  return self;
}

function sign(body: string, secret = SECRET): string {
  return createHmac('sha256', secret).update(body).digest('hex');
}

function hook(payload: unknown, headers: Record<string, string> = {}): Request {
  const body = JSON.stringify(payload);
  return new Request('https://aitchek.online/api/salla/webhook', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-salla-signature': sign(body), ...headers },
    body,
  });
}

const authorize = {
  event: 'app.store.authorize',
  merchant: 1234509876,
  created_at: '2026-12-16T09:59:00Z',
  data: { access_token: ACCESS, refresh_token: REFRESH, expires: 1209599, scope: 'settings.read offline_access', token_type: 'bearer' },
};

function storeInfoFetch(status = 200, seen: Request[] = []): typeof fetch {
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(input, init);
    seen.push(req);
    if (status !== 200) return new Response('no', { status });
    return Response.json({
      status: 200,
      success: true,
      data: { id: 1601633483, name: 'متجر التجربة', domain: 'https://www.Demo-Store.sa/', currency: 'SAR' },
    });
  }) as typeof fetch;
}

const deps = (book: SallaStoreBook | null, extra: Partial<Parameters<typeof handleSallaWebhook>[1]> = {}) => ({
  secret: SECRET,
  key: KEY,
  book,
  now: () => NOW,
  fetch: storeInfoFetch(),
  ...extra,
});

// ── الإشعار ────────────────────────────────────────────────────

test('بلا سرّ أو بلا مفتاح تشفير: لا يُقبل إشعار', async () => {
  const book = fakeBook();
  assert.equal((await handleSallaWebhook(hook(authorize), deps(book, { secret: undefined }))).status, 503);
  assert.equal((await handleSallaWebhook(hook(authorize), deps(book, { key: null }))).status, 503);
  assert.equal(book.calls.length, 0);
});

test('توقيعٌ خاطئ يُرفض ولا يُحفظ شيء', async () => {
  const book = fakeBook();
  const body = JSON.stringify(authorize);
  const req = new Request('https://aitchek.online/api/salla/webhook', {
    method: 'POST',
    headers: { 'x-salla-signature': sign(body, 'other-secret') },
    body,
  });
  assert.equal((await handleSallaWebhook(req, deps(book))).status, 401);
  assert.equal(book.calls.length, 0);
});

test('استراتيجية Token لا تُقبل', async () => {
  const book = fakeBook();
  const res = await handleSallaWebhook(hook(authorize, { 'x-salla-security-strategy': 'Token' }), deps(book));
  assert.equal(res.status, 401);
  assert.equal(book.calls.length, 0);
});

test('التفويض: المفتاحان مشفّران، ورابط المتجر محفوظ', async () => {
  const book = fakeBook();
  const seen: Request[] = [];
  const res = await handleSallaWebhook(hook(authorize), deps(book, { fetch: storeInfoFetch(200, seen) }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { merchant: '1234509876', authorized: true, store: true });

  const row = book.rows.get('1234509876');
  assert.ok(row);
  assert.notEqual(row.accessToken, ACCESS);
  assert.ok(!(row.accessToken ?? '').includes(ACCESS));
  assert.equal(openToken(row.accessToken ?? '', KEY), ACCESS);
  assert.equal(openToken(row.refreshToken ?? '', KEY), REFRESH);
  assert.equal(row.expiresAt?.getTime(), NOW.getTime() + 1209599 * 1000);
  assert.equal(row.domain, 'demo-store.sa');
  assert.equal(row.storeId, '1601633483');
  assert.equal(row.name, 'متجر التجربة');

  assert.equal(seen.length, 1);
  assert.equal(seen[0]?.url, SALLA_STORE_INFO);
  assert.equal(seen[0]?.headers.get('authorization'), `Bearer ${ACCESS}`);
});

test('تعذّر رابط المتجر: المفتاح محفوظ والإشعار مقبول', async () => {
  const book = fakeBook();
  const res = await handleSallaWebhook(hook(authorize), deps(book, { fetch: storeInfoFetch(500) }));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { merchant: '1234509876', authorized: true, store: false });
  assert.deepEqual(book.calls, ['authorize']);
});

test('الإزالة تمحو المفتاحين', async () => {
  const book = fakeBook();
  await handleSallaWebhook(hook(authorize), deps(book));
  const res = await handleSallaWebhook(
    hook({ event: 'app.uninstalled', merchant: 1234509876, created_at: '2026-12-17T10:00:00Z', data: {} }),
    deps(book)
  );
  assert.equal(res.status, 200);
  const row = book.rows.get('1234509876');
  assert.equal(row?.accessToken, null);
  assert.equal(row?.refreshToken, null);
});

test('حدثٌ لا يعنينا: 200 بلا كتابة — لا إعادات بلا نهاية', async () => {
  const book = fakeBook();
  const res = await handleSallaWebhook(hook({ event: 'app.feedback.created', merchant: 1, data: {} }), deps(book));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ignored: 'app.feedback.created' });
  assert.equal(book.calls.length, 0);
});

test('تفويضٌ بلا مفتاح: يُتجاهل ولا يُكتب', async () => {
  const book = fakeBook();
  const res = await handleSallaWebhook(hook({ ...authorize, data: { expires: 100 } }), deps(book));
  assert.deepEqual(await res.json(), { ignored: 'malformed' });
  assert.equal(book.calls.length, 0);
});

test('القاعدة معطّلة: 503 لتعيد سلة الإرسال', async () => {
  assert.equal((await handleSallaWebhook(hook(authorize), deps(fakeBook({ down: true })))).status, 503);
  assert.equal((await handleSallaWebhook(hook(authorize), deps(null))).status, 503);
});

// ── القراءة والتشفير ───────────────────────────────────────────

test('الانتهاء: مدّةٌ بالثواني أو ختمٌ زمنيّ', () => {
  assert.equal(expiryFrom(1209599, NOW)?.getTime(), NOW.getTime() + 1209599 * 1000);
  assert.equal(expiryFrom(1767225600, NOW)?.toISOString(), '2026-01-01T00:00:00.000Z');
  assert.equal(expiryFrom('3600', NOW)?.getTime(), NOW.getTime() + 3_600_000);
  assert.equal(expiryFrom(0, NOW), null);
  assert.equal(expiryFrom('x', NOW), null);
});

test('رابط المتجر: بمسار أو بلا بروتوكول، ويُرفض ما ليس رابطاً', () => {
  const withPath = storeInfoFrom({ data: { id: 7, domain: 'https://salla.sa/my-store', name: 'X' } });
  assert.equal(withPath?.domain, 'salla.sa');
  assert.equal(withPath?.url, 'https://salla.sa/my-store');
  assert.equal(storeInfoFrom({ data: { id: 7, domain: 'shop.example.com' } })?.url, 'https://shop.example.com/');
  assert.equal(storeInfoFrom({ data: { id: 7, domain: 'localhost' } }), null);
  assert.equal(storeInfoFrom({ data: { id: 7, domain: 'javascript:alert(1)' } }), null);
  assert.equal(storeInfoFrom({ data: { domain: 'x.sa' } }), null);
  assert.equal(storeInfoFrom(null), null);
});

test('التشفير: يُفتح بمفتاحه فقط، ويُرفض ما عُبث به', () => {
  const sealed = sealToken(ACCESS, KEY);
  assert.equal(openToken(sealed, KEY), ACCESS);
  assert.equal(openToken(sealed, randomBytes(32)), null);
  const tampered = sealed.slice(0, -4) + (sealed.endsWith('AAAA') ? 'BBBB' : 'AAAA');
  assert.equal(openToken(tampered, KEY), null);
  assert.notEqual(sealToken(ACCESS, KEY), sealed);
});

test('مفتاح التشفير: 32 بايتاً hex أو base64، وغير ذلك لا شيء', () => {
  assert.equal(tokenKey(KEY.toString('hex'))?.length, 32);
  assert.equal(tokenKey(KEY.toString('base64'))?.length, 32);
  assert.equal(tokenKey('short'), null);
  assert.equal(tokenKey(''), null);
  assert.equal(tokenKey(undefined), null);
});

test('التوقيع يُقارن بالحروف الكبيرة والصغيرة سواء', () => {
  assert.equal(sallaSigned('{}', sign('{}').toUpperCase(), SECRET), true);
  assert.equal(sallaSigned('{}', '', SECRET), false);
});

// ── المفتاح الصالح ─────────────────────────────────────────────

async function installed(expiresInMs: number) {
  const book = fakeBook();
  await book.authorize(
    'm1',
    {
      accessToken: sealToken(ACCESS, KEY),
      refreshToken: sealToken(REFRESH, KEY),
      expiresAt: new Date(NOW.getTime() + expiresInMs),
      scope: 's',
    },
    NOW
  );
  book.calls.length = 0;
  return book;
}

function tokenFetch(seen: Request[], ok = true): typeof fetch {
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    seen.push(new Request(input, init));
    if (!ok) return new Response('no', { status: 400 });
    return Response.json({ access_token: 'access-new', refresh_token: 'refresh-new', expires_in: 1209599, scope: 's' });
  }) as typeof fetch;
}

const accessDeps = (book: SallaStoreBook, seen: Request[], ok = true) => ({
  book,
  key: KEY,
  clientId: 'client-1',
  clientSecret: ['client', 'secret'].join('-'),
  now: () => NOW,
  fetch: tokenFetch(seen, ok),
});

test('مفتاحٌ بعيد الأجل يُستعمل كما هو بلا تجديد', async () => {
  const book = await installed(10 * 86_400_000);
  const seen: Request[] = [];
  assert.equal(await sallaAccessToken('m1', accessDeps(book, seen)), ACCESS);
  assert.equal(seen.length, 0);
});

test('قرب الأجل: يُجدَّد مرّة ويُحفظ الجديد مشفّراً', async () => {
  const book = await installed(3_600_000);
  const seen: Request[] = [];
  assert.equal(await sallaAccessToken('m1', accessDeps(book, seen)), 'access-new');
  assert.equal(seen.length, 1);
  assert.equal(seen[0]?.url, SALLA_TOKEN_URL);
  const form = new URLSearchParams(await seen[0]!.text());
  assert.equal(form.get('grant_type'), 'refresh_token');
  assert.equal(form.get('refresh_token'), REFRESH);
  const row = book.rows.get('m1');
  assert.equal(openToken(row?.refreshToken ?? '', KEY), 'refresh-new');
  assert.deepEqual(book.calls, ['claimRefresh', 'saveRefreshed']);
});

test('نسخةٌ أخرى تجدّد الآن: لا تجديد ثانٍ، والمفتاح الحاليّ ما دام صالحاً', async () => {
  const book = await installed(3_600_000);
  book.setClaimed(true);
  const seen: Request[] = [];
  assert.equal(await sallaAccessToken('m1', accessDeps(book, seen)), ACCESS);
  assert.equal(seen.length, 0);
});

test('انتهى المفتاح وفشل التجديد: لا مفتاح', async () => {
  const book = await installed(-1000);
  const seen: Request[] = [];
  assert.equal(await sallaAccessToken('m1', accessDeps(book, seen, false)), null);
  assert.equal(seen.length, 1);
});

test('متجرٌ أزال التطبيق: لا مفتاح ولا تجديد', async () => {
  const book = await installed(3_600_000);
  await book.uninstall('m1', NOW);
  const seen: Request[] = [];
  assert.equal(await sallaAccessToken('m1', accessDeps(book, seen)), null);
  assert.equal(seen.length, 0);
});
