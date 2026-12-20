/**
 * الدفع عبر Creem — منطقه بلا Next.
 *
 * Lemon Squeezy أغلقت ولم تعد تقبل متاجر، وCreem اعتمدت aitchek.online.
 *
 * - **الدفع:** `/api/billing/creem/checkout?domain=…` ينشئ جلسة دفع من الخادم
 *   (`POST /v1/checkouts`) بالمنتج الشهري أو السنوي، ونطاقُ المتجر ولغته في
 *   `metadata`، ويُرجع رابطها. المفتاح في الخادم وحده، ولا يرى المتصفّح شيئاً.
 * - **الإشعار:** Creem يوقّع النصّ الخام بـHMAC-SHA256 في ترويسة
 *   `creem-signature`. نتحقّق قبل أيّ قراءة، ثم نحفظ الحالة في دفتر
 *   الاشتراكات نفسه — الأحدث يغلب — ونفتح المتابعة أو نغلقها.
 * - **الإلغاء:** بوّابة العميل عند Creem (`CREEM_PORTAL`): يدخلها ببريده.
 *
 * مغلقٌ ما لم يُضبط سرّه: غياب `CREEM_WEBHOOK_SECRET` يعني ألّا إشعار يُقبل.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';
import { ArchiveUnavailableError, type MonitorRegistry, type SubscriptionLedger } from '@wakeelcheck/db';
import { normalizeUrl } from '@wakeelcheck/fetcher';
import { ENTITLED } from './billing';

export const CREEM_API = 'https://api.creem.io';
/** حيث يلغي العميل اشتراكه أو يغيّر بطاقته — يدخل ببريده. */
export { CREEM_PORTAL } from './creem-public';

/**
 * حالات Creem بأسماء دفترنا، فيحكم `ENTITLED` الواحد على المنصّتين:
 * `scheduled_cancel` ← `cancelled` (مدفوعٌ حتى نهاية الفترة)، و`canceled`
 * ← `expired` (انتهى). وما سواهما باسمه.
 */
export function creemStatus(status: string): string {
  switch (status) {
    case 'trialing':
      return 'on_trial';
    case 'scheduled_cancel':
      return 'cancelled';
    case 'canceled':
      return 'expired';
    default:
      return status;
  }
}

export function domainOf(input: string): string | null {
  let host: string;
  try {
    host = normalizeUrl(input).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
  if (!host.includes('.') || /^[\d.]+$/.test(host) || host.startsWith('[')) return null;
  return host;
}

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);

// ── الدفع ────────────────────────────────────────────────────

export interface CreemCheckoutDeps {
  /** `CREEM_API_KEY` — في Vercel وحده. */
  apiKey: string | undefined;
  /** `CREEM_PRODUCT_MONTHLY`. */
  monthly: string | undefined;
  /** `CREEM_PRODUCT_YEARLY` — اختياريّ. */
  yearly?: string | undefined;
  /**
   * «نشتغل بدلاً منك» (18 ديسمبر 2026): خطة الإصلاح (دفعة واحدة كاملة)،
   * والمتابعة الشهرية (اشتراك)، والمتابعة ثلاثة أشهر مقدماً (مرّة واحدة).
   * يدفع الزائر من تقريره، ثم يتواصل معه الفريق.
   */
  fix?: string | undefined;
  care?: string | undefined;
  care3?: string | undefined;
  /** أصل الموقع لرابط العودة بعد الدفع. */
  site: string;
  fetch?: typeof fetch;
}

/** رابط صفحة الدفع، من Creem وحده. */
function checkoutUrl(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  try {
    const u = new URL(v);
    if (u.protocol !== 'https:') return null;
    return u.hostname === 'creem.io' || u.hostname.endsWith('.creem.io') ? u.toString() : null;
  } catch {
    return null;
  }
}

/**
 * يُرجع `{ url }` لتنتقل إليه الصفحة. `plan=yearly` بمنتجه وحده: بلا منتجٍ
 * سنويّ يُرفض، لا يُحوَّل إلى الشهري بصمت.
 */
export type CheckoutPlan = 'monthly' | 'yearly' | 'fix' | 'care' | 'care3';
const PLANS: readonly CheckoutPlan[] = ['monthly', 'yearly', 'fix', 'care', 'care3'];

/** خطةٌ غير معروفة أو غائبة ← الشهرية، كما كانت قبل الخدمات. */
export function checkoutPlan(raw: string | null): CheckoutPlan {
  return (PLANS as readonly string[]).includes(raw ?? '') ? (raw as CheckoutPlan) : 'monthly';
}

