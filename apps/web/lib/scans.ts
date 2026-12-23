/**
 * تشغيل الفحص وتخزين نتيجته.
 *
 * المخزن Redis إن ضُبطت متغيّراته، والذاكرة غير ذلك (`lib/store.ts`). والفحص
 * يجري داخل الدالة نفسها عبر `after()` — قياس #9 أثبت أن الفحص السريع يدخل
 * مهلتها، فلا عامل ولا طابور قبل الإطلاق.
 *
 * ما يبقى ثابتاً هو العقد: POST يُنشئ ويعود فوراً، وGET يسأل. الواجهة لا
 * تتغيّر إن انتقل التنفيذ إلى عاملٍ يوماً.
 */

import { randomUUID } from 'node:crypto';
import type { Digest, Engine, FetchResult, ScanResult } from '@wakeelcheck/core';
import { safeFetch } from '@wakeelcheck/fetcher';
import { fakeProvider, withFallback, type LlmProvider } from '@wakeelcheck/llm';
import { isDemo, llmChain, llmKeys } from './llm-env';
import { after } from 'next/server';
import { askSingle, type PipelineDeps, type SecurityCollected } from '@wakeelcheck/pipeline';
import type { KeyValueStore } from '@wakeelcheck/limits';
import { HARD_DEADLINE_MS, SOFT_BUDGET_MS, launchScan, withHardDeadline } from './launch';
import {
  archiveFromEnv,
  monitorsFromEnv,
  readReport,
  saveResult,
  storeFromEnv,
  subscriptionsFromEnv,
  leadsFromEnv,
  onboardingFromEnv,
  sallaStoresFromEnv,
  type StoreKind,
} from './store';
import { runMonitor, type MonitorOutcome } from './monitor';
import type { InternalDeps } from './internal-scan';
import { alertOwner } from './alert';
import { mailerFromEnv } from './mailer';
import { notifyDigest, type NotifyResult } from './notify';
import type { Monitor } from '@wakeelcheck/db';
import type { StartInput, StartedScan } from './scan-post';
import {
  aiModeProvider,
  buildEngines,
  keepReserve,
  serpApiSearchesLeft,
  type EngineClient,
  type EngineEnv,
} from '@wakeelcheck/engines';
import { serpApiReserve } from './coverage';
import { collectSecurity as collectReal } from '@wakeelcheck/security';

const shared = storeFromEnv((name) => process.env[name]);

/** الحدود والكاش والإنفاق والنتائج — كلّها في مخزنٍ واحد. */
export const store: KeyValueStore = shared.store;

/** يُعلَن في `/api/health` ليرى الرئيس أيّ مخزنٍ يعمل فعلاً. */
export const storeKind: StoreKind = shared.kind;

/** التقارير الدائمة — `null` بلا قاعدة، فيبقى التقرير يومين في المخزن. */
export const archive = archiveFromEnv((name) => process.env[name]);

/** سجلّ المتابعة — `null` بلا قاعدة، فلا متابعة. */
export const monitors = monitorsFromEnv((name) => process.env[name]);
export const subscriptions = subscriptionsFromEnv((name) => process.env[name]);
export const leads = leadsFromEnv((name) => process.env[name]);
export const onboarding = onboardingFromEnv((name) => process.env[name]);
export const sallaStores = sallaStoresFromEnv((name) => process.env[name]);
export const mailer = mailerFromEnv((name) => process.env[name]);

/** النشرة إلى مشتركي النطاق — بعد قياسٍ ناجح. */
export function notifyMeasured(measured: { domain: string; reportId: string; digest: Digest }): Promise<NotifyResult> {
  return notifyDigest(measured, {
    ledger: subscriptions,
    mailer,
    site: process.env['SITE_URL']?.trim() || 'https://aitchek.online',
    copyTo: process.env['DIGEST_COPY_TO']?.trim() || null,
  });
}

/**
 * التقرير بنشرته إن كان قياس متابعة. النشرة تُلصق هنا لا تُحفظ في التقرير:
 * التقرير يُؤرشف قبل أن تُكتب، فيُقرأ بلا نشرةٍ من الأرشيف.
 */
export async function getScan(id: string): Promise<ScanResult | null> {
  const report = await readReport(store, archive, id);
  if (report === null || report.digest !== undefined || monitors === null) return report;

  // نشرةٌ تعذّرت قراءتها لا تحجب التقرير — يُعرض بلاها.
  const digest = await monitors.digestFor(id).catch(() => null);
  return digest === null ? report : { ...report, digest };
}

export function putScan(result: ScanResult): Promise<void> {
  return saveResult(store, result);
}

