/**
 * Google Analytics 4 — معرّف AITCHEK ثابت هنا، و`NEXT_PUBLIC_GA_ID` يتجاوزه.
 *
 * الخصوصية: في الاتحاد الأوروبي والمنطقة الاقتصادية الأوروبية وبريطانيا وسويسرا
 * تبدأ الموافقة «مرفوضة»، فلا ملفّات ارتباط، وGoogle يرسل إشارات مجهولة فقط
 * (Consent Mode v2). وفي غيرها: الإحصاءات مسموحة والإعلانات مرفوضة دائماً —
 * لا نستعمل GA للإعلانات.
 */

/** الدول التي تشترط موافقةً مسبقة على ملفّات الارتباط (EEA + UK + CH). */
export const GA_CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
] as const;

/** معرّف AITCHEK في GA4 — عامّ بطبيعته (يظهر في كلّ صفحة). البيئة تتجاوزه إن وُضعت. */
export const GA_ID = 'G-WNLZXCVJS9';

/** معرّف القياس عامّ بطبيعته (يظهر في الصفحة)، لكنّا لا نحقن إلا ما يطابق صيغته. */
export function gaId(raw: string | undefined): string | null {
  const id = raw?.trim() ?? '';
  return /^G-[A-Z0-9]{4,16}$/.test(id) ? id : null;
}

/** السكربت المضمَّن: الموافقة الافتراضية قبل أيّ قياس، ثم الإعداد. */
export function gaBootstrap(id: string): string {
  const denied = "ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'";
  const regions = GA_CONSENT_REGIONS.map((r) => `'${r}'`).join(',');
  return [
    'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}',
    `gtag('consent','default',{${denied},analytics_storage:'denied',region:[${regions}]});`,
    `gtag('consent','default',{${denied},analytics_storage:'granted'});`,
    "gtag('js',new Date());",
    `gtag('config','${id}');`,
  ].join('\n');
}
