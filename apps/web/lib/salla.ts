/**
 * تطبيق aitchek على سلة — الجزء الأوّل: التثبيت.
 *
 * حين يثبّت التاجر التطبيق تُرسل سلة حدث `app.store.authorize` إلى
 * `/api/salla/webhook` وفيه مفتاح الوصول (Easy Mode، الوحيد المسموح للتطبيقات
 * المنشورة). نحفظ المفتاح مشفّراً، ونسأل سلة عن رابط المتجر
 * (`GET /admin/v2/store/info`)، فيُفتح التطبيق لاحقاً ومتجر التاجر معروف.
 *
 * مصادر (قُرئت 16 ديسمبر 2026): docs.salla.dev — Authorization، App Events،
 * Webhooks، Store Information.
 *
 * ## الإشعار مغلقٌ بلا سرّ، ومرفوضٌ بلا توقيع
 *
 * `X-Salla-Signature` = HMAC-SHA256 للنصّ الخام بسرّ الإشعارات، ويُقارن
 * بزمنٍ ثابت. واستراتيجية «Token» البديلة لا تُقبل: التطبيق يُضبط على
 * «Signature» في بوابة الشركاء.
 *
 * ## المفاتيح لا تدخل القاعدة مقروءة — القاعدة 01
 *
 * AES-256-GCM بمفتاحٍ من البيئة (`SALLA_TOKEN_KEY`، 32 بايتاً base64 أو hex).
 * بلا المفتاح لا يُقبل إشعار: لا نحفظ ما لا نستطيع تشفيره.
 *
 * ## الشبكة
 *
 * ندائان إلى مضيفين ثابتين لسلة (`api.salla.dev` و`accounts.salla.sa`)، لا إلى
 * رابطٍ يأتي من الخارج — فلا SSRF هنا، و`fetch` محقونٌ كما في البريد والدفع.
 */

import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { ArchiveUnavailableError, type SallaStoreBook, type SallaStoreInfo, type SallaTokens } from '@wakeelcheck/db';

export const SALLA_STORE_INFO = 'https://api.salla.dev/admin/v2/store/info';
export const SALLA_TOKEN_URL = 'https://accounts.salla.sa/oauth2/token';

/** مهلة نداءات سلة: الإشعار نفسه ينتظر ردّنا قرابة 30 ثانية. */
const SALLA_TIMEOUT_MS = 10_000;
/** يُجدَّد المفتاح قبل انتهائه بيوم: عمره 14 يوماً، فلا يُترك للحظة الأخيرة. */
const REFRESH_BEFORE_MS = 86_400_000;
/** أجل حجز التجديد: نسخةٌ ماتت أثناءه لا تحبسه أكثر من هذا. */
const REFRESH_HOLD_MS = 60_000;

// ── التشفير ────────────────────────────────────────────────────

const SEAL_PREFIX = 'v1:';

/** مفتاح 32 بايتاً من base64 أو hex. `null` إن لم يكن 32 بايتاً بالضبط. */
export function tokenKey(raw: string | undefined): Buffer | null {
  if (raw === undefined) return null;
  const text = raw.trim();
  if (text === '') return null;
  const key = /^[0-9a-f]{64}$/i.test(text) ? Buffer.from(text, 'hex') : Buffer.from(text, 'base64');
  return key.length === 32 ? key : null;
}

export function sealToken(plain: string, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return SEAL_PREFIX + Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64');
}

/** `null` لما لا يُفتح: مفتاحٌ آخر، أو نصٌّ عُبث به. */
export function openToken(sealed: string, key: Buffer): string | null {
  if (!sealed.startsWith(SEAL_PREFIX)) return null;
  const buf = Buffer.from(sealed.slice(SEAL_PREFIX.length), 'base64');
  if (buf.length < 29) return null;
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12));
    decipher.setAuthTag(buf.subarray(12, 28));
    return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

// ── التوقيع ────────────────────────────────────────────────────

