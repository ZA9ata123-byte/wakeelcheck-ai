import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIX_PLAN, fixFaqJsonLd } from '../lib/fix-plan';
import { PAGES } from '../lib/seo';

test('FAQPage من الأسئلة المعروضة نفسها، حرفاً بحرف', () => {
  const ld = fixFaqJsonLd();
  assert.equal(ld['@type'], 'FAQPage');
  assert.equal(ld.mainEntity.length, FIX_PLAN.faq.length);
  FIX_PLAN.faq.forEach((f, i) => {
    assert.equal(ld.mainEntity[i]?.name, f.q);
    assert.equal(ld.mainEntity[i]?.acceptedAnswer.text, f.a);
  });
});

test('السعر كما قُرّر: دفعة واحدة بالدولار، لا «نصف»، ولا وعد بالظهور', () => {
  const all = JSON.stringify(FIX_PLAN);
  assert.match(all, /\$533/);
  assert.doesNotMatch(all, /نصفها|نصف قبل|نصف عند/);
  assert.match(all, /لا نعد بموعد محدد ولا نضمن الظهور/);
  assert.doesNotMatch(all, /كلمة السر.*أرسل|أرسل.*كلمة المرور/);
});

test('الصفحة في خريطة الموقع', () => {
  assert.ok(PAGES.some((p) => p.ar === '/fix'));
});

test('الاشتراك المجاني له مدة معلنة (3 أشهر)، لا «مجاني» مفتوح بلا حد', () => {
  for (const line of [...FIX_PLAN.get, ...FIX_PLAN.faq.map((f) => f.a)]) {
    if (/اشتراك الأداة مجان/.test(line)) assert.match(line, /3 أشهر/);
  }
});
