/**
 * استمارة البدء بعد دفع خدمة — 18 ديسمبر 2026.
 *
 * الزبون يدفع خطة الإصلاح أو المتابعة، فيعود إلى `/start` ويكتب ما نحتاجه لنبدأ
 * فوراً: متجره ومنصّته وكيف نتواصل معه، وأنه أضافنا موظّفاً في لوحة متجره.
 *
 * لا كلمة سرّ: لا حقل لها، وأيّ مفتاحٍ زائد في الطلب يُتجاهل (القاعدة 01).
 * الحفظ في `onboarding`، ثم تنبيه الرئيس بالبريد إن ضُبط — والسجلّ لا يحمل
 * بريد الزبون ولا هاتفه، بل النطاق والخطة.
 */

import type { OnboardingForm } from '@wakeelcheck/db';
import { StoreUnavailableError, hashIp, type KeyValueStore } from '@wakeelcheck/limits';
import { domainOf } from './creem';
import type { Mailer } from './mailer';
import { EMAIL, clientIp } from './scan-post';

export const ONBOARDING_PLANS = ['fix', 'care', 'care3'] as const;
export const PLATFORMS = ['salla', 'zid', 'shopify', 'woocommerce', 'other'] as const;
const ORDER = /^ord_[A-Za-z0-9]{1,64}$/;
const PER_IP_PER_DAY = 5;

export interface OnboardingDeps {
  store: KeyValueStore;
  save: ((form: OnboardingForm) => Promise<void>) | null;
  mailer: Mailer | null;
  alertTo: string | null;
  env(name: string): string | undefined;
  now(): Date;
}

const text = (v: unknown, max: number): string | null => {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t === '' ? null : t.slice(0, max);
};

export async function handleOnboarding(req: Request, deps: OnboardingDeps): Promise<Response> {
  let b: Record<string, unknown>;
  try {
    b = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: 'invalid_body' }, { status: 400 });
  }

  const plan = (ONBOARDING_PLANS as readonly string[]).includes(String(b['plan'])) ? String(b['plan']) : null;
  const domain = typeof b['domain'] === 'string' ? domainOf(b['domain']) : null;
  const platform = (PLATFORMS as readonly string[]).includes(String(b['platform'])) ? String(b['platform']) : null;
  const name = text(b['name'], 120);
  const email = typeof b['email'] === 'string' && EMAIL.test(b['email'].trim()) ? b['email'].trim().toLowerCase() : null;

  const missing = [
    ...(plan === null ? ['plan'] : []),
    ...(domain === null ? ['domain'] : []),
    ...(platform === null ? ['platform'] : []),
    ...(name === null ? ['name'] : []),
    ...(email === null ? ['email'] : []),
  ];
  if (plan === null || domain === null || platform === null || name === null || email === null) {
    return Response.json({ error: 'invalid_form', missing }, { status: 400 });
  }

  try {
    const ipHash = hashIp(clientIp(req), deps.env('IP_HASH_SALT') ?? 'dev-salt');
    const day = deps.now().toISOString().slice(0, 10);
    if ((await deps.store.incrBy(`onboarding:${ipHash}:${day}`, 1, 24 * 60 * 60)) > PER_IP_PER_DAY) {
      return Response.json({ error: 'rate_limited' }, { status: 429 });
    }
  } catch (err) {
    if (err instanceof StoreUnavailableError) return Response.json({ error: 'store_unavailable' }, { status: 503 });
    throw err;
  }

  if (deps.save === null) return Response.json({ error: 'storage_unavailable' }, { status: 503 });

  const orderId = typeof b['orderId'] === 'string' && ORDER.test(b['orderId']) ? b['orderId'] : null;
  const form: OnboardingForm = {
    plan,
    orderId,
    domain,
    platform,
    name,
    email,
    phone: text(b['phone'], 30),
    staffAccess: b['staffAccess'] === true,
    offering: text(b['offering'], 1000),
    competitors: text(b['competitors'], 1000),
    goals: text(b['goals'], 1000),
    notes: text(b['notes'], 2000),
    locale: b['locale'] === 'en' ? 'en' : 'ar',
    createdAt: deps.now(),
  };

  try {
    await deps.save(form);
  } catch (err) {
    console.warn(`[onboarding] save failed: ${err instanceof Error ? err.name : 'error'} (${plan} · ${domain})`);
    return Response.json({ error: 'storage_unavailable' }, { status: 503 });
  }

  // للرئيس: كلّ ما يلزمه ليبدأ، في رسالة واحدة. السجلّ بلا بريد ولا هاتف.
  console.info(`[onboarding] ${plan} · ${domain} · ${platform} · staff=${form.staffAccess}`);
  if (deps.mailer !== null && deps.alertTo !== null && deps.alertTo !== '') {
    const lines = [
      `خدمة جديدة مدفوعة: ${plan}`,
      `المتجر: ${domain} (${platform})`,
      `الاسم: ${name}`,
      `البريد: ${email}`,
      `الهاتف: ${form.phone ?? '—'}`,
      `أضافنا موظّفاً: ${form.staffAccess ? 'نعم' : 'ليس بعد'}`,
      `الطلب: ${orderId ?? '—'}`,
      '',
      `ما يقدّمه: ${form.offering ?? '—'}`,
      `المنافسون: ${form.competitors ?? '—'}`,
      `الأهداف: ${form.goals ?? '—'}`,
      `ملاحظات: ${form.notes ?? '—'}`,
    ].join('\n');
    await deps
      .mailer({
        to: deps.alertTo,
        subject: `🟢 AITCHEK: ${plan} · ${domain}`,
        text: lines,
        html: `<pre style="font-family:Tahoma,Arial,sans-serif;white-space:pre-wrap;direction:rtl">${lines.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`,
      })
      .catch((err: unknown) => console.warn(`[onboarding] alert mail failed: ${err instanceof Error ? err.name : 'error'}`));
  }

  return Response.json({ ok: true }, { status: 201 });
}
