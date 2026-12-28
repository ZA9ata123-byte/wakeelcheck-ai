import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FailureStreak, affordable, parseEngines, robotsReading } from '../../../scripts/study-lib.ts';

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