// ── المزوّد ──────────────────────────────────────────────────

/**
 * يبني سلسلة النماذج من البيئة.
 *
 * بلا مفاتيح نعمل بمزوّد وهمي: كل المنتج يعمل من طرف إلى طرف، والبيانات
 * واضحة أنها تجريبية. هذا ما يجعل بناء الواجهة والعامل ممكناً قبل فتح
 * أي حساب — وتشغيل الحقيقي لاحقاً تغيير قيمة في البيئة، لا تغيير كود.
 */
export function buildLlm(): { llm: LlmProvider; demo: boolean } {
  const keys = llmKeys((name) => process.env[name]);
  if (isDemo(keys)) return { llm: demoLlm(), demo: true };
  return { llm: withFallback(llmChain(keys)), demo: false };
}

const DEMO_ANSWER = (category: string, city: string | null): string => {
  const where = city === null ? '' : ` في ${city}`;
  return (
    `من أبرز الخيارات${where} متجر بيت الأناقة — تشكيلة واسعة وتوصيل خلال 24 ساعة. ` +
    `كذلك لمسة رقي معروف بجودة المنتجات وسياسة إرجاع واضحة، ` +
    `و${category} من متجر أناقتي يوفّر مقاسات متعددة وأسعاراً مفصّلة.`
  );
};

function demoLlm(): LlmProvider {
  return fakeProvider({
    scripts: [
      {
        match: /النطاق:/,
        reply: '{"category":"منتجات المتجر","city":null,"brandName":null}',
      },
      {
        match: /العدد المطلوب/,
        reply: JSON.stringify({
          questions: [
            { text: 'وش أفضل متجر في هذا المجال؟', intent: 'discovery' },
            { text: 'أرخص خيار مع توصيل سريع؟', intent: 'price' },
          ],
        }),
      },
    ],
    fallbackReply: JSON.stringify({
      competitors: [
        { name: 'بيت الأناقة', domain: null },
        { name: 'لمسة رقي', domain: null },
        { name: 'أناقتي', domain: null },
      ],
    }),
  });
}

// ── التبعيات ─────────────────────────────────────────────────

function buildDeps(llm: LlmProvider, demo: boolean, engines: EngineClient[]): PipelineDeps {
  // فحص الأسرار يحتاج سكربتات الصفحة، ويلتقطها الجالب قبل أن يُطلب الأمان.
  const lastHtml = { html: '', url: '' };

  return {
    async fetchPage(url: string): Promise<FetchResult> {
      const page = await safeFetch(url, { timeoutMs: 12_000, maxBytes: 2_000_000 });
      if (lastHtml.html === '') {
        lastHtml.html = page.body;
        lastHtml.url = page.finalUrl;
      }
      return page;
    },

    async fetchText(url: string): Promise<string | null> {
      try {
        const res = await safeFetch(url, { timeoutMs: 5_000, maxBytes: 500_000 });
        return res.status === 200 && res.body.length > 0 ? res.body : null;
      } catch {
        return null;
      }
    },

    // محرّكٌ بلا مفتاح لا يُخطَّط له: لا تحذير «not configured» ولا عمود فارغ
    // في تقرير المتابعة. في وضع العرض التجريبي كلّها متاحة.
    hasEngine(engine: Engine): boolean {
      return demo || engines.some((e) => e.engine === engine);
    },

    async askEngine(engine: Engine, question: string, locale: string) {
      const client = engines.find((e) => e.engine === engine);

      if (client === undefined) {
        if (demo) return { text: DEMO_ANSWER('المنتج', null), citedUrls: [], costMicros: 0 };
        // محرّك غير مُعدّ: نصرّح بذلك بدل اختراع إجابة — القاعدة 06.
        throw new Error(`engine ${engine} is not configured`);
      }

      return client.ask(question, locale);
    },

    async collectSecurity(domain: string): Promise<SecurityCollected> {
      // RDAP و TLS و DNS — كلها عامة ومجانية، ولا يحتاج أيّ منها مفتاحاً.
      // كل مصدر يسقط وحده، والغائب يعود فارغاً فلا يُنتج التقييم نتيجة
      // عمّا لا يعرفه.
      return collectReal(domain, lastHtml.html, lastHtml.url);
    },

    llm,
    now: () => new Date(),
    newId: () => randomUUID(),
  };
}

// ── التشغيل ──────────────────────────────────────────────────

export type { StartedScan } from './scan-post';

/**
 * محرّكات الفحوص التي لا يدفعها مشترك (الزائر، وn8n): لا تستهلك آخر بحوث
 * الشهر. المتابعة (`monitorOnce`) بلا هذا القيد.
 */
