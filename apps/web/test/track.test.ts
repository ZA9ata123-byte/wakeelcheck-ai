import { test } from 'node:test';
import assert from 'node:assert/strict';
import { track } from '../lib/track';

/** أحداث القمع: تصل إلى GA إن وُجد، ولا تكسر شيئاً إن غاب أو تعطّل. */

test('يرسل الحدث بمعاملاته، ويُسقط غير المعرَّف', () => {
  const calls: unknown[][] = [];
  track('scan_failed', { reason: 'quota', plan: undefined, lang: 'en' }, { gtag: (...a: unknown[]) => calls.push(a) });
  assert.deepEqual(calls, [['event', 'scan_failed', { reason: 'quota', lang: 'en' }]]);
});

test('بلا GA، أو GA معطوب: لا شيء ولا استثناء', () => {
  assert.doesNotThrow(() => track('scan_start', {}, {}));
  assert.doesNotThrow(() => track('scan_start', {}, undefined));
  assert.doesNotThrow(() =>
    track('scan_start', {}, {
      gtag: () => {
        throw new Error('blocked');
      },
    })
  );
});
