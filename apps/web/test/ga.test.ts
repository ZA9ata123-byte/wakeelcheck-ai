import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GA_ID, gaBootstrap, gaId } from '../lib/ga';

/**
 * Google Analytics: لا يُحقن إلا معرّفٌ بصيغة GA4، والموافقة الافتراضية تسبق
 * أيّ قياس — مرفوضة في أوروبا، والإعلانات مرفوضة في كلّ مكان.
 */

test('المعرّف: صيغة GA4 وحدها، وغيابه = لا تحليلات', () => {
  assert.equal(gaId('G-ABC123XYZ'), 'G-ABC123XYZ');
  assert.equal(gaId('  G-ABC123XYZ \n'), 'G-ABC123XYZ');
  assert.equal(gaId(GA_ID), GA_ID);
  assert.equal(gaId(undefined), null);
  assert.equal(gaId(''), null);
  assert.equal(gaId('UA-12345-1'), null);
  assert.equal(gaId("G-ABC');alert(1);//"), null);
});

test('الموافقة الافتراضية قبل الإعداد، وأوروبا مرفوضة، والإعلانات مرفوضة دائماً', () => {
  const s = gaBootstrap('G-ABC123XYZ');
  const consent = s.indexOf("gtag('consent','default'");
  const config = s.indexOf("gtag('config','G-ABC123XYZ')");
  assert.ok(consent >= 0 && config > consent);
  assert.match(s, /analytics_storage:'denied',region:\[[^\]]*'DE'[^\]]*'GB'[^\]]*\]/);
  assert.doesNotMatch(s, /ad_storage:'granted'/);
  assert.equal(s.match(/ad_storage:'denied'/g)?.length, 2);
});
