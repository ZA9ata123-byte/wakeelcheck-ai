import { test } from 'node:test';
import assert from 'node:assert/strict';
import { purchaseOnReturn, track } from '../lib/track';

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

/** حدث الدفع عند العودة من Creem: مرّة واحدة، دولار واحد، ورقم الطلب وحده. */

function memory(): { store: Map<string, string>; getItem(k: string): string | null; setItem(k: string, v: string): void } {
  const store = new Map<string, string>();
  return { store, getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v) };
}

test('purchase: العودة من Creem برقم طلب = USD 1 مع transaction_id', () => {
  const seen = memory();
  const p = purchaseOnReturn('?subscribed=1&checkout_id=ch_1&order_id=ord_4ucZ7Ts3r7&signature=abc', seen);
  assert.deepEqual(p, { currency: 'USD', value: 1, transaction_id: 'ord_4ucZ7Ts3r7' });
  const calls: unknown[][] = [];
  track('purchase', p ?? {}, { gtag: (...a: unknown[]) => calls.push(a) });
  assert.deepEqual(calls, [['event', 'purchase', { currency: 'USD', value: 1, transaction_id: 'ord_4ucZ7Ts3r7' }]]);
});

test('purchase: إعادة التحميل بنفس رقم الطلب لا تُحسب مرّة ثانية', () => {
  const seen = memory();
  assert.notEqual(purchaseOnReturn('?subscribed=1&order_id=ord_A1', seen), null);
  assert.equal(purchaseOnReturn('?subscribed=1&order_id=ord_A1', seen), null);
  assert.notEqual(purchaseOnReturn('?subscribed=1&order_id=ord_B2', seen), null);
});

test('purchase: بلا subscribed=1 لا حدث', () => {
  assert.equal(purchaseOnReturn('', memory()), null);
  assert.equal(purchaseOnReturn('?order_id=ord_A1', memory()), null);
  assert.equal(purchaseOnReturn('?subscribed=0&order_id=ord_A1', memory()), null);
});

test('purchase: رقم طلب بصيغة غريبة لا يصل إلى GA', () => {
  const p = purchaseOnReturn('?subscribed=1&order_id=ord_1%3Cscript%3E', memory());
  assert.deepEqual(p, { currency: 'USD', value: 1, transaction_id: undefined });
  const calls: unknown[][] = [];
  track('purchase', p ?? {}, { gtag: (...a: unknown[]) => calls.push(a) });
  assert.deepEqual(calls, [['event', 'purchase', { currency: 'USD', value: 1 }]]);
});

test('purchase: تخزين محظور لا يكسر القياس', () => {
  const broken = {
    getItem: (): string | null => {
      throw new Error('blocked');
    },
    setItem: (): void => {
      throw new Error('blocked');
    },
  };
  assert.deepEqual(purchaseOnReturn('?subscribed=1&order_id=ord_A1', broken), { currency: 'USD', value: 1, transaction_id: 'ord_A1' });
  assert.deepEqual(purchaseOnReturn('?subscribed=1&order_id=ord_A1'), { currency: 'USD', value: 1, transaction_id: 'ord_A1' });
});

test('السنويّة تُقاس بثمن تجربتها: عشرة دولارات لا دولار', () => {
  assert.deepEqual(purchaseOnReturn('?subscribed=1&plan=yearly&order_id=ord_Y1'), { currency: 'USD', value: 10, transaction_id: 'ord_Y1' });
  assert.deepEqual(purchaseOnReturn('?subscribed=1&plan=monthly&order_id=ord_M1'), { currency: 'USD', value: 1, transaction_id: 'ord_M1' });
});

test('الخدمات تُقاس بثمنها بالدولار: الإصلاح 533 (كاملة)، المتابعة 133، والثلاثة 360', () => {
  assert.equal(purchaseOnReturn('?subscribed=1&plan=fix&order_id=ord_F1')?.value, 533);
  assert.equal(purchaseOnReturn('?subscribed=1&plan=care&order_id=ord_C1')?.value, 133);
  assert.equal(purchaseOnReturn('?subscribed=1&plan=care3&order_id=ord_C3')?.value, 360);
});
