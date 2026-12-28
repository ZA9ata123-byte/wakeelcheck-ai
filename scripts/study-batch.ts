/**
 * دراسة الظهور في محرّكات الذكاء الاصطناعي: هل يُذكر الموقع، ومن يُذكر مكانه،
 * وهل يحجب robots.txt زاحف البحث؟
 *
 *   pnpm run study --pilot --max-usd 2          ← تجربة 10 مواقع
 *   pnpm run study --ids S007,S046 --max-usd 1
 *   pnpm run study --all --max-usd 15           ← العيّنة كاملة
 *   pnpm run study --pilot --engines chatgpt    ← ChatGPT وحده؛ لا تُقارَن بنتائج محرّكين
 *   pnpm run study --sample 30 --repeat 3 --engines chatgpt --max-usd 10
 *   … --resume docs/study/out/<ملف>.json       ← يكمل ما توقّف، بلا دفعٍ مرّتين
 *   … --dry-run                                 ← الخطّة وكلفتها، بلا نداء
 *   pnpm run study --all --robots-only          ← robots.txt وحده: بلا مفاتيح ولا كلفة
 *
 * `--repeat 3`: الجواب يتبدّل بين مرّةٍ وأخرى (تجربة 28 ديسمبر 2026: متجرٌ ذُكر في
 * سؤال، وبعد دقيقة في سؤالٍ غيره). فالرقم نسبةٌ من مرّات، لا مرّةٌ واحدة.
 *
 * المدخلات في docs/study/: `stores-100.csv` و`questions-300.csv` (ثلاثة أسئلة
 * ثابتة لكل موقع). المخرجات في docs/study/out/ — خارج git، أثر تشغيل لا مصدر.
 *
 * ## لماذا سكربت منفصل عن `review`
 *
 * `review` يشغّل خطّة `full`: أربعة محرّكات وأسئلة يولّدها نموذج. الدراسة
 * تحتاج العكس — أسئلة ثابتة تُنشر مع النتائج كي يعيد غيرنا القياس، ومحرّكان
 * فقط (ChatGPT وGoogle AI Mode). ولا شيء هنا يكتب في قاعدة البيانات.
 *
 * ## الكلفة
 *
 * AI Mode: ‏$0.004 للنداء (DataForSEO). ChatGPT: الرموز بتقدير المحرّك، ونضيف
 * رسم أداة البحث (WEB_SEARCH_FEE_MICROS) لأنّ المحرّك لا يحسبه. الرقم تقدير؛
 * الكلفة الحقيقية تُقرأ من لوحتي OpenAI وDataForSEO بعد التشغيل.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import type { Engine, Platform, StoreProfile, CompetitorMention } from '../packages/core/src/index.ts';
import { safeFetch } from '../packages/fetcher/src/index.ts';
import { parseRobots, isAllowed, isNamed } from '../packages/readiness/src/index.ts';
import { extractCompetitors } from '../packages/visibility/src/index.ts';
import { oxAlpha, deepSeekFlash, openAiLight, withFallback, type LlmProvider } from '../packages/llm/src/index.ts';
import { buildEngines, type EngineClient } from '../packages/engines/src/index.ts';
import {
  FailureStreak, affordable, answerKey, citesDomain, mentionOf, namesOf, parseEngines, rankRivals, robotsReading, systematicSample, withoutSelf,
  type Mention, type StoreIdentity,
} from './study-lib.ts';

// ── الإعداد ──────────────────────────────────────────────────

const ALL_ENGINES = ['chatgpt', 'ai_mode'] as const satisfies readonly Engine[];

/** عشرة مواقع متنوّعة: ثلاث منصّات، أربع دول، ستّ فئات، سلاسل ومتاجر إلكترونية. */
const PILOT_IDS = ['S007', 'S018', 'S034', 'S046', 'S059', 'S064', 'S075', 'S080', 'S084', 'S098'];

/** رسم أداة web_search في OpenAI لكل نداء — تقدير يُراجَع على اللوحة. */
const WEB_SEARCH_FEE_MICROS = 10_000;

/** الزواحف التي نقرأ حالتها في robots.txt. الأوّل هو محور الدراسة. */
const BOTS = [
  'OAI-SearchBot', 'ChatGPT-User', 'GPTBot',
  'Googlebot', 'Google-Extended',
  'PerplexityBot', 'Claude-SearchBot', 'ClaudeBot', 'Bingbot',
] as const;

