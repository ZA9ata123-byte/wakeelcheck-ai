/**
 * دراسة الظهور في محرّكات الذكاء الاصطناعي: هل يُذكر الموقع، ومن يُذكر مكانه،
 * وهل يحجب robots.txt زاحف البحث؟
 *
 *   pnpm run study --pilot --max-usd 2          ← تجربة 10 مواقع
 *   pnpm run study --ids S007,S046 --max-usd 1
 *   pnpm run study --all --max-usd 15           ← العيّنة كاملة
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
import { detectStoreMention, extractCompetitors } from '../packages/visibility/src/index.ts';
import { oxAlpha, deepSeekFlash, withFallback, type LlmProvider } from '../packages/llm/src/index.ts';
import { buildEngines, type EngineClient } from '../packages/engines/src/index.ts';

// ── الإعداد ──────────────────────────────────────────────────

const ENGINES: readonly Engine[] = ['chatgpt', 'ai_mode'];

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

const MAX_USD = Number(flag('--max-usd') ?? 2);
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
  const ids = flag('--ids')?.split(',').map((s) => s.trim()) ?? [];
  return stores.filter((s) => ids.includes(s['id'] ?? ''));
}

const selected = select();
if (selected.length === 0) {
  console.error('الاستعمال: pnpm run study (--pilot | --all | --ids S001,S002) [--max-usd 2]');
  process.exit(1);
}

// ── التبعيات ─────────────────────────────────────────────────

const openrouter = process.env['OPENROUTER_API_KEY'] ?? null;
const deepseek = process.env['DEEPSEEK_API_KEY'] ?? null;
if (openrouter === null && deepseek === null) {
  console.error('يلزم OPENROUTER_API_KEY أو DEEPSEEK_API_KEY لاستخراج المنافسين.');
  process.exit(1);
}
const llm: LlmProvider = withFallback([oxAlpha(openrouter), deepSeekFlash(deepseek)]);

const engines: EngineClient[] = buildEngines({
  openaiApiKey: process.env['OPENAI_API_KEY'] ?? null,
  perplexityApiKey: null,
  dataforseoLogin: process.env['DATAFORSEO_LOGIN'] ?? null,
  dataforseoPassword: process.env['DATAFORSEO_PASSWORD'] ?? null,
}).filter((e) => ENGINES.includes(e.engine));

const missing = ENGINES.filter((e) => !engines.some((c) => c.engine === e));
if (missing.length > 0) {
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
    text = res.status === 200 ? res.body : null;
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
  lang: string;
  intent: string;
  question: string;
  locale: string;
  ok: boolean;
  error?: string;
  mentioned: boolean;
  competitors: CompetitorMention[];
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

/** الاسم الأوّل من «كلارا / Clara» — لاستبعاد الموقع نفسه من المنافسين. */
function brandOf(storeName: string): string {
  return storeName.split('/')[0]?.trim() ?? storeName;
}

function mentions(text: string, profile: StoreProfile, storeName: string): boolean {
  const names = storeName.split('/').map((n) => n.trim()).filter((n) => n.length > 0);
  if (names.length === 0) return detectStoreMention(text, profile);
  return names.some((n) => detectStoreMention(text, profile, n));
}

const storeRows: StoreRow[] = [];
const answers: AnswerRow[] = [];
let spentMicros = 0;
let stopped = false;

console.log(`${selected.length} موقعاً · محرّكات: ${ENGINES.join('، ')} · سقف $${MAX_USD.toFixed(2)}\n`);

for (const [i, s] of selected.entries()) {
  const id = s['id'] ?? '';
  const domain = (s['domain'] ?? '').replace(/^www\./, '');
  const country = COUNTRY[s['country'] ?? ''] ?? null;
  const storeName = s['store_name'] ?? '';

  if (spentMicros / 1e6 >= MAX_USD) {
    console.log(`⏹  توقّفنا عند السقف — $${(spentMicros / 1e6).toFixed(4)}`);
    stopped = true;
    break;
  }

  process.stdout.write(`${String(i + 1).padStart(3)}  ${id}  ${domain.padEnd(28)}`);

  const robots = await checkRobots(domain);
  storeRows.push({
    id, domain, storeName,
    platform: s['platform'] ?? '',
    country: s['country'] ?? '',
    category: s['category'] ?? '',
    sizeTier: s['size_tier'] ?? '',
    robots,
  });

  const profile: StoreProfile = {
    domain,
    type: 'store',
    platform: (s['platform'] ?? 'custom') as Platform,
    category: s['product_ar'] ?? '',
    city: null,
    country: country?.ar ?? null,
    locale: `ar-${country?.code ?? 'SA'}`,
    currency: null,
    productUrls: [],
  };

  const qs = questions.filter((q) => q['store_id'] === id);
  let hits = 0;

  for (const q of qs) {
    const lang = q['lang'] ?? 'ar';
    const locale = `${lang}-${country?.code ?? 'SA'}`;

    for (const client of engines) {
      const base = {
        storeId: id, domain, engine: client.engine,
        questionId: q['question_id'] ?? '', lang, intent: q['intent'] ?? '',
        question: q['text'] ?? '', locale,
      };
      try {
        const reply = await client.ask(base.question, locale);
        const fee = client.engine === 'chatgpt' ? WEB_SEARCH_FEE_MICROS : 0;
        const extracted = await extractCompetitors(reply.text, profile, llm, brandOf(storeName));
        const cost = reply.costMicros + fee + extracted.costMicros;
        spentMicros += cost;

        const mentioned = mentions(reply.text, profile, storeName);
        if (mentioned) hits++;
        answers.push({
          ...base, ok: true, mentioned,
          competitors: extracted.competitors,
          citedUrls: reply.citedUrls,
          citesStoreDomain: reply.citedUrls.some((u) => u.includes(domain)),
          answerText: reply.text,
          costMicros: cost,
        });
      } catch (err) {
        answers.push({
          ...base, ok: false, error: err instanceof Error ? err.message : String(err),
          mentioned: false, competitors: [], citedUrls: [], citesStoreDomain: false, answerText: '', costMicros: 0,
        });
      }
    }
  }

  const oai = robots.fetched ? (robots.bots['OAI-SearchBot'] ?? '—') : 'robots غير مقروء';
  console.log(`ذُكر ${hits}/${qs.length * engines.length}  ·  OAI-SearchBot: ${oai}  ·  $${(spentMicros / 1e6).toFixed(4)}`);

  // لا نضغط على مواقع الناس ولا على المزوّدين.
  await new Promise((r) => setTimeout(r, 1200));
}

