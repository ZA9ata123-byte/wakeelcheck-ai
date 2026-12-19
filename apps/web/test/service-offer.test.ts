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
