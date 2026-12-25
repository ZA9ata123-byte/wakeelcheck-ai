import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INTENTS, intentBySlug } from '../lib/intents';
import { INTENTS_EN, intentEnBySlug } from '../lib/intents-en';
import { POSITIONING } from '../lib/landings';
import { PAGES, SEO_DESCRIPTION, SITE, alternatesFor, intentMetadata, landingJsonLd, sitemapEntries } from '../lib/seo';
import { studioCopy } from '../lib/studio-copy';
import { llmsTxt } from '../lib/llms';

/**
 * صفحتا النيّة (بديل Peec/Otterly، ومكمّل Semrush): الأسئلة التي لم يُذكر فيها
 * وكيل تشيك في فحص 18 ديسمبر، وصفحات الإنجليزية الأربع (25 ديسمبر: 0 من 6
 * أسئلة إنجليزية ذكرتنا، فالقرار «عربيتان فقط» تغيّر). الجواب في أوّل فقرة، وكلّ رقمٍ عن
 * أداةٍ أخرى بمصدر صفحتها (القاعدة 6)، ونحن مكمّلون لـSemrush وAhrefs لا منافسون.
 */

test('الصفحتان العربيتان في الخريطة وllms.txt، ولكلٍّ نظيرٌ إنجليزي بـhreflang متبادل', () => {
  const urls = sitemapEntries(new Date('2026-12-18T00:00:00Z')).map((e) => e.url);
  const llms = llmsTxt();
  for (const p of INTENTS) {
    assert.ok(urls.includes(`${SITE}${p.path}`), p.path);
    assert.ok(urls.includes(`${SITE}/en${p.path}`), p.path);
    assert.equal(PAGES.find((x) => x.ar === p.path)?.en, `/en${p.path}`);
    assert.equal(INTENTS_EN.find((e) => e.path === p.other)?.other, p.path, 'النظيران يشيران لبعضهما');
    assert.ok(llms.includes(`${SITE}${p.path}`), p.path);
    const a = alternatesFor({ ar: p.path, en: p.other }, 'ar');
    assert.equal(a.canonical, `${SITE}${p.path}`);
    assert.equal(a.languages.en, `${SITE}/en${p.path}`);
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
  assert.ok(alt.includes('https://otterly.ai/pricing'));
  const sem = intentBySlug('semrush-ai-visibility').sources.map((s) => s.url);
  assert.ok(sem.some((u) => u.startsWith('https://www.semrush.com/kb/')));
});

test('الروابط الداخلية تذهب لصفحاتٍ موجودة في الخريطة', () => {
  const urls = new Set(sitemapEntries(new Date('2026-12-18T00:00:00Z')).map((e) => e.url));
  for (const p of INTENTS) for (const r of p.related) assert.ok(urls.has(`${SITE}${r.href}`), r.href);
});

// ── الإنجليزية (25 ديسمبر 2026) ──────────────────────────────

test('الإنجليزية: أربع صفحات في الخريطة وllms.txt، والوحيدتان بلا hreflang لصفحةٍ غير موجودة', () => {
  const urls = sitemapEntries(new Date('2026-12-25T00:00:00Z')).map((e) => e.url);
  const llms = llmsTxt();
  assert.deepEqual(INTENTS_EN.map((p) => p.path).sort(), ['/en/alternatives/otterly', '/en/alternatives/peec-ai', '/en/alternatives/peec-ai-otterly', '/en/semrush-ai-visibility']);
  for (const p of INTENTS_EN) {
    assert.ok(urls.includes(`${SITE}${p.path}`), p.path);
    assert.ok(llms.includes(`${SITE}${p.path}`), p.path);
    const m = intentMetadata(p);
    assert.equal(m.alternates.canonical, `${SITE}${p.path}`);
    assert.equal(m.alternates.languages.ar, p.other === null ? undefined : `${SITE}${p.other}`);
    for (const r of p.related) assert.ok(urls.includes(`${SITE}${r.href}`), r.href);
  }
});

test('الإنجليزية: السؤال في العنوان، والجواب في أوّل فقرة، ولمن لا نناسبه، ومصدر كلّ أداة صفحتها', () => {
  assert.match(intentEnBySlug('peec-ai-alternative').title, /^Peec AI alternative/);
  assert.match(intentEnBySlug('otterly-alternative').title, /^Otterly alternative/);
  assert.match(intentEnBySlug('semrush-ai-visibility').title, /Semrush.*AI visibility/);
  for (const p of INTENTS_EN) {
    assert.ok(p.title.length <= 70, `${p.path}: ${p.title.length}`);
    assert.ok(p.description.length >= 70 && p.description.length <= 170, `${p.path}: ${p.description.length}`);
    assert.match(p.lead, /AITCHEK/);
    assert.ok(p.sections.some((s) => /better choice|alone is enough|falls short/.test(s.h2)), p.path);
    const text = JSON.stringify(p);
    assert.match(text, /in any country/, 'لأيّ موقع في العالم');
    assert.doesNotMatch(text, /[\u0600-\u06FF]/, 'لا عربية في صفحةٍ إنجليزية');
    assert.doesNotMatch(text, /better than (Peec|Otterly|Semrush)|Semrush alternative/i);
    for (const s of p.sources) assert.match(s.url, /^https:\/\/([a-z.]+\.)?(peec\.ai|otterly\.ai|semrush\.com|openai\.com)\//);
    const graph = JSON.stringify(landingJsonLd(p, 'en'));
    assert.match(graph, /"inLanguage":"en"/);
    assert.match(graph, /"name":"Home"/);
  }
});

test('أوّل شاشة إنجليزية ووصفها: أيّ موقع أو متجر أو خدمة، في العالم — لا الخليج', () => {
  for (const text of [studioCopy.en.sub, SEO_DESCRIPTION.en]) {
    assert.match(text, /website/i);
    assert.match(text, /store/);
    assert.match(text, /service/);
    assert.match(text, /world/);
    assert.doesNotMatch(text, /Gulf|Arab|Salla/);
  }
});