const COUNTRY: Record<string, { code: string; ar: string }> = {
  SA: { code: 'SA', ar: 'السعودية' },
  AE: { code: 'AE', ar: 'الإمارات' },
  KW: { code: 'KW', ar: 'الكويت' },
  QA: { code: 'QA', ar: 'قطر' },
  BH: { code: 'BH', ar: 'البحرين' },
  OM: { code: 'OM', ar: 'عُمان' },
};

// ── المدخل ───────────────────────────────────────────────────

const args = process.argv.slice(2);
const flag = (name: string): string | undefined =>
  args.includes(name) ? args[args.indexOf(name) + 1] : undefined;

const ENGINES: readonly Engine[] = parseEngines(args.includes('--engines') ? (flag('--engines') ?? '') : undefined, ALL_ENGINES);
const MAX_USD = Number(flag('--max-usd') ?? 2);
if (!Number.isFinite(MAX_USD) || MAX_USD <= 0) {
  console.error('--max-usd يلزمه رقمٌ موجب.');
  process.exit(1);
}
const REPEAT = Number(flag('--repeat') ?? 1);
if (!Number.isInteger(REPEAT) || REPEAT < 1 || REPEAT > 5) {
  console.error('--repeat من 1 إلى 5.');
  process.exit(1);
}
const DRY = args.includes('--dry-run');
const ROBOTS_ONLY = args.includes('--robots-only');
/** نداءاتٌ متوازية: تسعون سؤالاً بثلاث مرّات تأخذ ربع ساعة لا ساعة. */
const WORKERS = 4;
/** متوسّط نداء ChatGPT في التجربة (0.956$ لثلاثين)، وAI Mode من سعر DataForSEO. */
const AVERAGE_USD: Record<(typeof ALL_ENGINES)[number], number> = { chatgpt: 0.032, ai_mode: 0.005 };
const storesPath = flag('--stores') ?? 'docs/study/stores-100.csv';
const questionsPath = flag('--questions') ?? 'docs/study/questions-300.csv';

/** CSV بسيط يحترم الحقول بين علامتي تنصيص. */
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((f) => f !== '')) rows.push(row);

  const [header, ...body] = rows;
  if (header === undefined) return [];
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

const stores = parseCsv(readFileSync(storesPath, 'utf8'));
const questions = parseCsv(readFileSync(questionsPath, 'utf8'));

function select(): Record<string, string>[] {
  if (args.includes('--all')) return stores;
  if (args.includes('--pilot')) return stores.filter((s) => PILOT_IDS.includes(s['id'] ?? ''));
  if (args.includes('--sample')) {
    const n = Number(flag('--sample'));
    return Number.isInteger(n) && n > 0 ? systematicSample(stores, n) : [];
  }
  const ids = flag('--ids')?.split(',').map((s) => s.trim()) ?? [];
  return stores.filter((s) => ids.includes(s['id'] ?? ''));
}

const selected = select();
if (selected.length === 0) {
  console.error('الاستعمال: pnpm run study (--pilot | --all | --sample 30 | --ids S001,S002) [--repeat 3] [--engines chatgpt] [--max-usd 2] [--dry-run | --robots-only]');
  process.exit(1);
}

const asked = selected.flatMap((s) => questions.filter((q) => q['store_id'] === s['id']));
if (DRY) {
  const calls = asked.length * REPEAT * ENGINES.length;
  const usd = ENGINES.reduce((sum, e) => sum + asked.length * REPEAT * AVERAGE_USD[e as (typeof ALL_ENGINES)[number]], 0);
  console.log(selected.map((s) => `${s['id']}  ${(s['domain'] ?? '').padEnd(28)} ${s['size_tier']}  ${s['platform']}  ${s['country']}${s['ambiguous'] === 'yes' ? '  (اسمٌ ملتبس)' : ''}`).join('\n'));
  console.log(`\n${selected.length} موقعاً · ${asked.length} سؤالاً × ${REPEAT} × ${ENGINES.join('، ')} = ${calls} نداءً · نحو $${usd.toFixed(2)} · السقف $${MAX_USD.toFixed(2)}`);
  process.exit(0);
}

