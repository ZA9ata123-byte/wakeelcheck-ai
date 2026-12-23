import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clarityBootstrap, clarityId } from '../lib/clarity';

/**
 * Microsoft Clarity: بلا متغيّر بيئة لا سكربت، ولا يُحقن إلا معرّفٌ بصيغته —
 * فلا يصير متغيّر البيئة باباً لحقن شيفرة في كلّ صفحة.
 */

test('المعرّف: حروف وأرقام وحدها، وغيابه = لا Clarity', () => {
  assert.equal(clarityId('abc123xyz9'), 'abc123xyz9');
  assert.equal(clarityId('  abc123xyz9 \n'), 'abc123xyz9');
  assert.equal(clarityId(undefined), null);
  assert.equal(clarityId(''), null);
  assert.equal(clarityId('abc'), null);
  assert.equal(clarityId('abc123");alert(1);//'), null);
  assert.equal(clarityId('abc 123xyz'), null);
});

test('السكربت يحمّل وسم Clarity بالمعرّف نفسه', () => {
  const s = clarityBootstrap('abc123xyz9');
  assert.match(s, /https:\/\/www\.clarity\.ms\/tag\//);
  assert.match(s, /"clarity","script","abc123xyz9"\)/);
});
