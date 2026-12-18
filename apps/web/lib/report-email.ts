/**
 * «وصّلني التقرير كامل بالإيميل» — بعد الفحص الأوّل، اختياريّ.
 *
 * 15 ديسمبر 2026: من 8 إلى 14 ديسمبر، 14 زائراً أجروا 17 فحصاً، و`email_asked`
 * صفر. شرط الفحص الثاني لم يُطلق قطّ: لا أحد يفحص مرّتين. فالبريد يُطلب حيث
 * الزائر فعلاً: تحت النتيجة، والنتيجة نفسها لا تُحجب.
 *
 * - البريد يُحفظ في `leads` مع `scan_id`، ويُعلَّم الزائر فلا يُسأل في الفحص الثاني.
 * - التقرير يُرسل إن كان Resend مضبوطاً، وإلا يُحفظ البريد وحده.
 * - حدٌّ لكلّ زائر في اليوم، ومرّة واحدة لكلّ فحصٍ وبريد: المسار لا يصير
 *   وسيلةً لإغراق بريد أحدٍ آخر.
 * - البريد لا يدخل سجلّاً ولا رسالة خطأ (القاعدة 01).
 */

import type { ScanResult } from '@wakeelcheck/core';
import { StoreUnavailableError, hashIp, type KeyValueStore } from '@wakeelcheck/limits';
import { createHash } from 'node:crypto';
import { pickCause } from './cause';
import { reportEmail, type Mailer, type ReportSummary } from './mailer';
import { fullReportUrl } from './report-gate';
import { EMAIL, clientIp, leadKey } from './scan-post';

export interface ReportEmailDeps {
  store: KeyValueStore;
  getScan(id: string): Promise<ScanResult | null>;
  saveLead?(lead: { email: string; domain: string; scanId: string; locale: string }): Promise<void>;
  mailer: Mailer | null;
  site: string;
  env(name: string): string | undefined;
  /** يُكمل العمل خلف الردّ (`after()` في الإنتاج). */
  schedule(task: Promise<void>): void;
  now(): Date;
}

const SCAN_ID = /^[A-Za-z0-9-]{1,64}$/;
const DAY = 24 * 60 * 60;
const MONTH = 30 * DAY;
/** طلبات البريد لكلّ زائر في اليوم. التاجر يفحص متجره ومنافسيه، لا عشرين. */
export const REPORT_MAILS_PER_IP_PER_DAY = 5;

const digestOf = (email: string): string => createHash('sha256').update(email).digest('hex').slice(0, 24);

const ENGINE_NAMES: Record<string, string> = {
  chatgpt: 'ChatGPT',
  ai_mode: 'Google AI Mode',
  ai_overviews: 'Google AI Overviews',
  perplexity: 'Perplexity',
  copilot: 'Copilot',
};

/** أقصى عدد إصلاحات في الرسالة — الباقي في الرابط. */
export const REPORT_FIXES_MAX = 10;

const storeNames = (answers: ScanResult['answers']): string[] => {
  const names: string[] = [];
  for (const a of answers) {
    for (const c of a.competitors) {
      if ((c.kind ?? 'store') === 'store' && !names.includes(c.name)) names.push(c.name);
    }
  }
  return names;
};

/**
 * ما يقوله البريد — من الفحص وحده (القاعدة 06).
 *
 * «غاب عنها» تُحسب من الإجابات التي وصلت فعلاً: محرّكٌ لم يُجب ليس غياباً.
 */
