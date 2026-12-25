import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANG_BOOT, LANG_KEY, SINGLE_LANG_PATHS, counterpartPath, langAction, preferredLang } from '../lib/lang-hint';

/**
 * سلوكٌ تغيّر في 4 ديسمبر بطلب الرئيس: كان الشريط يقترح اللغة فقط حين تختلف
 * لغة المتصفّح. صار يسأل كلّ زائرٍ لم يختر بعد، ثم يأخذه إلى لغته في كلّ زيارة.
 * ثابتٌ لم يتغيّر: لا تحويل بلغة المتصفّح — فقط بما اختاره الزائر.
 */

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

test('لم يختر بعد: نسأله — والإنجليزية افتراضية، إلا لمن متصفّحه عربي', () => {
  assert.deepEqual(langAction('en', ['ar-SA'], null), { kind: 'ask', suggest: 'ar' });
  // 16 ديسمبر، بطلب الرئيس: من صفحته بلغة متصفّحه لا يُسأل — زرّ AR/EN فوق يكفيه.
  // أغلب الزوّار من X على آيفون عربي، والشريط اللاصق كان يغطّي خانة الفحص.
  assert.deepEqual(langAction('ar', ['ar'], null), { kind: 'none' }, 'على لغته: لا سؤال');
  assert.deepEqual(langAction('ar', ['ar-SA', 'en'], null), { kind: 'none' });
  assert.deepEqual(langAction('en', ['en-US'], null), { kind: 'none' });
  assert.deepEqual(langAction('en', ['fr'], null), { kind: 'ask', suggest: 'en' });
  // قرار الرئيس 4 ديسمبر: الإنجليزية هي الافتراض — حتى على الصفحة العربية.
  assert.deepEqual(langAction('ar', ['fr-FR'], null), { kind: 'ask', suggest: 'en' });
  assert.deepEqual(langAction('ar', ['en-US'], null), { kind: 'ask', suggest: 'en' });
});

test('اختار: نأخذه إلى لغته، ولا نسأله ثانيةً', () => {
  assert.deepEqual(langAction('en', ['en'], 'ar'), { kind: 'redirect', to: 'ar' }, 'اختياره يغلب لغة المتصفّح');
  assert.deepEqual(langAction('ar', ['ar'], 'ar'), { kind: 'none' });
  assert.deepEqual(langAction('en', ['ar'], 'dismissed'), { kind: 'none' }, 'من أغلق الشريط القديم لا يُسأل');
});

/** يشغّل سكربت <head> على متصفّحٍ مزيّف ويعيد إلى أين حُوِّل، أو null. */
function boot(pageLang: 'ar' | 'en', pathname: string, chosen: string | null, search = '') {
  const store = new Map<string, string>(chosen === null ? [] : [[LANG_KEY, chosen]]);
  let to: string | null = null;
  const listeners: ((e: unknown) => void)[] = [];
  const document = { documentElement: { lang: pageLang }, addEventListener: (_: string, f: (e: unknown) => void) => listeners.push(f) };
  const location = { pathname, search, hash: '', replace: (u: string) => (to = u) };
  const localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) };
  new Function('document', 'location', 'localStorage', LANG_BOOT)(document, location, localStorage);
  return { to, store, listeners };
}

test('سكربت <head>: يحوّل إلى اللغة المختارة فقط، ويحفظ المسار والاستعلام', () => {
  assert.equal(boot('ar', '/', 'en').to, '/en');
  assert.equal(boot('en', '/en/tools/llms-txt', 'ar', '?r=abc').to, '/tools/llms-txt?r=abc');
  assert.equal(boot('ar', '/guides/ai-seo', 'en').to, '/en/guides/ai-seo');
  assert.equal(boot('ar', '/', 'ar').to, null);
  assert.equal(boot('ar', '/', null).to, null, 'بلا اختيار — ومنه Googlebot — لا تحويل');
  assert.equal(boot('en', '/en', 'dismissed').to, null);
});

test('سكربت <head> يطابق counterpartPath على كلّ المسارات', () => {
  for (const p of ['/', '/about', '/tools', '/guides/what-is-gptbot']) assert.equal(boot('ar', p, 'en').to, counterpartPath(p, 'ar'));
  for (const p of ['/en', '/en/about', '/en/tools', '/en/guides/what-is-gptbot']) assert.equal(boot('en', p, 'ar').to, counterpartPath(p, 'en'));
});

test('نقرة على رابط لغة تحفظ الاختيار قبل الانتقال', () => {
  const { store, listeners } = boot('ar', '/', 'ar');
  const link = { getAttribute: () => 'en' };
  listeners[0]?.({ target: { closest: () => link } });
  assert.equal(store.get(LANG_KEY), 'en');
});

test('صفحةٌ بلغةٍ واحدة: لا تحويل إلى نظيرٍ غير موجود، والقائمة تطابق خريطة الموقع', async () => {
  const { PAGES } = await import('../lib/seo');
  const single = PAGES.flatMap((p) => (p.en === null ? [p.ar] : p.ar === null ? [p.en] : []));
  assert.deepEqual([...single].sort(), [...SINGLE_LANG_PATHS].sort());
  assert.equal(boot('ar', '/fix', 'en').to, null, 'كانت /en/fix: 404');
  assert.equal(boot('en', '/en/alternatives/peec-ai', 'ar').to, null);
  assert.equal(counterpartPath('/fix', 'ar'), '/en');
  assert.equal(counterpartPath('/en/alternatives/peec-ai', 'en'), '/');
});
