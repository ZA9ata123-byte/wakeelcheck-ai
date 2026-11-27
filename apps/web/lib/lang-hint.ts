/**
 * اقتراح لغة الزائر — بلا تحويلٍ تلقائي.
 *
 * التحويل التلقائي بلغة المتصفّح يكسر الفهرسة: Googlebot يزحف بالإنجليزية من
 * أمريكا فلا يرى الصفحات العربية أبداً. فنُبقي كلّ لغة على رابطها، ونقترح على
 * الزائر لغته في شريطٍ يُغلق ويُتذكّر. خالصٌ هنا، يُختبر بلا متصفّح.
 */

export type Lang = 'ar' | 'en';

/** مسار الصفحة نفسها باللغة الأخرى. */
export function counterpartPath(pathname: string, lang: Lang): string {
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

/** اللغة التي نقترحها، أو `null` إن كان الزائر على لغته أو اختار من قبل. */
export function suggestLang(pageLang: Lang, languages: readonly string[], chosen: string | null): Lang | null {
  if (chosen === 'ar' || chosen === 'en' || chosen === 'dismissed') return null;
  const want = preferredLang(languages);
  return want && want !== pageLang ? want : null;
}
