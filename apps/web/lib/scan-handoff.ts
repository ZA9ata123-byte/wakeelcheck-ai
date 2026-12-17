/**
 * تسليم الفحص من صفحةٍ ثابتة (صفحة سلة، صفحة زد…) إلى الفاحص في الرئيسية.
 *
 * الفاحص كلّه في `Studio` (الرئيسية): Turnstile، وبوّابة البريد، والتقرير.
 * فلا نكرّره في كلّ صفحة: النموذج هناك يكتب النطاق في sessionStorage ثم ينتقل
 * إلى الرئيسية، والرئيسية تأخذه مرّةً واحدة وتبدأ الفحص.
 *
 * لماذا sessionStorage لا رابط `?scan=`؟ رابطٌ يبدأ فحصاً بنفسه يُنشر في تغريدة
 * فيفحص لكلّ من يضغطه — كلفةٌ بلا نيّة (القاعدة 4). أمّا الرابط `?domain=`
 * (حين لا JavaScript) فيملأ الحقل فقط، ولا يبدأ شيئاً.
 */

export const HANDOFF_KEY = 'aitchek-scan-handoff';

/** النطاق من أيّ صيغةٍ يكتبها التاجر: رابطٌ كامل، أو بـwww، أو اسمٌ فقط. */
export function cleanDomain(input: string): string | null {
  const raw = input.trim();
  if (raw === '' || /\s/.test(raw)) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.')) return null;
    return u.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

type Store = { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void };

/** تكتبه الصفحة الثابتة قبل الانتقال. التسليم صالحٌ دقيقتين: زيارةٌ لاحقة لا تبدأ فحصاً قديماً. */
export function stashScan(store: Store | undefined, domain: string, now: number = Date.now()): boolean {
  const clean = cleanDomain(domain);
  if (clean === null || store === undefined) return false;
  try {
    store.setItem(HANDOFF_KEY, JSON.stringify({ domain: clean, at: now }));
    return true;
  } catch {
    return false;
  }
}

/** تأخذه الرئيسية مرّةً واحدة: يُمحى قبل أيّ شيء، فإعادة التحميل لا تُعيد الفحص. */
export function takeScan(store: Store | undefined, now: number = Date.now()): string | null {
  if (store === undefined) return null;
  let raw: string | null;
  try {
    raw = store.getItem(HANDOFF_KEY);
    store.removeItem(HANDOFF_KEY);
  } catch {
    return null;
  }
  if (raw === null) return null;
  try {
    const v = JSON.parse(raw) as { domain?: unknown; at?: unknown };
    if (typeof v.domain !== 'string' || typeof v.at !== 'number') return null;
    if (now - v.at > 120_000 || v.at > now + 5_000) return null;
    return cleanDomain(v.domain);
  } catch {
    return null;
  }
}

/** `?domain=` من نموذجٍ بلا JavaScript: يملأ الحقل فقط. */
export function prefillFrom(search: string): string | null {
  const d = new URLSearchParams(search).get('domain');
  return d === null ? null : cleanDomain(d);
}
