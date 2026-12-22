import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, baselineDigest } from '@wakeelcheck/pipeline';
import { MONITOR_INTERVAL_DAYS } from '../lib/cron';
import { GUIDES } from '../lib/guides';
import { INTENTS } from '../lib/intents';
import { LANDINGS } from '../lib/landings';
import { legal } from '../lib/legal-copy';
import { llmsTxt } from '../lib/llms';
import { jsonLd } from '../lib/seo';
import { serviceOffer } from '../lib/service-offer';
import { studioCopy } from '../lib/studio-copy';
import { waitlistHref } from '../lib/waitlist';

/**
 * ما نَعِد به في المتابعة = ما يفعله الكود. 22 ديسمبر 2026: الأسعار كانت تقول
 * «كلّ أسبوع» و«3 أسئلة»، والمتابعة كلّ 3 أيام بسؤالَي الفحص المجاني.
 */
const OFFER: Record<string, string> = {
  studio: JSON.stringify(studioCopy),
  landings: JSON.stringify(LANDINGS),
  intents: JSON.stringify(INTENTS),
  legal: JSON.stringify(legal),
  llms: llmsTxt(),
  jsonLd: JSON.stringify([jsonLd('ar'), jsonLd('en')]),
  service: JSON.stringify([serviceOffer('ar', 'store', 0, 4), serviceOffer('en', 'store', 0, 4)]),
  waitlist: decodeURIComponent(waitlistHref('ar', null) + waitlistHref('en', null)),
  compared: JSON.stringify(GUIDES.find((g) => g.slug === 'ai-visibility-tools-compared')),
};

test('لا وعد أسبوعيّ ولا «3 أسئلة» في أيّ عرض', () => {
  for (const [where, text] of Object.entries(OFFER)) {
    assert.doesNotMatch(text, /كلّ? أسبوع|الأسبوعية|أسبوعياً|أسبوعي(?!ن)|أسبوعاً بأسبوع|weekly|every week|week to week/i, where);
    assert.doesNotMatch(text, /(3|ثلاثة) أسئلة|(3|three) (fixed )?questions/i, where);
  }
  assert.equal(PLANS.monitor.questions, PLANS.quick.questions, 'بلا فحصٍ مجانيّ سابق: العدد نفسه');
});

test('المدّة في صفحة الأسعار هي مدّة الكود', () => {
  assert.match(studioCopy.ar.paidDesc, new RegExp(`كلّ ${MONITOR_INTERVAL_DAYS} أيام`));
  assert.match(studioCopy.en.paidDesc, new RegExp(`every ${MONITOR_INTERVAL_DAYS} days`));
});

test('Perplexity ليس في عرض المتابعة: لا يُقاس اليوم', () => {
  for (const where of ['studio', 'jsonLd', 'service', 'legal'] as const) assert.doesNotMatch(OFFER[where] ?? '', /Perplexity/, where);
  assert.match(OFFER['llms'] ?? '', /does not measure[\s\S]*Perplexity/);
  assert.doesNotMatch(OFFER['compared'] ?? '', /4 (محرّكات|engines)/);
});

test('النشرة الأولى تعد بمدّة الكود', () => {
  const first = baselineDigest('a.sa', 2);
  assert.match(first.basis.ar, new RegExp(`كلّ ${MONITOR_INTERVAL_DAYS} أيام`));
  assert.match(first.basis.en, new RegExp(`every ${MONITOR_INTERVAL_DAYS} days`));
});
