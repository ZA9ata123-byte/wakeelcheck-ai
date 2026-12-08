import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fakeProvider } from '@wakeelcheck/llm';
import { buildProfile, inferLocale } from '../src/profile.ts';

/**
 * لغة المتجر حين لا يعلنها <html lang>.
 *
 * خطأٌ وُجد في الإنتاج (8 ديسمبر 2026): متجرٌ إيطاليّ بالإنجليزية بلا `lang`
 * سُئل عنه ChatGPT بالعربية ومن السعودية، لأن الافتراض كان `ar-SA` دائماً.
 * الافتراض الآن من نصّ الصفحة نفسها: حروفٌ عربية ← عربية، وإلا ← إنجليزية.
 */

const llm = () => fakeProvider({ fallbackReply: JSON.stringify({ category: 'Home essentials' }) });

test('inferLocale: the declared lang wins; otherwise the page text decides', () => {
  assert.equal(inferLocale('it-IT', 'Benvenuti'), 'it-IT');
  assert.equal(inferLocale(undefined, 'متجر العطور الأول في الرياض'), 'ar-SA');
  assert.equal(inferLocale(undefined, 'Home, Tech & Outdoor Essentials'), 'en');
  assert.equal(inferLocale('', 'Shop the best deals'), 'en', 'an empty lang is no lang');
  assert.equal(inferLocale(undefined, ''), 'en', 'nothing to read: English, not Saudi Arabic');
});

test('an English store without <html lang> is profiled in English, with no invented country', async () => {
  const html = '<html><head><title>Nova Style – Home, Tech & Outdoor Essentials</title></head><body><h1>Shop the collection</h1></body></html>';
  const { profile } = await buildProfile(html, 'novastyle.example', 'https://novastyle.example', null, llm());
  assert.equal(profile.locale, 'en');
  assert.equal(profile.country, null);
});

test('an Arabic store without <html lang> stays Arabic', async () => {
  const html = '<html><head><title>دار العطور — عطور فاخرة</title></head><body><h1>تسوّق الآن</h1></body></html>';
  const { profile } = await buildProfile(html, 'dar.example', 'https://dar.example', null, llm());
  assert.ok(profile.locale.startsWith('ar'), profile.locale);
});
