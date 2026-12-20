import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANDINGS, POSITIONING, landingByPlatform } from '../lib/landings';
import { PAGES, SITE, alternatesFor, landingJsonLd, sitemapEntries } from '../lib/seo';

/**
 * صفحتا سلة وزد: عربيتان فقط، في الخريطة، وFAQPage يطابق الأسئلة الظاهرة في الصفحة.
 * نحن مكمّلون لأدوات SEO لا منافسون لها، ولا رقم ولا إعداد بلا مصدر (القاعدة 6).
 */

test('الصفحتان في الخريطة بالعربية فقط، بلا نسخة إنجليزية', () => {
  const urls = sitemapEntries(new Date('2026-12-17T00:00:00Z')).map((e) => e.url);
  for (const l of LANDINGS) {
    assert.ok(urls.includes(`${SITE}${l.path}`), l.path);
    assert.ok(!urls.includes(`${SITE}/en${l.path}`), l.path);
    const page = PAGES.find((p) => p.ar === l.path);
    assert.equal(page?.en, null);
  }
  assert.deepEqual(
    LANDINGS.map((l) => l.path),
    ['/salla', '/zid'],
  );
});

test('canonical يشير للصفحة نفسها، وx-default عربية', () => {
  for (const l of LANDINGS) {
    const a = alternatesFor({ ar: l.path, en: null }, 'ar');
    assert.equal(a.canonical, `${SITE}${l.path}`);
    assert.equal(a.languages['x-default'], `${SITE}${l.path}`);
    assert.equal(a.languages.en, undefined);
  }
});

test('FAQPage يطابق الأسئلة الظاهرة حرفياً', () => {
  for (const l of LANDINGS) {
    const graph = landingJsonLd(l)['@graph'] as Array<Record<string, unknown>>;
    const faq = graph.find((n) => n['@type'] === 'FAQPage') as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
    assert.ok(faq, l.path);
    assert.equal(faq.mainEntity.length, l.faq.length);
    l.faq.forEach((q, i) => {
      assert.equal(faq.mainEntity[i]!.name, q.q);
      assert.equal(faq.mainEntity[i]!.acceptedAnswer.text, q.a);
    });
    assert.ok(graph.some((n) => n['@type'] === 'BreadcrumbList'));
    assert.doesNotMatch(JSON.stringify(graph), /AggregateRating|Review"/);
  }
});

test('العنوان يسأل سؤال التاجر، والوصف بطول يظهر في النتائج', () => {
  for (const l of LANDINGS) {
    assert.match(l.h1, /ChatGPT/);
    assert.match(l.h1, l.platform === 'salla' ? /سلة/ : /زد/);
    assert.ok(l.title.length <= 70, `${l.path} title ${l.title.length}`);
    assert.ok(l.description.length >= 70 && l.description.length <= 170, `${l.path} description ${l.description.length}`);
  }
});

test('جملة التموضع: Semrush وAhrefs مكمَّلون، لا منافسون', () => {
  assert.match(POSITIONING, /Semrush/);
  assert.match(POSITIONING, /Ahrefs/);
  // 20 ديسمبر 2026: النصّ الذي اختاره الرئيس حرفياً، والمعنى نفسه — Google عندهم،
  // والذكاء الاصطناعي عندنا.
  assert.match(POSITIONING, /ترتيب موقعك في Google/);
  assert.match(POSITIONING, /حرفياً لزبونك في الخليج/);
  const all = JSON.stringify(LANDINGS);
  assert.doesNotMatch(all, /بديل (?:عن |لـ ?)?(?:Semrush|Ahrefs)|أفضل من (?:Semrush|Ahrefs)|منافس/);
});

test('خطوات لوحة التحكم بمصدر من مركز مساعدة المنصّة نفسها', () => {
  assert.ok(landingByPlatform('salla').sources.some((s) => s.url.startsWith('https://help.salla.sa/')));
  assert.ok(landingByPlatform('zid').sources.some((s) => /^https:\/\/(help\.zid\.sa|intercom\.help\/zid)\//.test(s.url)));
  for (const l of LANDINGS) {
    assert.ok(l.sources.every((s) => s.url.startsWith('https://')));
    assert.ok(l.fixes.length >= 3);
  }
});

test('المثال مجهول الهوية: لا دومين ولا رابط متجر', () => {
  for (const l of LANDINGS) {
    const text = [l.example.title, ...l.example.lines].join(' ');
    assert.doesNotMatch(text, /https?:\/\/|www\.|\.(?:com|sa|net|store|shop)\b/i, l.path);
  }
});

test('لا رابط لتطبيق سلة قبل نشره', () => {
  for (const l of LANDINGS) {
    assert.doesNotMatch(JSON.stringify(l), /apps\.salla\.sa|s\.salla\.sa\/apps/);
  }
});
