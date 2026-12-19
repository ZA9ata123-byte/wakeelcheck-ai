import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FULL_REPORT_KEY, fullReportUrl, rememberUnlock, unlockedBefore, unlockedByLink } from '../lib/report-gate';
import { reportUrl } from '../lib/mailer';

test('رابط التقرير الكامل = رابط التقرير + full=1، بلغته', () => {
  assert.equal(fullReportUrl('https://aitchek.online/', 'r 1', 'ar'), `${reportUrl('https://aitchek.online/', 'r 1', 'ar')}&full=1`);
  assert.equal(fullReportUrl('https://aitchek.online', 'r1', 'en'), 'https://aitchek.online/en?r=r1&full=1');
});

test('الرابط من البريد يفتح الحلول، والرابط العادي لا', () => {
  assert.equal(unlockedByLink('?r=abc&full=1'), true);
  assert.equal(unlockedByLink('?r=abc'), false);
  assert.equal(unlockedByLink('?r=abc&full=yes'), false);
});

test('من ترك بريده مرّة لا يُسأل ثانيةً على الجهاز نفسه', () => {
  const box = new Map<string, string>();
  const storage = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) };
  assert.equal(unlockedBefore(storage), false);
  rememberUnlock(storage);
  assert.equal(box.get(FULL_REPORT_KEY), '1');
  assert.equal(unlockedBefore(storage), true);
});

test('تخزينٌ محجوب لا يكسر الصفحة', () => {
  const blocked = {
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('SecurityError');
    },
  };
  assert.equal(unlockedBefore(blocked), false);
  assert.doesNotThrow(() => rememberUnlock(blocked));
  assert.equal(unlockedBefore(null), false);
});
