import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildEngines, chatGptEngine } from '../src/index.ts';

/**
 * ما يُرسل إلى ChatGPT. أوّل فحصٍ حيّ عاد بلا إجابة: جهد التفكير الافتراضيّ
 * مع البحث تجاوز مهلة الفحص.
 */

const KEY = ['test', 'key'].join('-');

test('بحثٌ مفعّل وجهد تفكير منخفض', async () => {
  const original = globalThis.fetch;
  let body: Record<string, unknown> | null = null;
  globalThis.fetch = (async (_url: string | URL, init?: RequestInit) => {
    body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return Response.json({ output: [{ type: 'message', content: [{ type: 'output_text', text: 'جواب' }] }] });
  }) as typeof fetch;
  try {
    await chatGptEngine({ apiKey: KEY }).ask('وين ألقى عبايات بالكويت؟', 'ar-KW');
  } finally {
    globalThis.fetch = original;
  }
  assert.ok(body);
  const sent = body as Record<string, unknown>;
  assert.deepEqual(sent['tools'], [{ type: 'web_search', search_context_size: 'low' }], 'ما يقوله لزبونٍ حقيقيّ، لا ما يتذكّره');
  assert.deepEqual(sent['reasoning'], { effort: 'low' });
  // 11 ديسمبر 2026: أُطفئ gpt-5 في الـAPI.
  assert.equal(sent['model'], 'gpt-6.2-sol');
});

test('نموذج ChatGPT يُبدَّل من البيئة', async () => {
  const original = globalThis.fetch;
  let model: unknown = null;
  globalThis.fetch = (async (_url: string | URL, init?: RequestInit) => {
    model = (JSON.parse(String(init?.body)) as Record<string, unknown>)['model'];
    return Response.json({ output: [{ type: 'message', content: [{ type: 'output_text', text: 'جواب' }] }] });
  }) as typeof fetch;
  try {
    const [engine] = buildEngines({
      openaiApiKey: KEY,
      openaiModel: 'next-model',
      dataforseoLogin: null,
      dataforseoPassword: null,
      perplexityApiKey: null,
    });
    await engine?.ask('سؤال', 'ar-SA');
  } finally {
    globalThis.fetch = original;
  }
  assert.equal(model, 'next-model');
});

import { aiModeEngine, locationFor } from '../src/index.ts';

test('Google يُسأل من بلد المتجر لا من السعودية دائماً', async () => {
  assert.equal(locationFor('ar-KW'), 2414);
  assert.equal(locationFor('ar-AE'), 2784);
  assert.equal(locationFor('ar'), 2682, 'بلا منطقة: السعودية كما كان');
  // 8 ديسمبر 2026: متجرٌ إنجليزيّ كان يُقاس كما يراه زبونٌ في الرياض.
  assert.equal(locationFor('en'), 2840, 'English with no region: the United States');
  assert.equal(locationFor('en-GB'), 2826);
  assert.equal(locationFor('it-IT'), 2380);
  assert.equal(locationFor('it'), 2380, 'a language with one home market goes there');
  assert.equal(locationFor('fr'), 2250);

  const original = globalThis.fetch;
  let sent: { location_code?: number; language_code?: string }[] = [];
  globalThis.fetch = (async (_url: string | URL, init?: RequestInit) => {
    sent = JSON.parse(String(init?.body)) as typeof sent;
    return Response.json({ tasks: [{ result: [{ items: [{ type: 'ai_overview', markdown: 'جواب' }] }] }] });
  }) as typeof fetch;
  try {
    await aiModeEngine({ login: KEY, password: KEY }).ask('وين ألقى عطور بالكويت؟', 'ar-KW');
  } finally {
    globalThis.fetch = original;
  }
  assert.equal(sent[0]?.location_code, 2414);
  assert.equal(sent[0]?.language_code, 'ar');
});
