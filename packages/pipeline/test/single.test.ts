import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { FetchResult } from '@wakeelcheck/core';
import { fakeProvider } from '@wakeelcheck/llm';
import { askSingle, mentionVerdict, type SingleDeps, type SingleRequest } from '../src/single.ts';

const Q = 'Where can I order whole-bean decaf coffee in the US?';
const REQ: SingleRequest = { domain: 'maplearc.example', engine: 'chatgpt', market: 'US', country: 'the United States', language: 'en', question: Q };

const page = (): FetchResult => ({
  status: 200, headers: {}, body: '<html lang="en"><head><title>Maple Arc Coffee</title></head><body>coffee</body></html>',
  ttfbMs: 5, finalUrl: 'https://maplearc.example/', redirects: 0,
});

function deps(o: { answer?: string; rivals?: unknown[]; brand?: string | null; questions?: string[]; fetchPage?: SingleDeps['fetchPage']; ask?: SingleDeps['askEngine'] } = {}) {
  const asked: [string, string, string][] = [];
  const d: SingleDeps = {
    fetchPage: o.fetchPage ?? (async () => page()),
    askEngine: async (e, q, l) => {
      asked.push([e, q, l]);
      return o.ask !== undefined ? o.ask(e, q, l) : { text: o.answer ?? '', citedUrls: ['https://example.org/a'], costMicros: 500 };
    },
    llm: fakeProvider({
      scripts: [
        { match: /العدد المطلوب/, reply: JSON.stringify({ questions: (o.questions ?? []).map((text) => ({ text, intent: 'discovery' })) }) },
        { match: /النطاق:/, reply: JSON.stringify({ category: 'decaf coffee', city: null, brandName: o.brand === undefined ? 'Maple Arc' : o.brand }) },
      ],
      fallbackReply: JSON.stringify({ competitors: o.rivals ?? [] }),
      costMicrosPerCall: 10,
    }),
    now: () => new Date('2026-12-23T23:30:00Z'),
  };
  return { d, asked };
}
const ok = async (o: Parameters<typeof deps>[0], req = REQ) => {
  const out = await askSingle(req, deps(o).d);
  assert.ok(out.ok, JSON.stringify(out));
  return out;
};

test('المتجر ظهر، والجواب والسؤال حرفيّان، والسوق من الطلب', async () => {
  const answer = '**Maple Arc** is a good pick.\n\n- Birch Roasters too.';
  const { d, asked } = deps({ answer, rivals: [{ name: 'Birch Roasters', domain: null, kind: 'store' }] });
  const out = await askSingle(REQ, d);
  assert.ok(out.ok);
  assert.equal(out.mentioned, true);
  assert.equal(out.answer, answer);
  assert.equal(out.question, Q);
  assert.equal(out.competitor, 'Birch Roasters');
  assert.deepEqual(asked, [['chatgpt', Q, 'en-US']]);
  assert.ok(out.costMicros >= 500);
});

test('غاب وظهر منافس. ومنافسٌ لا يرد في الجواب لا يُنقل', async () => {
  const out = await ok({ answer: 'Try Birch Roasters for whole-bean decaf.', rivals: [{ name: 'Invented Beans', domain: null }, { name: 'Birch Roasters', domain: null }] });
  assert.equal(out.mentioned, false);
  assert.equal(out.competitor, 'Birch Roasters');
});

test('غاب ولا منافس: null لا تخمين. وعلامةٌ مصنّعة ليست منافساً', async () => {
  assert.equal((await ok({ answer: 'Look for local roasters near you.' })).competitor, null);
  assert.equal((await ok({ answer: 'Illy beans are popular.', rivals: [{ name: 'Illy', domain: null, kind: 'brand' }] })).competitor, null);
});

test('الشكّ null: اسمٌ كُتب متّصلاً، أو اسم متجرٍ مجهول، أو اسمٌ من كلمات السؤال', async () => {
  assert.equal((await ok({ answer: 'Try M.a.p.l.e Arc Roasters.', brand: 'Maplearc Coffee' })).mentioned, null);
  assert.equal((await ok({ answer: 'MapleArc-Coffee ships nationwide.', brand: null })).mentioned, true, 'النطاق نفسه دليل');
  assert.equal((await ok({ answer: 'Try Birch Roasters.', brand: null })).mentioned, null);
  const profile = { domain: 'decaf.example', platform: 'custom', category: '', city: null, country: null, locale: 'en-US', currency: null, productUrls: [] } as const;
  assert.equal(mentionVerdict('Decaf is easy to find.', 'Where can I buy good beans, decaf only?', { ...profile, productUrls: [] }, 'Decaf'), null);
});

test('موقعٌ لا يُقرأ: يُسأل السؤال المكتوب والحكم null، وبلا سؤال فشلٌ قابلٌ للإعادة', async () => {
  const fetchPage = async (): Promise<FetchResult> => { throw new Error('blocked'); };
  assert.equal((await ok({ answer: 'Try Birch Roasters.', fetchPage })).mentioned, null);
  const { question: _q, ...bare } = REQ;
  const { d, asked } = deps({ fetchPage });
  assert.deepEqual(await askSingle(bare, d), { ok: false, code: 'store_unreachable', retryable: true, costMicros: 0 });
  assert.equal(asked.length, 0, 'لا يُدفع سؤال');
});

test('السؤال المولَّد لا يسمّي المتجر، والمرسَل باسمه يُرفض قبل الدفع', async () => {
  const { question: _q, ...bare } = REQ;
  const out = await ok({ answer: 'x y z', questions: ['Is Maple Arc a good coffee store?', 'Where can I buy decaf beans online?'] }, bare);
  assert.equal(out.question, 'Where can I buy decaf beans online?');
  const { d, asked } = deps({ answer: 'x' });
  const bad = await askSingle({ ...REQ, question: 'Is Maple Arc good for decaf coffee?' }, d);
  assert.ok(!bad.ok && bad.code === 'question_names_store' && !bad.retryable);
  assert.equal(asked.length, 0);
});

test('فشل المحرّك فشلٌ لا غياب، ومعه هل تنفع الإعادة', async () => {
  for (const [message, code, retryable] of [
    ['chatgpt: HTTP 500', 'engine_unavailable', true],
    ['ai_mode: HTTP 429 (SerpApi): slow down', 'engine_unavailable', true],
    ['ai_mode: HTTP 402 (SerpApi)', 'engine_unavailable', false],
    ['ai_mode: monthly reserve kept for subscribers (SerpApi)', 'quota_reserved', false],
    ['ai_mode: no answer on this surface', 'no_answer', true],
  ] as const) {
    const out = await askSingle(REQ, deps({ ask: async () => { throw new Error(message); } }).d);
    assert.ok(!out.ok, message);
    assert.deepEqual([out.code, out.retryable], [code, retryable], message);
  }
});
