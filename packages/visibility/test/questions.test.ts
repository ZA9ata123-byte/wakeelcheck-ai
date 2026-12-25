import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { StoreProfile } from '@wakeelcheck/core';
import { fakeProvider } from '@wakeelcheck/llm';
import { addressesSeller, fallbackQuestion, generateQuestions } from '../src/profile.ts';

/**
 * أسئلة الشراء تُوجَّه للمساعد لا للبائع.
 *
 * أوّل فحصٍ حيّ ولّد «Do you have the same dress in petite or plus sizes?»،
 * فأجاب ChatGPT متقمّصاً المتجر: «We do offer many styles…». سؤالٌ كهذا لا
 * يرشّح أحداً، فلا يقيس ظهور أحد.
 */

const profile = (locale = 'ar-KW'): StoreProfile => ({
  domain: 'bellaq8.com',
  platform: 'shopify',
  category: 'ملابس نسائية',
  city: null,
  country: 'الكويت',
  locale,
  currency: 'KWD',
  productUrls: [],
});

const llmReturning = (questions: string[]) =>
  fakeProvider({ fallbackReply: JSON.stringify({ questions: questions.map((text) => ({ text, intent: 'discovery' })) }) });

test('سؤالٌ للبائع يُحذف — وسؤالٌ للمساعد يبقى', async () => {
  const { questions } = await generateQuestions(
    profile(),
    3,
    llmReturning([
      'Do you have the same dress in petite or plus sizes, and does the fit run true to size?',
      'عندكم نفس الفستان بمقاس أكبر؟',
      'وين ألقى فساتين محتشمة أونلاين بالكويت؟',
    ])
  );
  assert.deepEqual(questions.map((q) => q.text), ['وين ألقى فساتين محتشمة أونلاين بالكويت؟']);
});

test('كلّها للبائع: سؤالٌ احتياطيّ يطلب ترشيحاً', async () => {
  const { questions } = await generateQuestions(profile(), 2, llmReturning(['هل لديكم توصيل سريع للكويت؟']));
  assert.equal(questions.length, 1);
  assert.equal(questions[0]?.text, 'وش أفضل متجر أونلاين لـملابس نسائية في الكويت؟');
  assert.equal(addressesSeller(questions[0]?.text ?? ''), false);
});

test('ردٌّ لا يُقرأ: سؤالٌ احتياطيّ لا فحصٌ بلا أسئلة', async () => {
  const { questions } = await generateQuestions(profile(), 2, fakeProvider({ fallbackReply: 'not json' }));
  assert.equal(questions.length, 1);
});

test('الاحتياطيّ بلغة الصفحة', () => {
  // 17 ديسمبر 2026: كان البلد يُكتب بالعربية داخل السؤال الإنجليزي («in الكويت»).
  assert.equal(fallbackQuestion(profile('en')).text, 'What is the best online store for ملابس نسائية in Kuwait?');
});

test('ما يُعدّ خطاباً للبائع وما لا يُعدّ', () => {
  for (const seller of ['Do you have it in black?', 'Can you ship to Kuwait?', 'What are your sizes?', 'تبيعون عبايات؟', 'وش أسعاركم؟']) {
    assert.equal(addressesSeller(seller), true, seller);
  }
  for (const shopper of [
    'Where can I buy abayas online in Kuwait?',
    'Which store has the best plus-size dresses?',
    'وش أفضل متجر عبايات بالكويت؟',
    'وين ألقى عطور نسائية بسعر معقول؟',
  ]) {
    assert.equal(addressesSeller(shopper), false, shopper);
  }
});

// ── البلد والعملة من أدلّة الصفحة ─────────────────────────────

import { detectCountry, detectCurrency } from '../src/profile.ts';

test('«مدارس» و«عندك» ليستا عملة', () => {
  // كان «ر.?س» بلا حدود يطابق «مدارس»، فقُرئ متجرٌ كويتيّ سعودياً.
  assert.equal(detectCurrency('<p>ألعاب تعليمية للمدارس وفارس الصغير، وكل ما عندك</p>'), null);
});

