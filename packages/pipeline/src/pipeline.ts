/**
 * خط الأنابيب — يربط المحرّكات في فحص واحد.
 *
 * كل ما يلامس العالم الخارجي يُحقن عبر `PipelineDeps`. لا شبكة ولا ساعة
 * ولا مولّد معرّفات داخل هذا الملف، فالفحص كاملاً يُختبر بمزوّدين وهميين.
 *
 * مبدأ حاكم: فشل جزء لا يُسقط الكل. محرك لا يجيب، أو توصيف يفشل، أو فحص
 * أمني متعذّر — كلها تُسجَّل ويكمل الفحص بما توفّر. تقرير ناقص أنفع من
 * لا تقرير.
 */

import type {
  BuyingQuestion,
  Engine,
  EngineAnswer,
  FetchResult,
  ScanKind,
  ScanResult,
  SecurityFinding,
} from '@wakeelcheck/core';
import type { LlmProvider } from '@wakeelcheck/llm';
import { AGENT_RULES, runReadiness, parseRobots, parseUcp, type PageSnapshot, type ScanContext } from '@wakeelcheck/readiness';
import { evaluateSecurity, type SecurityInput } from '@wakeelcheck/security';
import {
  buildProfile,
  detectStoreMention,
  extractCompetitors,
  generateQuestions,
  regionalLocale,
  summarize,
  summarizeByEngine,
} from '@wakeelcheck/visibility';

/** ما يُجمع من الشبكة للفحص الأمني — يُحقن جاهزاً. */
export type SecurityCollected = Omit<SecurityInput, 'domain' | 'now' | 'headers' | 'https' | 'html'>;

export interface EngineReply {
  text: string;
  citedUrls: string[];
  costMicros: number;
}

/** انقطاعٌ في الشبكة قبل أيّ ردّ — لا رفضٌ من المزوّد. */
export function isTransient(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return err.name === 'TypeError' && /fetch failed|network|ECONNRESET|socket/i.test(err.message);
}

export interface PipelineDeps {
  fetchPage(url: string): Promise<FetchResult>;
  /** يُرجع null حين لا يوجد الملف — robots.txt و llms.txt و sitemap.xml. */
  fetchText(url: string): Promise<string | null>;
  askEngine(engine: Engine, question: string, locale: string): Promise<EngineReply>;
  /**
   * هل تملك البيئة هذا المحرّك؟ محرّكٌ بلا مفتاح لا يُخطَّط له أصلاً: لا يُسأل،
   * ولا يظهر في التقرير عموداً «لم يُقَس» لمحرّكٍ لا نبيعه. غيابُها: الكلّ متاح.
   */
  hasEngine?(engine: Engine): boolean;
  collectSecurity(domain: string): Promise<SecurityCollected>;
  llm: LlmProvider;
  now(): Date;
  newId(): string;
}

/** ما يفعله كل نوع فحص — هذا ما يفصل المجاني عن المدفوع. */
export interface ScanPlan {
  questions: number;
  engines: Engine[];
  /** نداءاتٌ في الطريق معاً على المزوّد الواحد. */
  perEngine: number;
  productPages: number;
  security: boolean;
  readiness: boolean;
}

export const PLANS: Record<ScanKind, ScanPlan> = {
  // المجاني: تشخيصٌ كامل — عشرون قاعدة وفحصٌ أمني وسؤالان على محرّك واحد.
  // التشخيص هو ما يُري التاجر أن المشكلة حقيقية؛ والمُباع هو المتابعة:
  // ما الذي تغيّر الأسبوع الماضي. إخفاء التشخيص يُخفي الدليل لا يبيعه.
  // وسؤالاه معاً: ChatGPT مع البحث قرابة دقيقة، فالثاني بعد الأوّل لا يبقى
  // له وقت. نداءان على حسابٍ واحد بعيدان عن حدّ المعدّل.
  // وGoogle AI Mode معه: أرخص باثنتي عشرة مرّة، و«ChatGPT + Google» هو العرض.
  // أثبته ردٌّ حيّ من DataForSEO (الكويت، العربية) قبل أن يُدرج — القاعدة 06.
  quick: { questions: 2, engines: ['chatgpt', 'ai_mode'], perEngine: 2, productPages: 2, security: true, readiness: true },
  full: {
    questions: 10,
    engines: ['chatgpt', 'ai_overviews', 'ai_mode', 'perplexity'],
    perEngine: 1,
    productPages: 5,
    security: true,
    readiness: true,
  },
  // المتابعة: أسئلتها ثابتة تُمرَّر كلّ أسبوع، وهذا العدد لا يُستعمل إلا مرّةً
  // واحدة — حين لا يكون للمتجر تقريرٌ سابق تُؤخذ أسئلته منه. ثلاثةٌ لا عشرة،
  // ومعاً: ثلاث دقائق بالتسلسل لا تدخل مهلة الدالة. والأسئلة الثلاثة نفسها
  // كلّ أسبوع أصدق من عشرةٍ تتبدّل.
  monitor: {
    questions: 3,
    engines: ['chatgpt', 'ai_overviews', 'ai_mode', 'perplexity'],
    perEngine: 3,
    productPages: 5,
    security: true,
    readiness: true,
  },
};