// ── التبعيات ─────────────────────────────────────────────────

const openrouter = process.env['OPENROUTER_API_KEY'] ?? null;
const deepseek = process.env['DEEPSEEK_API_KEY'] ?? null;
const openai = process.env['OPENAI_API_KEY'] ?? null;
if (!ROBOTS_ONLY && openrouter === null && deepseek === null && openai === null) {
  console.error('يلزم OPENROUTER_API_KEY أو DEEPSEEK_API_KEY أو OPENAI_API_KEY لاستخراج المنافسين.');
  process.exit(1);
}
const llm: LlmProvider = withFallback([oxAlpha(openrouter), deepSeekFlash(deepseek), openAiLight(openai)]);

const engines: EngineClient[] = buildEngines({
  openaiApiKey: openai,
  perplexityApiKey: null,
  dataforseoLogin: process.env['DATAFORSEO_LOGIN'] ?? null,
  dataforseoPassword: process.env['DATAFORSEO_PASSWORD'] ?? null,
}).filter((e) => ENGINES.includes(e.engine) && e.available);

const missing = ENGINES.filter((e) => !engines.some((c) => c.engine === e));
if (!ROBOTS_ONLY && missing.length > 0) {
  // الدراسة تقارن محرّكين؛ تشغيلها بواحد يُنتج أرقاماً لا تُقارَن بما يُنشر.
  console.error(`محرّك غير مُعدّ: ${missing.join('، ')} — يلزم OPENAI_API_KEY وDATAFORSEO_LOGIN/DATAFORSEO_PASSWORD.`);
  process.exit(1);
}

// ── robots.txt ───────────────────────────────────────────────

type BotStatus = 'allowed' | 'blocked' | 'blocked_by_wildcard';

interface RobotsCheck {
  fetched: boolean;
  status: number | null;
  bots: Record<string, BotStatus>;
}

async function checkRobots(domain: string): Promise<RobotsCheck> {
  let text: string | null = null;
  let status: number | null = null;
  try {
    const res = await safeFetch(`https://${domain}/robots.txt`, { timeoutMs: 10_000, maxBytes: 500_000 });
    status = res.status;
    const reading = robotsReading(res.status, res.body);
    if (!reading.readable) return { fetched: false, status, bots: {} };
    text = reading.text;
  } catch {
    // لا ملف أو لا وصول: نسجّله كما هو، ولا نعدّه سماحاً ولا حجباً.
    return { fetched: false, status: null, bots: {} };
  }

  const robots = parseRobots(text);
  const bots: Record<string, BotStatus> = {};
  for (const bot of BOTS) {
    if (isAllowed(robots, bot, '/')) bots[bot] = 'allowed';
    else bots[bot] = isNamed(robots, bot) ? 'blocked' : 'blocked_by_wildcard';
  }
  return { fetched: true, status, bots };
}

// ── التشغيل ──────────────────────────────────────────────────

interface AnswerRow {
  storeId: string;
  domain: string;
  engine: Engine;
  questionId: string;
  /** المرّة: 1 إلى `--repeat`. */
  round: number;
  lang: string;
  intent: string;
  question: string;
  locale: string;
  ok: boolean;
  error?: string;
  mentioned: boolean;
  /** `review`: كلمةٌ عادية تشبه اسم المتجر بلا نطاقه — لا تُحسب حتى تُقرأ. */
  mention: Mention;
  competitors: CompetitorMention[];
  /** الجواب محفوظ، والاستخراج فشل: `competitors` فارغة لأنّها لم تُقَس. */
  extractionError?: string;
  citedUrls: string[];
  citesStoreDomain: boolean;
  answerText: string;
  costMicros: number;
}

interface StoreRow {
  id: string;
  domain: string;
  storeName: string;
  platform: string;
  country: string;
  category: string;
  sizeTier: string;
  robots: RobotsCheck;
}

const storeRows: StoreRow[] = [];
const answers: AnswerRow[] = [];
let spentMicros = 0;
type Stop = false | 'cap' | 'engine_down';
let stopped = false as Stop;
/** أغلى نداءٍ حتى الآن — تقديرٌ أوّليّ قبل أوّل نداء. */
let priciestMicros = 60_000;
const streak = new FailureStreak();

