/**
 * النشرة الأسبوعية — ما يقرؤه التاجر من `diffScans`.
 *
 * هذه الجملة هي ما يُشترى شهرياً، فكلّ كلمةٍ فيها ادّعاء:
 *
 * - **«اختفيتَ من ChatGPT»** لا تُقال إلا عن سؤالٍ سُئل في الأسبوعين.
 *   `diffScans` تضمن ذلك؛ والنشرة لا تضيف إليه.
 * - **«لا تغيّر»** ادّعاءٌ كذلك — ادّعاء استقرار. فلا تُقال إلا إن قورن شيء.
 *   أسبوعٌ لم يُقارَن فيه سؤال يقول ذلك صراحةً، ولا يتظاهر بالهدوء.
 * - **ما لم يُقَس يُذكر.** محرّكٌ سقط هذا الأسبوع سطرٌ في النشرة، لا صمت —
 *   وإلّا قرأ التاجر غياب الخبر خبراً.
 *
 * والترتيب ترتيب الأهمية: ما يحتاج تدخّلاً أولاً.
 */

import type { Bilingual, Digest, DigestTone, Engine } from '@wakeelcheck/core';
import type { CompetitorChange, RuleChange, ScanDiff } from './diff.ts';

const ENGINE: Record<Engine, string> = {
  chatgpt: 'ChatGPT',
  ai_overviews: 'Google AI Overviews',
  ai_mode: 'Google AI Mode',
  perplexity: 'Perplexity',
  copilot: 'Copilot',
};

/**
 * العدد ومعدوده بالعربية: واحد، اثنان، من ثلاثة إلى عشرة جمعاً، وما فوقها
 * مفرداً منصوباً. «قارنّا 1 سؤالاً» ركيكة يقرؤها التاجر فيشكّ في الباقي.
 */
export function countAr(n: number, forms: { one: string; two: string; few: string; many: string }): string {
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  if (n >= 3 && n <= 10) return `${n} ${forms.few}`;
  return `${n} ${forms.many}`;
}

const QUESTIONS_AR = { one: 'سؤالاً واحداً', two: 'سؤالين', few: 'أسئلة', many: 'سؤالاً' };
const ENGINES_AR = { one: 'محرّكٍ واحد', two: 'محرّكين', few: 'محرّكات', many: 'محرّكاً' };