// ── الملخّص ──────────────────────────────────────────────────

const ok = answers.filter((a) => a.ok);
const failed = answers.length - ok.length;
const storesMentioned = (engine?: Engine) =>
  new Set(ok.filter((a) => a.mentioned && (engine === undefined || a.engine === engine)).map((a) => a.storeId)).size;
const readable = storeRows.filter((r) => r.robots.fetched);
const oaiBlocked = readable.filter((r) => r.robots.bots['OAI-SearchBot'] !== 'allowed');

const rivalCount = new Map<string, number>();
for (const a of ok) for (const c of a.competitors) {
  const key = c.name.trim();
  rivalCount.set(key, (rivalCount.get(key) ?? 0) + 1);
}
const topRivals = [...rivalCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);

const summary = {
  stores: storeRows.length,
  answers: answers.length,
  failedAnswers: failed,
  storesMentionedAnywhere: storesMentioned(),
  storesMentionedChatgpt: storesMentioned('chatgpt'),
  storesMentionedAiMode: storesMentioned('ai_mode'),
  answersMentioning: ok.filter((a) => a.mentioned).length,
  robotsReadable: readable.length,
  oaiSearchBotBlocked: oaiBlocked.map((r) => ({ id: r.id, domain: r.domain, how: r.robots.bots['OAI-SearchBot'] })),
  topRivals,
  estimatedCostUsd: Number((spentMicros / 1e6).toFixed(4)),
  costByEngineUsd: Object.fromEntries(ENGINES.map((e) => [
    e, Number((ok.filter((a) => a.engine === e).reduce((sum, a) => sum + a.costMicros, 0) / 1e6).toFixed(4)),
  ])),
  stoppedAtCap: stopped,
};

console.log('\n' + '─'.repeat(64));
console.log(`إجابات: ${ok.length}/${answers.length} (فشل ${failed})`);
console.log(`مواقع ذُكرت مرّة على الأقل: ${summary.storesMentionedAnywhere}/${storeRows.length} · ChatGPT ${summary.storesMentionedChatgpt} · AI Mode ${summary.storesMentionedAiMode}`);
console.log(`يحجب OAI-SearchBot: ${oaiBlocked.length}/${readable.length} ممّن قُرئ robots.txt عندهم`);
console.log(`أكثر من يُذكر بدلهم: ${topRivals.slice(0, 5).map(([n, c]) => `${n} (${c})`).join('، ')}`);
console.log(`الكلفة التقديرية: $${summary.estimatedCostUsd} — راجِع لوحتي OpenAI وDataForSEO للرقم الحقيقي`);

// ── الحفظ ────────────────────────────────────────────────────

const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const tag = args.includes('--pilot') ? 'pilot' : args.includes('--all') ? 'all' : 'ids';
mkdirSync('docs/study/out', { recursive: true });

const base = `docs/study/out/${stamp}-${tag}`;
writeFileSync(
  `${base}.json`,
  JSON.stringify({ generatedAt: new Date().toISOString(), engines: ENGINES, summary, stores: storeRows, answers }, null, 2) + '\n'
);

const esc = (v: string | number | boolean) => {
  const t = String(v);
  return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};
const header = ['store_id', 'domain', 'engine', 'question_id', 'lang', 'ok', 'mentioned', 'cites_store', 'competitors', 'oai_searchbot', 'cost_usd', 'error'];
const lines = answers.map((a) => {
  const r = storeRows.find((x) => x.id === a.storeId);
  return [
    a.storeId, a.domain, a.engine, a.questionId, a.lang, a.ok, a.mentioned, a.citesStoreDomain,
    a.competitors.map((c) => c.name).join(' | '),
    r?.robots.fetched ? (r.robots.bots['OAI-SearchBot'] ?? '') : 'unreadable',
    (a.costMicros / 1e6).toFixed(5), a.error ?? '',
  ].map(esc).join(',');
});
writeFileSync(`${base}.csv`, [header.join(','), ...lines].join('\n') + '\n');

console.log(`\n→ ${base}.json\n→ ${base}.csv`);
