import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INDEXNOW_KEY, changedUrls, handleIndexNowCron } from '../lib/indexnow';
import { SITE } from '../lib/seo';

/**
 * IndexNow: نبلغ Bing (ومنه Copilot) ومحرّكات IndexNow بما تغيّر فقط، بمفتاحٍ
 * منشورٍ في جذر الموقع — والمسار مغلقٌ إلا لـVercel Cron.
 */

const SECRET = ['test', 'cron', 'secret'].join('-');
const auth = (s = SECRET) => new Request('https://aitchek.online/api/cron/indexnow', { headers: { authorization: `Bearer ${s}` } });

test('ملفّ المفتاح منشورٌ في public باسمه وبمحتواه — وإلا رُفض كلّ إبلاغ', () => {
  assert.match(INDEXNOW_KEY, /^[a-f0-9]{32}$/);
  assert.equal(readFileSync(new URL(`../public/${INDEXNOW_KEY}.txt`, import.meta.url), 'utf8').trim(), INDEXNOW_KEY);
});

test('ما تغيّر في اليومين الأخيرين وحده، بلغتيه', () => {
  const urls = changedUrls(new Date('2026-11-29T05:00:00Z'), 2);
  assert.ok(urls.includes(`${SITE}/en/guides/salla-ai-visibility`));
  assert.ok(urls.includes(`${SITE}/guides/salla-ai-visibility`));
  assert.ok(!urls.includes(`${SITE}/en/guides/appear-in-chatgpt`), 'لم يتغيّر منذ 11 نوفمبر');
  assert.deepEqual(changedUrls(new Date('2027-06-01T00:00:00Z'), 2), []);
});

test('الإبلاغ: طلبٌ واحد بالصيغة الرسمية، والمسار مغلقٌ بلا سرّ', async () => {
  const calls: { url: string; body: unknown }[] = [];
  const fetchImpl = (async (url: string | URL, init?: RequestInit) => {
    calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
    return new Response(null, { status: 200 });
  }) as typeof fetch;
  const now = () => new Date('2026-11-29T05:00:00Z');

  assert.equal((await handleIndexNowCron(auth(), { secret: undefined, fetch: fetchImpl, now })).status, 503);
  assert.equal((await handleIndexNowCron(auth('wrong'), { secret: SECRET, fetch: fetchImpl, now })).status, 401);
  assert.equal(calls.length, 0);

  const res = await handleIndexNowCron(auth(), { secret: SECRET, fetch: fetchImpl, now });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.url, 'https://api.indexnow.org/indexnow');
  const body = calls[0]?.body as { host: string; key: string; keyLocation: string; urlList: string[] };
  assert.equal(body.host, 'aitchek.online');
  assert.equal(body.key, INDEXNOW_KEY);
  assert.equal(body.keyLocation, `${SITE}/${INDEXNOW_KEY}.txt`);
  assert.ok(body.urlList.length > 0);
});

test('لا جديد: لا طلب', async () => {
  let called = false;
  const fetchImpl = (async () => {
    called = true;
    return new Response(null);
  }) as typeof fetch;
  const res = await handleIndexNowCron(auth(), { secret: SECRET, fetch: fetchImpl, now: () => new Date('2027-06-01T00:00:00Z') });
  assert.equal(res.status, 200);
  assert.equal(called, false);
});