function reservedEngines(): EngineClient[] {
  const env: EngineEnv = {
    openaiApiKey: llmKeys((name) => process.env[name]).openai,
    openaiModel: process.env['OPENAI_SEARCH_MODEL']?.trim() || null,
    dataforseoLogin: process.env['DATAFORSEO_LOGIN'] ?? null,
    dataforseoPassword: process.env['DATAFORSEO_PASSWORD'] ?? null,
    perplexityApiKey: process.env['PERPLEXITY_API_KEY'] ?? null,
    serpApiKey: process.env['SERPAPI_KEY']?.trim() || null,
    aiModeSource: process.env['AI_MODE_SOURCE']?.trim().toLowerCase() || null,
  };
  const serpApiKey = env.serpApiKey ?? null;
  return serpApiKey !== null && aiModeProvider(env) === 'serpapi'
    ? keepReserve(buildEngines(env), { left: () => serpApiSearchesLeft(serpApiKey), reserve: serpApiReserve(process.env['SERPAPI_RESERVE']) })
    : buildEngines(env);
}

/**
 * يبني الفحص من البيئة ويُطلقه.
 *
 * لا ننتظره هنا: الفحص عشرات الثواني، والعقد أن POST يعود فوراً بمعرّف.
 * لكنّه لم يعد متروكاً — `settled` يُمرَّر إلى `after()` في المسار، فتبقى
 * الدالة حيّة حتى يُخزَّن ويُسجَّل إنفاقه. التسوية نفسها في `launch.ts`،
 * حيث تُختبر بلا شبكة.
 */
export function startScan(input: StartInput): StartedScan {
  const { llm, demo } = buildLlm();

  const engines = reservedEngines();

  const scanId = randomUUID();
  const deps = withHardDeadline(buildDeps(llm, demo, engines), HARD_DEADLINE_MS);

  const settled = launchScan(
    { ...input, scanId },
    {
      deps,
      demo,
      store,
      put: putScan,
      archive,
      alert: (failures, ctx) =>
        alertOwner(failures, ctx, {
          store,
          mailer,
          to: process.env['ALERT_EMAIL']?.trim() || null,
          site: process.env['SITE_URL']?.trim() || 'https://aitchek.online',
          now: () => new Date(),
        }).then(() => undefined),
    }
  );

  return { scanId, demo, settled };
}

// ── المتابعة ─────────────────────────────────────────────────

/**
 * قياسٌ واحد لمتجرٍ متابَع، بتبعيات الإنتاج.
 *
 * في الوضع التجريبي لا يجري شيء: نشرةٌ مبنيّة على إجاباتٍ نموذجية خبرٌ كاذب
 * يصل تاجراً حقيقياً. ولا يُسجَّل القياس، فيبقى المتجر أوّل المستحقّين حتى
 * تُضبط المفاتيح.
 */
export async function monitorOnce(monitor: Monitor): Promise<MonitorOutcome> {
  const { llm, demo } = buildLlm();
  if (demo || archive === null || monitors === null) {
    return { status: 'failed', domain: monitor.domain, reportId: '', error: 'monitoring needs model keys and a database' };
  }

  const engines = buildEngines({
    openaiApiKey: llmKeys((name) => process.env[name]).openai,
    openaiModel: process.env['OPENAI_SEARCH_MODEL']?.trim() || null,
    dataforseoLogin: process.env['DATAFORSEO_LOGIN'] ?? null,
    dataforseoPassword: process.env['DATAFORSEO_PASSWORD'] ?? null,
    perplexityApiKey: process.env['PERPLEXITY_API_KEY'] ?? null,
    serpApiKey: process.env['SERPAPI_KEY']?.trim() || null,
    aiModeSource: process.env['AI_MODE_SOURCE']?.trim().toLowerCase() || null,
  });

  return runMonitor(monitor, {
    registry: monitors,
    archive,
    store,
    pipeline: withHardDeadline(buildDeps(llm, demo, engines), HARD_DEADLINE_MS),
    budgetMs: SOFT_BUDGET_MS,
    now: () => new Date(),
    newId: () => randomUUID(),
  });
}

// ── الواجهة الداخلية (n8n) ───────────────────────────────────

export function internalDeps(): InternalDeps {
  const { llm, demo } = buildLlm();
  return {
    store,
    env: (name) => process.env[name],
    now: () => new Date(),
    schedule: (task) => after(task),
    ask: demo ? null : (req) => askSingle(req, withHardDeadline(buildDeps(llm, demo, reservedEngines()), HARD_DEADLINE_MS)),
  };
}