export function summarize(scan: ScanResult, locale: 'ar' | 'en'): ReportSummary {
  const cause = pickCause(scan.rules);
  const measured = scan.answers.filter((a) => a.answerText.trim() !== '');

  const order = scan.questions.map((q) => q.id);
  for (const a of measured) if (!order.includes(a.questionId)) order.push(a.questionId);
  const missed = order
    .map((id) => {
      const absent = measured.filter((a) => a.questionId === id && !a.storeMentioned);
      const text = scan.questions.find((q) => q.id === id)?.text ?? '';
      return {
        question: text,
        engines: [...new Set(absent.map((a) => ENGINE_NAMES[a.engine] ?? a.engine))],
        named: storeNames(absent).slice(0, 5),
      };
    })
    .filter((m) => m.engines.length > 0 && m.question !== '');

  const hasFix = (r: ScanResult['rules'][number]): number => (r.fixSnippet !== undefined && r.fixSnippet !== '' ? 1 : 0);
  const fixes = scan.rules
    .filter((r) => !r.passed)
    .sort((a, b) => b.weight - a.weight || hasFix(b) - hasFix(a))
    .slice(0, REPORT_FIXES_MAX)
    .map((r) => ({
      title: r.detail[locale],
      evidence: r.evidence,
      ...(r.fixSnippet !== undefined && r.fixSnippet !== '' ? { snippet: r.fixSnippet } : {}),
    }));

  return {
    domain: scan.profile?.domain ?? '',
    type: scan.profile?.type ?? 'store',
    mentioned: measured.filter((a) => a.storeMentioned).length,
    answers: measured.length,
    rivals: storeNames(scan.answers),
    fix: cause === null ? null : cause.detail[locale],
    missed,
    fixes,
    failed: scan.rules.filter((r) => !r.passed).length,
  };
}

export async function handleReportEmail(req: Request, deps: ReportEmailDeps): Promise<Response> {
  let body: { scanId?: unknown; email?: unknown; locale?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return Response.json({ error: 'invalid_body' }, { status: 400 });
  }

  if (typeof body.scanId !== 'string' || !SCAN_ID.test(body.scanId)) {
    return Response.json({ error: 'invalid_scan' }, { status: 400 });
  }
  if (typeof body.email !== 'string' || body.email.length > 254 || !EMAIL.test(body.email.trim())) {
    return Response.json({ error: 'invalid_email' }, { status: 400 });
  }
  const scanId = body.scanId;
  const email = body.email.trim().toLowerCase();
  const locale = body.locale === 'en' ? 'en' : 'ar';
  const ipHash = hashIp(clientIp(req), deps.env('IP_HASH_SALT') ?? 'dev-salt');

  const scan = await deps.getScan(scanId);
  if (scan === null) return Response.json({ error: 'not_found' }, { status: 404 });
  if (scan.status !== 'done' || scan.profile === null) {
    return Response.json({ error: 'not_ready' }, { status: 409 });
  }

  const onceKey = `report-mail:${scanId}:${digestOf(email)}`;
  try {
    if ((await deps.store.get(onceKey)) !== null) {
      return Response.json({ ok: true, duplicate: true }, { status: 200 });
    }
    const day = deps.now().toISOString().slice(0, 10);
    const used = await deps.store.incrBy(`report-mail:${ipHash}:${day}`, 1, DAY);
    if (used > REPORT_MAILS_PER_IP_PER_DAY) {
      return Response.json({ error: 'rate_limited' }, { status: 429 });
    }
    await deps.store.set(onceKey, '1', MONTH);
  } catch (err) {
    if (err instanceof StoreUnavailableError) {
      return Response.json({ error: 'store_unavailable' }, { status: 503 });
    }
    throw err;
  }

  const domain = scan.profile.domain;
  const steps: [string, Promise<void>][] = [['lead_mark', deps.store.set(leadKey(ipHash), '1', 3 * MONTH)]];
  if (deps.saveLead !== undefined) steps.push(['lead_saved', deps.saveLead({ email, domain, scanId, locale })]);
  else console.warn('[report-email] no lead book (DATABASE_URL?)');
  if (deps.mailer !== null) {
    const mail = reportEmail(summarize(scan, locale), {
      to: email,
      url: fullReportUrl(deps.site, scanId, locale),
      locale,
    });
    steps.push(['report_sent', deps.mailer(mail)]);
  }

  deps.schedule(
    Promise.allSettled(steps.map(([, p]) => p)).then((results) => {
      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          const err = r.reason;
          console.warn(`[report-email] ${steps[i]?.[0] ?? 'step'} failed: ${err instanceof Error ? err.name : 'error'}`);
        }
      });
    })
  );

  return Response.json({ ok: true, mail: deps.mailer !== null }, { status: 202 });
}
