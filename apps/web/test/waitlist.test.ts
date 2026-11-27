import { test } from 'node:test';
import assert from 'node:assert/strict';
import { waitlistHref } from '../lib/waitlist';

test('زرّ الاشتراك لا يقود إلى منصّة دفعٍ مغلقة: رسالةٌ جاهزة إلى الدعم', () => {
  const href = waitlistHref('en', 'shop.example', 'monthly');
  assert.ok(href.startsWith('mailto:support@aitchek.online?'));
  assert.doesNotMatch(href, /lemonsqueezy/i);
  const body = decodeURIComponent(href.split('body=')[1] ?? '');
  assert.match(body, /shop\.example/);
});

test('الخطة السنوية تُذكر في الرسالة، وبلا نطاق لا سطر فارغ', () => {
  const yearly = decodeURIComponent(waitlistHref('ar', null, 'yearly').split('body=')[1] ?? '');
  assert.match(yearly, /سنوية/);
  assert.doesNotMatch(yearly, /: \n/);
});
