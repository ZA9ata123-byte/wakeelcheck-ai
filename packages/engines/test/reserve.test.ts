import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keepReserve, serpApiSearchesLeft, type EngineClient } from '../src/index.ts';

/**
 * 22 ديسمبر 2026: 250 بحثاً مجانياً في الشهر لا غير حتى أوّل مشترك. آخرها
 * للمتابعة المدفوعة: الفحص المجاني يتوقّف عن سؤال Google قبل أن تنفد.
 */

const KEY = ['test', 'serp', 'key'].join('-');
const fake = (engine: EngineClient['engine'], asked: string[]): EngineClient => ({
  engine,
  available: true,
  async ask() {
    asked.push(engine);
    return { text: 'جواب', citedUrls: [], costMicros: 0 };
  },
});

async function outcome(left: number | null, reserve = 80) {
  const asked: string[] = [];
  let checks = 0;
  const engines = keepReserve([fake('chatgpt', asked), fake('ai_mode', asked), fake('ai_overviews', asked)], {
    left: async () => (checks++, left),
    reserve,
  });
  const errors: string[] = [];
  // سؤالان معاً لكلّ محرّك، كالفحص المجاني.
  await Promise.all([...engines, ...engines].map((e) => e.ask('سؤال', 'ar-SA').catch((err: Error) => errors.push(err.message))));
  return { asked, errors, checks };
}

test('بقي ما يكفي: كلّ المحرّكات تُسأل، والرصيد يُقرأ مرّةً واحدة للفحص', async () => {
  const r = await outcome(81);
  assert.equal(r.asked.length, 6);
  assert.equal(r.checks, 1);
});

test('وصل الاحتياطي: سطحا Google لا يُسألان، وChatGPT يبقى', async () => {
  const r = await outcome(80);
  assert.deepEqual([...new Set(r.asked)], ['chatgpt']);
  assert.equal(r.errors.length, 4);
  for (const e of r.errors) assert.match(e, /monthly reserve/);
});

test('تعذّرت قراءة الرصيد: يُسأل Google كالمعتاد', async () => {
  assert.equal((await outcome(null)).asked.length, 6);
});

test('احتياطيّ صفر يُطفئ الحماية', async () => {
  const r = await outcome(0, 0);
  assert.equal(r.asked.length, 6);
  assert.equal(r.checks, 0);
});

test('الرصيد من حساب SerpApi، وأيّ عطل أو شكلٍ غريب يعود null بلا خطأ', async () => {
  const original = globalThis.fetch;
  const reply = async (make: () => Response): Promise<number | null> => {
    globalThis.fetch = (async (u: string | URL) => {
      assert.equal(new URL(String(u)).pathname, '/account.json');
      return make();
    }) as typeof fetch;
    return serpApiSearchesLeft(KEY);
  };
  try {
    assert.equal(await reply(() => Response.json({ total_searches_left: 137, plan_searches_left: 100 })), 137);
    assert.equal(await reply(() => Response.json({ plan_searches_left: 12 })), 12);
    assert.equal(await reply(() => Response.json({ total_searches_left: 'x' })), null);
    assert.equal(await reply(() => new Response('down', { status: 503 })), null);
    assert.equal(await reply(() => { throw new TypeError('fetch failed'); }), null);
  } finally {
    globalThis.fetch = original;
  }
});
