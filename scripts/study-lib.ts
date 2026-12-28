/** ما يُختبر من الدراسة بلا شبكة: ما يحمي الرقم، وما يحمي الميزانية. */

import type { CompetitorMention, StoreProfile } from '../packages/core/src/index.ts';
import { brandGroups, containsTerm, detectStoreMention, mentionKind, normalizeArabic } from '../packages/visibility/src/index.ts';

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

// ── الأسماء ──────────────────────────────────────────────────

/** «كلارا / Clara» والكتابات الأخرى — بلا تكرار. */
export function namesOf(storeName: string, aliases = ''): string[] {
  return [...new Set([...storeName.split('/'), ...aliases.split('|')].map((n) => n.trim()).filter((n) => n !== ''))];
}

export interface StoreIdentity {
  profile: StoreProfile;
  names: readonly string[];
  /** اسمٌ هو كلمةٌ عادية («مسك»، «ريف»، «Three»): لا يُعدّ ذكراً إلّا ومعه نطاق المتجر. */
  ambiguous: boolean;
}

export type Mention = 'yes' | 'no' | 'review';

/**
 * `review`: وردت الكلمة ولم يرد النطاق، واسم المتجر كلمةٌ عادية. لا يُحسب ذكراً
 * حتى يقرأه إنسان — رقمٌ مضخَّم بكلمة «مسك» في جوابٍ عن العطور كذبٌ.
 */
export function mentionOf(text: string, citedUrls: readonly string[], store: StoreIdentity): Mention {
  const { profile, names, ambiguous } = store;
  if (containsTerm(normalizeArabic(text), normalizeArabic(profile.domain)) || citesDomain(citedUrls, profile.domain)) return 'yes';
  const named = names.length === 0 ? detectStoreMention(text, profile) : names.some((n) => detectStoreMention(text, profile, n));
  return !named ? 'no' : ambiguous ? 'review' : 'yes';
}

/** النطاق نفسه أو فرعه: `notlaure.sa` ليس `laure.sa`. */
export function citesDomain(urls: readonly string[], domain: string): boolean {
  return urls.some((u) => {
    try {
      const host = new URL(u).hostname.toLowerCase();
      return host === domain || host.endsWith(`.${domain}`);
    } catch {
      return false;
    }
  });
}

// ── المنافسون ────────────────────────────────────────────────

/** المتجر بكتابته الأخرى ليس منافساً لنفسه («فارمازون» لـPharmazone). */
export function withoutSelf(competitors: readonly CompetitorMention[], store: StoreIdentity): CompetitorMention[] {
  const own = store.names.map(normalizeArabic).filter((n) => n.length >= 3);
  return competitors.filter((c) => {
    const name = normalizeArabic(c.name);
    return !own.some((o) => name === o || (!store.ambiguous && containsTerm(name, o)));
  });
}

/** أكثر المتاجر ذكراً: بلا ماركاتٍ كـDior، والعلامة بكتابتيها واحدة، ومرّةً لكلّ جواب. */
export function rankRivals(answers: readonly (readonly CompetitorMention[])[], top = 15): [string, number][] {
  const sellers = answers.map((a) => a.filter((c) => mentionKind(c) !== 'brand').map((c) => c.name.trim()));
  const brand = brandGroups(sellers.flat());
  const counts = new Map<string, [string, number]>();
  for (const names of sellers) {
    const seen = new Set<string>();
    for (const name of names) {
      const key = brand(name);
      if (seen.has(key)) continue;
      seen.add(key);
      const row = counts.get(key);
      if (row === undefined) counts.set(key, [name, 1]);
      else row[1] += 1;
    }
  }
  return [...counts.values()].sort((a, b) => b[1] - a[1]).slice(0, top);
}

// ── العيّنة ──────────────────────────────────────────────────

/** عيّنةٌ منتظمة: مرتّبة بالحجم فالمنصّة فالبلد، ثم كلّ ك-اسم. ثابتةٌ كلّ مرّة، ولا يختارها أحد. */
export function systematicSample<T extends Record<string, string>>(stores: readonly T[], n: number): T[] {
  if (n >= stores.length) return [...stores];
  const key = (s: T) => [s['size_tier'], s['platform'], s['country'], s['id']].join('\u0000');
  const sorted = [...stores].sort((a, b) => (key(a) < key(b) ? -1 : 1));
  return Array.from({ length: n }, (_, i) => sorted[Math.floor(((i + 0.5) * sorted.length) / n)] as T).sort((a, b) => ((a['id'] ?? '') < (b['id'] ?? '') ? -1 : 1));
}

// ── الاستئناف ────────────────────────────────────────────────

/** مفتاح الجواب الواحد: لا يُسأل السؤال نفسه في المرّة نفسها مرّتين. */
export const answerKey = (a: { round: number; storeId: string; questionId: string; engine: string }): string =>
  [a.round, a.storeId, a.questionId, a.engine].join('|');
