import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ScanResult } from '@wakeelcheck/core';
import { memoryStore } from '@wakeelcheck/limits';
import { needsAttention, providerFailures, unmeasuredEngines } from '../lib/coverage';
import { shouldCache } from '../lib/launch';
import { alertOwner } from '../lib/alert';
import type { Mail } from '../lib/mailer';

const answer = (engine: 'chatgpt' | 'ai_mode', text = 'جواب') => ({
  questionId: 'q1',
  engine,
  answerText: text,
  citedUrls: [],
  storeMentioned: false,
  competitors: [],
  capturedAt: '2026-12-15T15:00:00Z',
  costMicros: 0,
});

const result = (over: Partial<ScanResult>): ScanResult => ({
  id: 's1',
  kind: 'quick',
  status: 'done',
  profile: null,
  questions: [],
  answers: [],
  security: [],
  rules: [],
  shareOfVoice: { store: 0, top: null, total: 0, byEngine: [] },
  ...over,
});

// exotech.com.sa، 15 ديسمبر 2026: كما حُفظ في Neon.
const exotech = result({
  answers: [answer('chatgpt'), answer('chatgpt')],
  warnings: ['ai_mode/q1: ai_mode: HTTP 402', 'ai_mode/q2: ai_mode: HTTP 402'],
});

test('محرّكٌ سقط في كلّ أسئلته بعطل مزوّد: «لم يُقَس»', () => {
  assert.deepEqual(unmeasuredEngines(exotech), ['ai_mode']);
  assert.deepEqual(providerFailures(exotech).map((f) => f.status), [402, 402]);
});

test('اسم المزوّد يُقرأ من الخطأ حين يذكره', () => {
  const r = result({ warnings: ['ai_mode/q1: ai_mode: HTTP 402 (SerpApi)'] });
  assert.equal(providerFailures(r)[0]?.provider, 'SerpApi');
});

test('سؤالٌ واحد سقط والآخر أجاب: المحرّك قيس', () => {
  const r = result({ answers: [answer('ai_mode')], warnings: ['ai_mode/q1: ai_mode: fetch failed'] });
  assert.deepEqual(unmeasuredEngines(r), []);
});

test('«لا ملخّص على هذا السطح» نتيجةٌ لا عطل', () => {
  const r = result({
    answers: [answer('chatgpt')],
    warnings: ['ai_overviews/q1: ai_overviews: no answer on this surface'],
  });
  assert.deepEqual(unmeasuredEngines(r), []);
  assert.deepEqual(providerFailures(r), []);
});

test('التقرير الناقص لا يُخزَّن في الكاش، والكامل يُخزَّن', () => {
  assert.equal(shouldCache(exotech, false), false);
  assert.equal(shouldCache(result({ answers: [answer('chatgpt'), answer('ai_mode')] }), false), true);
});

test('ما يستدعي الرئيس: 401 و402 و403 و429 و5xx، لا الانقطاع العابر', () => {
  assert.equal(needsAttention({ engine: 'ai_mode', status: 402, provider: null }), true);
  assert.equal(needsAttention({ engine: 'ai_mode', status: 429, provider: null }), true);
  // 18 ديسمبر 2026: 5xx بقي بعد الإعادة يُبلَّغ أيضاً — زبونٌ رأى جزءاً لم يُفحص.
  assert.equal(needsAttention({ engine: 'ai_mode', status: 503, provider: 'SerpApi' }), true);
  assert.equal(needsAttention({ engine: 'ai_mode', status: 404, provider: null }), false);
  assert.equal(needsAttention({ engine: 'ai_mode', status: null, provider: null }), false);
});

test('التنبيه: مرّة لكلّ عطل في اليوم، وبلا بريد زائر ولا مفتاح', async () => {
  const store = memoryStore();
  const sent: Mail[] = [];
  const error = console.error;
  const logged: string[] = [];
  console.error = (m: unknown) => void logged.push(String(m));
  const deps = {
    store,
    mailer: async (m: Mail) => void sent.push(m),
    to: 'owner@example.com',
    site: 'https://aitchek.online',
    now: () => new Date('2026-12-15T15:00:00Z'),
  };
  try {
    const failures = providerFailures(exotech).filter(needsAttention);
    assert.equal(await alertOwner(failures, { domain: 'exotech.com.sa', scanId: 's1' }, deps), 1, 'السؤالان عطلٌ واحد');
    assert.equal(await alertOwner(failures, { domain: 'other.sa', scanId: 's2' }, deps), 0, 'لا تكرار في اليوم نفسه');
  } finally {
    console.error = error;
  }
  assert.equal(sent.length, 1);
  assert.match(sent[0]?.subject ?? '', /ai_mode HTTP 402/);
  assert.match(sent[0]?.text ?? '', /الرصيد نفد/);
  assert.ok(logged.some((l) => l.includes('ai_mode · HTTP 402')), 'يُكتب في Logs ولو بلا بريد');
});

test('بلا Resend أو بلا ALERT_EMAIL: يُكتب في Logs فقط', async () => {
  const error = console.error;
  const logged: string[] = [];
  console.error = (m: unknown) => void logged.push(String(m));
  try {
    const n = await alertOwner(
      [{ engine: 'ai_mode', status: 402, provider: 'SerpApi' }],
      { domain: 'x.sa', scanId: 's3' },
      { store: memoryStore(), mailer: null, to: null, site: 'https://aitchek.online', now: () => new Date() }
    );
    assert.equal(n, 1);
  } finally {
    console.error = error;
  }
  assert.ok(logged.some((l) => l.includes('SerpApi')));
});
