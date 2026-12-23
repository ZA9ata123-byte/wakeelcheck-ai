/**
 * واجهة الفحص الداخلية لـn8n — `/api/internal/v1/scans` (23 ديسمبر 2026).
 *
 * تطلب سؤالاً واحداً على محرّكٍ واحد، وتقرأ الجواب الحرفيّ ليراجعه إنسان قبل
 * أيّ مسودّة. لا ترسل شيئاً لأحد. التوثيق: `docs/internal-scan-api.md`.
 *
 * - **مغلقة ما لم يُضبط سرّها**، كبقيّة المسارات التي تُنفق.
 * - **مفتاحان:** من يطلب الفحص (`INTERNAL_API_KEY`) لا يعتمده. الاعتماد بمفتاح
 *   المراجع (`INTERNAL_REVIEW_KEY`) وحده، وإن تطابق المفتاحان أُغلقت المراجعة.
 * - **التكرار لا يُدفع مرّتين:** المعرّف مشتقٌّ من `Idempotency-Key`، والحجز
 *   ذرّيّ في المخزن.
 */

import { createHash } from 'node:crypto';
import type { Engine } from '@wakeelcheck/core';
import { StoreUnavailableError, checkBudget, recordSpend, type KeyValueStore } from '@wakeelcheck/limits';
import { containsTerm, normalizeArabic } from '@wakeelcheck/visibility';
import type { SingleFailure, SingleOutcome, SingleRequest } from '@wakeelcheck/pipeline';
import { authorized } from './cron';
import { checkDomain } from './domain-input';

export const ENGINES = { ChatGPT: 'chatgpt', 'Google AI Mode': 'ai_mode' } as const satisfies Record<string, Engine>;
export type EngineName = keyof typeof ENGINES;

/** الأسواق المقبولة، واسم البلد كما يُكتب في السؤال المولَّد. */
const COUNTRY = {
  US: { en: 'the United States', ar: 'أمريكا' },
  SA: { en: 'Saudi Arabia', ar: 'السعودية' },
  AE: { en: 'the UAE', ar: 'الإمارات' },
  KW: { en: 'Kuwait', ar: 'الكويت' },
  QA: { en: 'Qatar', ar: 'قطر' },
  BH: { en: 'Bahrain', ar: 'البحرين' },
  OM: { en: 'Oman', ar: 'عُمان' },
  GB: { en: 'the UK', ar: 'بريطانيا' },
  CA: { en: 'Canada', ar: 'كندا' },
  AU: { en: 'Australia', ar: 'أستراليا' },
} as const;
export type Market = keyof typeof COUNTRY;
export const MARKETS = Object.keys(COUNTRY) as readonly Market[];

export const DEFAULT_SCANS_PER_DAY = 20;
/** سجلّ الفحص يعيش شهراً: المراجعة قد تتأخّر أيّاماً. */
const KEEP = 30 * 24 * 60 * 60;
const DAY = 24 * 60 * 60;
/** فوق سقف المنصّة: دالّةٌ ماتت، فلا يبقى الفحص «جارياً» إلى الأبد. */
const STALE_MS = 180_000;
const MIN_KEY = 32;

type FailureCode = SingleFailure | 'timeout' | 'internal_error';

interface Row {
  id: string;
  domain: string;
  market: string;
  checked_on: string;
  engine: EngineName;
  question: string;
  answer: string;
  store_mentioned: boolean | null;
  competitor: string | null;
  verified: boolean;
  sources?: string[];
}

interface Record_ {
  id: string;
  bodyHash: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  updatedAt: number;
  scan?: Row;
  error?: { code: FailureCode; retryable: boolean };
  review?: { status: 'approved' | 'rejected'; reviewed_at: string };
}

export interface InternalDeps {
  store: KeyValueStore;
  env(name: string): string | undefined;
  now(): Date;
  /** `null` بلا مفاتيح محرّكات: لا نُرجع بياناتٍ نموذجية على أنها حقيقية. */
  ask: ((req: SingleRequest) => Promise<SingleOutcome>) | null;
  /** يُكمل العمل خلف الردّ (`after()` في الإنتاج). */
  schedule(task: Promise<void>): void;
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}): Response =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
const problem = (status: number, code: string, detail?: string): Response => json({ error: { code, ...(detail === undefined ? {} : { detail }) } }, status);
const sha = (s: string): string => createHash('sha256').update(s).digest('hex');
const recordKey = (id: string): string => `internal:scan:${id}`;

/** `null` = مسموح. مفتاحٌ قصير يُعدّ غير مضبوط. */
function gate(req: Request, key: string | undefined): Response | null {
  const secret = key?.trim() ?? '';
  if (secret.length < MIN_KEY) return problem(503, 'not_configured');
  return authorized(req, secret) ? null : problem(401, 'unauthorized');
}

async function guarded(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (err) {
    if (err instanceof StoreUnavailableError) return problem(503, 'store_unavailable');
    throw err;
  }
}

const FIELDS = new Set(['domain', 'market', 'language', 'engine', 'question']);

