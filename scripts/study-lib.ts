/** ما يُختبر من الدراسة بلا شبكة: قراءة حال robots.txt، وسقف الإنفاق، ومتى نتوقّف. */

/**
 * ماذا يقول رمز الاستجابة عن robots.txt.
 *
 * 404 و410: لا ملفّ، فلا منع. أمّا 403 و500 وغيرها فلم نقرأ شيئاً: عدُّها «مسموحاً»
 * يضع في الدراسة رقماً لم نقسه (القاعدة 6).
 */
export function robotsReading(status: number, body: string): { readable: true; text: string | null } | { readable: false } {
  if (status === 200) return { readable: true, text: body };
  if (status === 404 || status === 410) return { readable: true, text: null };
  return { readable: false };
}

/** أيتّسع السقف لنداءٍ آخر؟ يُحجز أغلى نداءٍ رأيناه، فلا يُتجاوز السقف بنداءٍ واحد. */
export function affordable(spentMicros: number, priciestMicros: number, maxUsd: number): boolean {
  return spentMicros + priciestMicros <= maxUsd * 1e6;
}

/** محرّكٌ فشل هذا العدد متتالياً معطّل: نتوقّف قبل أن ندفع لنتائج ناقصة. */
export const MAX_FAILURES_IN_A_ROW = 3;

export class FailureStreak {
  private readonly streak = new Map<string, number>();
  /** يُرجع `true` حين يجب التوقّف. */
  record(engine: string, ok: boolean): boolean {
    const n = ok ? 0 : (this.streak.get(engine) ?? 0) + 1;
    this.streak.set(engine, n);
    return n >= MAX_FAILURES_IN_A_ROW;
  }
}

/** `--engines chatgpt` أو `chatgpt,ai_mode`. اسمٌ مجهول خطأ لا صمت. */
export function parseEngines<T extends string>(raw: string | undefined, all: readonly T[]): T[] {
  if (raw === undefined) return [...all];
  const names = raw.split(',').map((s) => s.trim()).filter((s) => s !== '');
  const unknown = names.filter((n) => !(all as readonly string[]).includes(n));
  if (names.length === 0 || unknown.length > 0) throw new Error(`محرّك غير معروف: ${unknown.join('، ') || '(فارغ)'}`);
  return all.filter((e) => names.includes(e));
}
