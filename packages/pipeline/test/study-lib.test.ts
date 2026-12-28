import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FailureStreak, affordable, citesDomain, mentionOf, namesOf, parseEngines, rankRivals, robotsReading, systematicSample, withoutSelf,
  type StoreIdentity,
} from '../../../scripts/study-lib.ts';

/** سكربت الدراسة (scripts/study-batch.ts): ما يحمي الرقم والميزانية. */

test('robots.txt: 403 و500 «لم يُقرأ» لا «مسموح»، وغياب الملفّ وحده يعني لا منع', () => {
  assert.deepEqual(robotsReading(200, 'User-agent: *'), { readable: true, text: 'User-agent: *' });
  for (const s of [404, 410]) assert.deepEqual(robotsReading(s, 'x'), { readable: true, text: null });
  for (const s of [401, 403, 429, 500, 503, 301]) assert.deepEqual(robotsReading(s, 'x'), { readable: false }, String(s));
});

test('السقف يُراقب قبل كلّ نداء، بحجز أغلى نداءٍ رأيناه', () => {
  assert.equal(affordable(1_900_000, 50_000, 2), true);
  assert.equal(affordable(1_960_000, 50_000, 2), false);
});

test('ثلاث إخفاقات متتالية من المحرّك نفسه توقف التشغيل، ونجاحٌ بينها يصفّر العدّ', () => {
  const s = new FailureStreak();
  assert.deepEqual([s.record('ai_mode', false), s.record('ai_mode', false), s.record('chatgpt', false), s.record('ai_mode', false)], [false, false, false, true]);
  const t = new FailureStreak();
  assert.deepEqual([t.record('a', false), t.record('a', false), t.record('a', true), t.record('a', false)], [false, false, false, false]);
});

test('--engines: الاختيار بترتيبه الثابت، والاسم المجهول خطأ', () => {
  const all = ['chatgpt', 'ai_mode'] as const;
  assert.deepEqual(parseEngines(undefined, all), ['chatgpt', 'ai_mode']);
  assert.deepEqual(parseEngines('chatgpt', all), ['chatgpt']);
  assert.throws(() => parseEngines('gemini', all));
  assert.throws(() => parseEngines('', all));
});

// ── بعد التجربة الأولى (28 ديسمبر 2026) ──────────────────────

const store = (domain: string, names: string[], ambiguous = false): StoreIdentity => ({
  names,
  ambiguous,
  profile: { domain, type: 'store', platform: 'custom', category: 'عطور', city: null, country: 'السعودية', locale: 'ar-SA', currency: null, productUrls: [] },
});

test('المتجر بكتابته العربية مذكور، وليس منافساً لنفسه', () => {
  const s = store('pharmazone.com', namesOf('Pharmazone', 'فارمازون|فارما زون'));
  assert.equal(mentionOf('أنصحك بـ**فارمازون** للتوصيل.', [], s), 'yes');
  const rivals = [{ name: 'فارمازون', domain: null, position: 1 }, { name: 'بوتس الكويت', domain: null, position: 2 }];
  assert.deepEqual(withoutSelf(rivals, s).map((c) => c.name), ['بوتس الكويت']);
});

test('اسمٌ هو كلمةٌ عادية: لا يُحسب بلا نطاقه، ويُعلَّم للقراءة', () => {
  const misk = store('miskalriyadh.com', namesOf('متجر مسك / miskalriyadh'), true);
  assert.equal(mentionOf('عطر بنفحات مسك أبيض من نايس ون.', [], misk), 'review');
  assert.equal(mentionOf('جرّب متجر مسك.', ['https://miskalriyadh.com/ar?utm_source=openai'], misk), 'yes');
  assert.equal(mentionOf('جرّب نايس ون.', [], misk), 'no');
});

test('الرابط بالنطاق نفسه أو فرعه، لا بنطاقٍ ينتهي بحروفه', () => {
  assert.equal(citesDomain(['https://www.laure.sa/x'], 'laure.sa'), true);
  assert.equal(citesDomain(['https://notlaure.sa/', 'ليس رابطاً'], 'laure.sa'), false);
});

test('ترتيب المنافسين: بلا ماركات، والكتابتان واحدة، ومرّةً لكلّ جواب', () => {
  const c = (name: string, kind: 'store' | 'brand' = 'store') => ({ name, domain: null, position: 1, kind });
  assert.deepEqual(rankRivals([[c('نمشي'), c('Dior', 'brand')], [c('Namshi'), c('نمشي')], [c('نايس ون')]]), [['نمشي', 2], ['نايس ون', 1]]);
});

test('العيّنة ثابتة ومن كلّ حجم، والأسماء البديلة تُقرأ', () => {
  const all = Array.from({ length: 100 }, (_, i) => ({ id: `S${String(i + 1).padStart(3, '0')}`, size_tier: i % 2 ? 'chain' : 'online', platform: 'salla', country: 'SA' }));
  const pick = systematicSample(all, 30);
  assert.equal(new Set(pick.map((s) => s.id)).size, 30);
  assert.deepEqual(pick, systematicSample([...all].reverse(), 30));
  assert.equal(pick.filter((s) => s.size_tier === 'chain').length, 15);
  assert.deepEqual(namesOf('كلارا / Clara', 'Clara|كلارة'), ['كلارا', 'Clara', 'كلارة']);
});
