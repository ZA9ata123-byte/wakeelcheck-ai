import { test } from 'node:test';
import assert from 'node:assert/strict';
import { StoreUnavailableError, memoryStore } from '@wakeelcheck/limits';
import type { SingleOutcome, SingleRequest } from '@wakeelcheck/pipeline';
import { handleInternalCreate, handleInternalRead, handleInternalReview, type InternalDeps } from '../lib/internal-scan';

const KEY = ['internal', 'x'.repeat(32)].join('-');
const REVIEW = ['review', 'y'.repeat(32)].join('-');
const BODY = { domain: 'https://www.MapleArc.example/shop', market: 'US', language: 'en', engine: 'ChatGPT', question: 'Where can I order whole-bean decaf coffee in the US?' };
const GOOD: SingleOutcome = { ok: true, question: BODY.question, answer: 'Try Birch Roasters for whole-bean decaf.', sources: ['https://example.org/a'], mentioned: false, competitor: 'Birch Roasters', askedAt: new Date('2026-12-23T23:59:00Z'), costMicros: 1200 };

function world(o: { env?: Record<string, string>; outcome?: SingleOutcome | (() => Promise<SingleOutcome>); hang?: boolean } = {}) {
  let now = new Date('2026-12-23T10:00:00Z');
  const env: Record<string, string> = { INTERNAL_API_KEY: KEY, INTERNAL_REVIEW_KEY: REVIEW, ...o.env };
  const asked: SingleRequest[] = [];
  const tasks: Promise<void>[] = [];
  const deps: InternalDeps = {
    store: memoryStore({ now: () => now.getTime() }),
    env: (n) => env[n],
    now: () => now,
    schedule: (t) => void tasks.push(t),
    ask: async (r) => {
      asked.push(r);
      if (o.hang === true) return new Promise<never>(() => {});
      const out = o.outcome ?? GOOD;
      return typeof out === 'function' ? out() : out;
    },
  };
  const bearer = (key: string | null): Record<string, string> => (key === null ? {} : { authorization: `Bearer ${key}` });
  return {
    deps, asked,
    settle: () => Promise.all(tasks),
    tick: (ms: number) => { now = new Date(now.getTime() + ms); },
    post: (body: unknown, idem: string | null = 'batch-1:row-1', key: string | null = KEY) =>
      handleInternalCreate(new Request('https://x/api/internal/v1/scans', { method: 'POST', headers: { ...bearer(key), ...(idem === null ? {} : { 'idempotency-key': idem }) }, body: typeof body === 'string' ? body : JSON.stringify(body) }), deps),
    get: (id: string, key: string | null = KEY) => handleInternalRead(new Request('https://x', { headers: bearer(key) }), id, deps),
    review: (id: string, body: unknown, key: string | null = REVIEW) => handleInternalReview(new Request('https://x', { method: 'POST', headers: bearer(key), body: JSON.stringify(body) }), id, deps),
  };
}
const idOf = async (r: Response) => ((await r.clone().json()) as { id: string }).id;
const errOf = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;

test('مغلقة بلا سرّ أو بسرٍّ قصير، و401 بغيره، ولا فحص يُدفع', async () => {
  for (const bad of ['', 'short']) {
    const w = world({ env: { INTERNAL_API_KEY: bad } });
    assert.equal((await w.post(BODY, 'batch-1:row-1', bad)).status, 503);
    assert.equal((await w.get(`scan_${'a'.repeat(24)}`, bad)).status, 503);
  }
  const w = world();
  for (const key of [null, 'nope', REVIEW]) assert.equal((await w.post(BODY, 'batch-1:row-1', key)).status, 401);
  assert.equal(w.asked.length, 0);
});

