import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INTENTS, intentBySlug } from '../lib/intents';
import { POSITIONING } from '../lib/landings';
import { PAGES, SITE, alternatesFor, landingJsonLd, sitemapEntries } from '../lib/seo';
import { llmsTxt } from '../lib/llms';

/**
 * صفحتا النيّة (بديل Peec/Otterly، ومكمّل Semrush): الأسئلة التي لم يُذكر فيها
 * وكيل تشيك في فحص 18 ديسمبر. عربيتان فقط، والجواب في أوّل فقرة، وكلّ رقمٍ عن
 * أداةٍ أخرى بمصدر صفحتها (القاعدة 6)، ونحن مكمّلون لـSemrush وAhrefs لا منافسون.
 */

test('الصفحتان في الخريطة وllms.txt بالعربية فقط', () => {
  const urls = sitemapEntries(new Date('2026-12-18T00:00:00Z')).map((e) => e.url);
  const llms = llmsTxt();
  for (const p of INTENTS) {
    assert.ok(urls.includes(`${SITE}${p.path}`), p.path);
    assert.ok(!urls.includes(`${SITE}/en${p.path}`), p.path);
    assert.equal(PAGES.find((x) => x.ar === p.path)?.en, null);
    assert.ok(llms.includes(`${SITE}${p.path}`), p.path);
    const a = alternatesFor({ ar: p.path, en: null }, 'ar');
    assert.equal(a.canonical, `${SITE}${p.path}`);
    assert.equal(a.languages.en, undefined);
  }
  assert.deepEqual(
    INTENTS.map((p) => p.path),
    ['/alternatives/peec-ai-otterly', '/semrush-ai-visibility'],
  );
});

test('FAQPage يطابق الأسئلة الظاهرة حرفياً، بلا تقييمات', () => {
  for (const p of INTENTS) {
    const graph = landingJsonLd(p)['@graph'] as Array<Record<string, unknown>>;
    const faq = graph.find((n) => n['@type'] === 'FAQPage') as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
    assert.equal(faq.mainEntity.length, p.faq.length);
    p.faq.forEach((q, i) => {
      assert.equal(faq.mainEntity[i]?.name, q.q);
      assert.equal(faq.mainEntity[i]?.acceptedAnswer.text, q.a);
    });
    assert.doesNotMatch(JSON.stringify(graph), /AggregateRating|Review/);
  }
});

test('العنوان والوصف بطول يعرضه Google، والسؤال في العنوان', () => {
  for (const p of INTENTS) {
    assert.ok(p.title.length <= 70, `${p.path}: ${p.title.length}`);
    assert.ok(p.description.length >= 70 && p.description.length <= 170, `${p.path}: ${p.description.length}`);
    assert.ok(p.lead.length > 150, 'الجواب كاملاً في أوّل فقرة');
  }
  assert.match(intentBySlug('peec-otterly-alternative').h1, /Peec AI.*Otterly/);
  assert.match(intentBySlug('semrush-ai-visibility').h1, /Semrush.*ChatGPT/);
});

test('مكمّلون لـSemrush وAhrefs لا منافسون، ونقول متى تبقى على غيرنا', () => {
  // جملة التموقع صارت جملة المالك (20 ديسمبر): Semrush لترتيبك، ونحن لما يقوله
  // الذكاء الاصطناعي — تكملةٌ بالمعنى، بلا كلمة «يكمّلهم».
  assert.match(POSITIONING, /Semrush وAhrefs يقولون لك/);
  assert.doesNotMatch(POSITIONING, /بديل|أفضل من|منافس/);
  for (const p of INTENTS) {
    const text = JSON.stringify(p);
    assert.doesNotMatch(text, /بديل (ل|لـ ?)(Semrush|Ahrefs)|أفضل من|منافس/, p.path);
    assert.ok(p.sections.some((s) => /متى (تبقى|يكفيك)/.test(s.h2)), `${p.path}: متى لا نناسبك`);
  }
});

test('كلّ رقمٍ عن أداةٍ أخرى بمصدر صفحتها، بروابط https', () => {
  for (const p of INTENTS) {
    assert.ok(p.sources.length > 0);
    for (const s of p.sources) assert.match(s.url, /^https:\/\//);
  }
  const alt = intentBySlug('peec-otterly-alternative').sources.map((s) => s.url);
  assert.ok(alt.includes('https://peec.ai/pricing'));
  assert.ok(alt.includes('https://help.otterly.ai/pricing-of-otterlyai'));
  const sem = intentBySlug('semrush-ai-visibility').sources.map((s) => s.url);
  assert.ok(sem.some((u) => u.startsWith('https://www.semrush.com/kb/')));
});

test('الروابط الداخلية تذهب لصفحاتٍ موجودة في الخريطة', () => {
  const urls = new Set(sitemapEntries(new Date('2026-12-18T00:00:00Z')).map((e) => e.url));
  for (const p of INTENTS) for (const r of p.related) assert.ok(urls.has(`${SITE}${r.href}`), r.href);
});
