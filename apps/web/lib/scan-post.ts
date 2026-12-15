/**
 * POST /api/scan — منطق المسار بلا Next.
 *
 * المسار نفسه محوّلٌ من أسطر قليلة. القرار كلّه هنا، وكلُّ ما يلامس العالم
 * يُحقن، فيُختبر القبولُ والكاش والميزانية بلا خادم ولا مفتاح — القاعدة 09.
 *
 * الترتيب ملزم (القاعدة 04): الكاش، ثم الميزانية، ثم رصيد الزائر. الكاش
 * أولاً لأن الإجابة المحفوظة لا تُكلّف شيئاً ولا تستهلك رصيد أحد.
 */

import { isWakeelError, type ScanKind } from '@wakeelcheck/core';
import { normalizeUrl } from '@wakeelcheck/fetcher';
import { StoreUnavailableError, admit, getCachedScan, hashIp, type KeyValueStore } from '@wakeelcheck/limits';
import { SOFT_BUDGET_MS } from './launch';
import { VerificationUnavailableError, type HumanVerifier } from './turnstile';

/**
 * السقف الشهريّ حين لا يُضبط في البيئة.
 *
 * كان 300 دولار والرصيد الفعليّ عشرون. سقفٌ افتراضيّ أعلى من الرصيد ليس
 * سقفاً. فيُرفع في البيئة لمن يملك أكثر، ولا يُنسى فيحرق.
 */
export const DEFAULT_MONTHLY_USD = 20;

export interface StartInput {
  url: string;
  domain: string;
  kind: ScanKind;
  budgetMs: number;
  cacheTtlHours: number;
}

export interface StartedScan {
  scanId: string;
  demo: boolean;
  /** يكتمل حين يُخزَّن الفحص ويُسجَّل إنفاقه. لا يُرفض. */
  settled: Promise<void>;
}

export interface ScanPostDeps {
  store: KeyValueStore;
  start(input: StartInput): StartedScan;
  /** `after()` في الإنتاج: يُبقي الدالة حيّة حتى يُخزَّن الفحص. */
  schedule(task: Promise<void>): void;
  env(name: string): string | undefined;
  now(): Date;
  /** Turnstile. غيابُه يعني أن التحقّق غير مُعدّ — لا أنه نجح. */
  verifyHuman?: HumanVerifier | null;
  /** يحفظ بريد من أكمل بعد الفحص المجاني. غيابُه: لا قاعدة، فلا يُحفظ. */
  saveLead?(lead: { email: string; domain: string; scanId: string; locale: string }): Promise<void>;
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MONTH = 30 * 86_400;

/**
 * الفحص الأوّل مجاني بلا شيء، والثاني يطلب بريداً.
 *
 * يُعلَّم الزائر (بتجزئة عنوانه، لا بالعنوان) بعد أوّل فحصٍ يُبدأ فعلاً،
 * ويُعلَّم ثانيةً حين يترك بريده فلا يُسأل عنه مجدّداً. والكاش خارج الشرط:
 * ما لا يكلّف لا يُشترط له شيء. `EMAIL_GATE=off` يطفئه.
 */
const freeKey = (ipHash: string): string => `free:${ipHash}`;
export const leadKey = (ipHash: string): string => `lead:${ipHash}`;

/** عنوان الزائر من ترويسات الوكيل العكسي. */
export function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || '0.0.0.0';
}

