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
    week: 'نشرة المتابعة',
    open: 'افتح التقرير الكامل',
    mentioned: (n: number, of: number) => `إجاباتٌ ذكرتك: ${n} من ${of}`,
    top: 'الأكثر ذكراً في هذه الإجابات',
    next: 'أوّل ما يُصلَح في موقعك',
    basis: 'على ماذا بُني هذا',
    why: 'وصلتك لأنك مشترك في متابعة',
    manage: 'لإيقاف الاشتراك: من رابط إدارة الاشتراك في إيصال الدفع.',
  },
  en: {
    week: 'Your monitoring digest',
    open: 'Open the full report',
    mentioned: (n: number, of: number) => `Answers that mention you: ${n} of ${of}`,
    top: 'Most mentioned in these answers',
    next: 'Fix this first on your site',
    basis: 'What this is based on',
    why: 'You get this because you subscribe to monitoring for',
    manage: 'To cancel: use the subscription management link in your payment receipt.',
  },
} as const;

/*
 * الاتجاه على <div> لا على <html> وحدها: Gmail يحذف <html> و<body>، فوصلت نشرة
 * 25 ديسمبر 2026 معكوسة — نقاطٌ وأقواس في الجهة الخطأ.
 */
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
  const s = digest.standing;
  // الرقم في كلّ رسالة مرّةً واحدة: في العنوان، أو تحته حين يكون العنوان خبراً آخر.
  const inHeadline = s !== undefined && headline.includes(l === 'ar' ? `${s.mentioned} من ` : `${s.mentioned} of `);
  const count = s === undefined || s.answers === 0 || inHeadline ? null : c.mentioned(s.mentioned, s.answers);
  const top = s?.top ?? [];
  const next = s?.next?.[l] ?? null;
  const label = 'margin:0 0 4px;font-size:13px;color:#536780';

  const html = `<!doctype html><html lang="${l}" dir="${dir}"><body style="margin:0;background:#f4f7fc;font-family:Tahoma,Arial,sans-serif;color:#10203d">
<div dir="${dir}" style="direction:${dir};text-align:${dir === 'rtl' ? 'right' : 'left'};max-width:560px;margin:0 auto;padding:28px 20px">
<p style="margin:0 0 6px;font-size:13px;color:#536780">${c.week} · <bdi>${escape(opts.domain)}</bdi></p>
<h1 style="margin:0 0 18px;font-size:22px;line-height:1.5;color:${color}">${escape(headline)}</h1>
${count === null ? '' : `<p style="margin:0 0 14px;font-size:17px;font-weight:bold">${count}</p>`}
${lines.length > 0 ? `<ul style="margin:0 0 20px;padding-inline-start:20px;font-size:15px;line-height:1.8">${lines.map((x) => `<li>${escape(x)}</li>`).join('')}</ul>` : ''}
${top.length > 0 ? `<p style="${label}">${c.top}</p><p style="margin:0 0 20px;font-size:15px;line-height:1.8">${top.map((t) => `<bdi>${escape(t.name)}</bdi> (${t.answers})`).join(' · ')}</p>` : ''}
${next === null ? '' : `<div style="margin:0 0 22px;padding:14px 16px;background:#ffffff;border:1px solid #d0ddee;border-radius:10px"><p style="${label}">${c.next}</p><p style="margin:0;font-size:15px;line-height:1.8">${escape(next)}</p></div>`}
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
    ...(count === null ? [] : [count]),
    ...lines.map((x) => `- ${x}`),
    ...(top.length > 0 ? ['', `${c.top}: ${top.map((t) => `${t.name} (${t.answers})`).join(' · ')}`] : []),
    ...(next === null ? [] : ['', `${c.next}: ${next}`]),
    '',
    `${c.open}: ${opts.url}`,
    '',
    `${c.basis}: ${basis}`,
    '',
    `${c.why} ${opts.domain}. ${c.manage}`,
  ].join('\n');

  return { to: opts.to, subject: headline.includes(opts.domain) ? headline : `${headline} · ${opts.domain}`, html, text };
}

// ── تقرير الفحص الأوّل ───────────────────────────────────────

const REPORT_COPY = {
  ar: {
    title: 'تقرير متجرك',
    mentioned: (n: number, of: number) => `ذُكر متجرك في ${n} من ${of} إجابات.`,
    titleOther: 'تقريرك',
    mentionedOther: (n: number, of: number) => `ذُكر نشاطك في ${n} من ${of} إجابات.`,
    instead: 'انذكر بدالك:',
    fix: 'أوّل شي تصلّحه:',
    open: 'افتح التقرير الكامل ووش تصلّح',
    why: 'وصلك هذا لأنك طلبت تقريرك على aitchek.online.',
  },
  en: {
    title: 'Your store report',
    mentioned: (n: number, of: number) => `Your store was mentioned in ${n} of ${of} answers.`,
    titleOther: 'Your report',
    mentionedOther: (n: number, of: number) => `You were mentioned in ${n} of ${of} answers.`,
    instead: 'Named instead of you:',
    fix: 'Fix this first:',
    open: 'Open the full report and what to fix',
    why: 'You got this because you asked for your report on aitchek.online.',
  },
} as const;

/**
 * التقرير بالبريد بعد الفحص الأوّل. أرقامه من الفحص نفسه لا غير (القاعدة 06):
 * كم إجابة ذكرته، ومن ذُكر بدله، وأثقل قاعدةٍ راسبة.
 */
export function reportEmail(
  summary: {
    domain: string;
    mentioned: number;
    answers: number;
    rivals: readonly string[];
    fix: string | null;
    /** شركة أو تطبيق: لا «متجرك» (17 ديسمبر 2026). */
    type?: 'store' | 'service' | 'app';
  },
  opts: { to: string; url: string; locale: 'ar' | 'en' }
): Mail {
  const l = opts.locale;
  const base = REPORT_COPY[l];
  const other = summary.type !== undefined && summary.type !== 'store';
  const c = { ...base, title: other ? base.titleOther : base.title, mentioned: other ? base.mentionedOther : base.mentioned };
  const dir = l === 'ar' ? 'rtl' : 'ltr';
  const lead = summary.answers > 0 ? c.mentioned(summary.mentioned, summary.answers) : '';
  const rivals = summary.rivals.slice(0, 5);

  const html = `<!doctype html><html lang="${l}" dir="${dir}"><body style="margin:0;background:#f4f7fc;font-family:Tahoma,Arial,sans-serif;color:#10203d">
