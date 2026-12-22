/**
 * محرّكات الإجابة — من نسأل، وكيف نقرأ ردّه.
 *
 * كل محرّك يُقسم إلى محلّل خالص (مُصدَّر ومُختبَر) وغلاف شبكة رقيق.
 * أشكال الردود تتغيّر بمرور الوقت، والتحليل الدفاعي هنا يعني أن تغيّراً
 * في حقل لا يُسقط الفحص بل يُفقده إجابة واحدة.
 *
 * محرّك بلا مفتاح `available: false`، فيُتخطّى بلا محاولة اتصال ولا ادّعاء.
 */

import type { Engine } from '@wakeelcheck/core';
import { UpstreamError } from '@wakeelcheck/core';

export interface EngineReply {
  text: string;
  citedUrls: string[];
  costMicros: number;
}

export interface EngineClient {
  readonly engine: Engine;
  readonly available: boolean;
  ask(question: string, locale: string): Promise<EngineReply>;
}

/** يستخرج كل رابط ظاهر في نص — احتياطي حين لا يُرجع المزوّد استشهادات. */
export function urlsIn(text: string): string[] {
  return [...new Set(text.match(/https?:\/\/[^\s"'<>)\]]+/g) ?? [])];
}

// ── ChatGPT عبر واجهة OpenAI ────────────────────────────────

/**
 * يقرأ ردّ Responses API.
 *
 * الردّ مصفوفة عناصر مختلطة: نصّ ونداءات أدوات واستشهادات. نجمع النص
 * ونلتقط الروابط من التعليقات، ونسقط إلى استخراج الروابط من النص حين
 * لا تُرفَق استشهادات.
 */
export function parseOpenAiResponse(payload: unknown): { text: string; citedUrls: string[] } {
  const empty = { text: '', citedUrls: [] };
  if (payload === null || typeof payload !== 'object') return empty;

  const root = payload as Record<string, unknown>;

  // المسار المختصر الذي توفّره الواجهة للراحة
  if (typeof root['output_text'] === 'string' && root['output_text'].length > 0) {
    const text = root['output_text'];
    return { text, citedUrls: urlsIn(text) };
  }

  const output = root['output'];
  if (!Array.isArray(output)) return empty;

  const parts: string[] = [];
  const urls = new Set<string>();

  for (const item of output) {
    if (item === null || typeof item !== 'object') continue;
    const content = (item as { content?: unknown }).content;
    if (!Array.isArray(content)) continue;

    for (const block of content) {
      if (block === null || typeof block !== 'object') continue;
      const chunk = block as { text?: unknown; annotations?: unknown };

      if (typeof chunk.text === 'string') parts.push(chunk.text);

      if (Array.isArray(chunk.annotations)) {
        for (const annotation of chunk.annotations) {
          const url = (annotation as { url?: unknown })?.url;
          if (typeof url === 'string' && url.startsWith('http')) urls.add(url);
        }
      }
    }
  }

  const text = parts.join('\n').trim();
  return { text, citedUrls: urls.size > 0 ? [...urls] : urlsIn(text) };
}

export interface OpenAiOptions {
  apiKey: string | null;
  model?: string;
  /** التكلفة بالدولار لكل مليون توكن — تقدير للمحاسبة. */
  pricing?: { input: number; output: number };
}

/**
 * كان gpt-5، وأطفأته OpenAI في الـAPI يوم 11 ديسمبر 2026. البديل الموصى به
 * في جدول الإيقافات الرسميّ (developers.openai.com/api/docs/deprecations):
 * gpt-6.2-sol. ويُبدَّل من البيئة (`OPENAI_SEARCH_MODEL`) في الإيقاف القادم.
 */
export const CHATGPT_MODEL = 'gpt-6.2-sol';

export function chatGptEngine(opts: OpenAiOptions): EngineClient {
  const model = opts.model ?? CHATGPT_MODEL;

  return {
    engine: 'chatgpt',
    available: opts.apiKey !== null,

    async ask(question, locale) {
      if (opts.apiKey === null) throw new UpstreamError('chatgpt', 'missing OPENAI_API_KEY');

      const res = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${opts.apiKey}`,
        },
        body: JSON.stringify({
          model,
          // البحث مفعَّل عمداً: نريد ما يقوله المنتج لزبون حقيقي،
          // لا ما يتذكّره النموذج من تدريبه.
          // سياق بحثٍ منخفض: أسرع، ويكفي لمعرفة من يُرشَّح.
          tools: [{ type: 'web_search', search_context_size: 'low' }],
          // جهد التفكير الافتراضيّ (متوسّط) مع البحث يتجاوز مهلة الفحص:
          // أوّل فحصٍ حيّ عاد بلا إجابة. «منخفض» أدنى ما يقبل البحث معه.
          reasoning: { effort: 'low' },
          input: [
            {
              role: 'user',
              content: `${question}\n\n(أجب بلغة السؤال ولهجته، وبإيجاز كما تجيب متسوّقاً.)\nlocale: ${locale}`,
            },
          ],
        }),
        signal: AbortSignal.timeout(90_000),
      });

      if (!res.ok) throw new UpstreamError('chatgpt', `HTTP ${res.status}`);

      const payload: unknown = await res.json();
      const { text, citedUrls } = parseOpenAiResponse(payload);
      if (text.length === 0) throw new UpstreamError('chatgpt', 'empty answer');

      const usage = (payload as { usage?: { input_tokens?: number; output_tokens?: number } }).usage;
      // $2 إدخال · $10 إخراج للمليون — من تغطيات الإيقاف، تقديرٌ يُراجَع.
      const price = opts.pricing ?? { input: 2, output: 10 };
      const costMicros = Math.round(
        ((usage?.input_tokens ?? 0) * price.input + (usage?.output_tokens ?? 0) * price.output)
      );

      return { text, citedUrls, costMicros };
    },
  };
}

// ── أسطح Google عبر DataForSEO ──────────────────────────────

/**
 * يقرأ ردّ DataForSEO.
 *
 * البنية متداخلة: tasks → result → items، والعناصر تختلف بين سطح وآخر.
 * نمشي في الشجرة ونجمع كل نص ورابط بدل افتراض شكل ثابت، لأن شكل هذه
 * الأسطح يتغيّر أسرع من أي واجهة أخرى نستهلكها.
 */
export function parseDataForSeo(payload: unknown): { text: string; citedUrls: string[] } {
  const parts: string[] = [];
  const urls = new Set<string>();

  // 12 مستوى: ردود DataForSEO الحقيقية تتداخل عميقاً (tasks → result →
  // items → nested → items)، والحدّ يبقى قائماً ضد مدخل مرضيّ التداخل.
  const walk = (node: unknown, depth: number): void => {
    if (depth > 12 || node === null) return;

    if (Array.isArray(node)) {
      for (const child of node) walk(child, depth + 1);
      return;
    }
    if (typeof node !== 'object') return;

    const record = node as Record<string, unknown>;

    for (const key of ['text', 'snippet', 'markdown']) {
      const value = record[key];
      if (typeof value === 'string' && value.trim().length > 0) parts.push(value.trim());
    }
    for (const key of ['url', 'link', 'source_url']) {
      const value = record[key];
      if (typeof value === 'string' && value.startsWith('http')) urls.add(value);
    }

    for (const value of Object.values(record)) walk(value, depth + 1);
  };

  walk(payload, 0);

  // نص واحد قد يتكرّر في أكثر من موضع من الشجرة
  const text = [...new Set(parts)].join('\n').trim();
  return { text, citedUrls: [...urls] };
}

// ── Google: ai_overview ────────────────────────────────────

/**
 * ما رآه المستخدم في Google، من Markdown الذي يسلسله DataForSEO.
 *
 * التسلسل يضيف ما لا يظهر في الصفحة: الاسمُ ثم رابطُه باسمه نفسه
 * («X[X](…)»)، وإحالاتٌ «[[1]](…)»، وروابطُ تحويلٍ عبر google.com/goto،
 * وعلاماتُ تمييزٍ بـ`. في Google يظهر الاسم مرّةً رابطاً. فيُعاد إلى ذلك —
 * الكلمات كما هي، لا حرف يُضاف ولا يُعاد صوغه (القاعدة 05).
 */
export function googleAnswerText(md: string): string {
  return md
    .replace(/\[\[\d+\]\]\([^)\s]*\)/g, '')
    .replace(/(\S[^[\]\n]*?)\[\1\]\([^)\s]*\)/g, '$1')
    .replace(/\[([^\]\n]+)\]\(https?:\/\/(?:www\.)?google\.[a-z.]+\/goto[^)\s]*\)/g, '$1')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}

function isGoogleRedirect(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return /^google\.[a-z.]+$/.test(host);
  } catch {
    return true;
  }
}

/**
 * يقرأ أوّل عنصر `ai_overview` في ردّ DataForSEO — في AI Mode، وفي نتائج
 * Google العادية حين يظهر ملخّص الذكاء الاصطناعي فوقها.
 *
 * الجواب من `markdown` أعلى العنصر وحده: عناصره الفرعية تعيده مقطّعاً،
 * والمراجع تحمل مقتطفاتٍ من صفحاتها لا من الجواب. والروابط من المراجع، بلا
 * تحويلات google التي لا تدلّ على موقع. `null` حين لا ملخّص في الردّ.
 */
export function parseAiOverview(payload: unknown): { text: string; citedUrls: string[] } | null {
  let found: Record<string, unknown> | null = null;
  const seek = (node: unknown, depth: number): void => {
    if (found !== null || depth > 8 || node === null || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const child of node) seek(child, depth + 1);
      return;
    }
    const record = node as Record<string, unknown>;
    if (record['type'] === 'ai_overview') {
      found = record;
      return;
    }
    for (const key of ['tasks', 'result', 'items']) seek(record[key], depth + 1);
  };
  seek(payload, 0);
  if (found === null) return null;
  const overview: Record<string, unknown> = found;

  let markdown = typeof overview['markdown'] === 'string' ? overview['markdown'] : '';
  if (markdown.trim() === '' && Array.isArray(overview['items'])) {
    markdown = overview['items']
      .map((el) => {
        const e = el as Record<string, unknown> | null;
        return typeof e?.['markdown'] === 'string' ? e['markdown'] : typeof e?.['text'] === 'string' ? e['text'] : '';
      })
      .filter((t) => t !== '')
      .join('\n\n');
  }

  const urls = new Set<string>();
  const collect = (refs: unknown): void => {
    if (!Array.isArray(refs)) return;
    for (const r of refs) {
      const url = (r as { url?: unknown } | null)?.url;
      if (typeof url === 'string' && url.startsWith('http') && !isGoogleRedirect(url)) urls.add(url);
    }
  };
  collect(overview['references']);
  if (Array.isArray(overview['items'])) {
    for (const el of overview['items']) collect((el as { references?: unknown } | null)?.references);
  }

  const text = googleAnswerText(markdown);
  return text === '' ? null : { text, citedUrls: [...urls] };
}

export interface DataForSeoOptions {
  login: string | null;
  password: string | null;
  /**
   * مسار السطح. يُترك قابلاً للضبط لأن DataForSEO تُصدر مسارات جديدة
   * لأسطح Google أسرع من دورة إصدارنا — يُثبَّت عند أول نداء حقيقي.
   */
  path?: string;
  locationCode?: number;
  languageCode?: string;
}

/**
 * رموز DataForSEO للبلدان (رموز Google Ads: 2000 + الرمز الرقميّ ISO).
 * كانت السعودية لكلّ متجر: متجرٌ كويتيّ كان يُقاس كما يراه زبونٌ في الرياض.
 */
const LOCATION: Record<string, number> = {
  KW: 2414,
  SA: 2682,
  AE: 2784,
  QA: 2634,
  BH: 2048,
  OM: 2512,
  MA: 2504,
  EG: 2818,
  JO: 2400,
  US: 2840,
  GB: 2826,
  CA: 2124,
  AU: 2036,
  IE: 2372,
  IT: 2380,
  FR: 2250,
  DE: 2276,
  ES: 2724,
};

/** لغةٌ بلا منطقة ← سوقها الأوّل. والعربية بلا منطقة ← السعودية، أكبر أسواق الخليج. */
const HOME_MARKET: Record<string, string> = { en: 'US', it: 'IT', fr: 'FR', de: 'DE', es: 'ES', ar: 'SA' };

/**
 * «ar-KW» ← 2414، و«en» ← الولايات المتحدة.
 * كانت كلّ لغةٍ بلا منطقة تُقاس من السعودية — متجرٌ إنجليزيّ كان يُرى بعين زبونٍ في الرياض.
 */
export function locationFor(locale: string): number {
  const [lang, regionRaw] = locale.split(/[-_]/);
  const region = regionRaw?.toUpperCase() ?? HOME_MARKET[(lang ?? '').toLowerCase()];
  return (region !== undefined ? LOCATION[region] : undefined) ?? LOCATION['SA'] ?? 2682;
}

function dataForSeoEngine(
  engine: Engine,
  defaultPath: string,
  costMicros: number,
  opts: DataForSeoOptions
): EngineClient {
  const available = opts.login !== null && opts.password !== null;

  return {
    engine,
    available,

    async ask(question, locale) {
      if (!available) throw new UpstreamError(engine, 'missing DataForSEO credentials');

      const auth = Buffer.from(`${opts.login}:${opts.password}`).toString('base64');
      const path = opts.path ?? defaultPath;

      const res = await fetch(`https://api.dataforseo.com${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
        body: JSON.stringify([
          {
            keyword: question,
            location_code: opts.locationCode ?? locationFor(locale),
            language_code: opts.languageCode ?? locale.split('-')[0] ?? 'ar',
            device: 'mobile',
          },
        ]),
        signal: AbortSignal.timeout(90_000),
      });

      if (!res.ok) throw new UpstreamError(engine, `HTTP ${res.status} (DataForSEO)`);

      const payload: unknown = await res.json();
      // أسطح Google لها قارئها: الجواب وحده، لا كلّ نصٍّ في الردّ.
      const parsed = engine === 'copilot' ? parseDataForSeo(payload) : parseAiOverview(payload);
      const text = parsed?.text ?? '';
      const citedUrls = parsed?.citedUrls ?? [];
      if (text.length === 0) throw new UpstreamError(engine, 'no answer on this surface');

      // التسعير لكل نداء لا لكل توكن — سعر DataForSEO المنشور للوضع الحيّ.
      return { text, citedUrls, costMicros };
    },
  };
}

export function aiOverviewsEngine(opts: DataForSeoOptions): EngineClient {
  return dataForSeoEngine('ai_overviews', '/v3/serp/google/organic/live/advanced', 2_000, opts);
}

export function aiModeEngine(opts: DataForSeoOptions): EngineClient {
  // 0.004$ للنداء الحيّ — https://dataforseo.com/pricing/serp/google-ai-mode-serp-api
  return dataForSeoEngine('ai_mode', '/v3/serp/google/ai_mode/live/advanced', 4_000, opts);
}

/**
 * Copilot عبر سطح Bing في DataForSEO.
 *
 * لا واجهة استهلاكية لـCopilot: واجهة بحث Bing أُغلقت في أغسطس 2025، وما
 * تبقّى مؤسسيّ يجيب من بيانات المؤسسة لا من الويب. فالطريق الوحيد سطحُ
 * Bing عند DataForSEO — **نفس الحساب ونفس بيانات الاعتماد** ونفس المحلّل.
 *
 * ⚠️ **المسار غير مثبَّت.** لم يُنادَ بعدُ نداءً حقيقياً واحداً، وDataForSEO
 * تُصدر مسارات أسطح جديدة أسرع من دورة إصدارنا. لهذا:
 *   ① يبقى خارج كل `ScanPlan` حتى يُثبَّت — فلا يظهر عموداً ولا يُكلّف،
 *   ② `path` قابل للضبط فيُصحَّح بلا إصدار.
 *
 * القاعدة 06: لا نعرض «Copilot» في تقرير تاجر قبل ردٍّ حيّ واحد يُثبته.
 */
export function copilotEngine(opts: DataForSeoOptions): EngineClient {
  return dataForSeoEngine('copilot', '/v3/serp/bing/organic/live/advanced', 2_000, opts);
}

// ── Perplexity ──────────────────────────────────────────────

/**
 * ردّ Perplexity متوافق مع شكل OpenAI للمحادثات، ويضيف مصادره.
 *
 * المصادر مرّت بثلاثة أشكال عبر الإصدارات: `citations` كمصفوفة نصوص،
 * ثم `search_results` كمصفوفة كائنات، وقد ترد الاثنتان معاً. نقرأ ما
 * نجده ونسقط إلى الروابط الظاهرة في النص — فتغيّر حقل يُفقدنا مصادر
 * إجابة، لا الإجابة نفسها.
 */
export function parsePerplexityResponse(payload: unknown): {
  text: string;
  citedUrls: string[];
} {
  const empty = { text: '', citedUrls: [] };
  if (payload === null || typeof payload !== 'object') return empty;

  const root = payload as Record<string, unknown>;

  const choices = root['choices'];
  if (!Array.isArray(choices)) return empty;

  const parts: string[] = [];
  for (const choice of choices) {
    if (choice === null || typeof choice !== 'object') continue;
    const message = (choice as { message?: unknown }).message;
    if (message === null || typeof message !== 'object') continue;
    const content = (message as { content?: unknown }).content;
    if (typeof content === 'string' && content.length > 0) parts.push(content);
  }

  const text = parts.join('\n').trim();
  if (text.length === 0) return empty;

  const urls = new Set<string>();

  const citations = root['citations'];
  if (Array.isArray(citations)) {
    for (const url of citations) {
      if (typeof url === 'string' && url.startsWith('http')) urls.add(url);
    }
  }

  const results = root['search_results'];
  if (Array.isArray(results)) {
    for (const item of results) {
      const url = (item as { url?: unknown })?.url;
      if (typeof url === 'string' && url.startsWith('http')) urls.add(url);
    }
  }

  // لا مصادر مُعلنة: الروابط الظاهرة في النص أفضل من لا شيء.
  if (urls.size === 0) return { text, citedUrls: urlsIn(text) };

  return { text, citedUrls: [...urls] };
}

export interface PerplexityOptions {
  apiKey: string | null;
  model?: string;
  /** دولاراً لكل مليون رمز. يُمرَّر صراحةً حتى يُصحَّح من الفاتورة لا من الذاكرة. */
  pricing?: { input: number; output: number };
}

export function perplexityEngine(opts: PerplexityOptions): EngineClient {
  const model = opts.model ?? 'sonar';

  return {
    engine: 'perplexity',
    available: opts.apiKey !== null,

    async ask(question, locale) {
      if (opts.apiKey === null) throw new UpstreamError('perplexity', 'missing PERPLEXITY_API_KEY');

      const res = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${opts.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'user',
              content: `${question}\n\n(أجب بلغة السؤال ولهجته، وبإيجاز كما تجيب متسوّقاً.)\nlocale: ${locale}`,
            },
          ],
        }),
        signal: AbortSignal.timeout(90_000),
      });

      if (!res.ok) throw new UpstreamError('perplexity', `HTTP ${res.status}`);

      const payload: unknown = await res.json();
      const { text, citedUrls } = parsePerplexityResponse(payload);
      if (text.length === 0) throw new UpstreamError('perplexity', 'empty answer');

      const usage = (payload as { usage?: { prompt_tokens?: number; completion_tokens?: number } })
        .usage;
      // الافتراضي تقديريّ ويجب أن يُصحَّح من أول فاتورة — القاعدة 06.
      const price = opts.pricing ?? { input: 1, output: 1 };
      const costMicros = Math.round(
        (usage?.prompt_tokens ?? 0) * price.input + (usage?.completion_tokens ?? 0) * price.output
      );

      return { text, citedUrls, costMicros };
    },
  };
}

// ── Google AI Mode عبر SerpApi ──────────────────────────────

/**
 * يقرأ ردّ SerpApi لـAI Mode: نصّ الإجابة وحده، لا مقتطفات المراجع.
 *
 * المراجع (`references`) تحمل مقتطفاتٍ من الصفحات نفسها لا من الإجابة — جمعُها
 * مع النصّ يُدخل في «الدليل الحرفي» كلاماً لم يقله المحرّك (القاعدة 05).
 * فالنصّ من `reconstructed_markdown` إن وُجد، وإلا من `text_blocks`؛ والروابط
 * من المراجع.
 */
export function parseSerpApiAiMode(payload: unknown): { text: string; citedUrls: string[] } {
  if (payload === null || typeof payload !== 'object') return { text: '', citedUrls: [] };
  const root = payload as Record<string, unknown>;

  const urls = new Set<string>();
  const refs = root['references'];
  if (Array.isArray(refs)) {
    for (const r of refs) {
      const link = (r as { link?: unknown } | null)?.link;
      if (typeof link === 'string' && link.startsWith('http')) urls.add(link);
    }
  }

  const md = root['reconstructed_markdown'];
  if (typeof md === 'string' && md.trim() !== '') {
    return { text: md.trim(), citedUrls: urls.size > 0 ? [...urls] : urlsIn(md) };
  }

  const lines: string[] = [];
  const walk = (blocks: unknown, depth: number): void => {
    if (!Array.isArray(blocks) || depth > 4) return;
    for (const b of blocks) {
      if (b === null || typeof b !== 'object') continue;
      const block = b as Record<string, unknown>;
      const snippet = block['snippet'];
      if (typeof snippet === 'string' && snippet.trim() !== '') {
        lines.push(depth > 0 || block['type'] === 'list' ? `- ${snippet.trim()}` : snippet.trim());
      }
      walk(block['list'], depth + 1);
      walk(block['text_blocks'], depth + 1);
    }
  };
  walk(root['text_blocks'], 0);

  return { text: lines.join('\n').trim(), citedUrls: [...urls] };
}

export interface SerpApiOptions {
  apiKey: string | null;
  /**
   * كلفة البحث بالميكرو-دولار. الخطة المجانية (250 بحثاً شهرياً) لا تُكلّف،
   * فلا يُحسب عليها شيء من السقف الشهريّ. تُضبط حين ندفع.
   */
  costMicros?: number;
}

/**
 * نداء SerpApi واحد. الرسالة بلا الرابط: فيه المفتاح (القاعدة 01). وسببُ
 * الرفض من SerpApi يُحفظ — «HTTP 4xx» وحده لا يقول هل نفد الرصيد أم الخطة لا
 * تشمل السطح.
 */
async function serpApiGet(engine: Engine, params: URLSearchParams, apiKey: string): Promise<unknown> {
  params.set('api_key', apiKey);
  const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`, {
    signal: AbortSignal.timeout(90_000),
  });
  if (!res.ok) {
    const reason = await res
      .json()
      .then((b: unknown) => (b as { error?: unknown } | null)?.error)
      .catch(() => undefined);
    const why = typeof reason === 'string' ? `: ${reason.replace(apiKey, '***').slice(0, 120)}` : '';
    throw new UpstreamError(engine, `HTTP ${res.status} (SerpApi)${why}`);
  }
  const payload: unknown = await res.json();
  const error = (payload as { error?: unknown } | null)?.error;
  if (typeof error === 'string') throw new UpstreamError(engine, `${error.replace(apiKey, '***').slice(0, 120)} (SerpApi)`);
  return payload;
}

function localeParams(locale: string): URLSearchParams {
  const [lang, region] = locale.split(/[-_]/);
  const params = new URLSearchParams({ hl: lang ?? 'ar' });
  if (region !== undefined) params.set('gl', region.toLowerCase());
  return params;
}

/** Google AI Mode عبر SerpApi — بديل DataForSEO، بخطةٍ مجانية. */
export function serpApiAiModeEngine(opts: SerpApiOptions): EngineClient {
  return {
    engine: 'ai_mode',
    available: opts.apiKey !== null,

    async ask(question, locale) {
      if (opts.apiKey === null) throw new UpstreamError('ai_mode', 'missing SERPAPI_KEY');

      const params = localeParams(locale);
      params.set('engine', 'google_ai_mode');
      params.set('q', question);
      const payload = await serpApiGet('ai_mode', params, opts.apiKey);

      const { text, citedUrls } = parseSerpApiAiMode(payload);
      if (text.length === 0) throw new UpstreamError('ai_mode', 'no answer on this surface');

      return { text, citedUrls, costMicros: opts.costMicros ?? 0 };
    },
  };
}

/**
 * ملخّص AI Overviews من ردّ SerpApi لبحث Google: كتلة `ai_overview` وحدها —
 * لا النتائج العادية ولا مقتطفات المراجع (القاعدة 05). شكلها شكل AI Mode
 * نفسه (`text_blocks` و`references`)، فالقارئ واحد.
 */
export function parseSerpApiAiOverview(payload: unknown): { text: string; citedUrls: string[] } {
  const overview = (payload as { ai_overview?: unknown } | null)?.ai_overview;
  if (overview === null || typeof overview !== 'object') return { text: '', citedUrls: [] };
  return parseSerpApiAiMode(overview);
}

/**
 * Google AI Overviews عبر SerpApi (21 ديسمبر 2026: رصيد DataForSEO سالب).
 * بحث Google عادي من بلد المتجر على الجوال، كما كان مع DataForSEO. وأحياناً
 * يؤجّل Google الملخّص فيعود `page_token` وحده: يُجلب بنداءٍ ثانٍ مرّةً واحدة.
 * لا ملخّص = Google لم يعرضه لهذا السؤال، لا عطل مزوّد.
 */
export function serpApiAiOverviewsEngine(opts: SerpApiOptions): EngineClient {
  return {
    engine: 'ai_overviews',
    available: opts.apiKey !== null,

    async ask(question, locale) {
      if (opts.apiKey === null) throw new UpstreamError('ai_overviews', 'missing SERPAPI_KEY');

      const params = localeParams(locale);
      params.set('engine', 'google');
      params.set('q', question);
      params.set('device', 'mobile');
      let payload = await serpApiGet('ai_overviews', params, opts.apiKey);

      const token = (payload as { ai_overview?: { page_token?: unknown } } | null)?.ai_overview?.page_token;
      if (parseSerpApiAiOverview(payload).text === '' && typeof token === 'string' && token !== '') {
        payload = await serpApiGet('ai_overviews', new URLSearchParams({ engine: 'google_ai_overview', page_token: token }), opts.apiKey);
      }

      const { text, citedUrls } = parseSerpApiAiOverview(payload);
      if (text.length === 0) throw new UpstreamError('ai_overviews', 'no answer on this surface');

      return { text, citedUrls, costMicros: opts.costMicros ?? 0 };
    },
  };
}

// ── احتياطيّ المشتركين ───────────────────────────────────────

/**
 * ما بقي من بحوث الشهر في حساب SerpApi (`/account.json`، ولا يُحسب بحثاً وفق
 * وثائقهم). `null` حين لا يُعرف — ومن يسأل يكمل كالمعتاد: عطلٌ في القراءة لا
 * يُطفئ Google.
 */
export async function serpApiSearchesLeft(apiKey: string): Promise<number | null> {
  try {
    const res = await fetch(`https://serpapi.com/account.json?${new URLSearchParams({ api_key: apiKey }).toString()}`, {
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return null;
    const account = (await res.json()) as { total_searches_left?: unknown; plan_searches_left?: unknown } | null;
    const left = account?.total_searches_left ?? account?.plan_searches_left;
    return typeof left === 'number' && Number.isFinite(left) ? left : null;
  } catch {
    return null;
  }
}

/**
 * يُبقي آخر `reserve` بحثاً لمن يدفع: بعدها لا يسأل هذا الفحصُ سطحَي Google،
 * ويبقى ChatGPT. الرصيد يُقرأ مرّةً، عند أوّل سؤال.
 */
export function keepReserve(
  engines: readonly EngineClient[],
  opts: { left: () => Promise<number | null>; reserve: number }
): EngineClient[] {
  if (opts.reserve <= 0) return [...engines];
  let check: Promise<number | null> | undefined;

  return engines.map((client) =>
    client.engine !== 'ai_mode' && client.engine !== 'ai_overviews'
      ? client
      : {
          ...client,
          async ask(question: string, locale: string) {
            const left = await (check ??= opts.left());
            if (left !== null && left <= opts.reserve) {
              throw new UpstreamError(client.engine, 'monthly reserve kept for subscribers (SerpApi)');
            }
            return client.ask(question, locale);
          },
        }
  );
}

// ── التجميع ──────────────────────────────────────────────────

export interface EngineEnv {
  openaiApiKey: string | null;
  /** يبدّل نموذج ChatGPT حين تُطفئ OpenAI الحاليّ. */
  openaiModel?: string | null;
  dataforseoLogin: string | null;
  dataforseoPassword: string | null;
  perplexityApiKey: string | null;
  /** SerpApi — إن وُجد، فهو مصدر AI Mode بدل DataForSEO. */
  serpApiKey?: string | null;
  /**
   * `serpapi` يقدّم SerpApi لـ AI Mode ولو وُجد حساب DataForSEO. 14 ديسمبر
   * 2026: نفد رصيد DataForSEO (0.044$) وفُتح حساب SerpApi مجاني. بلا مفتاح
   * SerpApi لا أثر له، فلا يختفي المحرّك بخطأ إعداد.
   */
  aiModeSource?: string | null;
}

/**
 * من يجيب عن سطحَي Google (AI Mode وAI Overviews). قرارٌ واحد يقرؤه `buildEngines` و`/api/health`
 * معاً، فلا يقول الثاني غير ما يفعله الأوّل (16 ديسمبر 2026: SerpApi لا يُحسب
 * عليه شيء، ولا طريقة لمعرفة من يُسأل).
 */
export function aiModeProvider(env: EngineEnv): 'serpapi' | 'dataforseo' | null {
  const serp = env.serpApiKey !== undefined && env.serpApiKey !== null && env.serpApiKey !== '';
  const dfs = env.dataforseoLogin !== null && env.dataforseoLogin !== '';
  if (serp && (!dfs || env.aiModeSource === 'serpapi')) return 'serpapi';
  return dfs ? 'dataforseo' : null;
}

/** المحرّكات المتاحة فعلاً. غير المُعدّ لا يُدرج، فلا يُسأل ولا يُدَّعى. */
export function buildEngines(env: EngineEnv): EngineClient[] {
  const dfs = { login: env.dataforseoLogin, password: env.dataforseoPassword };
  const google = aiModeProvider(env);

  return [
    chatGptEngine({ apiKey: env.openaiApiKey, ...(env.openaiModel ? { model: env.openaiModel } : {}) }),
    // سطحا Google عند مزوّدٍ واحد: aiModeProvider يقرّر للاثنين (21 ديسمبر
    // 2026: AI Overviews تلحق بـAI Mode على SerpApi بقرار الرئيس).
    google === 'serpapi' ? serpApiAiOverviewsEngine({ apiKey: env.serpApiKey ?? null }) : aiOverviewsEngine(dfs),
    google === 'serpapi' ? serpApiAiModeEngine({ apiKey: env.serpApiKey ?? null }) : aiModeEngine(dfs),
    perplexityEngine({ apiKey: env.perplexityApiKey }),
    // مبنيّ ومتاح ببيانات DataForSEO نفسها، وغير مُدرَج في أي خطّة بعد.
    copilotEngine(dfs),
  ].filter((client) => client.available);
}
