/**
 * لغة الزائر: نسأله مرّة، ونتذكّر اختياره.
 *
 * لا تحويل بلغة المتصفّح ولا بالبلد: Googlebot يزحف بالإنجليزية من أمريكا،
 * فلو حوّلناه لما رأى الصفحات العربية أبداً. التحويل الوحيد هو إلى لغةٍ
 * **اختارها الزائر بنفسه** وحُفظت في متصفّحه. خالصٌ هنا، يُختبر بلا متصفّح.
 */

export type Lang = 'ar' | 'en';

/**
 * صفحاتٌ بلغةٍ واحدة. من اختار الإنجليزية وفتح `/fix` كان يُحوَّل إلى `/en/fix`
 * فيقع على 404 (25 ديسمبر 2026). لا تحويل منها، ومبدّل اللغة يقود إلى الرئيسية.
 * اختبارٌ يطابقها بخريطة الموقع.
 */
export const SINGLE_LANG_PATHS: readonly string[] = ['/fix', '/salla', '/zid', '/en/alternatives/otterly', '/en/alternatives/peec-ai'];

/** مسار الصفحة نفسها باللغة الأخرى، أو رئيسيّتها إن لم يكن لها نظير. */
export function counterpartPath(pathname: string, lang: Lang): string {
  if (SINGLE_LANG_PATHS.includes(pathname)) return lang === 'ar' ? '/en' : '/';
  if (lang === 'ar') return pathname === '/' ? '/en' : `/en${pathname}`;
  const rest = pathname.replace(/^\/en(?=\/|$)/, '');
  return rest === '' ? '/' : rest;
}

/** أوّل لغةٍ عندنا في تفضيلات المتصفّح، أو `null`. */
export function preferredLang(languages: readonly string[]): Lang | null {
  for (const l of languages) {
    const base = l.toLowerCase().split('-')[0];
    if (base === 'ar' || base === 'en') return base;
  }
  return null;
}

export const LANG_KEY = 'aitchek-lang';

export type LangAction = { kind: 'none' } | { kind: 'ask'; suggest: Lang } | { kind: 'redirect'; to: Lang };

/**
 * ماذا نفعل بالزائر على صفحةٍ بلغة `pageLang`:
 * - اختار من قبل لغةً أخرى ← نأخذه إليها (يفعلها `LANG_BOOT` قبل الرسم).
 * - لم يختر بعد ومتصفّحه بلغة الصفحة ← لا شيء.
 * - لم يختر بعد ومتصفّحه بغيرها ← نسأله مرّةً، ونبرز الإنجليزية إلا لمن متصفّحه عربي.
 * - اختار هذه اللغة، أو أغلق السؤال قديماً ← لا شيء.
 */
export function langAction(pageLang: Lang, languages: readonly string[], chosen: string | null): LangAction {
  if (chosen === 'ar' || chosen === 'en') return chosen === pageLang ? { kind: 'none' } : { kind: 'redirect', to: chosen };
  if (chosen === 'dismissed') return { kind: 'none' };
  // على صفحةٍ بلغة متصفّحه لا يُسأل (16 ديسمبر): زرّ اللغة في الرأس يكفيه.
  if (preferredLang(languages) === pageLang) return { kind: 'none' };
  // الإنجليزية افتراضية (قرار الرئيس، 4 ديسمبر)، إلا لمن متصفّحه عربي.
  return { kind: 'ask', suggest: preferredLang(languages) === 'ar' ? 'ar' : 'en' };
}

/**
 * يُنفَّذ في <head> قبل الرسم: من اختار لغةً يُؤخذ إليها بلا وميض، وكلّ نقرةٍ على
 * رابط لغة (`a[hreflang]`) تحفظ الاختيار الجديد قبل الانتقال.
 *
 * Googlebot لا يحمل تخزيناً، فلا يُحوَّل أبداً — كلّ لغةٍ تبقى مفهرسةً على رابطها.
 * منطق المسار هنا نسخةٌ من `counterpartPath`، ويحرس اختبارٌ تطابقهما.
 */
export const LANG_BOOT = `(function(){try{var k='${LANG_KEY}',d=document,l=d.documentElement.lang;d.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[hreflang]');if(a){try{localStorage.setItem(k,a.getAttribute('hreflang'))}catch(_){}}},true);var c=localStorage.getItem(k);if((c==='ar'||c==='en')&&c!==l&&${JSON.stringify(SINGLE_LANG_PATHS)}.indexOf(location.pathname)<0){var p=location.pathname,t=l==='ar'?(p==='/'?'/en':'/en'+p):(p.replace(/^\\/en(?=\\/|$)/,'')||'/');if(t!==p)location.replace(t+location.search+location.hash)}}catch(e){}})();`;