test('العملة: الدليل البنيويّ أوّلاً، ثم الرمز وحده', () => {
  assert.equal(detectCurrency('<script>{"priceCurrency":"KWD"}</script><p>للمدارس</p>'), 'KWD');
  assert.equal(detectCurrency('<meta property="product:price:currency" content="SAR">'), 'SAR');
  assert.equal(detectCurrency('<span>29.500 د.ك</span>'), 'KWD');
  assert.equal(detectCurrency('<span>السعر: 120 ر.س</span>'), 'SAR');
});

test('البلد: النطاق، ثم الهاتف، ثم اللغة، ثم العملة', () => {
  assert.equal(detectCountry('', 'shop.com.kw', null, 'SAR'), 'الكويت', 'نطاق البلد يغلب');
  assert.equal(detectCountry('<a href="https://wa.me/96560648080">واتساب</a>', 'aboalizz.com', 'ar', 'SAR'), 'الكويت', 'الهاتف يغلب العملة');
  assert.equal(detectCountry('', 'x.com', 'ar-AE', null), 'الإمارات');
  assert.equal(detectCountry('', 'x.com', 'ar', 'KWD'), 'الكويت');
  assert.equal(detectCountry('', 'x.com', 'ar', null), null, 'بلا دليل: لا بلد');
});

test('رقمٌ عاديّ لا يُقرأ هاتفاً مصرياً', () => {
  assert.equal(detectCountry('<p>الطلب رقم 2024 و 00201 قطعة</p>', 'x.com', 'ar', null), null);
});

test('بلا بلد: لا يُذكر مكانٌ في الاحتياطيّ', () => {
  assert.equal(
    fallbackQuestion({ ...profile(), country: null }).text,
    'وش أفضل متجر أونلاين لـملابس نسائية؟'
  );
});

import { countryCode, regionalLocale } from '../src/profile.ts';

test('المحرّكات تُسأل من بلد المتجر', () => {
  assert.equal(countryCode('الكويت'), 'kw');
  assert.equal(regionalLocale('ar', 'الكويت'), 'ar-KW');
  // البلد يغلب منطقة اللغة: صفحةٌ بـar-SA ورقمٍ كويتيّ متجرٌ كويتيّ.
  assert.equal(regionalLocale('ar-SA', 'الكويت'), 'ar-KW');
  assert.equal(regionalLocale('en', 'الإمارات'), 'en-AE');
  assert.equal(regionalLocale('ar-SA', null), 'ar-SA', 'بلا بلد: كما هي');
});

// ── نوع النشاط والمنصّة والبلد (17 ديسمبر 2026) ─────────────────

import { decideType, detectAddress, detectPlatform } from '../src/profile.ts';

test('المنصّة من بصمة الكود لا من كلمة: «image/» ليست ماجنتو، ورابط salla.sa ليس سلة', () => {
  assert.equal(detectPlatform('<img src="/assets/image/hero.png"><img src="https://x.sa/image/logo.svg">'), 'custom');
  assert.equal(detectPlatform('<a href="https://salla.sa">نخدم متاجر سلة</a> <a href="https://zid.sa">وزد</a>'), 'custom');
  assert.equal(detectPlatform('<p>نطوّر متاجر WooCommerce وMagento</p>'), 'custom');
  assert.equal(detectPlatform('<script>window.Salla = {};</script>'), 'salla');
  assert.equal(detectPlatform('<link href="https://cdn.shopify.com/s/files/x.css">'), 'shopify');
  assert.equal(detectPlatform('<script type="text/x-magento-init">{"*":{"Magento_Ui/js/core/app":{}}}</script>'), 'magento');
});

test('النوع: منصّة متجر تحسم «متجر»، وإلا قول النموذج، وإلا روابط التطبيقات', () => {
  assert.equal(decideType('salla', 'service', ''), 'store', 'متجر سلة يبقى متجراً مهما قال النموذج');
  assert.equal(decideType('custom', 'service', ''), 'service');
  assert.equal(decideType('custom', 'app', ''), 'app');
  assert.equal(decideType('custom', undefined, '<a href="https://apps.apple.com/app/id1">iOS</a>'), 'app');
  assert.equal(decideType('custom', 'nonsense', ''), 'store', 'بلا دليل: كما كان');
});

