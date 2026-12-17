/**
 * تطبيق aitchek على سلة — الجزء الثاني: الصفحة داخل لوحة التاجر.
 *
 * يضغط التاجر «استخدم التطبيق» فتفتح سلة `/salla/app` داخل إطار، وفي الرابط
 * رمزٌ قصير العمر (`token=em_tok_…`). الواجهة ترسله إلى `/api/salla/session`،
 * فنسأل سلة عنه (`introspect`) ونعرف التاجر، ثم نُصدر جلسةً موقّعة تحملها
 * الواجهة في ترويسة — لا ملفّ تعريف: ملفّات الطرف الثالث داخل إطارٍ تحجبها
 * المتصفّحات.
 *
 * مصادر (قُرئت 17 ديسمبر 2026): docs.salla.dev — Embedded SDK › Authentication،
 * وحزمة `@salla.sa/embedded-sdk@0.2.7` نفسها (جسم `introspect` وترويسته).
 *
 * ## الفحص من داخل سلة
 *
 * التثبيت أثبت أن المتجر للتاجر، فلا Turnstile ولا بريد. والحدّ بالمتجر لا
 * بالعنوان، والكاش والميزانية قبله كما في الفحص العامّ (القاعدة 04).
 *
 * المتجر الذي يعيش على مضيفٍ مشترك (`salla.sa/اسم-المتجر` أو متجرٌ تجريبيّ على
 * `*.salla.group`) لا يُفحص بدومينه: الكاش والمحرّكات تعمل بالدومين، فيصير
 * كلّ متاجر سلة متجراً واحداً. هنا يكتب التاجر دومينه الخاصّ.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';
import { isWakeelError, type ScanKind } from '@wakeelcheck/core';
import { ArchiveUnavailableError, type SallaStore, type SallaStoreBook } from '@wakeelcheck/db';
import { normalizeUrl } from '@wakeelcheck/fetcher';
import { StoreUnavailableError, admit, hashIp, type KeyValueStore } from '@wakeelcheck/limits';
import { SOFT_BUDGET_MS } from './launch';
import { DEFAULT_MONTHLY_USD, type StartInput, type StartedScan } from './scan-post';

export const SALLA_INTROSPECT = 'https://api.salla.dev/exchange-authority/v1/introspect';

const SALLA_TIMEOUT_MS = 10_000;
/** عمر جلستنا بعد التحقّق من رمز سلة. */
const SESSION_MAX_MS = 2 * 3_600_000;
const SESSION_PREFIX = 's1';

// ── التحقّق من رمز سلة ─────────────────────────────────────────

export interface SallaIdentity {
  merchantId: string;
  userId: string | null;
  expiresAt: Date;
}

/** ردّ `introspect`: `{ success, data: { merchant_id, user_id, exp } }`. */
export function identityFrom(body: unknown): SallaIdentity | null {
  if (typeof body !== 'object' || body === null) return null;
  const { success, data } = body as { success?: unknown; data?: unknown };
  if (success !== true || typeof data !== 'object' || data === null) return null;
  const { merchant_id: merchant, user_id: user, exp } = data as Record<string, unknown>;

  const merchantId = typeof merchant === 'number' && Number.isSafeInteger(merchant) ? String(merchant)
    : typeof merchant === 'string' && /^\d{1,20}$/.test(merchant) ? merchant
    : null;
  if (merchantId === null || typeof exp !== 'string') return null;
  const expiresAt = new Date(exp);
  if (Number.isNaN(expiresAt.getTime())) return null;

  const userId = typeof user === 'number' || (typeof user === 'string' && user !== '') ? String(user) : null;
  return { merchantId, userId, expiresAt };
}

/**
 * يسأل سلة عن رمز الإطار. `null` لرمزٍ مرفوض أو ردٍّ لا يُفهم، ويرمي
 * `SallaUnavailableError` حين لا تجيب سلة — فلا يُقرأ عطلُها «رمزٌ كاذب».
 */
export async function introspectToken(
  token: string,
  appId: string,
  fetchImpl: typeof fetch = fetch
): Promise<SallaIdentity | null> {
  let res: Response;
  try {
    res = await fetchImpl(SALLA_INTROSPECT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'S-Source': appId },
      // الجسم كما ترسله حزمة سلة نفسها.
      body: JSON.stringify({ env: 'prod', token, iss: 'merchant-dashboard', subject: 'embedded-page' }),
      signal: AbortSignal.timeout(SALLA_TIMEOUT_MS),
    });
  } catch {
    throw new SallaUnavailableError('introspect unreachable');
  }
  if (res.status >= 500) throw new SallaUnavailableError(`introspect ${res.status}`);
  if (!res.ok) return null;
  try {
    return identityFrom(await res.json());
  } catch {
    return null;
  }
}