<div dir="${dir}" style="direction:${dir};text-align:${dir === 'rtl' ? 'right' : 'left'};max-width:560px;margin:0 auto;padding:28px 20px">
<p style="margin:0 0 6px;font-size:13px;color:#536780">${c.title} · <bdi>${escape(summary.domain)}</bdi></p>
${lead === '' ? '' : `<h1 style="margin:0 0 18px;font-size:22px;line-height:1.5;color:#215fc8">${escape(lead)}</h1>`}
${rivals.length > 0 ? `<p style="margin:0 0 6px;font-size:14px;color:#536780">${c.instead}</p><p style="margin:0 0 18px;font-size:16px;line-height:1.8">${rivals.map((r) => `<bdi>${escape(r)}</bdi>`).join(' · ')}</p>` : ''}
${summary.fix === null ? '' : `<p style="margin:0 0 6px;font-size:14px;color:#536780">${c.fix}</p><p style="margin:0 0 22px;font-size:15px;line-height:1.8">${escape(summary.fix)}</p>`}
<p style="margin:0 0 24px"><a href="${escape(opts.url)}" style="display:inline-block;background:#2465f5;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:bold">${c.open}</a></p>
<hr style="border:0;border-top:1px solid #d0ddee;margin:0 0 14px">
<p style="margin:0;font-size:12px;color:#536780">${c.why}</p>
</div></body></html>`;

  const text = [
    `${c.title} · ${summary.domain}`,
    '',
    ...(lead === '' ? [] : [lead]),
    ...(rivals.length > 0 ? [`${c.instead} ${rivals.join(' · ')}`] : []),
    ...(summary.fix === null ? [] : [`${c.fix} ${summary.fix}`]),
    '',
    `${c.open}: ${opts.url}`,
    '',
    c.why,
  ].join('\n');

  return { to: opts.to, subject: `${c.title} · ${summary.domain}`, html, text };
}
