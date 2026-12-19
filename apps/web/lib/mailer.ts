/**
 * البريد — النشرة الأسبوعية إلى المشترك، عبر Resend.
 *
 * ## لماذا Resend
 *
 * واجهة HTTP واحدة بلا مكتبة، تعمل من دالةٍ تعيش ثوانٍ، ومجانية حتى حجمٍ
 * يتجاوز ما نحتاجه طويلاً. والمرسِل عنوانٌ على نطاقنا بعد التحقّق منه هناك.
 *
 * ## ما لا يُكتب
 *
 * لا مفتاح ولا بريد في رسالة خطأ ولا في سجلّ — القاعدة 01. الخطأ يحمل رمز
 * الحالة وحده.
 */

import type { Digest, DigestTone } from '@wakeelcheck/core';

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export type Mailer = (mail: Mail) => Promise<void>;

export class MailUnavailableError extends Error {
  constructor(detail: string) {
    super(`mail unavailable: ${detail}`);
    this.name = 'MailUnavailableError';
  }
}

const RESEND = 'https://api.resend.com/emails';

export interface ResendOptions {
  apiKey: string;
  /** `وكيل تشيك <report@aitchek.online>` — عنوانٌ على نطاقٍ تحقّق منه Resend. */
  from: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export function resendMailer(opts: ResendOptions): Mailer {
  const send = opts.fetch ?? fetch;
  const timeoutMs = opts.timeoutMs ?? 10_000;

  return async (mail) => {
    let res: Response;
    try {
      res = await send(RESEND, {
        method: 'POST',
        headers: { authorization: `Bearer ${opts.apiKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: opts.from, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      throw new MailUnavailableError(err instanceof Error ? err.name : 'network');
    }
    if (!res.ok) throw new MailUnavailableError(`HTTP ${res.status}`);
  };
}

type Env = (name: string) => string | undefined;

/** المرسِل من البيئة، أو `null` حين ينقص المفتاح أو العنوان. */
export function mailerFromEnv(env: Env, fetchImpl?: typeof fetch): Mailer | null {
  const apiKey = env('RESEND_API_KEY')?.trim();
  const from = env('MAIL_FROM')?.trim();
  if (apiKey === undefined || apiKey === '' || from === undefined || from === '') return null;
  return resendMailer(fetchImpl === undefined ? { apiKey, from } : { apiKey, from, fetch: fetchImpl });
}

// ── النشرة ───────────────────────────────────────────────────

const escape = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** رابط التقرير — العربية في الجذر، والإنجليزية في `/en`. */
export function reportUrl(site: string, id: string, locale: 'ar' | 'en'): string {
  const base = site.replace(/\/+$/, '');
  return `${base}${locale === 'en' ? '/en' : '/'}?r=${encodeURIComponent(id)}`;
}

/** لونٌ لكلّ نبرة — في البريد لا رموز CSS، فالقيم هنا وحدها. */
const TONE_COLOR: Record<DigestTone, string> = {
  alert: '#ae2931',
  good: '#12644c',
  quiet: '#536780',
  incomparable: '#885704',
  baseline: '#215fc8',
};

const COPY = {
  ar: {
    week: 'نشرة الأسبوع',
    open: 'افتح التقرير الكامل',
    basis: 'على ماذا بُني هذا',
    why: 'وصلتك لأنك مشترك في المتابعة الأسبوعية لـ',
    manage: 'لإيقاف الاشتراك: من رابط إدارة الاشتراك في إيصال الدفع.',
  },
  en: {
    week: 'Your weekly digest',
    open: 'Open the full report',
    basis: 'What this is based on',
    why: 'You get this because you subscribe to weekly monitoring for',
    manage: 'To cancel: use the subscription management link in your payment receipt.',
  },
} as const;

export function digestEmail(
  digest: Digest,
  opts: { to: string; domain: string; url: string; locale: 'ar' | 'en' }
): Mail {
  const l = opts.locale;
  const c = COPY[l];
  const dir = l === 'ar' ? 'rtl' : 'ltr';
  const headline = digest.headline[l];
  const lines = digest.lines.map((line) => line[l]);
  const basis = digest.basis[l];
  const color = TONE_COLOR[digest.tone];

  const html = `<!doctype html><html lang="${l}" dir="${dir}"><body style="margin:0;background:#f4f7fc;font-family:Tahoma,Arial,sans-serif;color:#10203d">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<p style="margin:0 0 6px;font-size:13px;color:#536780">${c.week} · <bdi>${escape(opts.domain)}</bdi></p>
<h1 style="margin:0 0 18px;font-size:22px;line-height:1.5;color:${color}">${escape(headline)}</h1>
${lines.length > 0 ? `<ul style="margin:0 0 20px;padding-inline-start:20px;font-size:15px;line-height:1.8">${lines.map((x) => `<li>${escape(x)}</li>`).join('')}</ul>` : ''}
<p style="margin:0 0 24px"><a href="${escape(opts.url)}" style="display:inline-block;background:#2465f5;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold">${c.open}</a></p>
<p style="margin:0 0 4px;font-size:13px;color:#536780">${c.basis}</p>
<p style="margin:0 0 24px;font-size:14px;line-height:1.7">${escape(basis)}</p>
<hr style="border:0;border-top:1px solid #d0ddee;margin:0 0 14px">
<p style="margin:0;font-size:12px;color:#536780">${c.why} <bdi>${escape(opts.domain)}</bdi>. ${c.manage}</p>
</div></body></html>`;

  const text = [
    `${c.week} · ${opts.domain}`,
    '',
    headline,
    ...lines.map((x) => `- ${x}`),
    '',
    `${c.open}: ${opts.url}`,
    '',
    `${c.basis}: ${basis}`,
    '',
    `${c.why} ${opts.domain}. ${c.manage}`,
  ].join('\n');

  return { to: opts.to, subject: `${headline} · ${opts.domain}`, html, text };
}

// ── تقرير الفحص الأوّل ───────────────────────────────────────

/** سؤالٌ غاب عنه المتجر: في أيّ محرّك، ومن ذُكر بدله هناك. */
export interface MissedQuestion {
  question: string;
  engines: readonly string[];
  named: readonly string[];
}

/** قاعدةٌ راسبة: ما وُجد، والكود الجاهز إن كان. */
export interface FixStep {
  title: string;
  evidence: string;
  snippet?: string;
}

export interface ReportSummary {
  domain: string;
  /** شركة أو تطبيق: لا «متجرك» (17 ديسمبر 2026). */
  type?: 'store' | 'service' | 'app';
  mentioned: number;
  answers: number;
  rivals: readonly string[];
  /** أثقل قاعدةٍ راسبة — للسطر الأوّل. */
  fix: string | null;
  missed?: readonly MissedQuestion[];
  fixes?: readonly FixStep[];
  /** كم قاعدة راسبة في الكلّ — قد يزيد على `fixes`. */
  failed?: number;
}

const REPORT_COPY = {
  ar: {
    title: 'تقرير متجرك الكامل',
    mentioned: (n: number, of: number) => `ذُكر متجرك في ${n} من ${of} إجابات.`,
    titleOther: 'تقريرك الكامل',
    mentionedOther: (n: number, of: number) => `ذُكر نشاطك في ${n} من ${of} إجابات.`,
    instead: 'انذكر بدالك:',
    fix: 'أوّل شي تصلّحه:',
    missed: 'الأسئلة اللي ما بان فيها متجرك',
    missedOther: 'الأسئلة اللي ما بان فيها نشاطك',
    missedIn: 'غاب في:',
    named: 'انذكر بدالك:',
    steps: 'الحلول خطوة بخطوة',
    found: 'وش لقينا:',
    code: 'الكود الجاهز:',
    more: (n: number) => `وفيه ${n} غيرها في التقرير.`,
    open: 'افتح التقرير الكامل ووش تصلّح',
    why: 'وصلك هذا لأنك طلبت تقريرك على aitchek.online.',
  },
  en: {
    title: 'Your full store report',
    mentioned: (n: number, of: number) => `Your store was mentioned in ${n} of ${of} answers.`,
    titleOther: 'Your full report',
    mentionedOther: (n: number, of: number) => `You were mentioned in ${n} of ${of} answers.`,
    instead: 'Named instead of you:',
    fix: 'Fix this first:',
    missed: 'Questions where your store did not show up',
    missedOther: 'Questions where you did not show up',
    missedIn: 'Missing in:',
    named: 'Named instead:',
    steps: 'Fixes, step by step',
    found: 'What we found:',
    code: 'Ready-to-paste code:',
    more: (n: number) => `${n} more in the full report.`,
    open: 'Open the full report and what to fix',
    why: 'You got this because you asked for your report on aitchek.online.',
  },
} as const;

const H2 = 'margin:26px 0 10px;font-size:17px;color:#10203d';
const MUTED = 'color:#536780';

/**
 * التقرير الكامل بالبريد بعد الفحص. كلّ ما فيه من الفحص نفسه (القاعدة 06):
 * كم إجابة ذكرته، ومن ذُكر بدله، والأسئلة التي غاب عنها، والقواعد الراسبة
 * بدليلها والكود الجاهز.
 */
export function reportEmail(summary: ReportSummary, opts: { to: string; url: string; locale: 'ar' | 'en' }): Mail {
  const l = opts.locale;
  const base = REPORT_COPY[l];
  const other = summary.type !== undefined && summary.type !== 'store';
  const c = {
    ...base,
    title: other ? base.titleOther : base.title,
    mentioned: other ? base.mentionedOther : base.mentioned,
    missed: other ? base.missedOther : base.missed,
  };
  const dir = l === 'ar' ? 'rtl' : 'ltr';
  const lead = summary.answers > 0 ? c.mentioned(summary.mentioned, summary.answers) : '';
  const rivals = summary.rivals.slice(0, 5);
  const missed = summary.missed ?? [];
  const fixes = summary.fixes ?? [];
  const rest = Math.max(0, (summary.failed ?? fixes.length) - fixes.length);
  const bdis = (xs: readonly string[]) => xs.map((x) => `<bdi>${escape(x)}</bdi>`).join(' · ');

  const missedHtml =
    missed.length === 0
      ? ''
      : `<h2 style="${H2}">${c.missed}</h2><ol style="margin:0 0 8px;padding-inline-start:22px;font-size:15px;line-height:1.8">${missed
          .map(
            (m) =>
              `<li style="margin-bottom:12px"><strong>${escape(m.question)}</strong><br><span style="font-size:13px;${MUTED}">${c.missedIn} ${bdis(m.engines)}</span>${
                m.named.length > 0 ? `<br><span style="font-size:13px;${MUTED}">${c.named} ${bdis(m.named)}</span>` : ''
              }</li>`
          )
          .join('')}</ol>`;

  const fixesHtml =
    fixes.length === 0
      ? ''
      : `<h2 style="${H2}">${c.steps}</h2><ol style="margin:0 0 8px;padding-inline-start:22px;font-size:15px;line-height:1.8">${fixes
          .map(
            (f) =>
              `<li style="margin-bottom:16px"><strong>${escape(f.title)}</strong>${
                f.evidence === '' ? '' : `<br><span style="font-size:13px;${MUTED}">${c.found} <bdi>${escape(f.evidence)}</bdi></span>`
              }${
                f.snippet === undefined
                  ? ''
                  : `<p style="margin:8px 0 4px;font-size:13px;${MUTED}">${c.code}</p><pre dir="ltr" style="margin:0;white-space:pre-wrap;word-break:break-word;background:#081321;color:#b7d6f5;border-radius:8px;padding:12px;font-size:12px;line-height:1.7;font-family:Consolas,monospace;text-align:left">${escape(f.snippet)}</pre>`
              }</li>`
          )
          .join('')}</ol>${rest > 0 ? `<p style="margin:0 0 8px;font-size:13px;${MUTED}">${c.more(rest)}</p>` : ''}`;

  // بلا قائمة حلول: السطر الواحد القديم «أوّل شي تصلّحه».
  const firstFix =
    fixes.length > 0 || summary.fix === null
      ? ''
      : `<p style="margin:0 0 6px;font-size:14px;${MUTED}">${c.fix}</p><p style="margin:0 0 22px;font-size:15px;line-height:1.8">${escape(summary.fix)}</p>`;

  const html = `<!doctype html><html lang="${l}" dir="${dir}"><body style="margin:0;background:#f4f7fc;font-family:Tahoma,Arial,sans-serif;color:#10203d">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<p style="margin:0 0 6px;font-size:13px;${MUTED}">${c.title} · <bdi>${escape(summary.domain)}</bdi></p>
${lead === '' ? '' : `<h1 style="margin:0 0 18px;font-size:22px;line-height:1.5;color:#215fc8">${escape(lead)}</h1>`}
${rivals.length > 0 ? `<p style="margin:0 0 6px;font-size:14px;${MUTED}">${c.instead}</p><p style="margin:0 0 18px;font-size:16px;line-height:1.8">${bdis(rivals)}</p>` : ''}
${missedHtml}
${fixesHtml}
${firstFix}
<p style="margin:22px 0 24px"><a href="${escape(opts.url)}" style="display:inline-block;background:#2465f5;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold">${c.open}</a></p>
<hr style="border:0;border-top:1px solid #d0ddee;margin:0 0 14px">
<p style="margin:0;font-size:12px;${MUTED}">${c.why}</p>
</div></body></html>`;

  const text = [
    `${c.title} · ${summary.domain}`,
    '',
    ...(lead === '' ? [] : [lead]),
    ...(rivals.length > 0 ? [`${c.instead} ${rivals.join(' · ')}`] : []),
    ...(missed.length === 0
      ? []
      : [
          '',
          c.missed,
          ...missed.flatMap((m, i) => [
            `${i + 1}. ${m.question}`,
            `   ${c.missedIn} ${m.engines.join(' · ')}`,
            ...(m.named.length > 0 ? [`   ${c.named} ${m.named.join(' · ')}`] : []),
          ]),
        ]),
    ...(fixes.length === 0
      ? []
      : [
          '',
          c.steps,
          ...fixes.flatMap((f, i) => [
            `${i + 1}. ${f.title}`,
            ...(f.evidence === '' ? [] : [`   ${c.found} ${f.evidence}`]),
            ...(f.snippet === undefined ? [] : [`   ${c.code}`, f.snippet]),
          ]),
          ...(rest > 0 ? [c.more(rest)] : []),
        ]),
    ...(fixes.length > 0 || summary.fix === null ? [] : [`${c.fix} ${summary.fix}`]),
    '',
    `${c.open}: ${opts.url}`,
    '',
    c.why,
  ].join('\n');

  return { to: opts.to, subject: `${c.title} · ${summary.domain}`, html, text };
}