export function sallaSigned(raw: string, signature: string, secret: string): boolean {
  const expected = Buffer.from(createHmac('sha256', secret).update(raw).digest('hex'));
  const given = Buffer.from(signature.trim().toLowerCase());
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// ── قراءة ما تُرسله سلة ─────────────────────────────────────────

const str = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() !== '' ? v.trim() : typeof v === 'number' && Number.isFinite(v) ? String(v) : null;

/**
 * متى ينتهي المفتاح. الوثائق تسمّي `expires` مرّةً ثواني ومرّةً ختماً زمنياً،
 * ومثالها 1209599 (14 يوماً بالثواني). فما فوق المليار ختمٌ بالثواني، وما دونه مدّة.
 */
export function expiryFrom(expires: unknown, now: Date): Date | null {
  const n = typeof expires === 'string' ? Number(expires) : expires;
  if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0) return null;
  return n > 1_000_000_000 ? new Date(n * 1000) : new Date(now.getTime() + n * 1000);
}

function eventTime(v: unknown, now: Date): Date {
  if (typeof v !== 'string' && typeof v !== 'number') return now;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? now : d;
}

/** من ردّ `store/info`: الرابط والمضيف والاسم والمعرّف. `null` بلا رابطٍ صالح. */
export function storeInfoFrom(body: unknown): SallaStoreInfo | null {
  const data = (body as { data?: Record<string, unknown> } | null)?.data;
  if (data === undefined || data === null || typeof data !== 'object') return null;
  const raw = str(data['domain']);
  const id = str(data['id']);
  if (raw === null || id === null) return null;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (!host.includes('.')) return null;
  return { storeId: id, url: url.toString(), domain: host, name: str(data['name']) ?? host };
}

