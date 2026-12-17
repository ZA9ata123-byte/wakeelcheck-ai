/**
 * تشغيل القواعد وحساب النتيجة.
 *
 * الإصلاح الثالث: النتيجة موزونة — `Σ(weight × passed) / Σweight`.
 * المحرّك القديم كان يحسب `عدد الناجحة / 64`، فتساوت قاعدة وزنها 10 مع
 * قاعدة وزنها 3، وبقيت الأوزان المحسوبة كوداً ميتاً لا يؤثر في شيء.
 */

import type { Bilingual, BusinessType, RuleResult } from '@wakeelcheck/core';
import type { Rule, ScanContext } from './context.ts';
import { ACTIVE_RULES } from './rules/index.ts';

export type Grade = 'A' | 'B' | 'C' | 'D' | 'F';

export interface ReadinessReport {
  /** 0–100، موزونة. */
  score: number;
  grade: Grade;
  results: RuleResult[];
  /** الإخفاقات مرتّبة بالأثقل وزناً أولاً — ترتيب الإصلاح. */
  failures: RuleResult[];
  weightPassed: number;
  weightTotal: number;
}

export function gradeFor(score: number): Grade {
  if (score >= 90) return 'A';
  if (score >= 75) return 'B';
  if (score >= 55) return 'C';
  if (score >= 35) return 'D';
  return 'F';
}

export function runReadiness(
  ctx: ScanContext,
  rules: readonly Rule[] = ACTIVE_RULES
): ReadinessReport {
  const results: RuleResult[] = [];
  let weightPassed = 0;
  let weightTotal = 0;

  const type: BusinessType = ctx.type ?? 'store';

  for (const rule of rules) {
    if (!rule.active) continue;
    // قاعدةٌ لغير هذا النوع لا تُقيَّم ولا تُحسب (17 ديسمبر 2026).
    if (rule.for !== undefined && !rule.for.includes(type)) continue;

    // قاعدة معطوبة يجب ألّا تُسقط الفحص كله.
    let outcome: Omit<RuleResult, 'key' | 'weight'>;
    try {
      outcome = rule.evaluate(ctx);
    } catch (err) {
      outcome = {
        passed: false,
        detail: {
          ar: 'تعذّر تقييم هذه القاعدة',
          en: 'Rule evaluation failed',
        },
        evidence: err instanceof Error ? err.message : 'unknown error',
      };
    }

    weightTotal += rule.weight;
    if (outcome.passed) weightPassed += rule.weight;

    results.push({ key: rule.key, weight: rule.weight, ...outcome, detail: forType(outcome.detail, type) });
  }

  const score = weightTotal === 0 ? 0 : Math.round((weightPassed / weightTotal) * 100);

  return {
    score,
    grade: gradeFor(score),
    results,
    failures: results.filter((r) => !r.passed).sort((a, b) => b.weight - a.weight),
    weightPassed,
    weightTotal,
  };
}

/**
 * كلام القواعد لغير المتاجر: «متجرك» ← «موقعك». النتيجة نفسها لا تتغيّر،
 * والمتجر يقرأ ما كان يقرؤه حرفاً بحرف.
 */
export function forType(detail: Bilingual, type: BusinessType): Bilingual {
  if (type === 'store') return detail;
  return {
    ar: detail.ar
      .replace(/صفحات منتجاتك/g, 'صفحاتك')
      .replace(/متجرك/g, 'موقعك')
      .replace(/هوية المتجر/g, 'هوية النشاط')
      .replace(/المتجر/g, 'الموقع'),
    en: detail.en.replace(/your store/gi, 'your site').replace(/the store/gi, 'the site'),
  };
}