// ── الملخّص والحفظ ─────────────────────────────────────────────

function summarize() {
  const ok = answers.filter((a) => a.ok);
  const failed = answers.length - ok.length;
  const storesMentioned = (engine?: Engine) =>
    new Set(ok.filter((a) => a.mentioned && (engine === undefined || a.engine === engine)).map((a) => a.storeId)).size;
  const readable = storeRows.filter((r) => r.robots.fetched);
  const oaiBlocked = readable.filter((r) => r.robots.bots['OAI-SearchBot'] !== 'allowed');

  const topRivals = rankRivals(ok.map((a) => a.competitors));
  // لكلّ متجر: في كم مرّةٍ من مرّات القياس ذُكر. «دائماً» غير «مرّةً بالصدفة».
  const perStore = storeRows.map((r) => {
    const mine = ok.filter((a) => a.storeId === r.id);
    const rounds = new Set(mine.filter((a) => a.mentioned).map((a) => a.round)).size;
    return { id: r.id, answers: mine.length, mentioned: mine.filter((a) => a.mentioned).length, roundsMentioned: rounds };
  });

  const summary = {
    stores: storeRows.length,
    repeat: REPEAT,
    answers: answers.length,
    failedAnswers: failed,
    failedExtractions: ok.filter((a) => a.extractionError !== undefined).length,
    storesMentionedAnywhere: storesMentioned(),
    // `null`: محرّكٌ لم يُسأل، لا محرّكٌ لم يذكر أحداً.
    storesMentionedChatgpt: !ROBOTS_ONLY && ENGINES.includes('chatgpt') ? storesMentioned('chatgpt') : null,
    storesMentionedAiMode: !ROBOTS_ONLY && ENGINES.includes('ai_mode') ? storesMentioned('ai_mode') : null,
    answersMentioning: ok.filter((a) => a.mentioned).length,
    answersToReview: ok.filter((a) => a.mention === 'review').length,
    storesMentionedEveryRound: perStore.filter((p) => p.roundsMentioned === REPEAT).length,
    perStore,
    robotsReadable: readable.length,
    oaiSearchBotBlocked: oaiBlocked.map((r) => ({ id: r.id, domain: r.domain, how: r.robots.bots['OAI-SearchBot'] })),
    topRivals,
    estimatedCostUsd: Number((spentMicros / 1e6).toFixed(4)),
    costByEngineUsd: Object.fromEntries(ENGINES.map((e) => [
      e, Number((ok.filter((a) => a.engine === e).reduce((sum, a) => sum + a.costMicros, 0) / 1e6).toFixed(4)),
    ])),
    stopped,
  };
  return { summary, ok, failed, oaiBlocked, readable, topRivals };
}

const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
const tag = `${args.includes('--pilot') ? 'pilot' : args.includes('--all') ? 'all' : args.includes('--sample') ? `sample${selected.length}` : 'ids'}${ROBOTS_ONLY ? '-robots' : ENGINES.length < ALL_ENGINES.length ? `-${ENGINES.join('-')}` : ''}${REPEAT > 1 ? `-x${REPEAT}` : ''}`;
mkdirSync('docs/study/out', { recursive: true });

const base = `docs/study/out/${stamp}-${tag}`;
const esc = (v: string | number | boolean) => {
  const t = String(v);
  return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};
/** يُكتب بعد كلّ جواب: انقطاعٌ في المنتصف لا يُضيع ما دُفع ثمنه. */
function save(): void {
  const { summary } = summarize();
  writeFileSync(
    `${base}.json`,
    JSON.stringify({ generatedAt: new Date().toISOString(), engines: ENGINES, summary, stores: storeRows, answers }, null, 2) + '\n'
  );
  if (ROBOTS_ONLY) {
    const rows = storeRows.map((r) => [r.id, r.domain, r.robots.status ?? 'unreachable', ...BOTS.map((b) => (r.robots.fetched ? (r.robots.bots[b] ?? '') : 'unreadable'))].map(esc).join(','));
    writeFileSync(`${base}.csv`, [['store_id', 'domain', 'status', ...BOTS].join(','), ...rows].join('\n') + '\n');
    return;
  }
  const header = ['store_id', 'domain', 'engine', 'question_id', 'round', 'lang', 'ok', 'mention', 'cites_store', 'competitors', 'oai_searchbot', 'cost_usd', 'error'];
  const lines = answers.map((a) => {
    const r = storeRows.find((x) => x.id === a.storeId);
    return [
      a.storeId, a.domain, a.engine, a.questionId, a.round, a.lang, a.ok, a.mention, a.citesStoreDomain,
      a.competitors.map((c) => c.name).join(' | '),
      r?.robots.fetched ? (r.robots.bots['OAI-SearchBot'] ?? '') : 'unreadable',
      (a.costMicros / 1e6).toFixed(5), a.error ?? '',
    ].map(esc).join(',');
  });
  writeFileSync(`${base}.csv`, [header.join(','), ...lines].join('\n') + '\n');
}

