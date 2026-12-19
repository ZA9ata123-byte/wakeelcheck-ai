/**
 * التقرير الكامل مقابل البريد.
 *
 * 16 ديسمبر 2026: فحوصاتٌ كثيرة في اليوم وجدول `leads` شبه فارغ. الزائر يأخذ
 * النتيجة كاملةً ويمضي، فلا سبب عنده ليترك بريده. فالقرار:
 *
 * - **مجاناً على الشاشة:** كم إجابة ذكرت المتجر، ومن ذُكر بدله، والإجابات
 *   نفسها حرفياً (الدليل لا يُحجب، القاعدة 05)، وعدد القواعد الناجحة والراسبة.
 * - **مقابل البريد:** الحلول خطوةً بخطوة (الدليل والكود الجاهز لكلّ قاعدة
 *   راسبة)، ورسالةٌ تجمع الأسئلة التي غاب عنها المتجر مع الحلول.
 *
 * الحجب في الواجهة وحدها: البيانات تصل المتصفّح كاملة. هذا بابٌ للبريد، لا قفل
 * أمان، فلا يحمل شيئاً لا يجوز للزائر أن يراه.
 *
 * يُفتح الباب إذا ترك الزائر بريده (تحت النتيجة أو عند الفحص الثاني)، أو جاء
 * من رابط التقرير في بريده (`full=1`). ويُحفظ الفتح في `localStorage` فلا يُسأل
 * مرّةً ثانية على الجهاز نفسه.
 */

export const FULL_REPORT_KEY = 'aitchek-full-report';

/** رابط التقرير في البريد — يفتح الحلول مباشرة. */
export function fullReportUrl(site: string, id: string, locale: 'ar' | 'en'): string {
  // مثل `reportUrl` في `mailer.ts`، وهنا بلا استيراده: هذا الملف يصل المتصفّح.
  const base = site.replace(/\/+$/, '');
  return `${base}${locale === 'en' ? '/en' : '/'}?r=${encodeURIComponent(id)}&full=1`;
}

/** هل جاء الزائر من رابط التقرير الكامل؟ */
export function unlockedByLink(search: string): boolean {
  return new URLSearchParams(search).get('full') === '1';
}

/** هل فُتح التقرير الكامل على هذا الجهاز من قبل؟ */
export function unlockedBefore(storage: Pick<Storage, 'getItem'> | null | undefined): boolean {
  try {
    return storage?.getItem(FULL_REPORT_KEY) === '1';
  } catch {
    return false;
  }
}

export function rememberUnlock(storage: Pick<Storage, 'setItem'> | null | undefined): void {
  try {
    storage?.setItem(FULL_REPORT_KEY, '1');
  } catch {
    // تخزينٌ محجوب: يبقى مفتوحاً لهذه الصفحة وحدها.
  }
}
