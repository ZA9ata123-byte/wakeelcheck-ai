import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AFFILIATE, refFromSearch, withCreemRef } from '../lib/affiliate';

/**
 * الأفلييت: رمز creem_ref الذي يضيفه رابط الشريك يُحفظ عند الهبوط، ويُعاد
 * إلى رابط الدفع — فلا تضيع عمولة الشريك إن تنقّل الزائر قبل الشراء.
 */

const CHECKOUT = 'https://checkout.creem.io/ch_123';

test('الرمز يُقرأ من رابط الهبوط، وما ليس رمزاً يُرفض', () => {
  assert.equal(refFromSearch('?creem_ref=abc.DEF_123-x'), 'abc.DEF_123-x');
  assert.equal(refFromSearch('?r=1'), null);
  assert.equal(refFromSearch('?creem_ref=<script>'), null);
  assert.equal(refFromSearch(`?creem_ref=${'a'.repeat(600)}`), null);
});

test('الرمز يُضاف إلى رابط دفع Creem وحده، ولا يُستبدل رمزٌ موجود', () => {
  assert.equal(withCreemRef(CHECKOUT, 'tok'), `${CHECKOUT}?creem_ref=tok`);
  assert.equal(withCreemRef(`${CHECKOUT}?creem_ref=first`, 'tok'), `${CHECKOUT}?creem_ref=first`);
  assert.equal(withCreemRef(CHECKOUT, null), CHECKOUT);
  assert.equal(withCreemRef('https://evil.example/pay', 'tok'), 'https://evil.example/pay', 'لا يُرسل الرمز إلى غير Creem');
});

test('البرنامج: عمولةٌ معلنة، ورابط انضمام من Creem أو بريد الشركاء', () => {
  assert.ok(AFFILIATE.commission > 0 && AFFILIATE.commission <= 100);
  assert.ok(AFFILIATE.joinUrl.startsWith('https://') || AFFILIATE.joinUrl.startsWith('mailto:'));
});
