/**
 * المهمّة المجدولة ومسار التسجيل — منطقهما بلا Next.
 *
 * كلاهما يُنفق مالاً أو يفتح باباً للإنفاق، فكلاهما **مغلقٌ ما لم يُضبط سرّه**:
 * غيابُ `CRON_SECRET` أو `ADMIN_TOKEN` يعني أن المسار لا يعمل لأحد، لا أنه
 * يعمل للجميع.
 *
 * والمقارنة بزمنٍ ثابت: مقارنةٌ تتوقّف عند أوّل حرفٍ مختلف تُسرّب طول ما
 * تطابق، فيُخمَّن السرّ حرفاً حرفاً.
 */

import { timingSafeEqual } from 'node:crypto';
import { isWakeelError, type Digest } from '@wakeelcheck/core';
import { ArchiveUnavailableError, type Monitor, type MonitorRegistry } from '@wakeelcheck/db';
import { normalizeUrl } from '@wakeelcheck/fetcher';
import { PLATFORM_LIMIT_MS } from './launch';
import type { MonitorOutcome } from './monitor';
import type { NotifyResult } from './notify';

// 20 ديسمبر 2026، بقرار الرئيس: كلّ 3 أيام بدل أسبوع — الإجابات تتغيّر أسرع،
// والمشترك يرى أثر إصلاحه أبكر.
export const MONITOR_INTERVAL_DAYS = 3;

/**
 * عمر القياس الذي يجعله مستحقّاً. أقلّ من المدّة بنصف يوم: الجدولة يومية وتبدأ
 * في أيّ دقيقةٍ من ساعتها، فقياسٌ سابق بدأ متأخّراً دقائق كان ينزلق يوماً كاملاً.
 */
export const MONITOR_DUE_DAYS = MONITOR_INTERVAL_DAYS - 0.5;

/** سقف التشغيل — يطابق `maxDuration` في المسار، وهو أقصى ما يسمح به Hobby. */
export const CRON_LIMIT_MS = 300_000;

/** القياس الواحد يسعه `PLATFORM_LIMIT_MS`، فلا يبدأ جديدٌ إن لم يبقَ له مثله. */
export const START_WINDOW_MS = CRON_LIMIT_MS - PLATFORM_LIMIT_MS;

/** قياساتٌ في الطريق معاً. ثلاثة: ما بعدها يقترب من حدود المزوّدين. */
export const MONITOR_CONCURRENCY = 3;

/** أكثر ما يُقرأ من السجلّ في تشغيل — فوق ما يسعه الوقت، ليُعلَن ما بقي. */
const DUE_LIMIT = 100;

