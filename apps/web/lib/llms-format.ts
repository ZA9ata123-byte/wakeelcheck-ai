/**
 * صيغة llms.txt (llmstxt.org) — الفحص والتوليد، خالصان بلا شبكة ولا Node،
 * فيُستوردان في المتصفّح وفي الخادم. انظر lib/llms-check.ts للمسار.
 */

export type LlmsCheckId = 'h1' | 'summary' | 'sections' | 'links' | 'absolute';

export interface LlmsParse {
  title: string | null;
  links: number;
  checks: { id: LlmsCheckId; pass: boolean }[];
}

const LINK = /\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g;

export function parseLlmsTxt(text: string): LlmsParse {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const content = lines.filter((l) => l.trim() !== '');
  const h1s = lines.filter((l) => /^# \S/.test(l));
  const first = content[0] ?? '';
  const title = /^# \S/.test(first) ? first.slice(2).trim() : null;
  const firstH2 = lines.findIndex((l) => /^## \S/.test(l));
  const beforeSections = firstH2 === -1 ? lines : lines.slice(0, firstH2);
  const urls = [...text.matchAll(LINK)].map((m) => m[2] ?? '');

  return {
    title,
    links: urls.length,
    checks: [
      { id: 'h1', pass: title !== null && h1s.length === 1 },
      { id: 'summary', pass: beforeSections.some((l) => /^> \S/.test(l)) },
      { id: 'sections', pass: firstH2 !== -1 },
      { id: 'links', pass: urls.length > 0 },
      { id: 'absolute', pass: urls.length > 0 && urls.every((u) => /^https?:\/\//i.test(u)) },
    ],
  };
}

// ── المولّد ──────────────────────────────────────────────────

export interface LlmsDraft {
  name: string;
  summary: string;
  links: readonly { title: string; url: string; note?: string }[];
}

/** ملفٌّ بصيغة llmstxt.org من حقول التاجر — يجتاز الفاحص ما دام فيه رابطٌ مطلق. */
export function buildLlmsTxt(d: LlmsDraft): string {
  const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
  const summary = d.summary
    .split(/\n+/)
    .map(oneLine)
    .filter((l) => l !== '')
    .map((l) => `> ${l}`);
  const links = d.links
    .filter((l) => oneLine(l.title) !== '' && oneLine(l.url) !== '')
    .map((l) => `- [${oneLine(l.title)}](${oneLine(l.url)})${l.note && oneLine(l.note) !== '' ? `: ${oneLine(l.note)}` : ''}`);
  return [`# ${oneLine(d.name)}`, '', ...summary, '', '## Pages', '', ...links, ''].join('\n');
}