export async function handleCreemCheckout(req: Request, deps: CreemCheckoutDeps): Promise<Response> {
  const params = new URL(req.url).searchParams;
  const plan = checkoutPlan(params.get('plan'));
  const service = plan === 'fix' || plan === 'care' || plan === 'care3';
  const domain = domainOf(params.get('domain') ?? '');
  // اشتراك الأداة يتابع نطاقاً بعينه فيلزمه. الخدمة لا: الزبون يدفع فوراً ويكتب
  // متجره في استمارة البدء بعدها (18 ديسمبر 2026).
  if (domain === null && !service) return Response.json({ error: 'invalid_domain' }, { status: 400 });

  const locale = params.get('locale') === 'en' ? 'en' : 'ar';
  const product = deps[plan];
  const apiKey = deps.apiKey?.trim();
  if (apiKey === undefined || apiKey === '' || product === undefined || product.trim() === '') {
    return Response.json({ error: 'billing_disabled' }, { status: 503 });
  }

  // الخدمة تعود إلى استمارة البدء، والأداة إلى الرئيسية.
  const home = service ? (locale === 'en' ? '/en/start' : '/start') : locale === 'en' ? '/en' : '/';
  const successUrl = new URL(home, deps.site);
  successUrl.searchParams.set('subscribed', '1');
  // الخطة في رابط العودة: حدث `purchase` يحمل ثمن تجربتها لا ثمن الشهرية.
  successUrl.searchParams.set('plan', plan);

  let res: Response;
  try {
    res = await (deps.fetch ?? fetch)(`${CREEM_API}/v1/checkouts`, {
      method: 'POST',
      headers: { 'x-api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({
        product_id: product.trim(),
        success_url: successUrl.toString(),
        metadata: domain === null ? { locale, plan } : { domain, locale, ...(service ? { plan } : {}) },
      }),
    });
  } catch {
    return Response.json({ error: 'billing_unavailable' }, { status: 502 });
  }
  // تفاصيل خطأ Creem لا تُعاد للمتصفّح — قد تذكر المفتاح أو الحساب.
  if (!res.ok) return Response.json({ error: 'billing_unavailable' }, { status: 502 });

  let body: unknown;
  try {
    body = await res.json();
  } catch {
    return Response.json({ error: 'billing_unavailable' }, { status: 502 });
  }
  const url = checkoutUrl((body as { checkout_url?: unknown } | null)?.checkout_url);
  if (url === null) return Response.json({ error: 'billing_unavailable' }, { status: 502 });
  // `go=1`: رابطٌ عاديّ في صفحة (زرّ «ابدأ الآن» في /fix) ينقل الزائر إلى الدفع
  // مباشرة، بلا JavaScript.
  if (params.get('go') === '1') return Response.redirect(url, 303);
  return Response.json({ url }, { headers: { 'cache-control': 'no-store' } });
}

// ── الإشعار ──────────────────────────────────────────────────

export interface CreemWebhookDeps {
  /** `CREEM_WEBHOOK_SECRET`. */
  secret: string | undefined;
  ledger: SubscriptionLedger | null;
  registry: MonitorRegistry | null;
}

function signed(raw: string, signature: string, secret: string): boolean {
  const expected = Buffer.from(createHmac('sha256', secret).update(raw).digest('hex'));
  const given = Buffer.from(signature.trim().toLowerCase());
  return given.length === expected.length && timingSafeEqual(given, expected);
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v !== null && typeof v === 'object' ? (v as Obj) : null);
const idOf = (v: unknown): string | null => str(v) ?? str(obj(v)?.['id']);

