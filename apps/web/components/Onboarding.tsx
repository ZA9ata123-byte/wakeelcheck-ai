'use client';

/**
 * استمارة البدء — بعد دفع خطة الإصلاح أو المتابعة (18 ديسمبر 2026).
 *
 * ما نحتاجه لنبدأ فوراً، ولا كلمة سرّ: الدخول إلى المتجر بإضافتنا موظّفاً في
 * لوحته، بصلاحيات يختارها التاجر ويسحبها متى شاء.
 */

import { useEffect, useState } from 'react';
import { SiteFooter, SiteHeader } from '@/components/Chrome';
import { SUPPORT_EMAIL } from '@/lib/legal-copy';
import { purchaseOnReturn, track } from '@/lib/track';

type Lang = 'ar' | 'en';
type Plan = 'fix' | 'care' | 'care3';

const T = {
  ar: {
    paid: 'تم الدفع، شكراً لك 🙏',
    title: 'خلّنا نبدأ على متجرك',
    sub: 'دقيقتين وتخلص. أوّل ما توصلنا الاستمارة نبدأ، ونراسلك خلال يوم عمل.',
    plans: { fix: 'خطة الإصلاح', care: 'المتابعة الشهرية', care3: 'المتابعة · 3 أشهر' },
    domain: 'رابط المتجر أو الموقع',
    platform: 'المنصّة',
    platforms: { salla: 'سلة', zid: 'زد', shopify: 'Shopify', woocommerce: 'WooCommerce', other: 'غيرها' },
    name: 'اسمك',
    email: 'بريدك الإلكتروني',
    phone: 'رقم الواتساب (اختياري)',
    access: 'الدخول إلى متجرك',
    accessHow: `بدون كلمة سرّ: أضف ${SUPPORT_EMAIL} موظّفاً في لوحة متجرك (سلة: الإعدادات ← المستخدمين · زد: الإعدادات ← الموظفين · Shopify: Settings ← Users). تقدر تحذفنا متى ما خلصنا.`,
    accessDone: 'أضفتكم موظّفاً في متجري',
    noPasswords: 'لا ترسل كلمة سرّ هنا ولا في أيّ رسالة.',
    offering: 'وش تبيع أو وش تقدّم؟ (بكلمات عميلك)',
    competitors: 'منافسينك اللي تعرفهم (اختياري)',
    goals: 'وش أهمّ شي تبيه من الخدمة؟',
    notes: 'ملاحظات (اختياري)',
    send: 'أرسل وابدأ',
    sending: 'نرسل…',
    done: 'وصلتنا، وبدأنا. نراسلك على بريدك خلال يوم عمل.',
    error: 'ما وصلت الاستمارة. جرّب مرة ثانية، أو راسلنا على',
    invalid: 'راجع الحقول المطلوبة: الرابط، والمنصّة، والاسم، والبريد.',
  },
  en: {
    paid: 'Payment received, thank you 🙏',
    title: 'Let’s get started on your store',
    sub: 'Two minutes. As soon as we get this we start, and email you within one business day.',
    plans: { fix: 'Fix Plan', care: 'Monthly Care', care3: 'Monthly Care · 3 months' },
    domain: 'Store or website URL',
    platform: 'Platform',
    platforms: { salla: 'Salla', zid: 'Zid', shopify: 'Shopify', woocommerce: 'WooCommerce', other: 'Other' },
    name: 'Your name',
    email: 'Your email',
    phone: 'WhatsApp number (optional)',
    access: 'Access to your store',
    accessHow: `No password: add ${SUPPORT_EMAIL} as a staff member in your store admin (Shopify: Settings → Users · Salla: Settings → Users · Zid: Settings → Staff). Remove us whenever we are done.`,
    accessDone: 'I added you as staff in my store',
    noPasswords: 'Never send a password here or in any message.',
    offering: 'What do you sell or offer? (in your customers’ words)',
    competitors: 'Competitors you know (optional)',
    goals: 'What matters most to you from this service?',
    notes: 'Notes (optional)',
    send: 'Send and start',
    sending: 'Sending…',
    done: 'Got it, and we have started. We will email you within one business day.',
    error: 'The form did not go through. Try again, or email us at',
    invalid: 'Check the required fields: URL, platform, name and email.',
  },
} as const;