function parse(body: unknown): SingleRequest & { engineName: EngineName } | string {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return 'body must be a JSON object';
  const b = body as Record<string, unknown>;
  // `verified` من طالب الفحص يُرفض صراحةً، لا يُتجاهل بصمت.
  const extra = Object.keys(b).find((k) => !FIELDS.has(k));
  if (extra !== undefined) return `unknown field: ${extra.slice(0, 40)}`;

  const checked = typeof b['domain'] === 'string' ? checkDomain(b['domain']) : null;
  const domain = checked?.ok === true ? checked.domain.toLowerCase().replace(/\.$/, '') : '';
  // الحماية الحقيقية في safeFetch (وبعد كلّ إعادة توجيه)؛ هذا رفضٌ مبكّر واضح.
  if (!/^[a-z0-9.-]{1,253}\.[a-z][a-z0-9-]{1,62}$/.test(domain) || /\.(local|localhost|internal|lan|home|corp|test|invalid|onion)$/.test(domain)) return 'domain must be a public domain name';

  if (!(MARKETS as readonly unknown[]).includes(b['market'])) return `market must be one of ${MARKETS.join(', ')}`;
  if (b['language'] !== 'en' && b['language'] !== 'ar') return 'language must be en or ar';
  if (typeof b['engine'] !== 'string' || !Object.hasOwn(ENGINES, b['engine'])) return `engine must be one of ${Object.keys(ENGINES).join(', ')}`;
  const engineName = b['engine'] as EngineName;

  let question: string | undefined;
  if (b['question'] !== undefined && b['question'] !== null) {
    if (typeof b['question'] !== 'string' || b['question'].trim().length < 8 || b['question'].length > 300) return 'question must be 8 to 300 characters';
    question = b['question'];
    if (containsTerm(normalizeArabic(question), domain)) return 'question must not name the store';
  }
  const market = b['market'] as Market;
  return { domain, market, country: COUNTRY[market][b['language']], language: b['language'], engine: ENGINES[engineName], engineName, ...(question === undefined ? {} : { question }) };
}

// ── الطلب ────────────────────────────────────────────────────

export async function handleInternalCreate(req: Request, deps: InternalDeps): Promise<Response> {
  const denied = gate(req, deps.env('INTERNAL_API_KEY'));
  if (denied !== null) return denied;

  const idem = req.headers.get('idempotency-key')?.trim() ?? '';
  if (!/^[A-Za-z0-9._:-]{8,128}$/.test(idem)) return problem(400, 'idempotency_key_required', '8 to 128 characters: letters, digits, . _ : -');

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return problem(400, 'invalid_body');
  }
  const input = parse(body);
  if (typeof input === 'string') return problem(422, 'invalid_request', input);
  const { ask } = deps;
  if (ask === null) return problem(503, 'engines_not_configured');

  const { engineName, ...request } = input;
  const bodyHash = sha(JSON.stringify([input.domain, input.market, input.language, input.engine, input.question ?? null]));
  const id = `scan_${sha(idem).slice(0, 24)}`;

  return guarded(async () => {
    const lock = `internal:lock:${id}`;
    if ((await deps.store.incrBy(lock, 1, KEEP)) !== 1) {
      const known = await read(deps, id);
      if (known !== null && known.bodyHash !== bodyHash) return problem(409, 'idempotency_conflict', 'this Idempotency-Key was used with a different body');
      return json({ id, status: known?.status ?? 'queued' }, known === null || known.status === 'queued' || known.status === 'running' ? 202 : 200);
    }

    // من هنا الحجز لنا: أيّ رفضٍ يُطلقه، وإلا أكلَ المفتاحَ طلبٌ لم يُنفَّذ.
    const release = async (res: Response): Promise<Response> => {
      await deps.store.del(lock);
      return res;
    };
    const now = deps.now();
    const usd = Number(deps.env('MAX_MONTHLY_SPEND_USD') ?? '') || 20;
    if (!(await checkBudget(deps.store, usd, now)).withinBudget) return release(problem(503, 'budget_exceeded'));

    const raw = deps.env('INTERNAL_SCANS_PER_DAY')?.trim() ?? '';
    const limit = /^\d+$/.test(raw) ? Number(raw) : DEFAULT_SCANS_PER_DAY;
    const used = await deps.store.incrBy(`internal:day:${now.toISOString().slice(0, 10)}`, 1, 2 * DAY);
    if (used > limit) {
      const wait = Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime()) / 1000);
      return release(json({ error: { code: 'daily_limit', limit } }, 429, { 'retry-after': String(wait) }));
    }

    const base: Record_ = { id, bodyHash, status: 'queued', updatedAt: now.getTime() };
    await write(deps, base);
    deps.schedule(work(base, request, engineName, ask, deps));
    return json({ id, status: 'queued' }, 202);
  });
}