console.log(`${selected.length} موقعاً · ${ROBOTS_ONLY ? 'robots.txt وحده' : `محرّكات: ${ENGINES.join('، ')} · ${REPEAT} مرّة · سقف $${MAX_USD.toFixed(2)}`}\n`);

/** يوزّع العمل على عددٍ ثابت من العمّال، بالترتيب. */
async function pool<T>(items: readonly T[], workers: number, work: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(workers, items.length) }, async () => {
      for (let i = next++; i < items.length; i = next++) await work(items[i] as T);
    })
  );
}

const identities = new Map<string, StoreIdentity>();
for (const s of selected) {
  const country = COUNTRY[s['country'] ?? ''] ?? null;
  identities.set(s['id'] ?? '', {
    names: namesOf(s['store_name'] ?? '', s['aliases']),
    ambiguous: s['ambiguous'] === 'yes',
    profile: {
      domain: (s['domain'] ?? '').replace(/^www\./, ''),
      type: 'store',
      platform: (s['platform'] ?? 'custom') as Platform,
      category: s['product_ar'] ?? '',
      city: null,
      country: country?.ar ?? null,
      locale: `ar-${country?.code ?? 'SA'}`,
      currency: null,
      productUrls: [],
    },
  });
}

// robots.txt أوّلاً: طلبٌ واحد لكلّ موقع.
const robotsOf = new Map<string, RobotsCheck>();
await pool(selected, WORKERS, async (s) => {
  const id = s['id'] ?? '';
  robotsOf.set(id, await checkRobots(identities.get(id)?.profile.domain ?? ''));
});
for (const s of selected) {
  const id = s['id'] ?? '';
  storeRows.push({
    id, domain: identities.get(id)?.profile.domain ?? '', storeName: s['store_name'] ?? '',
    platform: s['platform'] ?? '', country: s['country'] ?? '', category: s['category'] ?? '', sizeTier: s['size_tier'] ?? '',
    robots: robotsOf.get(id) ?? { fetched: false, status: null, bots: {} },
  });
}
save();

interface Job {
  round: number;
  store: Record<string, string>;
  q: Record<string, string>;
  client: EngineClient;
}

// المرّة كاملةً قبل التي بعدها: إن بلغنا السقف بقيت المرّات السابقة صالحة.
const resumePath = flag('--resume');
if (resumePath !== undefined) {
  const before = JSON.parse(readFileSync(resumePath, 'utf8')) as { answers: AnswerRow[] };
  const ids = new Set(selected.map((s) => s['id']));
  answers.push(...before.answers.filter((a) => a.ok && ids.has(a.storeId) && a.round <= REPEAT && ENGINES.includes(a.engine)));
  console.log(`استُؤنف: ${answers.length} جواباً محفوظاً`);
}
const have = new Set(answers.map(answerKey));

const jobs: Job[] = ROBOTS_ONLY
  ? []
  : Array.from({ length: REPEAT }, (_, i) => i + 1).flatMap((round) =>
      selected.flatMap((store) =>
        questions.filter((q) => q['store_id'] === store['id']).flatMap((q) => engines.map((client) => ({ round, store, q, client })))
      )
    ).filter((j) => !have.has(answerKey({ round: j.round, storeId: j.store['id'] ?? '', questionId: j.q['question_id'] ?? '', engine: j.client.engine })));

let inFlight = 0;
let done = 0;