export async function fetchStoreInfo(accessToken: string, fetchImpl: typeof fetch = fetch): Promise<SallaStoreInfo | null> {
  try {
    const res = await fetchImpl(SALLA_STORE_INFO, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(SALLA_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return storeInfoFrom(await res.json());
  } catch {
    return null;
  }
}

// ── الإشعار ────────────────────────────────────────────────────

export interface SallaWebhookDeps {
  secret: string | undefined;
  key: Buffer | null;
  book: SallaStoreBook | null;
  now(): Date;
  fetch?: typeof fetch;
}

interface Payload {
  event?: unknown;
  merchant?: unknown;
  created_at?: unknown;
  data?: Record<string, unknown> | null;
}

/**
 * ردٌّ بـ200 على ما لا يعنينا: سلة تعيد ما لم يُقبل ثلاث مرّات، وحدثٌ لا
 * نستعمله لا ينبغي أن يُعاد. وردٌّ بـ503 حين تتعطّل القاعدة: هنا نريد الإعادة.
 */
export async function handleSallaWebhook(req: Request, deps: SallaWebhookDeps): Promise<Response> {
  if (deps.secret === undefined || deps.secret === '' || deps.key === null) {
    return Response.json({ error: 'salla_disabled' }, { status: 503 });
  }

  const raw = await req.text();
  const strategy = req.headers.get('x-salla-security-strategy');
  if (strategy !== null && strategy.toLowerCase() !== 'signature') {
    return Response.json({ error: 'unsupported_strategy' }, { status: 401 });
  }
  if (!sallaSigned(raw, req.headers.get('x-salla-signature') ?? '', deps.secret)) {
    return Response.json({ error: 'bad_signature' }, { status: 401 });
  }

  let payload: Payload;
  try {
    payload = JSON.parse(raw) as Payload;
  } catch {
    return Response.json({ error: 'invalid_body' }, { status: 400 });
  }

  const event = str(payload.event);
  const merchantId = str(payload.merchant);
  if (event === null || merchantId === null) return Response.json({ ignored: 'malformed' });
  if (event !== 'app.store.authorize' && event !== 'app.uninstalled') {
    return Response.json({ ignored: event });
  }
  if (deps.book === null) return Response.json({ error: 'salla_unavailable' }, { status: 503 });

  const now = deps.now();
  const at = eventTime(payload.created_at, now);

  try {
    if (event === 'app.uninstalled') {
      const removed = await deps.book.uninstall(merchantId, at);
      return Response.json({ merchant: merchantId, uninstalled: removed });
    }

    const data = payload.data ?? {};
    const access = str(data['access_token']);
    const expiresAt = expiryFrom(data['expires'], now);
    if (access === null || expiresAt === null) return Response.json({ ignored: 'malformed' });
    const refresh = str(data['refresh_token']);
    const scope = typeof data['scope'] === 'string' ? data['scope'] : '';

    const tokens: SallaTokens = {
      accessToken: sealToken(access, deps.key),
      refreshToken: refresh === null ? null : sealToken(refresh, deps.key),
      expiresAt,
      scope,
    };
    const written = await deps.book.authorize(merchantId, tokens, at);
    if (!written) return Response.json({ merchant: merchantId, authorized: false });

    // رابط المتجر: إن تعذّر الآن فالمفتاح محفوظ، ويُسأل عنه حين يُفتح التطبيق.
    const info = await fetchStoreInfo(access, deps.fetch);
    if (info !== null) await deps.book.setStoreInfo(merchantId, info, now);
    return Response.json({ merchant: merchantId, authorized: true, store: info !== null });
  } catch (err) {
    if (err instanceof ArchiveUnavailableError) {
      return Response.json({ error: 'salla_unavailable' }, { status: 503 });
    }
    throw err;
  }
}

// ── المفتاح الصالح للاستعمال ──────────────────────────────────────

export interface SallaAccessDeps {
  book: SallaStoreBook;
  key: Buffer;
  clientId: string | undefined;
  clientSecret: string | undefined;
  now(): Date;
  fetch?: typeof fetch;
}

/**
 * مفتاح وصولٍ صالح للمتجر، مجدَّدٌ إن اقترب أجله. `null` إن أُزيل التطبيق أو
 * انتهى المفتاح ولم يُجدَّد.
 *
 * مفتاح التجديد يُستعمل مرّة واحدة: استعماله مرّتين يُبطل كلّ شيء حتى يعيد
 * التاجر التثبيت. فلا يجدّد إلا من فاز بالحجز، والخاسر يستعمل المفتاح الحاليّ
 * ما دام صالحاً.
 */
export async function sallaAccessToken(merchantId: string, deps: SallaAccessDeps): Promise<string | null> {
  const store = await deps.book.get(merchantId);
  if (store === null || store.uninstalledAt !== null || store.accessToken === null) return null;

  const now = deps.now();
  const current = openToken(store.accessToken, deps.key);
  const expiresAt = store.expiresAt?.getTime() ?? 0;
  const valid = current !== null && expiresAt > now.getTime();
  if (valid && expiresAt - now.getTime() > REFRESH_BEFORE_MS) return current;

  const refresh = store.refreshToken === null ? null : openToken(store.refreshToken, deps.key);
  if (refresh === null || !deps.clientId || !deps.clientSecret) return valid ? current : null;

  const claimed = await deps.book.claimRefresh(merchantId, now, new Date(now.getTime() + REFRESH_HOLD_MS));
  if (!claimed) return valid ? current : null;

  let body: Record<string, unknown>;
  try {
    const res = await (deps.fetch ?? fetch)(SALLA_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refresh,
        client_id: deps.clientId,
        client_secret: deps.clientSecret,
      }).toString(),
      signal: AbortSignal.timeout(SALLA_TIMEOUT_MS),
    });
    if (!res.ok) return valid ? current : null;
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    return valid ? current : null;
  }

  const access = str(body['access_token']);
  const nextExpiry = expiryFrom(body['expires_in'] ?? body['expires'], now);
  if (access === null || nextExpiry === null) return valid ? current : null;
  const nextRefresh = str(body['refresh_token']);
  await deps.book.saveRefreshed(
    merchantId,
    {
      accessToken: sealToken(access, deps.key),
      refreshToken: nextRefresh === null ? null : sealToken(nextRefresh, deps.key),
      expiresAt: nextExpiry,
      scope: typeof body['scope'] === 'string' ? body['scope'] : store.scope,
    },
    now
  );
  return access;
}