export interface ScanRequest {
  url: string;
  kind: ScanKind;
  /**
   * سقفٌ زمنيّ للفحص بالمللي ثانية. غيابُه يعني بلا سقف.
   *
   * من يستدعي الفحص وحده يعرف مهلتَه: مسارُ الويب له سقفُ المنصّة، والعامل
   * له سقفٌ أوسع. فيُمرَّر ولا يُفترض.
   *
   * وأثرُه أن نتوقّف عن **بدء** نداءٍ جديد بعد انقضاء السقف، لا أن نقطع
   * نداءً جارياً: النداء الجاري دُفع ثمنُه، وقطعُه يُضيّع المال والإجابة
   * معاً. فقد يتجاوز الفحص السقفَ بمقدار أطولِ نداءٍ واحدٍ في الطريق.
   *
   * وما لم يُسأل يبقى **غير مقيس** لا غائباً: عمودٌ لم تعد منه إجابة
   * يُعرض `not_measured` — القاعدة 06.
   */
  budgetMs?: number;
  /**
   * أسئلةٌ ثابتة تُسأل بدل توليد غيرها.
   *
   * التوليد متنوّعٌ عمداً (`temperature: 0.7`) — مفيدٌ لفحصٍ واحد، ومُفسدٌ
   * للمتابعة: إجابتا أسبوعين على سؤالين مختلفين لا تُقارَنان، و«اختفيتَ من
   * ChatGPT» قد تعني فقط أنه سُئل غير ما سُئل. فالمتابعة تحفظ أسئلتها عند
   * التسجيل وتمرّرها كلّ أسبوع، بمعرّفاتها.
   */
  questions?: readonly BuyingQuestion[];
}

export interface ScanOutcome {
  result: ScanResult;
  costMicros: number;
  /** أخطاء غير قاتلة — للرصد، لا تُعرض للتاجر. */
  warnings: string[];
}

function toSnapshot(fetched: FetchResult): PageSnapshot {
  return {
    url: fetched.finalUrl,
    status: fetched.status,
    headers: fetched.headers,
    html: fetched.body,
  };
}

function emptyResult(id: string, kind: ScanKind): ScanResult {
  return {
    id,
    kind,
    status: 'running',
    profile: null,
    questions: [],
    answers: [],
    security: [],
    rules: [],
    shareOfVoice: { store: 0, top: null, total: 0, byEngine: [] },
  };
}