await pool(jobs, WORKERS, async ({ round, store, q, client }) => {
  if (stopped === false && !affordable(spentMicros + inFlight * priciestMicros, priciestMicros, MAX_USD)) stopped = 'cap';
  if (stopped !== false) return;

  const storeId = store['id'] ?? '';
  const identity = identities.get(storeId) as StoreIdentity;
  const { profile } = identity;
  const lang = q['lang'] ?? 'ar';
  const locale = `${lang}-${COUNTRY[store['country'] ?? '']?.code ?? 'SA'}`;
  const base = {
    storeId, domain: profile.domain, engine: client.engine, round,
    questionId: q['question_id'] ?? '', lang, intent: q['intent'] ?? '', question: q['text'] ?? '', locale,
  };

  inFlight++;
  try {
    const reply = await client.ask(base.question, locale);
    streak.record(client.engine, true);
    // الجواب دُفع ثمنه: يُحسب ويُحفظ ولو فشل الاستخراج بعده.
    let cost = reply.costMicros + (client.engine === 'chatgpt' ? WEB_SEARCH_FEE_MICROS : 0);
    let competitors: CompetitorMention[] = [];
    let extractionError: string | undefined;
    try {
      const extracted = await extractCompetitors(reply.text, profile, llm, identity.names[0]);
      competitors = withoutSelf(extracted.competitors, identity);
      cost += extracted.costMicros;
    } catch (err) {
      extractionError = err instanceof Error ? err.message : String(err);
    }
    spentMicros += cost;
    priciestMicros = Math.max(priciestMicros, cost);

    const mention = mentionOf(reply.text, reply.citedUrls, identity);
    answers.push({
      ...base, ok: true, mentioned: mention === 'yes', mention, competitors,
      ...(extractionError === undefined ? {} : { extractionError }),
      citedUrls: reply.citedUrls,
      citesStoreDomain: citesDomain(reply.citedUrls, profile.domain),
      answerText: reply.text,
      costMicros: cost,
    });
  } catch (err) {
    answers.push({
      ...base, ok: false, error: err instanceof Error ? err.message : String(err),
      mentioned: false, mention: 'no', competitors: [], citedUrls: [], citesStoreDomain: false, answerText: '', costMicros: 0,
    });
    if (streak.record(client.engine, false)) stopped = 'engine_down';
  } finally {
    inFlight--;
    done++;
    save();
    if (done % 10 === 0 || done === jobs.length) console.log(`${done}/${jobs.length} · $${(spentMicros / 1e6).toFixed(4)}`);
  }
});
answers.sort((a, b) => a.round - b.round || a.storeId.localeCompare(b.storeId) || a.questionId.localeCompare(b.questionId));

// ── الخلاصة ──────────────────────────────────────────────────

save();
const { summary, ok, failed, oaiBlocked, readable, topRivals } = summarize();
if (stopped === 'cap') console.log(`⏹  توقّفنا قبل السقف — $${(spentMicros / 1e6).toFixed(4)}`);
if (stopped === 'engine_down') console.log('⏹  توقّفنا: محرّكٌ فشل ثلاث مرّات متتالية.');
console.log('\n' + '─'.repeat(64));
if (!ROBOTS_ONLY) {
console.log(`إجابات: ${ok.length}/${answers.length} (فشل ${failed})`);
console.log(`مواقع ذُكرت مرّة على الأقل: ${summary.storesMentionedAnywhere}/${storeRows.length} · ChatGPT ${summary.storesMentionedChatgpt ?? 'لم يُقَس'} · AI Mode ${summary.storesMentionedAiMode ?? 'لم يُقَس'}`);
if (summary.answersToReview > 0) console.log(`تحتاج قراءةً بالعين (اسمٌ ملتبس): ${summary.answersToReview}`);
}
console.log(`يحجب OAI-SearchBot: ${oaiBlocked.length}/${readable.length} ممّن قُرئ robots.txt عندهم`);
if (!ROBOTS_ONLY) {
console.log(`أكثر من يُذكر بدلهم: ${topRivals.slice(0, 5).map(([n, c]) => `${n} (${c})`).join('، ')}`);
console.log(`الكلفة التقديرية: $${summary.estimatedCostUsd} — راجِع لوحتي OpenAI وDataForSEO للرقم الحقيقي`);

}
console.log(`\n→ ${base}.json\n→ ${base}.csv`);
if (stopped === 'engine_down') process.exitCode = 1;
