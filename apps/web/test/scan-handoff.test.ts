import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HANDOFF_KEY, cleanDomain, prefillFrom, stashScan, takeScan } from '../lib/scan-handoff';

/**
 * نموذج الفحص في صفحتي سلة وزد يسلّم الدومين لصفحة الفحص مرّة واحدة عبر sessionStorage.
 * لا رابط يبدأ فحصاً: رابطٌ منشور بـ ?scan= كان سيصرف فحصاً لكلّ من يضغطه (القاعدة 4، الكلفة).
 */

function memoryStore() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    raw: m,
  };
}

test('cleanDomain: نفس قواعد صفحة الفحص', () => {
  assert.equal(cleanDomain('https://www.Example.com/path?x=1'), 'example.com');
  assert.equal(cleanDomain('shop.example.sa'), 'shop.example.sa');
  assert.equal(cleanDomain('  example.com  '), 'example.com');
  assert.equal(cleanDomain(''), null);
  assert.equal(cleanDomain('not a domain'), null);
  assert.equal(cleanDomain('localhost'), null);
  assert.equal(cleanDomain('ftp://example.com'), null);
  assert.equal(cleanDomain('javascript:alert(1)'), null);
});

test('التسليم يُؤخذ مرّة واحدة فقط', () => {
  const s = memoryStore();
  const now = 1_000_000;
  assert.equal(stashScan(s, 'example.com', now), true);
  assert.equal(takeScan(s, now + 1000), 'example.com');
  assert.equal(takeScan(s, now + 2000), null);
  assert.equal(s.raw.has(HANDOFF_KEY), false);
});

test('التسليم القديم أو من المستقبل لا يبدأ فحصاً، ويُمسح', () => {
  const s = memoryStore();
  stashScan(s, 'example.com', 0);
  assert.equal(takeScan(s, 121_000), null);
  assert.equal(s.raw.has(HANDOFF_KEY), false);
  stashScan(s, 'example.com', 100_000);
  assert.equal(takeScan(s, 0), null);
});

test('محتوى تالف أو دومين غير صالح لا يبدأ فحصاً', () => {
  const s = memoryStore();
  s.setItem(HANDOFF_KEY, '{not json');
  assert.equal(takeScan(s, 0), null);
  s.setItem(HANDOFF_KEY, JSON.stringify({ domain: 'not a domain', at: 0 }));
  assert.equal(takeScan(s, 0), null);
  s.setItem(HANDOFF_KEY, JSON.stringify({ domain: 'example.com' }));
  assert.equal(takeScan(s, 0), null);
});

test('بلا JavaScript: ?domain= يملأ الحقل فقط', () => {
  assert.equal(prefillFrom('?domain=www.example.com'), 'example.com');
  assert.equal(prefillFrom('?domain=%20'), null);
  assert.equal(prefillFrom(''), null);
});