async function work(base: Record_, request: SingleRequest, engine: EngineName, ask: NonNullable<InternalDeps['ask']>, deps: InternalDeps): Promise<void> {
  try {
    await write(deps, { ...base, status: 'running', updatedAt: deps.now().getTime() });
    let out: SingleOutcome;
    try {
      out = await ask(request);
    } catch {
      await write(deps, { ...base, status: 'failed', updatedAt: deps.now().getTime(), error: { code: 'internal_error', retryable: true } });
      return;
    }
    await recordSpend(deps.store, out.costMicros, deps.now()).catch(() => 0);
    const updatedAt = deps.now().getTime();
    await write(
      deps,
      out.ok
        ? {
            ...base,
            status: 'completed',
            updatedAt,
            scan: {
              id: base.id,
              domain: request.domain,
              market: request.market,
              checked_on: out.askedAt.toISOString().slice(0, 10),
              engine,
              question: out.question,
              answer: out.answer,
              store_mentioned: out.mentioned,
              competitor: out.competitor,
              verified: false,
              ...(out.sources.length > 0 ? { sources: out.sources } : {}),
            },
          }
        : { ...base, status: 'failed', updatedAt, error: { code: out.code, retryable: out.retryable } }
    );
  } catch (err) {
    // المخزن ساقط: القراءة ستُعلن `timeout` بعد مهلتها.
    console.error(`[internal-scan] ${base.id}: ${err instanceof Error ? err.name : 'error'}`);
  }
}

const write = (deps: InternalDeps, r: Record_): Promise<void> => deps.store.set(recordKey(r.id), JSON.stringify(r), KEEP);

async function read(deps: InternalDeps, id: string): Promise<Record_ | null> {
  const raw = await deps.store.get(recordKey(id));
  if (raw === null) return null;
  const r = JSON.parse(raw) as Record_;
  const open = r.status === 'queued' || r.status === 'running';
  return open && deps.now().getTime() - r.updatedAt > STALE_MS ? { ...r, status: 'failed', error: { code: 'timeout', retryable: true } } : r;
}

// ── القراءة ──────────────────────────────────────────────────

const ID = /^scan_[a-f0-9]{24}$/;

function view(r: Record_): unknown {
  if (r.status === 'failed') return { id: r.id, status: r.status, error: r.error };
  if (r.status !== 'completed') return { id: r.id, status: r.status };
  return { id: r.id, status: r.status, review: r.review ?? { status: 'pending' }, scans: r.scan === undefined ? [] : [r.scan] };
}

export async function handleInternalRead(req: Request, id: string, deps: InternalDeps): Promise<Response> {
  const denied = gate(req, deps.env('INTERNAL_API_KEY'));
  if (denied !== null) return denied;
  if (!ID.test(id)) return problem(404, 'not_found');
  return guarded(async () => {
    const r = await read(deps, id);
    if (r === null) return problem(404, 'not_found');
    return json(view(r), 200, r.status === 'queued' || r.status === 'running' ? { 'retry-after': '20' } : {});
  });
}

// ── المراجعة ─────────────────────────────────────────────────

/** قرار المراجع، ومعه تصحيحُ ما أخطأ فيه الكشف. السؤال والجواب لا يُمسّان. */
export async function handleInternalReview(req: Request, id: string, deps: InternalDeps): Promise<Response> {
  const reviewKey = deps.env('INTERNAL_REVIEW_KEY')?.trim();
  if (reviewKey !== undefined && reviewKey === deps.env('INTERNAL_API_KEY')?.trim()) return problem(503, 'review_key_must_differ');
  const denied = gate(req, reviewKey);
  if (denied !== null) return denied;
  if (!ID.test(id)) return problem(404, 'not_found');

  let b: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return problem(400, 'invalid_body');
    b = parsed as Record<string, unknown>;
  } catch {
    return problem(400, 'invalid_body');
  }
  const decision = b['decision'];
  if (decision !== 'approved' && decision !== 'rejected') return problem(422, 'invalid_request', 'decision must be approved or rejected');

  return guarded(async () => {
    const r = await read(deps, id);
    if (r === null) return problem(404, 'not_found');
    if (r.status !== 'completed' || r.scan === undefined) return problem(409, 'not_completed');

    const scan: Row = { ...r.scan };
    if (b['store_mentioned'] !== undefined) {
      if (typeof b['store_mentioned'] !== 'boolean') return problem(422, 'invalid_request', 'store_mentioned must be true or false');
      scan.store_mentioned = b['store_mentioned'];
    }
    if (b['competitor'] !== undefined) {
      const name = b['competitor'];
      if (name !== null && (typeof name !== 'string' || name.trim() === '' || !scan.answer.includes(name))) return problem(422, 'invalid_request', 'competitor must appear in the answer exactly, or be null');
      scan.competitor = name;
    }
    if (decision === 'approved' && scan.store_mentioned === null) return problem(422, 'store_mentioned_required', 'decide store_mentioned before approving');

    scan.verified = decision === 'approved';
    const next: Record_ = { ...r, scan, review: { status: decision, reviewed_at: deps.now().toISOString() } };
    await write(deps, next);
    return json(view(next));
  });
}