export class SallaUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SallaUnavailableError';
  }
}

// ── الجلسة ────────────────────────────────────────────────────

/** مفتاح الجلسات مشتقٌّ من مفتاح التشفير، فلا يتداخل الاستعمالان. */
function sessionKey(key: Buffer): Buffer {
  return createHmac('sha256', key).update('aitchek-salla-session-v1').digest();
}

const b64url = (buf: Buffer): string => buf.toString('base64url');

export function signSession(merchantId: string, expiresAt: Date, key: Buffer): string {
  const payload = b64url(Buffer.from(JSON.stringify({ m: merchantId, e: expiresAt.getTime() }), 'utf8'));
  const sig = b64url(createHmac('sha256', sessionKey(key)).update(`${SESSION_PREFIX}.${payload}`).digest());
  return `${SESSION_PREFIX}.${payload}.${sig}`;
}

/** معرّف التاجر من جلسةٍ سليمة لم تنته، وإلا `null`. */
export function openSession(session: string, key: Buffer, now: Date): string | null {
  const parts = session.split('.');
  if (parts.length !== 3 || parts[0] !== SESSION_PREFIX) return null;
  const [, payload = '', sig = ''] = parts;

  const want = createHmac('sha256', sessionKey(key)).update(`${SESSION_PREFIX}.${payload}`).digest();
  const got = Buffer.from(sig, 'base64url');
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;

  try {
    const { m, e } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { m?: unknown; e?: unknown };
    if (typeof m !== 'string' || typeof e !== 'number' || e <= now.getTime()) return null;
    return m;
  } catch {
    return null;
  }
}

function bearer(req: Request): string | null {
  const auth = req.headers.get('authorization') ?? '';
  const match = /^Bearer\s+(\S+)$/i.exec(auth);
  return match?.[1] ?? null;
}

// ── المتجر ────────────────────────────────────────────────────

/** مضيفات سلة التي تحمل متاجر كثيرة بمسارات: لا تصلح مفتاحاً للفحص. */
const SHARED_HOSTS = ['salla.sa', 'salla.store', 'salla.group'];

/**
 * رابط المتجر إن كان على دومينه الخاصّ، وإلا `null`.
 *
 * متجرٌ مساره غير الجذر (`salla.sa/my-store`، `demo.salla.group/ar/x`) أو
 * مضيفه من مضيفات سلة المشتركة يحتاج دومينه من التاجر.
 */
