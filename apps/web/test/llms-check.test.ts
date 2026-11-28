import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { FetchResult } from '@wakeelcheck/core';
import { memoryStore } from '@wakeelcheck/limits';
import { buildLlmsTxt, checkLlmsTxt, handleLlmsCheck, parseLlmsTxt } from '../lib/llms-check';
import { llmsTxt } from '../lib/llms';

/**
 * فاحص llms.txt ومولّده: يقرأ الملف المنشور بصيغة llmstxt.org، ولا يعدّ صفحةً
 * رئيسية مُرجعةً بـ200 ملفّاً، ولا يُخفي فشل الجلب في «لا ملف».
 */

const res = (status: number, body = '', headers: Record<string, string> = {}): FetchResult => ({
  status,
  headers,
  body,
  ttfbMs: 1,
  finalUrl: 'https://x.sa/llms.txt',
  redirects: 0,
});
const serve = (status: number, body = '', headers: Record<string, string> = {}) => async () => res(status, body, headers);

const GOOD = '# Shop\n\n> A store that sells perfume.\n\n## Products\n\n- [Oud](https://x.sa/oud): our best seller\n';

const ok = (r: ReturnType<typeof parseLlmsTxt>, id: string) => r.checks.find((c) => c.id === id)?.pass;

test('ملفٌّ سليم يجتاز كلّ الفحوص', () => {
  const r = parseLlmsTxt(GOOD);
  assert.equal(r.title, 'Shop');
  assert.equal(r.links, 1);
  assert.ok(r.checks.every((c) => c.pass), JSON.stringify(r.checks));
});

test('كلّ قاعدةٍ قابلة للإخفاق — لا فحص ينجح دائماً', () => {
  assert.equal(ok(parseLlmsTxt('Shop\n\n## A\n- [a](https://x.sa)'), 'h1'), false);
  assert.equal(ok(parseLlmsTxt('# Shop\n\n## A\n- [a](https://x.sa)'), 'summary'), false);
  assert.equal(ok(parseLlmsTxt('# Shop\n> s\n- [a](https://x.sa)'), 'sections'), false);
  assert.equal(ok(parseLlmsTxt('# Shop\n> s\n## A\nno links here'), 'links'), false);
  assert.equal(ok(parseLlmsTxt('# Shop\n> s\n## A\n- [a](/relative)'), 'absolute'), false);
});

test('عنوانان من المستوى الأوّل: فحص العنوان يرسب', () => {
  assert.equal(ok(parseLlmsTxt('# One\n# Two\n> s\n## A\n- [a](https://x.sa)'), 'h1'), false);
});

test('صفحة HTML مُرجعةٌ بـ200 ليست ملفّاً', async () => {
  const r = await checkLlmsTxt('x.sa', serve(200, '<!doctype html><html><body>Home</body></html>', { 'content-type': 'text/html' }));
  assert.equal(r.status, 'html');
  assert.equal(r.checks.length, 0);
});

test('404: لا ملف — وفشل الجلب خطأٌ لا «لا ملف»', async () => {
  assert.equal((await checkLlmsTxt('x.sa', serve(404))).status, 'absent');
  await assert.rejects(checkLlmsTxt('x.sa', serve(500)));
  await assert.rejects(checkLlmsTxt('x.sa', async () => { throw new Error('dns'); }));
});

test('ملفّنا نحن يجتاز فاحصنا', () => {
  const r = parseLlmsTxt(llmsTxt());
  assert.ok(r.checks.every((c) => c.pass), JSON.stringify(r.checks.filter((c) => !c.pass)));
});

test('المولّد يكتب ملفّاً يجتاز الفاحص، ويتجاهل الروابط الفارغة', () => {
  const text = buildLlmsTxt({
    name: '  Shop  ',
    summary: 'A store that sells perfume.\nIn Kuwait.',
    links: [
      { title: 'Oud', url: 'https://x.sa/oud', note: 'best seller' },
      { title: '', url: '' },
    ],
  });
  assert.ok(text.startsWith('# Shop\n'));
  assert.match(text, /^> A store that sells perfume\.$/m);
  assert.match(text, /^> In Kuwait\.$/m);
  assert.equal(parseLlmsTxt(text).links, 1);
  assert.ok(parseLlmsTxt(text).checks.every((c) => c.pass));
});

test('المسار: نطاقٌ غير صالح 400، والحدّ 429، وفشل الجلب 502', async () => {
  const deps = { fetch: serve(200, GOOD), store: memoryStore(), salt: 's', perHour: 1 };
  const req = (q: string) => new Request(`https://aitchek.online/api/tools/llms?${q}`, { headers: { 'x-forwarded-for': '1.2.3.4' } });
  assert.equal((await handleLlmsCheck(req('domain=10.0.0.1'), deps)).status, 400);
  assert.equal((await handleLlmsCheck(req('domain=x.sa'), deps)).status, 200);
  assert.equal((await handleLlmsCheck(req('domain=x.sa'), deps)).status, 429);
  const down = { ...deps, store: memoryStore(), fetch: serve(503) };
  assert.equal((await handleLlmsCheck(req('domain=x.sa'), down)).status, 502);
});
