/**
 * Microsoft Clarity — خرائط النقر وتسجيلات الجلسات.
 *
 * المعرّف يُقرأ من `NEXT_PUBLIC_CLARITY_ID` وحده: بلا متغيّر = لا سكربت.
 * الخصوصية: Clarity نفسه لا يضع ملفّات ارتباط في الاتحاد الأوروبي وبريطانيا
 * وسويسرا ما لم تصله موافقة، فيجمع بلا ملفّات ارتباط هناك — كما يفعل GA عندنا.
 */

/** معرّف المشروع عامّ بطبيعته (يظهر في الصفحة)، لكنّا لا نحقن إلا ما يطابق صيغته. */
export function clarityId(raw: string | undefined): string | null {
  const id = raw?.trim() ?? '';
  return /^[a-z0-9]{6,20}$/i.test(id) ? id : null;
}

/** السكربت الرسمي من لوحة Clarity، بالمعرّف بعد التحقّق منه. */
export function clarityBootstrap(id: string): string {
  return [
    '(function(c,l,a,r,i,t,y){',
    'c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};',
    't=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;',
    'y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);',
    `})(window,document,"clarity","script","${id}");`,
  ].join('');
}
