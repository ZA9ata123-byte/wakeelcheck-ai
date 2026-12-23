/**
 * سؤالٌ واحد على محرّكٍ واحد — للأنظمة الداخلية (n8n، 23 ديسمبر 2026).
 *
 * `runScan` يفحص متجراً كاملاً بعدّة أسئلة. هنا سؤالٌ محدّد وجوابه الفعليّ
 * ليراجعه إنسان، بلا جاهزية ولا أمان ولا صفحات منتجات: أرخص وأسرع.
 *
 * الأدقّ هنا هو الشكّ: `mentioned` تكون `null` حين لا نستطيع الجزم. رسالةٌ إلى
 * متجر تقول «ChatGPT لا يذكرك» وهو مذكور تُفقدنا ثقته من أوّل سطر.
 */

import type { BuyingQuestion, Engine, FetchResult, StoreProfile } from '@wakeelcheck/core';
import {
  buildProfile,
  containsTerm,
  detectStoreMention,
  extractCompetitors,
  generateQuestions,
  normalizeArabic,
  storeAliases,
} from '@wakeelcheck/visibility';
import { isTransient, type PipelineDeps } from './pipeline.ts';

export interface SingleRequest {
  domain: string;
  engine: Engine;
  /** ISO، مثل `US`. */
  market: string;
  /** اسم البلد كما في `StoreProfile.country`، ليُكتب السؤال لسوقه. */
  country: string | null;
  language: 'en' | 'ar';
  question?: string;
}

export type SingleFailure = 'store_unreachable' | 'question_unavailable' | 'question_names_store' | 'no_answer' | 'quota_reserved' | 'engine_unavailable';

export type SingleOutcome =
  | { ok: true; question: string; answer: string; sources: string[]; mentioned: boolean | null; competitor: string | null; askedAt: Date; costMicros: number }
  | { ok: false; code: SingleFailure; retryable: boolean; costMicros: number };

export type SingleDeps = Pick<PipelineDeps, 'fetchPage' | 'askEngine' | 'llm' | 'now'>;

const squash = (s: string): string => normalizeArabic(s).replace(/[^\p{L}\p{N}]/gu, '');

/** مذكورٌ أم غائب، أو `null` حين لا يُجزم. */
export function mentionVerdict(answer: string, question: string, profile: StoreProfile, brandName: string | null): boolean | null {
  const asked = normalizeArabic(question);
  if (detectStoreMention(answer, profile, brandName ?? undefined)) {
    // اسمٌ هو نفسه من كلمات السؤال («Decaf») يظهر في كلّ جواب: ليس دليلاً.
    const text = normalizeArabic(answer);
    const hits = storeAliases(profile, brandName ?? undefined).filter((a) => containsTerm(text, a));
    return hits.every((a) => containsTerm(asked, a)) ? null : true;
  }
  // لا نعرف اسم المتجر كما يُكتب: غياب نطاقه وحده لا يكفي.
  if (brandName === null) return null;
  // كُتب متّصلاً أو مفصولاً: «maplearc» و«Maple Arc».
  const label = squash(profile.domain.split('.')[0] ?? '');
  const flat = squash(answer);
  return [label, squash(brandName)].some((n) => n.length >= 4 && flat.includes(n)) ? null : false;
}

export async function askSingle(req: SingleRequest, deps: SingleDeps): Promise<SingleOutcome> {
  let costMicros = 0;
  const fail = (code: SingleFailure, retryable: boolean): SingleOutcome => ({ ok: false, code, retryable, costMicros });

  let home: FetchResult | null = null;
  try {
    const page = await deps.fetchPage(`https://${req.domain}`);
    home = page.status < 400 ? page : null;
  } catch {
    home = null;
  }
  // موقعٌ لا يُقرأ يكفيه سؤالٌ مكتوب؛ ولا نخترع له سؤالاً عن فئةٍ لم نرها.
  if (home === null && req.question === undefined) return fail('store_unreachable', true);

  let profile: StoreProfile = {
    domain: req.domain,
    platform: 'custom',
    category: '',
    city: null,
    country: req.country,
    locale: `${req.language}-${req.market}`,
    currency: null,
    productUrls: [],
  };
  let brandName: string | null = null;
  if (home !== null) {
    try {
      const built = await buildProfile(home.body, req.domain, home.finalUrl, null, deps.llm, 0);
      costMicros += built.costMicros;
      brandName = built.brandName;
      // السوق واللغة من الطلب لا من الموقع.
      profile = { ...built.profile, domain: req.domain, city: null, country: req.country, locale: profile.locale };
    } catch {
      if (req.question === undefined) return fail('question_unavailable', true);
    }
  }

  const namesStore = (text: string): boolean => detectStoreMention(text, profile, brandName ?? undefined);

  let question = req.question;
  if (question === undefined) {
    let generated: BuyingQuestion[] = [];
    try {
      const out = await generateQuestions(profile, 3, deps.llm);
      costMicros += out.costMicros;
      generated = out.questions;
    } catch {
      return fail('question_unavailable', true);
    }
    question = generated.map((q) => q.text).find((text) => !namesStore(text));
    if (question === undefined) return fail('question_unavailable', true);
  } else if (brandName !== null && containsTerm(normalizeArabic(question), normalizeArabic(brandName)) && normalizeArabic(brandName).length >= 4) {
    // سؤالٌ فيه اسم المتجر يجيب عن نفسه.
    return fail('question_names_store', false);
  }

  const locale = profile.locale;
  let reply: Awaited<ReturnType<PipelineDeps['askEngine']>>;
  try {
    const text = question;
    reply = await deps.askEngine(req.engine, text, locale).catch((err: unknown) => {
      if (!isTransient(err)) throw err;
      return deps.askEngine(req.engine, text, locale);
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (/no answer on this surface|empty answer/.test(message)) return fail('no_answer', true);
    if (/monthly reserve/.test(message)) return fail('quota_reserved', false);
    // رصيدٌ نفد أو مفتاحٌ رُفض لا تُصلحه إعادة المحاولة.
    return fail('engine_unavailable', !/HTTP (401|402|403)\b/.test(message));
  }
  const askedAt = deps.now();
  costMicros += reply.costMicros;
  if (reply.text.trim() === '') return fail('no_answer', true);

  let competitor: string | null = null;
  try {
    const found = await extractCompetitors(reply.text, profile, deps.llm, brandName ?? undefined);
    costMicros += found.costMicros;
    // متجرٌ أوّلاً، ثم سوق (أمازون). علامةٌ مصنّعة ليست منافساً للمتجر.
    const pick = found.competitors.find((c) => (c.kind ?? 'store') === 'store') ?? found.competitors.find((c) => c.kind === 'marketplace');
    competitor = pick?.name ?? null;
  } catch {
    // الجواب دُفع ثمنه وهو المطلوب: يُسلَّم بلا منافس، ولا يُخمَّن.
  }

  return { ok: true, question, answer: reply.text, sources: reply.citedUrls, mentioned: mentionVerdict(reply.text, question, profile, brandName), competitor, askedAt, costMicros };
}
