import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { CLARITY_ID, clarityBootstrap, clarityId } from '../lib/clarity';
import { legal } from '../lib/legal-copy';
import { track } from '../lib/track';

/** يشغّل السكربت في نافذةٍ وهمية ويُرجع ما طُلب تحميله وما قيل لـClarity. */
function run(hostname: string, timeZone: string) {
  const loaded: string[] = [];
  const window: { location: { hostname: string }; clarity?: { q?: ArrayLike<unknown>[] } } = { location: { hostname } };
  const document = { createElement: () => ({}), head: { appendChild: (el: { src: string }) => loaded.push(el.src) } };
  const Intl = { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone }) }) };
  vm.runInNewContext(clarityBootstrap(CLARITY_ID), { window, document, Intl });
  const consent = [...(window.clarity?.q ?? [])].map((a) => Array.from(a)).find((a) => a[0] === 'consentv2')?.[1];
  return { loaded, consent: consent === undefined ? undefined : (JSON.parse(JSON.stringify(consent)) as Record<string, string>) };
}

test('المعرّف بصيغته وحدها', () => {
  assert.equal(clarityId(CLARITY_ID), CLARITY_ID);
  for (const bad of [undefined, '', "x');alert(1)//", 'ABC']) assert.equal(clarityId(bad), null);
});

test('على الموقع الحيّ وحده', () => {
  assert.deepEqual(run('aitchek.online', 'Asia/Riyadh').loaded, [`https://www.clarity.ms/tag/${CLARITY_ID}`]);
  for (const host of ['localhost', 'wakeelcheck-ai-git-x.vercel.app']) assert.deepEqual(run(host, 'Asia/Riyadh').loaded, []);
});

test('الخليج والمغرب: إحصاء بلا إعلانات. أوروبا والتوقيت المجهول: لا يُحمَّل', () => {
  for (const tz of ['Asia/Riyadh', 'Asia/Kuwait', 'Africa/Casablanca']) assert.deepEqual(run('aitchek.online', tz).consent, { ad_Storage: 'denied', analytics_Storage: 'granted' }, tz);
  for (const tz of ['Europe/Paris', 'Asia/Nicosia', 'Atlantic/Canary', '']) assert.deepEqual(run('aitchek.online', tz), { loaded: [], consent: undefined }, tz);
});

test('كلّ نموذجٍ يُكتب فيه بريد أو اسم مُخفى', () => {
  const read = (f: string) => readFileSync(new URL(`../components/${f}`, import.meta.url), 'utf8');
  for (const [file, cls] of [['Onboarding.tsx', 'onboarding-form'], ['Studio.tsx', 'report-mail'], ['Studio.tsx', 'scan-form']] as const) {
    const form = [...read(file).matchAll(/<form\b[\s\S]{0,160}/g)].map((m) => m[0]).find((f) => f.includes(`className="${cls}"`));
    assert.match(form ?? '', /data-clarity-mask="true"/, `${file} ${cls}`);
  }
});

test('الخصوصية تذكر Clarity باللغتين', () => {
  assert.match(JSON.stringify(legal.ar.privacy), /Microsoft Clarity/);
  assert.match(JSON.stringify(legal.en.privacy), /Microsoft Clarity/);
});

test('أحداث القمع تصل Clarity بالاسم وحده، ولو غاب GA', () => {
  const said: unknown[][] = [];
  track('checkout_start', { plan: 'fix', lang: 'ar' }, { clarity: (...a: unknown[]) => void said.push(a) } as { gtag?: unknown });
  assert.deepEqual(said, [['event', 'checkout_start']]);
});
