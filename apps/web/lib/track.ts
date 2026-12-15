/**
 * أحداث القمع في Google Analytics: أين يتوقّف الزائر بين الصفحة والتقرير.
 *
 * لا تُرسَل قيمة يكتبها الزائر — لا نطاق ولا بريد. أسماء أحداثٍ ثابتة وأسبابٌ
 * من قائمةٍ مغلقة فقط. وبلا GA (محظور، أو لم يُحمَّل بعد) لا يحدث شيء.
 */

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
  | 'checkout_start';

export type FunnelParams = {
  reason?: 'quota' | 'human' | 'error' | 'timeout';
  plan?: 'monthly' | 'yearly';
  demo?: boolean;
  lang?: 'ar' | 'en';
};

type Gtag = (command: 'event', name: string, params: Record<string, string | boolean>) => void;

export function track(event: FunnelEvent, params: FunnelParams = {}, target: { gtag?: unknown } | undefined = globalThis as { gtag?: unknown }): void {
  const gtag = target?.gtag;
  if (typeof gtag !== 'function') return;
  const clean: Record<string, string | boolean> = {};
  for (const [k, v] of Object.entries(params)) if (v !== undefined) clean[k] = v;
  try {
    (gtag as Gtag)('event', event, clean);
  } catch {
    // القياس لا يكسر الفحص أبداً.
  }
}
