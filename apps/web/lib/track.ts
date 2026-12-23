/**
 * أحداث القمع في Google Analytics: أين يتوقّف الزائر بين الصفحة والتقرير.
 *
 * لا تُرسَل قيمة يكتبها الزائر — لا نطاق ولا بريد. أسماء أحداثٍ ثابتة وأسبابٌ
 * من قائمةٍ مغلقة فقط. وبلا GA (محظور، أو لم يُحمَّل بعد) لا يحدث شيء.
 */

import type { InvalidReason } from './domain-input';

export type FunnelEvent =
  | 'scan_input'
  | 'scan_invalid'
  | 'scan_start'
  | 'scan_result'
  | 'scan_failed'
  | 'scan_cancel'
  | 'email_asked'
  | 'email_given'
  | 'report_email_given'
  | 'service_click'
  | 'onboarding_sent'
  | 'checkout_start'
  | 'purchase';

export type FunnelParams = {
  /** `scan_failed`: لماذا توقّف الفحص. `scan_invalid`: لماذا رُفض ما كُتب (`domain-input.ts`). */
  reason?: 'quota' | 'human' | 'error' | 'timeout' | InvalidReason;
  plan?: 'monthly' | 'yearly' | 'fix' | 'care' | 'care3';
  demo?: boolean;
  lang?: 'ar' | 'en';
  currency?: 'USD';
  value?: number;
  transaction_id?: string;
};

type Gtag = (command: 'event', name: string, params: Record<string, string | boolean | number>) => void;

export function track(event: FunnelEvent, params: FunnelParams = {}, target: { gtag?: unknown; clarity?: unknown } | undefined = globalThis as { gtag?: unknown; clarity?: unknown }): void {
  // Clarity: الاسم وحده، لتصفية التسجيلات («وصل إلى النتيجة ولم يدفع»).
  try {
    if (typeof target?.clarity === 'function') (target.clarity as (command: 'event', name: string) => void)('event', event);
  } catch {
    // القياس لا يكسر الفحص أبداً.
  }
  const gtag = target?.gtag;
  if (typeof gtag !== 'function') return;
  const clean: Record<string, string | boolean | number> = {};
  for (const [k, v] of Object.entries(params)) if (v !== undefined) clean[k] = v;
  try {
    (gtag as Gtag)('event', event, clean);
  } catch {
    // القياس لا يكسر الفحص أبداً.
  }
}

/** ما يُحفظ في المتصفّح ليُعرف أن هذا الدفع قيس من قبل. */
export type SeenStore = { getItem(key: string): string | null; setItem(key: string, value: string): void };

/** رقم طلب Creem بصيغته فقط — لا يُمرَّر إلى GA نصٌّ آخر من الرابط. */
const ORDER_ID = /^ord_[A-Za-z0-9]{1,64}$/;

/**
 * العودة من صفحة دفع Creem (`?subscribed=1`): حدث `purchase` مرّة واحدة.
 *
 * القيمة ثمن التجربة: دولار للشهريّة، وعشرة للسنويّة. التجديدات لا تُقاس هنا بل من webhook Creem.
 * `order_id` الذي يضيفه Creem إلى الرابط هو `transaction_id`، ويُحفظ فلا تُحسب
 * إعادة التحميل مرّة ثانية. بلا رقم طلب يُرسَل الحدث بلا `transaction_id`، ويمنع
 * التكرارَ حذفُ `subscribed` من الرابط بعده.
 */
export function purchaseOnReturn(search: string, seen?: SeenStore): FunnelParams | null {
  const params = new URLSearchParams(search);
  if (params.get('subscribed') !== '1') return null;
  const order = params.get('order_id') ?? '';
  const id = ORDER_ID.test(order) ? order : undefined;
  if (id !== undefined) {
    const key = `aitchek.purchase.${id}`;
    try {
      if (seen?.getItem(key) === '1') return null;
      seen?.setItem(key, '1');
    } catch {
      // تخزين محظور: نقيس مرّة، وGA نفسه يُسقط المكرّر بـtransaction_id.
    }
  }
  // ثمن التجربة حسب الخطة: الشهريّة بدولار، والسنويّة بعشرة (`studio-copy`).
  // الخطة يكتبها رابط العودة الذي نبنيه نحن في `creem.ts`.
  // الخدمات بثمنها بالدولار (3.75 ريال): الإصلاح 2,000 ريال كاملة، المتابعة 500، والثلاثة 1,350.
  const VALUE: Record<string, number> = { yearly: 10, fix: 533, care: 133, care3: 360 };
  return { currency: 'USD', value: VALUE[params.get('plan') ?? ''] ?? 1, transaction_id: id };
}
