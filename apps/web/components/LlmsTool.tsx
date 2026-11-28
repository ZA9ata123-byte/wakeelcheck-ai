'use client';

/**
 * فاحص llms.txt ومولّده — الواجهة. بأصناف الحزمة نفسها التي يستعملها فاحص
 * الزواحف، والمنطق في `lib/llms-check.ts`.
 */

import { useMemo, useState } from 'react';
import { buildLlmsTxt, type LlmsCheckId } from '@/lib/llms-format';
import type { LlmsReport } from '@/lib/llms-check';

const T = {
  ar: {
    label: 'نطاق الموقع',
    cta: 'افحص llms.txt',
    busy: 'نقرأ llms.txt…',
    bad: 'أدخل نطاقاً صحيحاً، مثل yourstore.com',
    limit: 'تجاوزت عدد الفحوص في الساعة. حاول بعد قليل.',
    fail: 'تعذّر الوصول إلى الموقع. تأكّد من العنوان وأعد المحاولة.',
    absent: 'لا يوجد ملف llms.txt في جذر هذا الموقع. يمكنك إنشاؤه بالمولّد أسفل الصفحة.',
    html: 'العنوان /llms.txt يُرجع صفحة ويب لا ملفّاً نصّياً — غالباً الصفحة الرئيسية أو صفحة خطأ. أنشئ الملفّ بالمولّد أسفل الصفحة.',
    good: 'الملف موجود ويجتاز كلّ الفحوص.',
    some: 'الملف موجود، وفيه ما يُصلح:',
    checks: {
      h1: ['عنوانٌ واحد من المستوى الأوّل في أوّل سطر', 'ابدأ الملف بسطرٍ واحد: # اسم موقعك'],
      summary: ['ملخّص في اقتباس قبل الأقسام', 'أضف تحت العنوان سطراً يبدأ بـ > يصف موقعك في جملة'],
      sections: ['أقسام من المستوى الثاني', 'قسّم الروابط تحت عناوين تبدأ بـ ## مثل ## Products'],
      links: ['قوائم روابط', 'أضف روابط بصيغة - [الاسم](https://…): وصف قصير'],
      absolute: ['روابط مطلقة تبدأ بـ https://', 'اكتب الروابط كاملة بالنطاق، لا /path وحدها'],
    } satisfies Record<LlmsCheckId, readonly [string, string]>,
    found: (n: number) => `روابط في الملف: ${n}`,
    honest:
      'llms.txt مقترحٌ من llmstxt.org لا معيار: لم يُعلن محرّكٌ كبير أنه يعتمده في تقرير ما يعرضه. وجوده رخيصٌ ولا يضرّ، لكن ما يقرّر ظهورك في ChatGPT وGoogle هو أن تُقرأ صفحاتك وأن تكون الجواب.',
    genTitle: 'مولّد llms.txt',
    genSub: 'املأ الحقول، ثم انسخ الملف وضعه في جذر موقعك باسم llms.txt.',
    name: 'اسم الموقع أو العلامة',
    summary: 'جملة أو جملتان تصفان الموقع',
    linkTitle: 'اسم الصفحة',
    linkUrl: 'الرابط الكامل',
    linkNote: 'وصف قصير (اختياري)',
    addLink: 'أضف رابطاً',
    copy: 'انسخ الملف',
    copied: 'نُسخ',
    next: 'لترى ما يقوله ChatGPT وGoogle عن متجرك فعلاً:',
    scan: 'افحص ظهور متجرك مجاناً',
  },
  en: {
    label: 'Website domain',
    cta: 'Check llms.txt',
    busy: 'Reading llms.txt…',
    bad: 'Enter a valid domain, such as yourstore.com',
    limit: 'Too many checks this hour. Try again shortly.',
    fail: 'Could not reach the site. Check the address and try again.',
    absent: 'There is no llms.txt at the root of this site. You can create one with the generator below.',
    html: '/llms.txt returns a web page, not a text file — usually the home page or an error page. Create the file with the generator below.',
    good: 'The file exists and passes every check.',
    some: 'The file exists, with things to fix:',
    checks: {
      h1: ['One top-level heading on the first line', 'Start the file with a single line: # Your site name'],
      summary: ['A blockquote summary before the sections', 'Add a line starting with > under the title that describes your site in a sentence'],
      sections: ['Second-level sections', 'Group links under headings that start with ##, such as ## Products'],
      links: ['Link lists', 'Add links as - [Name](https://…): short description'],
      absolute: ['Absolute links starting with https://', 'Write full URLs with your domain, not /path alone'],
    } satisfies Record<LlmsCheckId, readonly [string, string]>,
    found: (n: number) => `Links in the file: ${n}`,
    honest:
      'llms.txt is a proposal from llmstxt.org, not a standard: no major engine has said it uses it to decide what to show. It is cheap and harmless to have, but what decides whether you appear in ChatGPT and Google is that your pages can be read and that you are the answer.',
    genTitle: 'llms.txt generator',
    genSub: 'Fill in the fields, then copy the file and place it at your site root as llms.txt.',
    name: 'Site or brand name',
    summary: 'One or two sentences describing the site',
    linkTitle: 'Page name',
    linkUrl: 'Full URL',
    linkNote: 'Short description (optional)',
    addLink: 'Add a link',
    copy: 'Copy file',
    copied: 'Copied',
    next: 'To see what ChatGPT and Google actually say about your store:',
    scan: 'Scan your store’s visibility for free',
  },
} as const;

