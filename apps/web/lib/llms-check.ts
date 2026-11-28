/**
 * فاحص llms.txt ومولّده — أداة مجانية بلا تسجيل.
 *
 * llms.txt مقترحٌ من llmstxt.org: ملفّ Markdown في جذر الموقع يعرّف النماذج
 * بالموقع — عنوانٌ من المستوى الأوّل، وملخّصٌ في اقتباس، وأقسامٌ من المستوى
 * الثاني فيها قوائم روابط. مقترحٌ لا معيار: لم يُعلن محرّكٌ كبير أنه يعتمده
 * في تقرير ما يعرضه، ونقول ذلك للتاجر بدل أن نبيعه وعداً.
 *
 * ## ما لا نخطئ فيه
 *
 * مواقع كثيرة تُرجع صفحتها الرئيسية بـ200 لأيّ مسار. تلك «html» لا «ملفٌّ
 * سليم». وفشل الجلب خطأٌ يُقال، لا «لا ملف».
 *
 * طلبٌ واحد عبر safeFetch (القاعدة 02)، وحدٌّ لكلّ زائر، ولا كلفة نموذج.
 */

import type { FetchResult } from '@wakeelcheck/core';
import { hashIp, type KeyValueStore } from '@wakeelcheck/limits';
import { clientIp, domainFrom, type Fetcher } from './crawler-check';
import { parseLlmsTxt, type LlmsParse } from './llms-format';

export { buildLlmsTxt, parseLlmsTxt, type LlmsCheckId, type LlmsDraft, type LlmsParse } from './llms-format';

export interface LlmsReport extends LlmsParse {
  domain: string;
  /** `present`: ملفٌّ قُرئ. `absent`: 404. `html`: صفحة ويب لا ملفّ نصّي. */
  status: 'present' | 'absent' | 'html';
}

export class LlmsUnavailableError extends Error {
  constructor(public readonly status: number | null) {
    super(`llms.txt unavailable: ${status ?? 'network'}`);
    this.name = 'LlmsUnavailableError';
  }
}

const looksHtml = (r: FetchResult): boolean =>
  /text\/html/i.test(r.headers['content-type'] ?? '') || /^\s*(<!doctype html|<html)/i.test(r.body);

export async function checkLlmsTxt(domain: string, fetchFile: Fetcher): Promise<LlmsReport> {
  let r: FetchResult;
  try {
    r = await fetchFile(`https://${domain}/llms.txt`, { timeoutMs: 8_000, maxBytes: 512 * 1024 });
  } catch {
    throw new LlmsUnavailableError(null);
  }
  if (r.status === 404 || r.status === 410) return { domain, status: 'absent', title: null, links: 0, checks: [] };
  if (r.status < 200 || r.status >= 300) throw new LlmsUnavailableError(r.status);
  if (looksHtml(r)) return { domain, status: 'html', title: null, links: 0, checks: [] };
  return { domain, status: 'present', ...parseLlmsTxt(r.body) };
}

// ── المسار ───────────────────────────────────────────────────

export interface LlmsCheckDeps {
  fetch: Fetcher;
  store: KeyValueStore;
  salt: string;
  perHour?: number;
}

export const LLMS_CHECKS_PER_HOUR = 30;

export async function handleLlmsCheck(req: Request, deps: LlmsCheckDeps): Promise<Response> {
  const domain = domainFrom(new URL(req.url).searchParams.get('domain') ?? '');
  if (domain === null) return Response.json({ error: 'invalid_domain' }, { status: 400 });

  const key = `tool:llms:${hashIp(clientIp(req), deps.salt)}`;
  let used: number;
  try {
    used = await deps.store.incrBy(key, 1, 3600);
  } catch {
    // المخزن معطّل: الأداة رخيصة، فتعمل بلا حدّ بدل أن تتوقّف.
    used = 0;
  }
  if (used > (deps.perHour ?? LLMS_CHECKS_PER_HOUR)) return Response.json({ error: 'rate_limited' }, { status: 429 });

  try {
    const report = await checkLlmsTxt(domain, deps.fetch);
    return Response.json(report, { headers: { 'cache-control': 'no-store' } });
  } catch (err) {
    if (err instanceof LlmsUnavailableError) return Response.json({ error: 'llms_unavailable', status: err.status }, { status: 502 });
    return Response.json({ error: 'unreachable' }, { status: 502 });
  }
}
