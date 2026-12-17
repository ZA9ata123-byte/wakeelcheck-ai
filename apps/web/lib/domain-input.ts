/**
 * قراءة ما يكتبه الزائر في خانة الفحص: نطاقٌ صالح، أو سببُ الرفض.
 *
 * السبب يُرسَل إلى GA مع `scan_invalid` ليُعرف ما يوقف الناس. وهو من قائمةٍ
 * مغلقة فقط — لا يخرج حرفٌ واحد مما كتبه الزائر.
 *
 * ما يُقبل وما يُرفض هو نفسه كما كان داخل Studio.tsx؛ الجديد هو السبب فقط.
 */

export type InvalidReason =
  /** خانة فارغة أو مسافات فقط. */
  | 'empty'
  /** فيه مسافة: اسم متجر بكلمات، أو رابط ومعه نص. */
  | 'spaces'
  /** رابط ببروتوكول غير http/https، مثل mailto: أو ftp:. */
  | 'protocol'
  /** لا نقطة في اسم النطاق: اسم المتجر وحده، بلا ‎.com ولا ‎.sa. */
  | 'no_dot'
  /** لم يُقرأ رابطاً أصلاً. */
  | 'unparseable';

export type DomainCheck = { ok: true; domain: string } | { ok: false; reason: InvalidReason };

export function checkDomain(input: string): DomainCheck {
  const raw = input.trim();
  if (raw === '') return { ok: false, reason: 'empty' };
  if (/\s/.test(raw)) return { ok: false, reason: 'spaces' };
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw);
  let u: URL;
  try {
    u = new URL(hasScheme ? raw : `https://${raw}`);
  } catch {
    return { ok: false, reason: 'unparseable' };
  }
  if (!['http:', 'https:'].includes(u.protocol)) return { ok: false, reason: 'protocol' };
  if (!u.hostname.includes('.')) return { ok: false, reason: 'no_dot' };
  return { ok: true, domain: u.hostname.replace(/^www\./, '') };
}

/** النطاق، أو null إن رُفض. */
export function cleanDomain(input: string): string | null {
  const c = checkDomain(input);
  return c.ok ? c.domain : null;
}
