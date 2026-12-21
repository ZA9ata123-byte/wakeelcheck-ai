import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aiModeProvider, buildEngines, parseSerpApiAiMode, parseSerpApiAiOverview, serpApiAiModeEngine, serpApiAiOverviewsEngine } from '../src/index.ts';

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
  // 21 ديسمبر: سطحا Google معاً على SerpApi حين يكون هو المزوّد.
  assert.deepEqual(buildEngines({ ...env, serpApiKey: KEY }).map((e) => e.engine), ['ai_overviews', 'ai_mode']);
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

test('AI_MODE_SOURCE=serpapi يقدّم SerpApi لسطحَي Google معاً: AI Mode وAI Overviews', async () => {
  // 14 ديسمبر 2026: AI Mode إلى SerpApi (رصيد DataForSEO 0.044$). 21 ديسمبر:
  // الرصيد سالب، فـAI Overviews في الفحص الكامل والمتابعة كانت ترجع 402 —
  // بقرار الرئيس تلحق بها: مزوّدٌ واحد لـGoogle، يُشحن حين تنفد بحوثه.
  const env = { openaiApiKey: null, dataforseoLogin: KEY, dataforseoPassword: KEY, perplexityApiKey: null, serpApiKey: KEY };
  const original = globalThis.fetch;
  const hosts: string[] = [];
  globalThis.fetch = (async (u: string | URL) => {
    hosts.push(new URL(String(u)).hostname);
    return Response.json({ reconstructed_markdown: 'جواب', text_blocks: [], ai_overview: { text_blocks: [{ type: 'paragraph', snippet: 'جواب' }] } });
  }) as typeof fetch;
  try {
    const engines = buildEngines({ ...env, aiModeSource: 'serpapi' });
    await engines.find((e) => e.engine === 'ai_mode')?.ask('سؤال', 'ar-SA');
    await engines.find((e) => e.engine === 'ai_overviews')?.ask('سؤال', 'ar-SA');
  } finally {
    globalThis.fetch = original;
  }
  assert.deepEqual(hosts, ['serpapi.com', 'serpapi.com']);
});

test('AI Overviews من SerpApi: نصّ الملخّص وحده، وروابطه من مراجعه', () => {
  const { text, citedUrls } = parseSerpApiAiOverview({
    organic_results: [{ snippet: 'نتيجة عادية لا تدخل الدليل' }],
    ai_overview: {
      text_blocks: [
        { type: 'paragraph', snippet: 'أبرز متاجر العطور في الرياض:' },
        { type: 'list', list: [{ snippet: 'متجر أ — توصيل في يوم.' }] },
      ],
      references: [{ link: 'https://a.example/', snippet: 'مقتطف من الصفحة' }],
    },
  });
  assert.equal(text, 'أبرز متاجر العطور في الرياض:\n- متجر أ — توصيل في يوم.');
  assert.ok(!text.includes('نتيجة عادية') && !text.includes('مقتطف من الصفحة'), 'القاعدة 05');
  assert.deepEqual(citedUrls, ['https://a.example/']);
  assert.deepEqual(parseSerpApiAiOverview({ organic_results: [] }), { text: '', citedUrls: [] });
});

test('AI Overviews: بحث Google من بلد المتجر على الجوال، وملخّصٌ مؤجَّل يُجلب بـpage_token مرّةً واحدة', async () => {
  const original = globalThis.fetch;
  const calls: URLSearchParams[] = [];
  globalThis.fetch = (async (u: string | URL) => {
    const params = new URL(String(u)).searchParams;
    calls.push(params);
    if (params.get('engine') === 'google') return Response.json({ ai_overview: { page_token: 'tok-1' } });
    return Response.json({ ai_overview: { text_blocks: [{ type: 'paragraph', snippet: 'ملخّص' }] } });
  }) as typeof fetch;
  try {
    const answer = await serpApiAiOverviewsEngine({ apiKey: KEY }).ask('وين ألقى عطور؟', 'ar-KW');
    assert.equal(answer.text, 'ملخّص');
  } finally {
    globalThis.fetch = original;
  }
  assert.equal(calls.length, 2);
  assert.equal(calls[0]?.get('engine'), 'google');
  assert.equal(calls[0]?.get('gl'), 'kw');
  assert.equal(calls[0]?.get('hl'), 'ar');
  assert.equal(calls[0]?.get('device'), 'mobile');
  assert.equal(calls[1]?.get('engine'), 'google_ai_overview');
  assert.equal(calls[1]?.get('page_token'), 'tok-1');
});

test('AI Overviews: Google لم يعرض ملخّصاً — «لا جواب على هذا السطح»، لا رفض مزوّد', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (async () => Response.json({ organic_results: [{ snippet: 'x' }] })) as typeof fetch;
  try {
    await assert.rejects(serpApiAiOverviewsEngine({ apiKey: KEY }).ask('سؤال', 'ar-SA'), (err: Error) => {
      assert.match(err.message, /no answer on this surface/);
      assert.doesNotMatch(err.message, /HTTP/);
      return true;
    });
  } finally {
    globalThis.fetch = original;
  }
});

test('رفض SerpApi لـAI Overviews يُحفظ بسببه، والمفتاح مطموس', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (async () =>
    Response.json({ error: `Your account has run out of searches. key=${KEY}` }, { status: 429 })) as typeof fetch;
  try {
    await assert.rejects(serpApiAiOverviewsEngine({ apiKey: KEY }).ask('سؤال', 'ar-SA'), (err: Error) => {
      assert.match(err.message, /HTTP 429 \(SerpApi\): Your account has run out of searches/);
      assert.ok(!err.message.includes(KEY), 'القاعدة 01');
      return true;
    });
  } finally {
    globalThis.fetch = original;
  }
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
