import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serviceOffer } from '../lib/service-offer';

test('العرض بلغة الصفحة، والأثمنة بالدولار في اللغتين (كما يُدفع في Creem)', () => {
  // 18 ديسمبر 2026، بطلب الرئيس: الريال كان في الصفحة العربية، والدفع بالدولار.
  const ar = serviceOffer('ar', 'store', 1, 4);
  assert.equal(ar.fix.price, '$533');
  assert.equal(ar.care.price, '$133 شهرياً');
  assert.ok(!/ريال/.test(JSON.stringify(ar)));
  const en = serviceOffer('en', 'store', 1, 4);
  assert.equal(en.fix.price, '$533');
  assert.equal(en.care.price, '$133/month');
  assert.ok(!/ريال/.test(JSON.stringify(en)));
});

test('من لم يُذكر في أيّ إجابة يُقال له ذلك صراحةً', () => {
  assert.match(serviceOffer('ar', 'store', 0, 4).lead, /ما ذكر متجرك في أيّ إجابة/);
  assert.doesNotMatch(serviceOffer('ar', 'store', 2, 4).lead, /ما ذكر/);
});

test('شركة أو تطبيق: لا «متجرك» ولا «Schema المنتجات»', () => {
  for (const type of ['service', 'app'] as const) {
    const ar = JSON.stringify(serviceOffer('ar', type, 0, 2));
    assert.ok(!/متجر|المنتجات/.test(ar), ar);
    const en = JSON.stringify(serviceOffer('en', type, 0, 2));
    assert.ok(!/store|Product schema/i.test(en), en);
  }
});

import { serviceNudge } from '../lib/service-offer';

test('الشريط: جملة بحال الفحص، وبلا «متجر» لشركة', () => {
  assert.match(serviceNudge('ar', 'store', true).text, /ما ذكر متجرك/);
  assert.match(serviceNudge('ar', 'store', false).text, /يطلع أكثر/);
  assert.ok(!/متجر/.test(serviceNudge('ar', 'service', true).text));
  assert.ok(!/store/i.test(serviceNudge('en', 'app', true).text));
});

test('خطة الإصلاح دفعة واحدة كاملة: لا «نصف» في العرض', () => {
  for (const locale of ['ar', 'en'] as const) {
    const text = JSON.stringify(serviceOffer(locale, 'store', 0, 2).fix);
    assert.ok(!/نصف|half/i.test(text), text);
  }
});

// ── العرض عند النتيجة (22 ديسمبر 2026) ──────────────────────
// قيس على iPhone 13: عرض الخدمة كان على بُعد 3.2 شاشة، بعد ثلاثة أزرار أخرى.

import { resultOffer } from '../lib/service-offer';

const weak = { type: 'store' as const, mentioned: 0, answers: 4, failed: 3, failedShare: 0.8, domain: 'example.sa', reportUrl: 'https://aitchek.online/?r=abc-1' };

test('نتيجةٌ ضعيفة: عرضٌ بأرقام فحصه، والثمن، وواتساب', () => {
  const ar = resultOffer('ar', weak);
  assert.ok(ar);
  assert.equal(ar.verdict, 'ذُكر متجرك في 0 من 4 إجابات.');
  assert.match(ar.found, /3 أشياء تحتاج إصلاحاً/);
  assert.match(ar.price, /\$533/);
  const en = resultOffer('en', weak);
  assert.match(en?.verdict ?? '', /named in 0 of 4 answers/);
  assert.match(en?.price ?? '', /\$533/);
});

test('رسالة واتساب جاهزة: المتجر ورابط تقريره، بلا بريد ولا شيء آخر', () => {
  const url = new URL(resultOffer('ar', weak)?.whatsapp ?? '');
  assert.equal(url.origin, 'https://wa.me');
  const text = url.searchParams.get('text') ?? '';
  assert.ok(text.includes('example.sa') && text.includes('https://aitchek.online/?r=abc-1'), text);
});

test('ضعيفةٌ = لم يُذكر، أو موقعٌ أغلب قواعده راسبة. والقويّة لا يُعرض عليها إصلاح', () => {
  assert.ok(resultOffer('ar', { ...weak, failedShare: 0, failed: 0 }), 'لم يُذكر ولو كان موقعه سليماً');
  assert.ok(resultOffer('ar', { ...weak, mentioned: 3 }), 'مذكور وموقعه ضعيف');
  assert.equal(resultOffer('ar', { ...weak, mentioned: 2, failedShare: 0.2 }), null);
  assert.equal(resultOffer('ar', { ...weak, answers: 0, failedShare: 0 }), null, 'لم يُقَس شيء: لا نقول «ضعيف»');
});

test('لا وعد بالظهور، ولا «متجر» لشركة، ولا رقمٌ عن إصلاحٍ لا وجود له', () => {
  for (const l of ['ar', 'en'] as const) {
    assert.match(resultOffer(l, weak)?.fine ?? '', l === 'ar' ? /لا أحد يضمن/ : /nobody can guarantee/i);
    const svc = JSON.stringify({ ...resultOffer(l, { ...weak, type: 'service' }), whatsapp: '' });
    assert.ok(!/متجر|store/i.test(svc), svc);
    assert.equal(resultOffer(l, { ...weak, failed: 0, failedShare: 0 })?.found, '');
  }
});