export async function runScan(req: ScanRequest, deps: PipelineDeps): Promise<ScanOutcome> {
  const plan = PLANS[req.kind];
  const engines = plan.engines.filter((engine) => deps.hasEngine?.(engine) ?? true);
  const id = deps.newId();
  const warnings: string[] = [];
  let costMicros = 0;

  // الساعة محقونة كغيرها. القياس من أول سطر: السقف يشمل الفحص كلّه لا
  // مرحلةَ المحرّكات وحدها.
  const startedAt = deps.now().getTime();
  const budgetMs = req.budgetMs ?? null;
  const outOfTime = (): boolean =>
    budgetMs !== null && deps.now().getTime() - startedAt >= budgetMs;

  const note = (step: string, err: unknown): void => {
    warnings.push(`${step}: ${err instanceof Error ? err.message : String(err)}`);
  };

  // ── 1. الصفحة الرئيسية — الفشل هنا وحده قاتل ────────────────
  let home: FetchResult;
  try {
    home = await deps.fetchPage(req.url);
  } catch (err) {
    return {
      result: {
        ...emptyResult(id, req.kind),
        status: 'failed',
        error: err instanceof Error ? err.message : 'could not reach the store',
      },
      costMicros: 0,
      warnings,
    };
  }

  const domain = new URL(home.finalUrl).hostname.replace(/^www\./, '');
  const base = `https://${domain}`;

  // ── 2. الملفات المقروءة آلياً ───────────────────────────────
  // ملف UCP لجاهزية الوكلاء وحدها، ولا يُجلب إلا حين تُحسب الجاهزية.
  const [robotsTxt, llmsTxt, sitemapXml, ucpText] = await Promise.all([
    deps.fetchText(`${base}/robots.txt`).catch(() => null),
    deps.fetchText(`${base}/llms.txt`).catch(() => null),
    deps.fetchText(`${base}/sitemap.xml`).catch(() => null),
    plan.readiness ? deps.fetchText(`${base}/.well-known/ucp`).catch(() => null) : Promise.resolve(null),
  ]);

  // ── 3. التوصيف ──────────────────────────────────────────────
  const { profile, brandName, costMicros: profileCost } = await buildProfile(
    home.body,
    domain,
    home.finalUrl,
    sitemapXml,
    deps.llm,
    plan.productPages
  );
  costMicros += profileCost;

  // ── 4. صفحات المنتجات ───────────────────────────────────────
  const products: PageSnapshot[] = [];
  for (const url of profile.productUrls) {
    try {
      products.push(toSnapshot(await deps.fetchPage(url)));
    } catch (err) {
      note(`product ${url}`, err);
    }
  }

  // ── 5. الجاهزية ─────────────────────────────────────────────
  const readinessCtx: ScanContext = {
    domain,
    home: toSnapshot(home),
    products,
    robots: parseRobots(robotsTxt),
    llmsTxt,
    sitemapFound: sitemapXml !== null,
    ucp: parseUcp(ucpText),
  };
  const rules = plan.readiness ? runReadiness(readinessCtx).results : [];
  // نتيجة منفصلة: قواعد الوكلاء لا تدخل `rules` فلا تتحرّك نتيجة المتابعة.
  const agentReport = plan.readiness ? runReadiness(readinessCtx, AGENT_RULES) : null;

  // ── 6. الأسئلة ──────────────────────────────────────────────
  let questions: BuyingQuestion[] = [];
  if (req.questions !== undefined && req.questions.length > 0) {
    // ثابتة: لا نداء نموذج، ولا كلفة، والمعرّفات كما حُفظت.
    questions = req.questions.map((q) => ({ ...q }));
  } else {
    try {
      const generated = await generateQuestions(profile, plan.questions, deps.llm);
      questions = generated.questions;
      costMicros += generated.costMicros;
    } catch (err) {
      note('questions', err);
    }
  }

  // ── 7. سؤال المحرّكات ───────────────────────────────────────
  //
  // مسارٌ لكلّ محرّك، والمسارات تجري معاً. وداخل المسار `plan.perEngine`
  // نداءً في الطريق على الأكثر — واحدٌ في الكامل، والأسئلة القليلة معاً.
  //
  // كان الترتيب متسلسلاً تماماً — عشرةُ أسئلة × أربعةُ محرّكات = أربعون نداءً
  // واحداً وراء الآخر، ومعها أربعون نداءَ استخراج. ثمانون رحلةَ شبكة في طلبٍ
  // واحد، وهو ما يجعل الفحص الكامل مستحيلاً داخل أي مهلة معقولة.
  //
  // ولمَ لا نطلق الأربعين معاً؟ لأنّ لكلّ محرّك مزوّداً واحداً: أربعون نداءً
  // متزامناً تعني أربعين على نفس الحساب، وهو ما يستدعي حدَّ المعدّل ويحرق
  // الميزانية دفعةً. فالتقسيم بالمحرّك يُبقي نداءً واحداً في الطريق لكلّ
  // مزوّد — يقسم الزمن على عدد المحرّكات ولا يضاعف الضغط على أحدها.
  //
  // والترتيب النهائي يُعاد فرزُه: تمامُ النداءات لا يأتي مرتَّباً، ونتيجةُ
  // الفحص يجب ألّا تتغيّر بتغيّر سرعة الشبكة.

  interface Slot {
    qi: number;
    ei: number;
    answer: EngineAnswer;
  }

  const slots: Slot[] = [];
  const engineWarnings: { qi: number; ei: number; step: string; err: unknown }[] = [];

  await Promise.all(
    engines.map(async (engine, ei) => {
      // عمّالٌ يتقاسمون أسئلة المحرّك بالدور: كلٌّ يأخذ التالي حين يفرغ.
      let next = 0;

      const worker = async (): Promise<void> => {
        for (;;) {
          const qi = next++;
          const question = questions[qi];
          if (question === undefined) return;

          // لا نبدأ نداءً لن يُسلَّم. ما بقي من أسئلة هذا المحرّك يبقى غير
          // مقيس، ويُصرَّح به مرّةً — ولا يُعرض غياباً.
          if (outOfTime()) {
            const left = questions.length - qi;
            next = questions.length;
            engineWarnings.push({
              qi,
              ei,
              step: `${engine}/budget`,
              err: new Error(`توقّف عند السقف الزمني — ${left} سؤالاً لم يُسأل`),
            });
            return;
          }

          try {
            const locale = regionalLocale(profile.locale, profile.country);
            const reply = await deps.askEngine(engine, question.text, locale).catch((err: unknown) => {
              // انقطاعُ شبكةٍ عابر («fetch failed») يُعاد مرّةً واحدة إن بقي وقت.
              // 14 ديسمبر 2026: سؤالٌ من اثنين ضاع به، والثاني نجح بعده بثوانٍ.
              // خطأ HTTP أو جوابٌ فارغ لا يُعاد: إعادته تدفع ولا تغيّر شيئاً.
              if (!isTransient(err) || outOfTime()) throw err;
              return deps.askEngine(engine, question.text, locale);
            });
            costMicros += reply.costMicros;

            const extracted = await extractCompetitors(
              reply.text,
              profile,
              deps.llm,
              brandName ?? undefined
            );
            costMicros += extracted.costMicros;

            slots.push({
              qi,
              ei,
              answer: {
                questionId: question.id,
                engine,
                // حرفياً كما خرج — القاعدة الملزمة رقم 05.
                answerText: reply.text,
                citedUrls: reply.citedUrls,
                storeMentioned: detectStoreMention(reply.text, profile, brandName ?? undefined),
                competitors: extracted.competitors,
                capturedAt: deps.now().toISOString(),
                costMicros: reply.costMicros + extracted.costMicros,
              },
            });
          } catch (err) {
            // فشلُ نداءٍ واحد لا يُسقط مسارَه ولا بقيّةَ المسارات.
            engineWarnings.push({ qi, ei, step: `${engine}/${question.id}`, err });
          }
        }
      };

      const lanes = Math.max(1, Math.min(plan.perEngine, questions.length));
      await Promise.all(Array.from({ length: lanes }, () => worker()));
    })
  );

  const byAskOrder = (a: { qi: number; ei: number }, b: { qi: number; ei: number }): number =>
    a.qi - b.qi || a.ei - b.ei;

  const answers: EngineAnswer[] = slots.sort(byAskOrder).map((s) => s.answer);
  for (const w of engineWarnings.sort(byAskOrder)) note(w.step, w.err);

  // ── 8. الأمان ───────────────────────────────────────────────
  let security: SecurityFinding[] = [];
  if (plan.security) {
    try {
      const collected = await deps.collectSecurity(domain);
      security = evaluateSecurity({
        ...collected,
        domain,
        now: deps.now(),
        headers: home.headers,
        https: home.finalUrl.startsWith('https://'),
        html: home.body,
      });
    } catch (err) {
      note('security', err);
    }
  }

  // ── 9. التجميع ──────────────────────────────────────────────
  const summary = summarize(answers);
  const top = summary.ranked[0];

  return {
    result: {
      id,
      kind: req.kind,
      status: 'done',
      profile,
      questions,
      answers,
      security,
      rules,
      ...(agentReport !== null ? { agent: { score: agentReport.score, rules: agentReport.results } } : {}),
      shareOfVoice: {
        store: summary.storeMentions,
        top: top === undefined ? null : { name: top.name, domain: top.domain, position: 1 },
        total: summary.total,
        // المحرّكات المطلوبة لا العائدة: العمود يبقى في مكانه حتى حين
        // لا يعود منه شيء، ويحمل حينها «لم يُقَس» لا «لم يُذكر».
        byEngine: summarizeByEngine(answers, engines),
      },
      ...(warnings.length > 0 ? { warnings: [...warnings] } : {}),
    },
    costMicros,
    warnings,
  };
}