function envInt(env: ScanPostDeps['env'], name: string, fallback: number): number {
  const parsed = Number.parseInt(env(name) ?? '', 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

/** الفحص الوحيد المكشوف للعموم. الكامل يمرّ من مسارٍ آخر حين يُبنى. */
const PUBLIC_KIND: ScanKind = 'quick';

export async function handleScanPost(req: Request, deps: ScanPostDeps): Promise<Response> {
  let body: { url?: unknown; turnstileToken?: unknown; email?: unknown; locale?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return Response.json({ error: 'invalid_body' }, { status: 400 });
  }

  if (typeof body.url !== 'string') {
    return Response.json({ error: 'url_required' }, { status: 400 });
  }

  let domain: string;
  try {
    domain = normalizeUrl(body.url).hostname.replace(/^www\./, '');
  } catch (err) {
    return Response.json(
      { error: 'invalid_url', detail: isWakeelError(err) ? err.code : undefined },
      { status: 400 }
    );
  }

  let email: string | null = null;
  if (body.email !== undefined && body.email !== null && body.email !== '') {
    if (typeof body.email !== 'string' || !EMAIL.test(body.email.trim())) {
      return Response.json({ error: 'invalid_email' }, { status: 400 });
    }
    email = body.email.trim().toLowerCase();
  }
  const locale = body.locale === 'en' ? 'en' : 'ar';

  const ip = clientIp(req);
  const ipHash = hashIp(ip, deps.env('IP_HASH_SALT') ?? 'dev-salt');
  const gate = deps.env('EMAIL_GATE')?.trim().toLowerCase() !== 'off';

  // إثبات الإنسان قبل كلّ شيء آخر: برنامجٌ يُرفض هنا لا يحرق رصيد زائرٍ
  // حقيقيّ يشاركه العنوان، ولا يصل إلى الكاش ولا إلى السقف.
  if (deps.verifyHuman !== undefined && deps.verifyHuman !== null) {
    const token = typeof body.turnstileToken === 'string' ? body.turnstileToken : undefined;

    let check: Awaited<ReturnType<HumanVerifier>>;
    try {
      check = await deps.verifyHuman(token, ip);
    } catch (err) {
      // تعذّر التحقّق يُغلق الباب كما يُغلقه المخزن الساقط.
      if (err instanceof VerificationUnavailableError) {
        return Response.json({ error: 'verification_unavailable' }, { status: 503 });
      }
      throw err;
    }

    if (check === 'missing') {
      return Response.json({ error: 'verification_required' }, { status: 403 });
    }
    if (check === 'failed') {
      return Response.json({ error: 'verification_failed' }, { status: 403 });
    }
  }

  const cacheTtlHours = envInt(deps.env, 'CACHE_TTL_HOURS', 24);

  // قبل `admit`: من أُعيد ليكتب بريده لا يخسر محاولةً من رصيد يومه.
  let firstFree = false;
  if (gate) {
    try {
      const cached = await getCachedScan(deps.store, domain, PUBLIC_KIND);
      if (cached === null) {
        const usedFree = (await deps.store.get(freeKey(ipHash))) !== null;
        const knownLead = (await deps.store.get(leadKey(ipHash))) !== null;
        if (usedFree && !knownLead && email === null) {
          return Response.json({ error: 'email_required' }, { status: 403 });
        }
        firstFree = !usedFree;
      }
    } catch (err) {
      if (err instanceof StoreUnavailableError) {
        return Response.json({ error: 'store_unavailable' }, { status: 503 });
      }
      throw err;
    }
  }

  // المخزن الساقط يُغلق الباب ولا يفتحه. لو قُرئ سقوطُه «لا كاش، لا إنفاق،
  // لا رصيد مستهلك» لصار عطلُ Redis دعوةً مفتوحة لحرق الميزانية.
  let decision: Awaited<ReturnType<typeof admit>>;
  try {
    decision = await admit(deps.store, {
      domain,
      kind: PUBLIC_KIND,
      ipHash,
      perIpPerDay: envInt(deps.env, 'FREE_SCANS_PER_IP_PER_DAY', 3),
      maxMonthlyUsd: envInt(deps.env, 'MAX_MONTHLY_SPEND_USD', DEFAULT_MONTHLY_USD),
      cacheTtlHours,
      now: deps.now(),
    });
  } catch (err) {
    if (err instanceof StoreUnavailableError) {
      return Response.json({ error: 'store_unavailable' }, { status: 503 });
    }
    throw err;
  }

  if (decision.reason === 'cached') {
    return Response.json({ scanId: decision.scanId, cached: true }, { status: 200 });
  }
  if (decision.reason === 'rate_limited') {
    return Response.json({ error: 'rate_limited', rate: decision.rate }, { status: 429 });
  }
  if (decision.reason === 'budget_exceeded') {
    return Response.json({ error: 'budget_exceeded' }, { status: 503 });
  }

  const { scanId, demo, settled } = deps.start({
    url: body.url,
    domain,
    kind: PUBLIC_KIND,
    budgetMs: SOFT_BUDGET_MS,
    cacheTtlHours,
  });

  // الردّ يعود فوراً، والفحص يكمل خلفه — مضموناً لا متروكاً للحظّ.
  deps.schedule(settled);

  if (gate) {
    // علامةٌ لا يحملها خطأ: فشلُها يعني أن يُسأل الزائر عن بريده مرّةً أخرى،
    // لا أن يسقط فحصٌ بدأ.
    const marks: [string, Promise<void>][] = [];
    if (firstFree) marks.push(['free_mark', deps.store.set(freeKey(ipHash), '1', MONTH)]);
    if (email !== null) {
      marks.push(['lead_mark', deps.store.set(leadKey(ipHash), '1', 3 * MONTH)]);
      if (deps.saveLead !== undefined) marks.push(['lead_saved', deps.saveLead({ email, domain, scanId, locale })]);
      // 15 ديسمبر 2026: بريدٌ ضاع ولم يقل أحدٌ شيئاً. لا يُسجَّل البريد نفسه
      // (القاعدة 01) — اسم الخطوة ونوع الخطأ فقط.
      else console.warn('[scan] email given but no lead book (DATABASE_URL?)');
    }
    deps.schedule(
      Promise.allSettled(marks.map(([, p]) => p)).then((results) => {
        results.forEach((r, i) => {
          if (r.status === 'rejected') {
            const err = r.reason;
            console.warn(`[scan] ${marks[i]?.[0] ?? 'mark'} failed: ${err instanceof Error ? err.name : 'error'}`);
          }
        });
      })
    );
  }

  return Response.json({ scanId, cached: false, demo }, { status: 202 });
}