test('202 ثم النتيجة بحقول العقد نفسها، ولا شيء غيرها', async () => {
  const w = world();
  const created = await w.post(BODY);
  assert.equal(created.status, 202);
  const id = await idOf(created);
  assert.deepEqual(await created.json(), { id, status: 'queued' });
  await w.settle();
  const res = await w.get(id);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await res.json(), {
    id, status: 'completed', review: { status: 'pending' },
    scans: [{ id, domain: 'maplearc.example', market: 'US', checked_on: '2026-12-23', engine: 'ChatGPT', question: BODY.question, answer: 'Try Birch Roasters for whole-bean decaf.', store_mentioned: false, competitor: 'Birch Roasters', verified: false, sources: ['https://example.org/a'] }],
  });
  assert.deepEqual(w.asked, [{ domain: 'maplearc.example', market: 'US', country: 'the United States', language: 'en', engine: 'chatgpt', question: BODY.question }]);
});

test('المفتاح نفسه: فحصٌ واحد ولو وصلا معاً. ومحتوى آخر: 409', async () => {
  const w = world();
  const [a, b] = await Promise.all([w.post(BODY), w.post(BODY)]);
  assert.equal(await idOf(a), await idOf(b));
  await w.settle();
  assert.equal(((await (await w.post(BODY)).json()) as { status: string }).status, 'completed');
  assert.equal(w.asked.length, 1);
  const other = await w.post({ ...BODY, engine: 'Google AI Mode' });
  assert.equal(other.status, 409);
  assert.equal(await errOf(other), 'idempotency_conflict');
  assert.equal((await w.post(BODY, 'batch-1:row-2')).status, 202);
});

test('الطلب المعيب يُرفض قبل الدفع: verified، والعناوين الداخلية، والسوق والمحرّك', async () => {
  const w = world();
  for (const patch of [
    { verified: true }, { domain: 'localhost' }, { domain: '127.0.0.1' }, { domain: '169.254.169.254' }, { domain: '[::1]' }, { domain: 'db.internal' }, { domain: '2130706433' },
    { market: 'FR' }, { language: 'fr' }, { engine: 'chatgpt' }, { engine: 'toString' }, { question: 'short' }, { question: 'x'.repeat(301) }, { question: 'Is maplearc.example a good store?' },
  ]) assert.equal((await w.post({ ...BODY, ...patch })).status, 422, JSON.stringify(patch));
  assert.equal((await w.post('{')).status, 400);
  for (const idem of [null, 'short', 'has space in it']) assert.equal((await w.post(BODY, idem)).status, 400);
  assert.equal(w.asked.length, 0);
});

test('السقف اليومي يُضبط، والمرفوض لا يحرق مفتاحه: يُقبل غداً', async () => {
  const w = world({ env: { INTERNAL_SCANS_PER_DAY: '1' } });
  assert.equal((await w.post(BODY, 'batch-1:row-1')).status, 202);
  const over = await w.post(BODY, 'batch-1:row-2');
  assert.equal(over.status, 429);
  assert.equal(over.headers.get('retry-after'), String(14 * 3600));
  w.tick(15 * 3_600_000);
  assert.equal((await w.post(BODY, 'batch-1:row-2')).status, 202);
  assert.equal((await world({ env: { INTERNAL_SCANS_PER_DAY: '0' } }).post(BODY)).status, 429, 'صفر يوقفها');
});

test('الإنفاق يدخل السقف الشهريّ المشترك، وبلوغه يوقفها', async () => {
  const w = world({ env: { MAX_MONTHLY_SPEND_USD: '1' }, outcome: { ...GOOD, costMicros: 1_000_000 } });
  await w.post(BODY);
  await w.settle();
  assert.equal(await errOf(await w.post(BODY, 'batch-1:row-2')), 'budget_exceeded');
});