const list = (names: readonly string[], and: string): string =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join('، ')} ${and} ${names[names.length - 1]}`;

const listEn = (names: readonly string[]): string =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

/** أكثر ما يُسمّى في سطرٍ واحد: الباقي عددٌ، والتقرير فيه الكلّ. */
const NAMED = 3;
/** أكثر ما يُفصَّل من القواعد، لكلّ اتجاه. */
const RULES_SHOWN = 2;

const NAMES_AR = { one: 'اسمٌ آخر', two: 'اسمان آخران', few: 'أسماء أخرى', many: 'اسماً آخر' };

export function weeklyDigest(diff: ScanDiff, domain: string): Digest {
  const lost = diff.engines.filter((e) => e.direction === 'lost').map((e) => ENGINE[e.engine]);
  const gained = diff.engines.filter((e) => e.direction === 'gained').map((e) => ENGINE[e.engine]);
  // ما قِيس الأسبوع الماضي ولم يُقَس هذا الأسبوع — يُذكر ولا يُفسَّر.
  const dark = diff.engines
    .filter((e) => e.before !== 'not_measured' && e.after === 'not_measured')
    .map((e) => ENGINE[e.engine]);

  const appeared = diff.competitors.filter((c) => c.change === 'appeared');
  const vanished = diff.competitors.filter((c) => c.change === 'disappeared');
  const regressed = diff.rules.filter((r) => r.change === 'regressed');
  const fixed = diff.rules.filter((r) => r.change === 'fixed');

  const lines: Bilingual[] = [];

  if (lost.length > 0) {
    lines.push({
      ar: `اختفيتَ من إجابات ${list(lost, 'و')}.`,
      en: `You dropped out of ${listEn(lost)}'s answers.`,
    });
  }
  // سطرٌ لكلّ اسم أخرج نشرةً من عشرين سطراً (21 ديسمبر 2026) لا يقرؤها أحد.
  const [first] = appeared;
  if (appeared.length === 1 && first !== undefined) {
    lines.push({
      ar: `ظهر «${first.name}» في إجابات ${countAr(first.after, ENGINES_AR)} لم يكن فيها.`,
      en: `“${first.name}” now appears in ${first.after === 1 ? 'one engine' : `${first.after} engines`} it was absent from.`,
    });
  } else if (appeared.length > 1) {
    const { ar, en } = named(appeared);
    lines.push({ ar: `أسماء جديدة في الإجابات: ${ar}.`, en: `New names in the answers: ${en}.` });
  }
  pushRules(lines, regressed, { ar: 'انكسر', en: 'Broke' });
  if (gained.length > 0) {
    lines.push({
      ar: `ظهرتَ في إجابات ${list(gained, 'و')}.`,
      en: `You now appear in ${listEn(gained)}'s answers.`,
    });
  }
  pushRules(lines, fixed, { ar: 'أُصلح', en: 'Fixed' });
  if (vanished.length > 0) {
    const { ar, en } = named(vanished);
    lines.push(
      vanished.length === 1
        ? { ar: `غاب ${ar} عن الإجابات.`, en: `${en} is gone from the answers.` }
        : { ar: `غابت عن الإجابات: ${ar}.`, en: `Gone from the answers: ${en}.` }
    );
  }
  // قواعد أُضيفت أو حُذفت بين القياسين تغيّر النسبة بلا أن يتغيّر الموقع.
  if (diff.sameRules && diff.scoreAfter !== diff.scoreBefore && (regressed.length > 0 || fixed.length > 0)) {
    lines.push({
      ar: `جاهزيّة موقعك: ${diff.scoreBefore}% ← ${diff.scoreAfter}%.`,
      en: `Site readiness: ${diff.scoreBefore}% → ${diff.scoreAfter}%.`,
    });
  }
  if (dark.length > 0) {
    lines.push({
      ar: `لم يُقَس هذه المرّة: ${list(dark, 'و')} — عطلٌ عندنا لا غيابٌ عندك.`,
      en: `Not measured this time: ${listEn(dark)} — an outage on our side, not an absence on yours.`,
    });
  }

  const bad = lost.length + appeared.length + regressed.length;
  const good = gained.length + fixed.length + vanished.length;

  const tone: DigestTone =
    bad > 0 ? 'alert' : good > 0 ? 'good' : diff.comparedQuestions > 0 ? 'quiet' : 'incomparable';

  const headline: Bilingual =
    tone === 'alert'
      ? lost.length > 0
        ? { ar: `${domain} اختفى من ${list(lost, 'و')} في آخر قياس`, en: `${domain} dropped out of ${listEn(lost)} in the latest measurement` }
        : { ar: `تغيّرٌ يستحقّ نظرك في ${domain}`, en: `A change at ${domain} worth your attention` }
      : tone === 'good'
        ? { ar: `أخبارٌ طيّبة عن ${domain}`, en: `Good news for ${domain}` }
        : tone === 'quiet'
          ? { ar: `لا تغيّر في ${domain} منذ القياس السابق`, en: `No change at ${domain} since the last measurement` }
          : { ar: `لم نستطع مقارنة ${domain} هذه المرّة`, en: `We could not compare ${domain} this time` };

  const engines = diff.comparableEngines.length;
  const basis: Bilingual =
    diff.comparedQuestions === 0
      ? {
          ar: 'لم يُسأل سؤالٌ مشترك في القياسين، فلم يُقارَن ظهورك. جاهزية الموقع وحدها قورنت.',
          en: 'No question was asked in both measurements, so your visibility was not compared. Only site readiness was.',
        }
      : {
          ar: `قارنّا ${countAr(diff.comparedQuestions, QUESTIONS_AR)} على ${countAr(engines, ENGINES_AR)} — السؤال نفسه في القياسين.`,
          en: `We compared ${diff.comparedQuestions} question${diff.comparedQuestions === 1 ? '' : 's'} across ${engines} engine${engines === 1 ? '' : 's'} — the same question both times.`,
        };

  return { tone, headline, lines, basis };
}

/** «أ»، «ب» و«ج»، و4 أسماء أخرى. */
function named(changes: readonly CompetitorChange[]): Bilingual {
  const shown = changes.slice(0, NAMED).map((c) => c.name);
  const rest = changes.length - shown.length;
  const ar = shown.map((n) => `«${n}»`).join('، ');
  const en = shown.map((n) => `“${n}”`).join(', ');
  return rest === 0 ? { ar, en } : { ar: `${ar}، و${countAr(rest, NAMES_AR)}`, en: `${en} and ${rest} more` };
}

function pushRules(lines: Bilingual[], rules: readonly RuleChange[], verb: Bilingual): void {
  for (const r of rules.slice(0, RULES_SHOWN)) {
    lines.push({ ar: `${verb.ar}: ${r.detail.ar}`, en: `${verb.en}: ${r.detail.en}` });
  }
  const rest = rules.length - RULES_SHOWN;
  if (rest > 0) lines.push({ ar: `${verb.ar} أيضاً في الموقع: ${rest}. التفاصيل في التقرير.`, en: `${verb.en} on your site too: ${rest} more. Details are in the report.` });
}

/**
 * نشرة أوّل قياس: لا ماضيَ يُقارَن به.
 *
 * لا يُقال فيها «لا تغيّر» ولا «اختفيت» — لم يكن قبلها شيء. تقول ما سيحدث.
 */
export function baselineDigest(domain: string, questions: number): Digest {
  return {
    tone: 'baseline',
    headline: {
      ar: `بدأنا متابعة ${domain}`,
      en: `We have started monitoring ${domain}`,
    },
    lines: [],
    basis: {
      ar: `هذا أوّل قياس. نعيد ${countAr(questions, QUESTIONS_AR)} نفسها كلّ 3 أيام، ونخبرك بما تغيّر.`,
      en: `This is the first measurement. We will ask the same ${questions} question${questions === 1 ? '' : 's'} every 3 days and tell you what changed.`,
    },
  };
}