export function authorized(req: Request, secret: string): boolean {
  const given = Buffer.from(req.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// ── المهمّة المجدولة ─────────────────────────────────────────

export interface CronDeps {
  /** `CRON_SECRET` — Vercel يرسله في ترويسة `Authorization` من تلقاء نفسه. */
  secret: string | undefined;
  registry: MonitorRegistry | null;
  runOne(monitor: Monitor): Promise<MonitorOutcome>;
  /** يرسل النشرة بعد قياسٍ ناجح. اختياريّ: بلاه تُحفظ النشرة ولا تُرسل. */
  notify?(measured: { domain: string; reportId: string; digest: Digest }): Promise<NotifyResult>;
  now(): Date;
}

interface CronRun {
  domain: string;
  status: MonitorOutcome['status'];
  report: string;
  tone?: Digest['tone'];
  mail?: NotifyResult | { error: string };
}

/** قياسٌ ونشرته. لا يرمي: عطلُ متجرٍ لا يوقف من بعده. */
async function measure(monitor: Monitor, deps: CronDeps): Promise<CronRun> {
  let outcome: MonitorOutcome;
  try {
    outcome = await deps.runOne(monitor);
  } catch {
    return { domain: monitor.domain, status: 'failed', report: '' };
  }
  const run: CronRun = { domain: outcome.domain, status: outcome.status, report: outcome.reportId };
  if (outcome.status !== 'measured') return run;

  run.tone = outcome.digest.tone;
  // الرسالة بعد الحفظ، وفشلها لا يُفشل القياس: التقرير قائم برابطه.
  if (deps.notify !== undefined) {
    run.mail = await deps.notify(outcome).catch((err: unknown) => ({
      error: err instanceof Error ? err.name : 'notify failed',
    }));
  }
  return run;
}

/**
 * كلّ المتاجر المستحقّة، الأقدم أولاً، `MONITOR_CONCURRENCY` معاً.
 *
 * ما لا يسعه الوقت لا يبدأ ولا يضيع: يبقى مستحقّاً ويُعلَن في `left`، وتأخذه
 * الجدولة الاحتياطية بعد ثلاث ساعات (`vercel.json`). في أسوأ حال (كلّ قياسٍ بأقصى
 * مهلته) ستّة متاجر في التشغيل، واثنا عشر في اليوم.
 */
export async function handleMonitorCron(req: Request, deps: CronDeps): Promise<Response> {
  if (deps.secret === undefined || deps.secret === '') {
    return Response.json({ error: 'cron_disabled' }, { status: 503 });
  }
  if (!authorized(req, deps.secret)) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (deps.registry === null) {
    return Response.json({ error: 'monitoring_unavailable' }, { status: 503 });
  }

  let due: Monitor[];
  try {
    due = await deps.registry.due(deps.now(), MONITOR_DUE_DAYS, DUE_LIMIT);
  } catch (err) {
    if (err instanceof ArchiveUnavailableError) {
      return Response.json({ error: 'monitoring_unavailable' }, { status: 503 });
    }
    throw err;
  }

  const startedAt = deps.now().getTime();
  const ran: CronRun[] = [];
  let next = 0;

  const worker = async (): Promise<void> => {
    while (deps.now().getTime() - startedAt < START_WINDOW_MS) {
      const at = next;
      const monitor = due[at];
      if (monitor === undefined) return;
      next += 1;
      ran[at] = await measure(monitor, deps);
    }
  };
  await Promise.all(Array.from({ length: MONITOR_CONCURRENCY }, worker));

  return Response.json({ ran, left: due.length - ran.length });
}

// ── التسجيل ──────────────────────────────────────────────────

export interface EnrollDeps {
  /** `ADMIN_TOKEN`. */
  token: string | undefined;
  registry: MonitorRegistry | null;
  now(): Date;
}

/** يسجّل متجراً للمتابعة. للرئيس وحده، إلى أن يُقرَّر كيف يشترك التاجر. */
export async function handleEnroll(req: Request, deps: EnrollDeps): Promise<Response> {
  if (deps.token === undefined || deps.token === '') {
    return Response.json({ error: 'admin_disabled' }, { status: 503 });
  }
  if (!authorized(req, deps.token)) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (deps.registry === null) {
    return Response.json({ error: 'monitoring_unavailable' }, { status: 503 });
  }

  let body: { url?: unknown; locale?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return Response.json({ error: 'invalid_body' }, { status: 400 });
  }
  if (typeof body.url !== 'string') {
    return Response.json({ error: 'url_required' }, { status: 400 });
  }

  let url: URL;
  try {
    url = normalizeUrl(body.url);
  } catch (err) {
    return Response.json(
      { error: 'invalid_url', detail: isWakeelError(err) ? err.code : undefined },
      { status: 400 }
    );
  }

  const domain = url.hostname.replace(/^www\./, '');
  const locale = body.locale === 'en' ? 'en' : 'ar';

  try {
    await deps.registry.enroll({ domain, url: url.toString(), locale, at: deps.now() });
  } catch (err) {
    if (err instanceof ArchiveUnavailableError) {
      return Response.json({ error: 'monitoring_unavailable' }, { status: 503 });
    }
    throw err;
  }

  return Response.json({ enrolled: domain }, { status: 201 });
}