test('البلد من العنوان والهاتف خارج الخليج: إيطاليا', () => {
  assert.deepEqual(
    detectAddress('<script type="application/ld+json">{"address":{"@type":"PostalAddress","addressLocality":"Milano","addressCountry":"IT"}}</script>'),
    { country: 'إيطاليا', city: 'Milano' }
  );
  assert.equal(detectCountry('<a href="tel:+390212345678">Call</a>', 'rinato.studio', 'en', 'EUR'), 'إيطاليا');
  assert.equal(detectCountry('', 'rinato.studio', 'en', 'EUR'), null, 'اليورو وحده لا يدلّ على بلد');
});

const service = (over: Partial<StoreProfile> = {}): StoreProfile => ({
  ...profile(),
  type: 'service',
  category: 'خدمات SEO وشات بوت للمتاجر',
  country: 'السعودية',
  ...over,
});

test('الاحتياطيّ بنوع النشاط: شركة لا متجر، وتطبيق لا متجر', () => {
  assert.equal(fallbackQuestion(service()).text, 'وش أفضل شركة لـخدمات SEO وشات بوت للمتاجر في السعودية؟');
  assert.equal(
    fallbackQuestion(service({ type: 'app', category: 'home workouts', locale: 'en', country: null })).text,
    'What is the best app for home workouts?'
  );
  assert.equal(
    fallbackQuestion(service({ category: 'branding', locale: 'en', country: 'إيطاليا', city: null })).text,
    'Which are the best companies for branding in Italy?'
  );
});

test('النموذج يُطلب منه سؤالٌ بنوع النشاط وبالبلد بلغة السؤال', async () => {
  let seen = { system: '', user: '' };
  const llm = {
    name: 'spy',
    async complete(req: { system: string; user: string }) {
      seen = { system: req.system, user: req.user };
      return { text: '{"questions":[{"text":"Which branding agencies in Italy are good?","intent":"discovery"}]}', costMicros: 0 };
    },
  } as unknown as Parameters<typeof generateQuestions>[2];
  await generateQuestions(service({ category: 'branding', locale: 'en', country: 'إيطاليا' }), 1, llm);
  assert.match(seen.system, /شركة أو مزوّد خدمة/);
  assert.match(seen.user, /البلد: Italy/);
  assert.match(seen.user, /النوع: service/);
});

// ── أيّ بلد (25 ديسمبر 2026) ─────────────────────────────────

test('أمريكا وكندا وأستراليا: تُعرف من العنوان والنطاق، ويُسأل Google من هناك', () => {
  const address = (c: string) => `<script>{"address":{"addressCountry":"${c}"}}</script>`;
  assert.equal(countryCode(detectCountry(address('US'), 'x.com', 'en', 'USD')), 'us');
  assert.equal(countryCode(detectCountry(address('United States'), 'x.com', 'en', null)), 'us');
  assert.equal(countryCode(detectCountry('', 'shop.com.au', 'en', null)), 'au');
  assert.equal(countryCode(detectCountry('', 'x.com', 'en-CA', null)), 'ca');
  assert.equal(regionalLocale('en', detectCountry(address('US'), 'x.com', 'en', null)), 'en-US');
});

test('en-US الافتراضية في القوالب لا تجعل متجراً كويتياً أمريكياً، والدولار ليس بلداً', () => {
  assert.equal(detectCountry('', 'x.com', 'en-US', 'KWD'), 'الكويت');
  assert.equal(detectCountry('', 'x.com', 'en-US', 'USD'), null);
});

test('السؤال الاحتياطيّ لموقعٍ فرنسيّ بالإنجليزية لا بالعربية', () => {
  const profile = { locale: 'fr', country: 'فرنسا', city: null, type: 'store', category: 'parfums' } as unknown as Parameters<typeof fallbackQuestion>[0];
  assert.equal(fallbackQuestion(profile).text, 'What is the best online store for parfums in France?');
});