export function ownStoreUrl(store: Pick<SallaStore, 'url'>): string | null {
  if (store.url === null) return null;
  let u: URL;
  try {
    u = new URL(store.url);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  if (SHARED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return null;
  if (u.pathname !== '/' && u.pathname !== '') return null;
  return `${u.protocol}//${u.host}`;
}

export interface StoreView {
  name: string | null;
  url: string | null;
  /** دومين المتجر الخاصّ إن عُرف — فيُفحص بلا سؤال. */
  scanUrl: string | null;
}

export function storeView(store: SallaStore): StoreView {
  return { name: store.name, url: store.url, scanUrl: ownStoreUrl(store) };
}

/** متجرٌ مثبّتٌ الآن، أو `null`. */
async function installedStore(book: SallaStoreBook, merchantId: string): Promise<SallaStore | null> {
  const store = await book.get(merchantId);
  return store === null || store.uninstalledAt !== null ? null : store;
}

const isDown = (err: unknown): boolean =>
  err instanceof ArchiveUnavailableError || err instanceof StoreUnavailableError;

// ── POST /api/salla/session ───────────────────────────────────

export interface SallaSessionDeps {
  appId: string | undefined;
  key: Buffer | null;
  book: SallaStoreBook | null;
  now(): Date;
  fetch?: typeof fetch;
}

export async function handleSallaSession(req: Request, deps: SallaSessionDeps): Promise<Response> {
  const appId = deps.appId?.trim();
  if (!appId || deps.key === null || deps.book === null) {
    return Response.json({ error: 'not_configured' }, { status: 503 });
  }

  let token: unknown;
  try {
    ({ token } = (await req.json()) as { token?: unknown });
  } catch {
    return Response.json({ error: 'invalid_body' }, { status: 400 });
  }
  if (typeof token !== 'string' || token.length < 8 || token.length > 4096) {
    return Response.json({ error: 'token_required' }, { status: 400 });
  }

  const now = deps.now();
  let identity: SallaIdentity | null;
  try {
    identity = await introspectToken(token, appId, deps.fetch);
  } catch (err) {
    if (err instanceof SallaUnavailableError) return Response.json({ error: 'salla_unavailable' }, { status: 503 });
    throw err;
  }
  // رمزٌ مرفوض أو منتهٍ: الواجهة تطلب من سلة رمزاً جديداً.
  if (identity === null || identity.expiresAt.getTime() <= now.getTime()) {
    return Response.json({ error: 'invalid_token' }, { status: 401 });
  }

  let store: SallaStore | null;
  try {
    store = await installedStore(deps.book, identity.merchantId);
  } catch (err) {
    if (isDown(err)) return Response.json({ error: 'store_unavailable' }, { status: 503 });
    throw err;
  }
  if (store === null) return Response.json({ error: 'not_installed' }, { status: 404 });

  // رمز سلة يُستبدل مرّةً بجلسةٍ لنا، كما يُستبدل رمز أيّ تطبيقٍ مدمج: هو
  // قصير العمر لإثبات التاجر لحظة الفتح، والجلسة تعيش ما يعيشه الإطار عادةً.
  const expiresAt = new Date(now.getTime() + SESSION_MAX_MS);
  const session = signSession(identity.merchantId, expiresAt, deps.key);
  return Response.json({ session, expiresAt: expiresAt.toISOString(), store: storeView(store) });
}

// ── POST /api/salla/scan ──────────────────────────────────────

export interface SallaScanDeps {
  key: Buffer | null;
  book: SallaStoreBook | null;
  store: KeyValueStore;
  start(input: StartInput): StartedScan;
  schedule(task: Promise<void>): void;
  env(name: string): string | undefined;
  now(): Date;
}

const SALLA_KIND: ScanKind = 'quick';

function envInt(env: SallaScanDeps['env'], name: string, fallback: number): number {
  const parsed = Number.parseInt(env(name) ?? '', 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export async function handleSallaScan(req: Request, deps: SallaScanDeps): Promise<Response> {
  if (deps.key === null || deps.book === null) {
    return Response.json({ error: 'not_configured' }, { status: 503 });
  }
  const session = bearer(req);
  const merchantId = session === null ? null : openSession(session, deps.key, deps.now());
  if (merchantId === null) return Response.json({ error: 'session_required' }, { status: 401 });

  let body: { url?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    body = {};
  }

  let store: SallaStore | null;
  try {
    store = await installedStore(deps.book, merchantId);
  } catch (err) {
    if (isDown(err)) return Response.json({ error: 'store_unavailable' }, { status: 503 });
    throw err;
  }
  if (store === null) return Response.json({ error: 'not_installed' }, { status: 404 });

  // دومين المتجر الخاصّ يغلب ما تكتبه الواجهة: لا يُفحص باسم متجرٍ غيرُه.
  const target = ownStoreUrl(store) ?? (typeof body.url === 'string' ? body.url : null);
  if (target === null) return Response.json({ error: 'url_required' }, { status: 400 });

  let url: URL;
  try {
    url = normalizeUrl(target);
  } catch (err) {
    return Response.json({ error: 'invalid_url', detail: isWakeelError(err) ? err.code : undefined }, { status: 400 });
  }
  const domain = url.hostname.toLowerCase().replace(/^www\./, '');
  if (!domain.includes('.') || SHARED_HOSTS.some((h) => domain === h || domain.endsWith(`.${h}`))) {
    return Response.json({ error: 'own_domain_required' }, { status: 400 });
  }

  const cacheTtlHours = envInt(deps.env, 'CACHE_TTL_HOURS', 24);
  let decision: Awaited<ReturnType<typeof admit>>;
  try {
    decision = await admit(deps.store, {
      domain,
      kind: SALLA_KIND,
      // الحدّ بالمتجر: مفتاحٌ مجزّأ كالعنوان، بادئته تفصله عن الزوّار.
      ipHash: hashIp(`salla:${merchantId}`, deps.env('IP_HASH_SALT') ?? 'dev-salt'),
      perIpPerDay: envInt(deps.env, 'SALLA_SCANS_PER_DAY', 3),
      maxMonthlyUsd: envInt(deps.env, 'MAX_MONTHLY_SPEND_USD', DEFAULT_MONTHLY_USD),
      cacheTtlHours,
      now: deps.now(),
    });
  } catch (err) {
    if (err instanceof StoreUnavailableError) return Response.json({ error: 'store_unavailable' }, { status: 503 });
    throw err;
  }

  if (decision.reason === 'cached') return Response.json({ scanId: decision.scanId, cached: true }, { status: 200 });
  if (decision.reason === 'rate_limited') return Response.json({ error: 'rate_limited', rate: decision.rate }, { status: 429 });
  if (decision.reason === 'budget_exceeded') return Response.json({ error: 'budget_exceeded' }, { status: 503 });

  const { scanId, demo, settled } = deps.start({
    url: url.toString(),
    domain,
    kind: SALLA_KIND,
    budgetMs: SOFT_BUDGET_MS,
    cacheTtlHours,
  });
  deps.schedule(settled);
  return Response.json({ scanId, cached: false, demo }, { status: 202 });
}
