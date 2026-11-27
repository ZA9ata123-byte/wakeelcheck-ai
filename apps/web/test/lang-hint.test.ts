import { test } from 'node:test';
import assert from 'node:assert/strict';
import { counterpartPath, preferredLang, suggestLang } from '../lib/lang-hint';

test('المسار المقابل في اللغة الأخرى', () => {
  assert.equal(counterpartPath('/', 'ar'), '/en');
  assert.equal(counterpartPath('/guides/what-is-gptbot', 'ar'), '/en/guides/what-is-gptbot');
  assert.equal(counterpartPath('/en', 'en'), '/');
  assert.equal(counterpartPath('/en/tools/ai-crawlers', 'en'), '/tools/ai-crawlers');
  // «/english-page» ليس بادئة /en — لا يُقصّ.
  assert.equal(counterpartPath('/english', 'en'), '/english');
});

test('لغة المتصفّح: أوّل لغةٍ عندنا، والباقي يُتجاهل', () => {
  assert.equal(preferredLang(['fr-FR', 'ar-MA', 'en']), 'ar');
  assert.equal(preferredLang(['en-US']), 'en');
  assert.equal(preferredLang(['fr', 'de']), null);
});

test('نقترح فقط حين تختلف لغة الزائر ولم يختر من قبل', () => {
  assert.equal(suggestLang('en', ['ar-SA'], null), 'ar');
  assert.equal(suggestLang('ar', ['en-GB'], null), 'en');
  assert.equal(suggestLang('ar', ['ar'], null), null, 'على لغته');
  assert.equal(suggestLang('en', ['fr'], null), null, 'لغةٌ ليست عندنا: لا إزعاج');
  assert.equal(suggestLang('en', ['ar'], 'dismissed'), null, 'أغلق الشريط');
  assert.equal(suggestLang('en', ['ar'], 'en'), null, 'اختار الإنجليزية بنفسه');
});
