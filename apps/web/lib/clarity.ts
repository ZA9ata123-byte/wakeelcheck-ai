/**
 * Microsoft Clarity — تسجيل كيف يُستعمل الموقع: النقرات والتمرير (23 ديسمبر
 * 2026، بطلب الرئيس). سؤاله: أين يتوقّف الزائر بين النتيجة والدفع.
 *
 * - على الموقع الحيّ وحده: المعاينة والجهاز المحلّي لا يلوّثان الأرقام.
 * - لا يُحمَّل في أوروبا: منعُ ملفّات ارتباطه هناك يتوقّف على إعدادٍ في لوحته،
 *   ولا نَعِد بما لا يضمنه الكود. المنطقة من توقيت المتصفّح؛ والشكّ منعٌ.
 * - ما يُكتب في الحقول يخفيه Clarity، والنماذج عندنا تحمل `data-clarity-mask`.
 */

/** معرّف المشروع — عامّ بطبيعته، يظهر في كلّ صفحة. */
export const CLARITY_ID = 'zxmzmjgw1p';
export const CLARITY_HOST = 'aitchek.online';

export function clarityId(raw: string | undefined): string | null {
  const id = raw?.trim() ?? '';
  return /^[a-z0-9]{6,16}$/.test(id) ? id : null;
}

/** توقيتات أوروبا خارج `Europe/`. */
const EU_ELSEWHERE = ['Atlantic/Reykjavik', 'Atlantic/Canary', 'Atlantic/Madeira', 'Atlantic/Azores', 'Atlantic/Faroe', 'Arctic/Longyearbyen', 'Asia/Nicosia', 'Asia/Famagusta'];

export function clarityBootstrap(id: string): string {
  return [
    `(function(w,d){if(w.location.hostname!=='${CLARITY_HOST}')return;`,
    `var z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}`,
    `if(z===''||z.indexOf('Europe/')===0||${JSON.stringify(EU_ELSEWHERE)}.indexOf(z)>=0)return;`,
    'w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments)};',
    `w.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});`,
    `var t=d.createElement('script');t.async=1;t.src='https://www.clarity.ms/tag/${id}';d.head.appendChild(t);`,
    '})(window,document);',
  ].join('');
}