export default function Onboarding({ lang }: { lang: Lang }) {
  const t = T[lang];
  const [plan, setPlan] = useState<Plan>('fix');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'invalid' | 'error'>('idle');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get('plan');
    if (p === 'fix' || p === 'care' || p === 'care3') setPlan(p);
    const o = params.get('order_id');
    if (o !== null && /^ord_[A-Za-z0-9]{1,64}$/.test(o)) setOrderId(o);
    let seen: Storage | undefined;
    try {
      seen = window.localStorage;
    } catch {
      seen = undefined;
    }
    const purchase = purchaseOnReturn(window.location.search, seen);
    if (purchase !== null) track('purchase', { ...purchase, plan: p === 'care' || p === 'care3' ? p : 'fix', lang });
  }, [lang]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      plan,
      orderId,
      locale: lang,
      domain: String(f.get('domain') ?? ''),
      platform: String(f.get('platform') ?? ''),
      name: String(f.get('name') ?? ''),
      email: String(f.get('email') ?? ''),
      phone: String(f.get('phone') ?? ''),
      staffAccess: f.get('staffAccess') === 'on',
      offering: String(f.get('offering') ?? ''),
      competitors: String(f.get('competitors') ?? ''),
      goals: String(f.get('goals') ?? ''),
      notes: String(f.get('notes') ?? ''),
    };
    setState('sending');
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.status === 400) return setState('invalid');
      if (!res.ok) return setState('error');
      track('onboarding_sent', { plan, lang });
      setState('done');
    } catch {
      setState('error');
    }
  };

  return (
    <>
      <SiteHeader lang={lang} other={lang === 'ar' ? '/en/start' : '/start'} />
      <main id="main" className="container onboarding-page">
        <span className="badge">{t.paid}</span>
        <h1>{t.title}</h1>
        <p className="onboarding-sub">
          {t.plans[plan]} · {t.sub}
        </p>
        {state === 'done' ? (
          <p className="status-bar positive" role="status">
            {t.done}
          </p>
        ) : (
          <form className="onboarding-form" data-clarity-mask="true" onSubmit={(e) => void submit(e)}>
            <label>
              {t.domain} *
              <input name="domain" required inputMode="url" autoCapitalize="none" spellCheck={false} dir="ltr" placeholder="yourstore.com" maxLength={253} />
            </label>
            <label>
              {t.platform} *
              <select name="platform" required defaultValue="">
                <option value="" disabled>
                  —
                </option>
                {(Object.keys(t.platforms) as (keyof typeof t.platforms)[]).map((k) => (
                  <option key={k} value={k}>
                    {t.platforms[k]}
                  </option>
                ))}
              </select>
            </label>
            <div className="onboarding-row">
              <label>
                {t.name} *
                <input name="name" required maxLength={120} autoComplete="name" />
              </label>
              <label>
                {t.email} *
                <input name="email" type="email" required maxLength={254} autoComplete="email" dir="ltr" />
              </label>
            </div>
            <label>
              {t.phone}
              <input name="phone" type="tel" maxLength={30} autoComplete="tel" dir="ltr" placeholder="+966…" />
            </label>
            <fieldset className="onboarding-access">
              <legend>{t.access}</legend>
              <p>{t.accessHow}</p>
              <label className="check">
                <input name="staffAccess" type="checkbox" />
                {t.accessDone}
              </label>
              <p className="micro">{t.noPasswords}</p>
            </fieldset>
            <label>
              {t.offering}
              <textarea name="offering" rows={2} maxLength={1000} />
            </label>
            <label>
              {t.competitors}
              <textarea name="competitors" rows={2} maxLength={1000} />
            </label>
            <label>
              {t.goals}
              <textarea name="goals" rows={2} maxLength={1000} />
            </label>
            <label>
              {t.notes}
              <textarea name="notes" rows={2} maxLength={2000} />
            </label>
            {state === 'invalid' && <p className="form-error" role="alert">{t.invalid}</p>}
            {state === 'error' && (
              <p className="form-error" role="alert">
                {t.error} <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
              </p>
            )}
            <button className="button primary" type="submit" disabled={state === 'sending'}>
              {state === 'sending' ? t.sending : t.send}
            </button>
          </form>
        )}
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
