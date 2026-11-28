/**
 * برنامج الشركاء (الأفلييت) عبر Creem.
 *
 * رابط الشريك (creem.io/affiliate?code=…) يحيل الزائر إلى موقعنا ويضيف رمز
 * creem_ref. صفحة الدفع على نطاق Creem فتعرف الشريك بكوكي عندها؛ ونحفظ الرمز
 * نحن أيضاً ونعيده إلى رابط الدفع — كما يوصي توثيق Creem — فلا تضيع العمولة
 * إن تنقّل الزائر بين الصفحات أو منع متصفّحه الكوكي.
 *
 * الرمز معتمٌ وموقّع: لا نقرأ منه شيئاً، نحمله كما هو.
 */

export const AFFILIATE = {
  /** نسبة العمولة المعلنة في صفحة الشركاء — تطابق إعداد Creem. */
  commission: 30,
  /** رابط الانضمام العامّ من Creem حين يُنشأ البرنامج؛ وإلى ذلك بريد الشركاء. */
  joinUrl: 'mailto:support@aitchek.online?subject=AITCHEK%20partner%20program',
  cookieDays: 60,
} as const;

export const REF_KEY = 'aitchek-creem-ref';

const TOKEN = /^[A-Za-z0-9._~-]{1,512}$/;

/** رمز creem_ref من رابط الهبوط، أو null. */
export function refFromSearch(search: string): string | null {
  const v = new URLSearchParams(search).get('creem_ref');
  return v !== null && TOKEN.test(v) ? v : null;
}

/** يضيف الرمز إلى رابط دفع Creem وحده، ولا يستبدل رمزاً موجوداً. */
export function withCreemRef(checkoutUrl: string, ref: string | null): string {
  if (ref === null || !TOKEN.test(ref)) return checkoutUrl;
  let u: URL;
  try {
    u = new URL(checkoutUrl);
  } catch {
    return checkoutUrl;
  }
  const creem = u.protocol === 'https:' && (u.hostname === 'creem.io' || u.hostname.endsWith('.creem.io'));
  if (!creem || u.searchParams.has('creem_ref')) return checkoutUrl;
  u.searchParams.set('creem_ref', ref);
  return u.toString();
}