type Row = { title: string; url: string; note: string };

export default function LlmsTool({ lang }: { lang: 'ar' | 'en' }) {
  const t = T[lang];
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<LlmsReport | null>(null);

  const [name, setName] = useState('');
  const [summary, setSummary] = useState('');
  const [rows, setRows] = useState<Row[]>([{ title: '', url: '', note: '' }]);
  const [copied, setCopied] = useState(false);
  const draft = useMemo(() => buildLlmsTxt({ name: name || 'Your site', summary, links: rows }), [name, summary, rows]);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim() === '') return setError(t.bad);
    setBusy(true);
    setError('');
    setReport(null);
    try {
      const res = await fetch(`/api/tools/llms?domain=${encodeURIComponent(input.trim())}`);
      if (res.status === 400) setError(t.bad);
      else if (res.status === 429) setError(t.limit);
      else if (!res.ok) setError(t.fail);
      else setReport((await res.json()) as LlmsReport);
    } catch {
      setError(t.fail);
    } finally {
      setBusy(false);
    }
  }

  const setRow = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // الحافظة محظورة: النصّ ظاهرٌ ويُحدَّد يدوياً.
    }
  }

  const failing = report?.checks.filter((c) => !c.pass) ?? [];

  return (
    <div className="tool">
      <form className="scan-form" onSubmit={run} noValidate>
        <label htmlFor="llms-domain" className="sr-only">
          {t.label}
        </label>
        <div className="input-shell">
          <input
            id="llms-domain"
            type="text"
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="yourstore.com"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="button primary" type="submit" disabled={busy}>
            {busy ? t.busy : t.cta}
          </button>
        </div>
        <p className="form-error" role="alert">
          {error}
        </p>
      </form>

      {report !== null && (
        <section className="tool-result" aria-live="polite">
          <p className={`status-bar ${report.status === 'present' && failing.length === 0 ? 'positive' : ''}`}>
            {report.status === 'absent' ? t.absent : report.status === 'html' ? t.html : failing.length === 0 ? t.good : t.some}
          </p>
          {report.status === 'present' && (
            <div className="table-wrap">
              <table>
                <tbody>
                  {report.checks.map((c) => (
                    <tr key={c.id}>
                      <td>
                        {t.checks[c.id][0]}
                        {!c.pass && (
                          <>
                            <br />
                            <span className="micro">{t.checks[c.id][1]}</span>
                          </>
                        )}
                      </td>
                      <td>
                        <span className={`presence ${c.pass ? 'yes' : 'no'}`}>{c.pass ? '✓' : '✗'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="micro">{t.found(report.links)}</p>
            </div>
          )}
          <p className="technical-note">{t.honest}</p>
        </section>
      )}

      <section className="llms-gen" aria-labelledby="llms-gen-title">
        <h2 id="llms-gen-title">{t.genTitle}</h2>
        <p>{t.genSub}</p>
        <div className="store-field">
          <label htmlFor="llms-name">{t.name}</label>
          <input id="llms-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="store-field">
          <label htmlFor="llms-summary">{t.summary}</label>
          <textarea id="llms-summary" rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        {rows.map((r, i) => (
          <div className="llms-row" key={i}>
            <input aria-label={t.linkTitle} placeholder={t.linkTitle} value={r.title} onChange={(e) => setRow(i, { title: e.target.value })} />
            <input aria-label={t.linkUrl} placeholder="https://" dir="ltr" value={r.url} onChange={(e) => setRow(i, { url: e.target.value })} />
            <input aria-label={t.linkNote} placeholder={t.linkNote} value={r.note} onChange={(e) => setRow(i, { note: e.target.value })} />
          </div>
        ))}
        <button type="button" className="text-button" onClick={() => setRows((rs) => [...rs, { title: '', url: '', note: '' }])}>
          + {t.addLink}
        </button>
        <pre className="llms-preview" dir="ltr">
          {draft}
        </pre>
        <button type="button" className="button secondary" onClick={() => void copy()}>
          {copied ? t.copied : t.copy}
        </button>
      </section>

      <p className="tool-next">
        {t.next}{' '}
        <a className="button primary" href={lang === 'ar' ? '/' : '/en'}>
          {t.scan}
        </a>
      </p>
    </div>
  );
}
