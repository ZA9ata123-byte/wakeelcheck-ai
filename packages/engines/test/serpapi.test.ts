import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aiModeProvider, buildEngines, parseSerpApiAiMode, serpApiAiModeEngine } from '../src/index.ts';

/**
 * Google AI Mode عبر SerpApi. الشكل من وثائقه، ويُثبَّت بأوّل ردٍّ حيّ —
 * ما لم يثبت يبقى هنا مذكوراً لا مفترضاً.
 */

const KEY = ['test', 'serp', 'key'].join('-');

test('النصّ من الإجابة وحدها — لا مقتطفات المراجع', () => {
  const { text, citedUrls } = parseSerpApiAiMode({
    text_blocks: [
      { type: 'paragraph', snippet: 'هذي أبرز متاجر العطور في الكويت:' },
      { type: 'list', list: [{ snippet: 'Nazakah — أصالة مضمونة.' }, { snippet: 'Livish — توصيل سريع.' }] },
    ],
    references: [
      { title: 'نزاكة', link: 'https://nazakah.com/', snippet: 'مقتطفٌ من الصفحة لا من الإجابة' },
      { title: 'ليفش', link: 'https://www.livish.com/' },
    ],
  });

  assert.equal(text, 'هذي أبرز متاجر العطور في الكويت:\n- Nazakah — أصالة مضمونة.\n- Livish — توصيل سريع.');
  assert.ok(!text.includes('مقتطفٌ من الصفحة'), 'القاعدة 05: لا كلام لم يقله المحرّك');
  assert.deepEqual(citedUrls, ['https://nazakah.com/', 'https://www.livish.com/']);
});

test('reconstructed_markdown أولاً إن وُجد', () => {
  const { text } = parseSerpApiAiMode({ reconstructed_markdown: '## عطور\n- Nazakah', text_blocks: [{ snippet: 'x' }] });
  assert.equal(text, '## عطور\n- Nazakah');
});

test('يُسأل من بلد المتجر ولغته، والمفتاح لا يظهر في الخطأ', async () => {
  const original = globalThis.fetch;
  let url = '';
  globalThis.fetch = (async (u: string | URL) => {
    url = String(u);
    return Response.json({ error: 'Google hasn\'t returned any results for this query.' });
  }) as typeof fetch;
  try {
    await assert.rejects(serpApiAiModeEngine({ apiKey: KEY }).ask('وين ألقى عطور؟', 'ar-KW'), (err: Error) => {
      assert.ok(!err.message.includes(KEY), 'القاعدة 01');
      return true;
    });
  } finally {
    globalThis.fetch = original;
  }
  const params = new URL(url).searchParams;
  assert.equal(params.get('engine'), 'google_ai_mode');
  assert.equal(params.get('gl'), 'kw');
  assert.equal(params.get('hl'), 'ar');
});

test('AI Mode: DataForSEO المُثبَت أوّلاً، وSerpApi حين لا حساب غيره', async () => {
  const env = { openaiApiKey: null, dataforseoLogin: null, dataforseoPassword: null, perplexityApiKey: null };
  assert.deepEqual(buildEngines({ ...env, serpApiKey: KEY }).map((e) => e.engine), ['ai_mode']);
  assert.deepEqual(buildEngines(env).map((e) => e.engine), [], 'بلا مفتاح: لا محرّك يُدّعى');

  // المفتاحان معاً: النداء يذهب إلى DataForSEO.
  const original = globalThis.fetch;
  let host = '';
  globalThis.fetch = (async (u: string | URL) => {
    host = new URL(String(u)).hostname;
    return Response.json({ tasks: [{ result: [{ items: [{ type: 'ai_overview', markdown: 'جواب' }] }] }] });
  }) as typeof fetch;
  try {
    const both = buildEngines({ ...env, dataforseoLogin: KEY, dataforseoPassword: KEY, serpApiKey: KEY });
    await both.find((e) => e.engine === 'ai_mode')?.ask('سؤال', 'ar-KW');
  } finally {
    globalThis.fetch = original;
  }
  assert.equal(host, 'api.dataforseo.com');
});

test('AI_MODE_SOURCE=serpapi يقدّم SerpApi لـ AI Mode، وAI Overviews تبقى على DataForSEO', async () => {
  // 14 ديسمبر 2026: رصيد DataForSEO 0.044$، وحساب SerpApi مجاني بـ250 بحثاً
  // في الشهر. التبديل قيمة في البيئة، لا نشرُ كود.
  const env = { openaiApiKey: null, dataforseoLogin: KEY, dataforseoPassword: KEY, perplexityApiKey: null, serpApiKey: KEY };
  const original = globalThis.fetch;
  const hosts: string[] = [];
  globalThis.fetch = (async (u: string | URL) => {
    hosts.push(new URL(String(u)).hostname);
    return Response.json({ reconstructed_markdown: 'جواب', text_blocks: [] });
  }) as typeof fetch;
  try {
    const engines = buildEngines({ ...env, aiModeSource: 'serpapi' });
    assert.ok(engines.some((e) => e.engine === 'ai_overviews'), 'AI Overviews لا تتأثّر');
    await engines.find((e) => e.engine === 'ai_mode')?.ask('سؤال', 'ar-SA');
  } finally {
    globalThis.fetch = original;
  }
  assert.deepEqual(hosts, ['serpapi.com']);
});

test('AI_MODE_SOURCE=serpapi بلا مفتاح SerpApi: يبقى DataForSEO ولا يختفي المحرّك', () => {
  const env = { openaiApiKey: null, dataforseoLogin: KEY, dataforseoPassword: KEY, perplexityApiKey: null };
  assert.ok(buildEngines({ ...env, aiModeSource: 'serpapi' }).some((e) => e.engine === 'ai_mode'));
});

test('رفض SerpApi يُحفظ بسببه ومزوّده، والمفتاح مطموس فيه', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (async () =>
    Response.json({ error: `Your account has run out of searches. key=${KEY}` }, { status: 429 })) as typeof fetch;
  try {
    await assert.rejects(serpApiAiModeEngine({ apiKey: KEY }).ask('سؤال', 'ar-SA'), (err: Error) => {
      assert.match(err.message, /HTTP 429 \(SerpApi\): Your account has run out of searches/);
      assert.ok(!err.message.includes(KEY), 'القاعدة 01');
      return true;
    });
  } finally {
    globalThis.fetch = original;
  }
});

test('aiModeProvider يقول ما يفعله buildEngines', () => {
  const env = { openaiApiKey: null, dataforseoLogin: KEY, dataforseoPassword: KEY, perplexityApiKey: null };
  assert.equal(aiModeProvider({ ...env, serpApiKey: KEY, aiModeSource: 'serpapi' }), 'serpapi');
  assert.equal(aiModeProvider({ ...env, serpApiKey: KEY, aiModeSource: null }), 'dataforseo');
  assert.equal(aiModeProvider({ ...env, serpApiKey: null, aiModeSource: 'serpapi' }), 'dataforseo', 'بلا مفتاح SerpApi لا أثر للمتغيّر');
  assert.equal(aiModeProvider({ ...env, dataforseoLogin: null, serpApiKey: KEY }), 'serpapi');
  assert.equal(aiModeProvider({ ...env, dataforseoLogin: null }), null);
});