test('فشل المحرّك: failed ورمزٌ وretryable، ولا scans', async () => {
  const w = world({ outcome: { ok: false, code: 'engine_unavailable', retryable: true, costMicros: 0 } });
  const id = await idOf(await w.post(BODY));
  await w.settle();
  assert.deepEqual(await (await w.get(id)).json(), { id, status: 'failed', error: { code: 'engine_unavailable', retryable: true } });
  const crash = world({ outcome: async () => { throw new Error(`secret ${KEY}`); } });
  const id2 = await idOf(await crash.post(BODY));
  await crash.settle();
  const text = await (await crash.get(id2)).text();
  assert.match(text, /internal_error/);
  assert.ok(!text.includes(KEY));
});

test('فحصٌ ماتت دالّته يُعلَن timeout ولا يبقى جارياً', async () => {
  const w = world({ hang: true });
  const id = await idOf(await w.post(BODY));
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual(await (await w.get(id)).json(), { id, status: 'running' });
  w.tick(181_000);
  assert.deepEqual(await (await w.get(id)).json(), { id, status: 'failed', error: { code: 'timeout', retryable: true } });
});

test('verified للمراجع وحده، وبمفتاحٍ غير مفتاح الطالب', async () => {
  const w = world();
  const running = world({ hang: true });
  assert.equal((await running.review(await idOf(await running.post(BODY)), { decision: 'approved' })).status, 409, 'قبل الاكتمال');
  const id = await idOf(await w.post(BODY));
  await w.settle();
  assert.equal((await w.review(id, { decision: 'approved' }, KEY)).status, 401);
  const res = (await (await w.review(id, { decision: 'approved' })).json()) as { review: { status: string }; scans: { verified: boolean }[] };
  assert.equal(res.review.status, 'approved');
  assert.equal(res.scans[0]?.verified, true);
  const again = (await (await w.review(id, { decision: 'rejected' })).json()) as { scans: { verified: boolean }[] };
  assert.equal(again.scans[0]?.verified, false);
  assert.equal((await world({ env: { INTERNAL_REVIEW_KEY: KEY } }).review(id, { decision: 'approved' }, KEY)).status, 503);
  assert.equal((await world({ env: { INTERNAL_REVIEW_KEY: '' } }).review(id, { decision: 'approved' }, '')).status, 503);
});

test('المراجع يحسم الشكّ قبل الاعتماد، ولا يكتب منافساً ليس في الجواب', async () => {
  const w = world({ outcome: { ...GOOD, mentioned: null } });
  const id = await idOf(await w.post(BODY));
  await w.settle();
  assert.equal(await errOf(await w.review(id, { decision: 'approved' })), 'store_mentioned_required');
  assert.equal((await w.review(id, { decision: 'approved', store_mentioned: false, competitor: 'Other Shop' })).status, 422);
  const res = await w.review(id, { decision: 'approved', store_mentioned: false, competitor: null });
  assert.deepEqual(((await res.json()) as { scans: { competitor: unknown; store_mentioned: unknown; answer: string }[] }).scans.map((s) => [s.competitor, s.store_mentioned, s.answer]), [[null, false, 'Try Birch Roasters for whole-bean decaf.']]);
});

test('بلا مفاتيح محرّكات: 503، لا بيانات نموذجية. ومخزنٌ ساقط: 503. ومعرّفٌ غريب: 404', async () => {
  const w = world();
  assert.equal(await errOf(await handleInternalCreate(new Request('https://x', { method: 'POST', headers: { authorization: `Bearer ${KEY}`, 'idempotency-key': 'batch-1:row-1' }, body: JSON.stringify(BODY) }), { ...w.deps, ask: null })), 'engines_not_configured');
  const down = { ...w.deps, store: { ...w.deps.store, get: async () => { throw new StoreUnavailableError('down'); }, incrBy: async () => { throw new StoreUnavailableError('down'); } } };
  assert.equal((await handleInternalRead(new Request('https://x', { headers: { authorization: `Bearer ${KEY}` } }), `scan_${'a'.repeat(24)}`, down)).status, 503);
  for (const id of ['x', '../lead', `scan_${'a'.repeat(24)}`]) assert.equal((await w.get(id)).status, 404);
});
