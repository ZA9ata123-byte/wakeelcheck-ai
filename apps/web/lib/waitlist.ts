/**
 * قائمة الانتظار — حتى تُعتمد منصّة الدفع.
 *
 * Lemon Squeezy أغلقت ولم تعد تقبل متاجر، وCreem وYouCan Pay قيد المراجعة.
 * زرّ «اشترك» كان يقود إلى صفحة دفعٍ تجريبية لا تقبض شيئاً — ومراجع المنصّة
 * الجديدة يضغطه فيرى منافساً. فصار يفتح رسالةً جاهزة إلى الدعم: صادقةٌ، ولا
 * تحتاج خادماً، ونعرف بها من ينتظر.
 */

import { SUPPORT_EMAIL } from './legal-copy';

export type Lang = 'ar' | 'en';

const MAIL = {
  ar: {
    subject: 'أبلغوني حين تفتح الاشتراكات',
    body: (d: string | null) => `مرحباً،\n\nأريد متابعة ظهور متجري أسبوعياً${d ? `: ${d}` : ''}.\nأبلغوني حين تفتح الاشتراكات.\n`,
  },
  en: {
    subject: 'Notify me when subscriptions open',
    body: (d: string | null) => `Hi,\n\nI'd like weekly monitoring for my store${d ? `: ${d}` : ''}.\nPlease let me know when subscriptions open.\n`,
  },
} as const;

/** رابط mailto برسالةٍ جاهزة، بنطاق المتجر إن عُرف. */
export function waitlistHref(lang: Lang, domain: string | null, plan: 'monthly' | 'yearly' = 'monthly'): string {
  const m = MAIL[lang];
  const planLine = plan === 'yearly' ? (lang === 'ar' ? 'الخطة: سنوية\n' : 'Plan: yearly\n') : '';
  const q = `subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body(domain) + planLine)}`;
  return `mailto:${SUPPORT_EMAIL}?${q}`;
}