function date(v: unknown): Date | null {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * ما يلزمنا من الحدث: الاشتراك وحالته ونطاقه — من `checkout.completed` أو
 * `subscription.*`. في `checkout.completed` قد يصل الاشتراك كائناً أو معرّفاً
 * نصّياً وحده؛ فإن غابت حالته كُتب `pending` — يحفظ النطاق للاشتراك، ولا يفتح
 * شيئاً ولا يغلقه، والحالة تصل في `subscription.*` بعده.
 */
function readEvent(event: string, o: Obj) {
  const checkout = event === 'checkout.completed';
  const subRaw = checkout ? o['subscription'] : o;
  const sub = obj(subRaw) ?? {};
  const meta = obj(o['metadata']) ?? obj(sub['metadata']) ?? {};
  const customer = obj(o['customer']) ?? obj(sub['customer']);
  const email = str(customer?.['email'])?.trim() ?? null;
  return {
    id: idOf(subRaw),
    status: str(sub['status']) ?? (checkout ? 'pending' : null),
    domain: typeof meta['domain'] === 'string' ? domainOf(meta['domain']) : null,
    locale: meta['locale'] === 'en' ? ('en' as const) : meta['locale'] === 'ar' ? ('ar' as const) : null,
    product: idOf(o['product']) ?? idOf(sub['product']) ?? '',
    customerId: idOf(customer) ?? idOf(sub['customer']) ?? '',
    email: email !== null && email.includes('@') ? email : null,
    testMode: (str(o['mode']) ?? str(sub['mode'])) === 'test',
    endsAt: date(sub['current_period_end_date']),
  };
}

/**
 * يُكتب من الأحداث ما يغيّر الحالة فقط. `subscription.expired` يصل والحالة
 * «نشطة» أثناء إعادة المحاولة (حسب توثيق Creem) — لا نغلق عليه، بل ننتظر
 * `subscription.canceled`. والاسترجاع والنزاع يتبعهما حدث إلغاء.
 */
const STATE_EVENTS = new Set([
  'checkout.completed',
  'subscription.active',
  'subscription.paid',
  'subscription.trialing',
  'subscription.past_due',
  'subscription.unpaid',
  'subscription.paused',
  'subscription.scheduled_cancel',
  'subscription.canceled',
  'subscription.update',
]);

export async function handleCreemWebhook(req: Request, deps: CreemWebhookDeps): Promise<Response> {
  if (deps.secret === undefined || deps.secret === '') {
    return Response.json({ error: 'billing_disabled' }, { status: 503 });
  }

  const raw = await req.text();
  if (!signed(raw, req.headers.get('creem-signature') ?? '', deps.secret)) {
    return Response.json({ error: 'bad_signature' }, { status: 401 });
  }

  let payload: Obj | null;
  try {
    payload = obj(JSON.parse(raw));
  } catch {
    return Response.json({ error: 'invalid_body' }, { status: 400 });
  }

  const event = str(payload?.['eventType']);
  const o = obj(payload?.['object']);
  if (event === null || o === null || !STATE_EVENTS.has(event)) {
    return Response.json({ ignored: event ?? 'unknown' });
  }

  // شراءٌ لمرّة واحدة (بلا اشتراك) لا يفتح متابعة — ونحن لا نبيع غير الاشتراك.
  if (event === 'checkout.completed' && (o['subscription'] === undefined || o['subscription'] === null)) {
    return Response.json({ ignored: 'no_subscription' });
  }

  const e = readEvent(event, o);
  const updatedAt = date(payload?.['created_at']);
  // أسماء الحقول الناقصة وحدها — لا قيمة من الحدث في الردّ (فيه بريد العميل).
  const missing = [
    ...(e.id === null ? ['subscription.id'] : []),
    ...(e.status === null ? ['status'] : []),
    ...(updatedAt === null ? ['created_at'] : []),
  ];
  if (e.id === null || e.status === null || updatedAt === null) {
    return Response.json({ ignored: 'malformed', missing });
  }

  if (deps.ledger === null || deps.registry === null) {
    return Response.json({ error: 'billing_unavailable' }, { status: 503 });
  }

  try {
    // حدثٌ بلا metadata يأخذ نطاقه ولغته وبريده من الاشتراك المحفوظ.
    const known = e.domain === null || e.locale === null || e.email === null ? await deps.ledger.get(e.id) : null;
    const domain = e.domain ?? known?.domain ?? null;
    // اشتراكٌ بلا نطاق: دُفع من رابطٍ لم يمرّ بنا. يُقبل ولا يُتابَع شيء.
    if (domain === null) return Response.json({ ignored: 'no_domain' });

    const stored = await deps.ledger.apply({
      id: e.id,
      domain,
      status: creemStatus(e.status),
      variantId: e.product,
      customerId: e.customerId,
      testMode: e.testMode,
      endsAt: e.endsAt,
      updatedAt,
      email: e.email ?? known?.email ?? null,
      locale: e.locale ?? known?.locale ?? 'ar',
    });

    // دفعٌ بلا حالة اشتراكٍ بعد: النطاق محفوظ، والقرار ينتظر subscription.*.
    if (stored.status === 'pending') {
      return Response.json({ subscription: stored.id, status: 'pending' });
    }
    // يُحكم بالمحفوظ لا بالوارد: إشعارٌ قديم وصل متأخراً لا يُعيد ما أُغلق.
    const entitled = ENTITLED.has(stored.status);
    if (entitled) {
      await deps.registry.enroll({ domain: stored.domain, url: `https://${stored.domain}/`, locale: stored.locale, at: updatedAt });
    } else {
      await deps.registry.deactivate(stored.domain);
    }
    return Response.json({ subscription: stored.id, status: stored.status, monitoring: entitled });
  } catch (err) {
    if (err instanceof ArchiveUnavailableError) {
      return Response.json({ error: 'billing_unavailable' }, { status: 503 });
    }
    throw err;
  }
}
