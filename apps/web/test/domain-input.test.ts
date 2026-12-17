import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkDomain, cleanDomain } from '../lib/domain-input';
import { track } from '../lib/track';

/** خانة الفحص: ما يُقبل كما كان، وما يُرفض يحمل سبباً من قائمة مغلقة. */

test('يقبل النطاق بأشكاله، ويرجع اسم المضيف بلا www', () => {
  assert.deepEqual(checkDomain('shop.com'), { ok: true, domain: 'shop.com' });
  assert.deepEqual(checkDomain('  https://www.shop.sa/products?x=1 '), { ok: true, domain: 'shop.sa' });
  assert.deepEqual(checkDomain('http://store.salla.sa'), { ok: true, domain: 'store.salla.sa' });
  assert.equal(cleanDomain('www.shop.com'), 'shop.com');
});

test('سبب الرفض لكل حالة', () => {
  const cases: Array<[string, string]> = [
    ['', 'empty'],
    ['   ', 'empty'],
    ['متجر الورد', 'spaces'],
    ['shop.com and more', 'spaces'],
    ['متجري', 'no_dot'],
    ['myshop', 'no_dot'],
    ['ftp://shop.com', 'protocol'],
    ['http://', 'unparseable'],
  ];
  for (const [input, reason] of cases) {
    assert.deepEqual(checkDomain(input), { ok: false, reason }, input);
    assert.equal(cleanDomain(input), null, input);
  }
});

test('scan_invalid يحمل السبب وحده، ولا شيء مما كتبه الزائر', () => {
  const typed = 'متجر الورد السري';
  const c = checkDomain(typed);
  assert.equal(c.ok, false);
  const calls: unknown[][] = [];
  if (!c.ok) track('scan_invalid', { reason: c.reason, lang: 'ar' }, { gtag: (...a: unknown[]) => calls.push(a) });
  assert.deepEqual(calls, [['event', 'scan_invalid', { reason: 'spaces', lang: 'ar' }]]);
  assert.ok(!JSON.stringify(calls).includes('الورد'));
});
