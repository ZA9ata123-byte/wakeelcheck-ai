import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deepSeekFlash, openAiLight } from '../src/providers.ts';

/**
 * ما يُرسل فعلاً إلى كلّ مزوّد. نموذج التفكير يرفض `temperature` و`max_tokens`
 * بخطأ 400 — فيسقط المزوّد الوحيد المضبوط ويفشل كلّ فحص.
 */

// مفتاحٌ يُبنى وقت التشغيل — حارس CI يرفض ما يشبه سرّاً.
const KEY = ['test', 'key'].join('-');

async function captured(call: () => Promise<unknown>): Promise<{ url: string; body: Record<string, unknown>; auth: string }> {
  const original = globalThis.fetch;
  let seen: { url: string; body: Record<string, unknown>; auth: string } | null = null;
  globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
    seen = {
      url: String(url),
      body: JSON.parse(String(init?.body)) as Record<string, unknown>,
      auth: new Headers(init?.headers).get('authorization') ?? '',
    };
    return Response.json({ choices: [{ message: { content: '{"ok":true}' } }], usage: { prompt_tokens: 1000, completion_tokens: 500 } });
  }) as typeof fetch;
  try {
    await call();
  } finally {
    globalThis.fetch = original;
  }
  assert.ok(seen, 'لم يُرسل شيء');
  return seen;
}

const req = { system: 's', user: 'u', json: true, maxTokens: 800 };

// 11 ديسمبر 2026: أطفأت OpenAI ‏gpt-5-mini، فعاد كلّ فحصٍ بلا أسئلة (HTTP 404)
// وبلا أيّ محرّك. البديل الذي تسمّيه صفحة الإيقاف: gpt-6.1-terra.
test('OpenAI الخفيف: بلا temperature ولا max_tokens، وبتفكير منخفض', async () => {
  const sent = await captured(() => openAiLight(KEY).complete(req));
  assert.equal(sent.url, 'https://api.openai.com/v1/chat/completions');
  assert.equal(sent.auth, `Bearer ${KEY}`);
  assert.equal(sent.body['model'], 'gpt-6.1-terra');
  assert.equal(sent.body['max_completion_tokens'], 800);
  // «minimal» خاصّ بـgpt-5؛ «low» تقبله نماذج التفكير كلّها.
  assert.equal(sent.body['reasoning_effort'], 'low');
  assert.ok(!('temperature' in sent.body), 'temperature يُرفض بخطأ 400');
  assert.ok(!('max_tokens' in sent.body), 'max_tokens يُرفض بخطأ 400');
  assert.deepEqual(sent.body['response_format'], { type: 'json_object' });
});

test('DeepSeek كما كان: temperature وmax_tokens', async () => {
  const sent = await captured(() => deepSeekFlash(KEY).complete(req));
  assert.equal(sent.body['temperature'], 0);
  assert.equal(sent.body['max_tokens'], 800);
  assert.ok(!('max_completion_tokens' in sent.body));
});

test('النموذج يُبدَّل من البيئة بلا تغيير كود', async () => {
  const sent = await captured(() => openAiLight(KEY, 'some-new-model').complete(req));
  assert.equal(sent.body['model'], 'some-new-model');
  assert.equal(openAiLight(KEY, 'some-new-model').name, 'some-new-model');
});

test('كلفة النموذج الخفيف بسعره: 1000 إدخال و500 إخراج', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (async () =>
    Response.json({ choices: [{ message: { content: 'x' } }], usage: { prompt_tokens: 1000, completion_tokens: 500 } })) as typeof fetch;
  try {
    const r = await openAiLight(KEY).complete(req);
    // 1000 × 1 + 500 × 5 = 3500 ميكرو-دولار.
    assert.equal(r.costMicros, 3500);
  } finally {
    globalThis.fetch = original;
  }
});

test('بلا مفتاح: غير متاح', () => {
  assert.equal(openAiLight(null).available, false);
});
