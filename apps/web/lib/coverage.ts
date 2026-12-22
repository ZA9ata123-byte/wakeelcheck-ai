/**
 * ما لم يُقَس في فحصٍ «مكتمل».
 *
 * 15 ديسمبر 2026: فحصٌ خرج `done` وGoogle AI Mode فيه سقط بـHTTP 402 في
 * السؤالين، والتقرير لم يقل شيئاً. «لم يصل جواب» تحت السؤال صحيحة، لكن
 * التاجر لا يعرف أن جزءاً كاملاً لم يُفحص، ونحن لم نعرف أن الرصيد نفد.
 *
 * - المحرّك «لم يُقَس» حين لا جواب له إطلاقاً، وسببه عطلٌ عند المزوّد.
 *   «لا ملخّص على هذا السطح» ليس عطلاً: Google لم يعرض ملخّصاً، وهذه نتيجة.
 * - هذا يُقرأ من `warnings` المحفوظة، فيعمل على التقارير القديمة أيضاً.
 */

import type { Engine, ScanResult } from '@wakeelcheck/core';

/** «ai_mode/q1: ai_mode: HTTP 402 (SerpApi)» ← المحرّك، والرمز إن وُجد. */
const WARNING = /^([a-z_]+)\/q\d+: (.*)$/;
const STATUS = /\bHTTP (\d{3})\b/;
const NOT_A_FAULT = /no answer on this surface/;
const RESERVED = /monthly reserve/;

export interface ProviderFailure {
  engine: Engine;
  /** رمز HTTP إن كان، وإلا `null` (انقطاع شبكة، مهلة). */
  status: number | null;
  /** اسم المزوّد إن ذكره الخطأ: `SerpApi` أو `DataForSEO`. */
  provider: string | null;
  /** لم يُسأل: بقيّة بحوث الشهر محجوزة للمشتركين. قرارُنا، لا عطل. */
  reserved?: boolean;
}

export function providerFailures(result: ScanResult): ProviderFailure[] {
  const out: ProviderFailure[] = [];
  for (const w of result.warnings ?? []) {
    const m = WARNING.exec(w);
    if (m === null) continue;
    const [, engine, detail = ''] = m;
    if (NOT_A_FAULT.test(detail)) continue;
    const status = STATUS.exec(detail);
    const provider = /\((SerpApi|DataForSEO)\)/.exec(detail);
    out.push({
      engine: engine as Engine,
      status: status === null ? null : Number(status[1]),
      provider: provider?.[1] ?? null,
      ...(RESERVED.test(detail) ? { reserved: true } : {}),
    });
  }
  return out;
}

/** المحرّكات التي لم يصل منها جوابٌ واحد بسبب عطل — ما يُقال للتاجر. */
export function unmeasuredEngines(result: ScanResult): Engine[] {
  if (result.status !== 'done') return [];
  const failed = new Set(providerFailures(result).map((f) => f.engine));
  return [...failed].filter((e) => !result.answers.some((a) => a.engine === e && a.answerText.trim() !== ''));
}

/**
 * عطلٌ يحتاج تدخّلاً بشرياً: رصيد نفد (402)، مفتاح مرفوض (401/403)، سقف (429)،
 * أو عطلٌ داخليّ عند المزوّد بقي بعد الإعادة (5xx). انقطاعٌ عابر لا يستدعي أحداً.
 */
export function needsAttention(f: ProviderFailure): boolean {
  if (f.reserved === true) return true;
  if (f.status === 401 || f.status === 402 || f.status === 403 || f.status === 429) return true;
  // عطلٌ داخليّ بقي بعد إعادة المحاولة (18 ديسمبر 2026، SerpApi 503): الرئيس
  // يعرف أن زبوناً رأى جزءاً لم يُفحص — مرّة في اليوم، لا مع كلّ فحص.
  return f.status !== null && f.status >= 500 && f.status <= 504;
}

/** ما لم يُقَس كلُّه لأنه محجوز للمشتركين — لا عطل فيه، ولا تنفع إعادته اليوم. */
export function onlyReserved(result: ScanResult): boolean {
  const unmeasured = new Set(unmeasuredEngines(result));
  return unmeasured.size > 0 && providerFailures(result).filter((f) => unmeasured.has(f.engine)).every((f) => f.reserved === true);
}

/** كم بحثاً يُحجز للمشتركين من بحوث الشهر. متجران متابَعان شهراً ≈ 80. */
export function serpApiReserve(value: string | undefined): number {
  const n = Number(value?.trim() || NaN);
  return Number.isInteger(n) && n >= 0 ? n : 80;
}
