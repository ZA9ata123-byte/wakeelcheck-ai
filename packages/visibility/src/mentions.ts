/**
 * استخراج الذكر — قلب المنتج.
 *
 * سؤالان يُجابان هنا: هل ذُكر متجرك في إجابة المحرك؟ ومن ذُكر بدلاً منك؟
 * الجواب الأول مطابقة نصية خالصة — حتمية ومجانية وقابلة للاختبار. الثاني
 * يحتاج نموذجاً لقراءة النثر العربي، لكن كل اسم يعود منه يُتحقّق من وجوده
 * الفعلي في النص قبل قبوله.
 */

import type {
  BusinessType,
  CompetitorMention,
  Engine,
  EngineCoverage,
  EngineRow,
  MatrixRow,
  MentionKind,
  StoreProfile,
} from '@wakeelcheck/core';
import { parseJson, type LlmProvider } from '@wakeelcheck/llm';

// ── تطبيع عربي ───────────────────────────────────────────────

const DIACRITICS = /[ً-ْٰـ]/g;

/**
 * يوحّد صور الحرف العربي حتى تتطابق «دار الأناقة» مع «دار الاناقه».
 * التجار يكتبون أسماءهم بصور مختلفة، والنماذج تعيد كتابتها بصور أخرى.
 */
export function normalizeArabic(text: string): string {
  return text
    .replace(DIACRITICS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** كلمات عامة تسبق اسم المتجر ولا تميّزه. */
const GENERIC_PREFIXES = [
  'متجر',
  'محل',
  'موقع',
  'شركه',
  'مؤسسه',
  'موسسه',
  'سوق',
  'ستور',
  'store',
  'shop',
  'the',
];

function stripGeneric(name: string): string {
  const words = name.split(' ');
  const first = words[0];
  return words.length > 1 && first !== undefined && GENERIC_PREFIXES.includes(first)
    ? words.slice(1).join(' ')
    : name;
}

const LETTER = /[\p{L}\p{N}]/u;

/**
 * هل يظهر المصطلح في النص ككلمة قائمة بذاتها؟
 *
 * `\b` في JS لا يتعامل مع العربية، فنفحص المحرف المجاور يدوياً. بلا هذا
 * يطابق «دار» داخل «مدارس» ويُنتج ذكراً وهمياً.
 */
/**
 * اللواصق السابقة في العربية — مسرودة صراحةً لا مولَّدة بنمط.
 *
 * القائمة تُراجَع بالعين، والنمط لا يُراجَع. وكلّ إضافة هنا توسّع ما
 * يُقبَل، فالصراحة أهمّ من الإيجاز.
 *
 * ما بعد الاسم لا يدخل هذه القائمة: «داري» ليست «دار».
 */
const PROCLITICS = new Set([
  'و', 'ف', 'ب', 'ل', 'ك',
  'ال', 'وال', 'فال', 'بال', 'كال',
  'وبال', 'فبال', 'وكال', 'فكال',
  'لل', 'ولل', 'فلل',
  'وب', 'ول', 'وك', 'فب', 'فل', 'فك',
]);

/** اللواصق التي تحمل أل التعريف — أأمنها، لأنّ «ال» نادراً ما تكون من بنية الكلمة. */
const WITH_ARTICLE = new Set([
  'ال', 'وال', 'فال', 'بال', 'كال',
  'وبال', 'فبال', 'وكال', 'فكال',
  'لل', 'ولل', 'فلل',
]);

/**
 * هل ما قبل الاسم لاصقةٌ سابقة لا جزءٌ من كلمة؟
 *
 * ثلاثة شروط معاً:
 * ① ما بين حدّ الكلمة وبداية الاسم لاصقةٌ من القائمة أعلاه.
 * ② اللاصقة نفسها على حدّ كلمة — وإلّا فنحن داخل كلمة أطول («لمدارس»).
 * ③ اللاصقة الحاملة لأل التعريف تكفي وحدها؛ أمّا الحرف المفرد فيحتاج
 *    اسماً من كلمتين أو أطول من أربعة أحرف.
 *
 * الشرط ③ هو ما يمنع التصادم: «وردة» كلمةٌ قائمة والواو من بنيتها، ولو
 * قبلناها بلا شرط لطابقت «ردة». والاسم القصير من كلمة واحدة هو موضع
 * التصادم، فيبقى خارج التسامح.
 */
function precededByProclitic(haystack: string, at: number, needle: string): boolean {
  if (at === 0) return false;

  let start = at;
  while (start > 0 && LETTER.test(haystack[start - 1] ?? '')) start -= 1;

  // ② اللاصقة نفسها لا بدّ أن تبدأ عند حدّ.
  if (start === at) return false;

  const prefix = haystack.slice(start, at);
  if (!PROCLITICS.has(prefix)) return false;

  if (WITH_ARTICLE.has(prefix)) return true;

  // ③ الحرف المفرد وما يشبهه: تسامحٌ للأسماء المميّزة وحدها.
  return needle.includes(' ') || needle.length > 4;
}

/**
 * هل يرد الاسم في النص كلمةً قائمة؟
 *
 * `\b` لا تعمل مع العربية، فالحدّ يُفحص يدوياً. والسوابق الملتصقة جزءٌ
 * من تعريف الحدّ لا استثناءٌ عليه: «وبيت الأناقة» تحمل «بيت الأناقة»،
 * وإسقاطها كان يُنقص عدد المنافسين فيبدو المتجر أحسن حالاً ممّا هو —
 * L-027.
 *
 * الاتجاه عند الشكّ واحد: نُسقط ولا نخترع. القاعدة 06.
 */
export function containsTerm(haystack: string, needle: string): boolean {
  if (needle.length < 3) return false;

  let from = 0;
  for (;;) {
    const at = haystack.indexOf(needle, from);
    if (at === -1) return false;

    const before = at === 0 ? '' : (haystack[at - 1] ?? '');
    const afterIndex = at + needle.length;
    const after = afterIndex >= haystack.length ? '' : (haystack[afterIndex] ?? '');

    // ما بعد الاسم يبقى تحت الشرط الأصلي في الحالتين.
    if (!LETTER.test(after)) {
      if (!LETTER.test(before)) return true;
      if (precededByProclitic(haystack, at, needle)) return true;
    }

    from = at + 1;
  }
}

/** كل الصور التي قد يُكتب بها اسم المتجر في إجابة نموذج. */
export function storeAliases(profile: StoreProfile, brandName?: string): string[] {
  const aliases = new Set<string>();

  const bare = profile.domain.replace(/^www\./, '');
  aliases.add(normalizeArabic(bare));

  const label = bare.split('.')[0];
  if (label !== undefined && label.length >= 3) aliases.add(normalizeArabic(label));

  if (brandName !== undefined && brandName.trim().length > 0) {
    const normalized = normalizeArabic(brandName);
    aliases.add(normalized);
    aliases.add(stripGeneric(normalized));
  }

  return [...aliases].filter((a) => a.length >= 3);
}

/** هل ذُكر المتجر في هذه الإجابة؟ */
export function detectStoreMention(
  answerText: string,
  profile: StoreProfile,
  brandName?: string
): boolean {
  const haystack = normalizeArabic(answerText);
  return storeAliases(profile, brandName).some((alias) => containsTerm(haystack, alias));
}

// ── المنافسون ────────────────────────────────────────────────

const EXTRACT_RULES = `- انسخ كل اسم كما ورد حرفياً في النص، بلا تصحيح أو ترجمة، ولو كان بخطٍّ عريض بلا رابط.
- إن لم يُذكر أحد، أعِد {"competitors":[]}.
- لا تخترع اسماً غير موجود في النص.`;

/**
 * ما يُستخرج بنوع النشاط. 17 ديسمبر 2026: ChatGPT قال «أنصحك بـ Nike Training
 * Club» لتطبيق لياقة، والاستخراج لم يعدّه — كان يطلب «من يُشترى منه» فقط.
 */
const EXTRACT_SYSTEM: Record<BusinessType, string> = {
  store: `أنت تستخرج من إجابة محرك بحث أسماء الجهات التي يمكن أن يشتري منها الزبون.

أعِد JSON فقط بالشكل: {"competitors":[{"name":"...","domain":"..."|null,"kind":"store"|"marketplace"|"brand"}]}

القواعد:
- kind: "store" لمتجرٍ يبيع بنفسه، و"marketplace" لسوقٍ يبيع فيه بائعون كثيرون (أمازون، نون)، و"brand" لعلامةٍ تجارية أو مصنّع.
- لا تُدرج منصّات إنشاء المتاجر (سلة، زد، شوبيفاي) ولا مدناً ولا فئات منتجات.
${EXTRACT_RULES}`,
  service: `أنت تستخرج من إجابة محرك بحث أسماء الشركات أو الوكالات أو المزوّدين الذين ترشّحهم الإجابة لهذه الخدمة.

أعِد JSON فقط بالشكل: {"competitors":[{"name":"...","domain":"..."|null,"kind":"store"}]}

القواعد:
- كلّ جهةٍ تقدّم الخدمة نفسها منافس: kind = "store".
- لا تُدرج المنصّات العامّة ولا الأسواق ولا متاجر التطبيقات (أمازون، نون، جرير، App Store، Google Play)، ولا مدناً ولا أسماء أدوات عامّة.
${EXTRACT_RULES}`,
  app: `أنت تستخرج من إجابة محرك بحث أسماء التطبيقات التي ترشّحها الإجابة.

أعِد JSON فقط بالشكل: {"competitors":[{"name":"...","domain":"..."|null,"kind":"store"}]}

القواعد:
- كلّ تطبيقٍ مرشّح منافس: kind = "store".
- لا تُدرج متاجر التطبيقات (App Store، Google Play) ولا الأسواق (أمازون، نون، جرير) ولا الشركات المصنّعة للأجهزة.
${EXTRACT_RULES}`,
};

/**
 * أسواقٌ معروفة: سوقٌ مهما قال النموذج. وأسماءٌ لمنصّات إنشاء المتاجر: لا تُعدّ
 * منافساً أبداً — الزبون لا يشتري من «سلة»، بل من متجرٍ عليها. قوائم مغلقة
 * تُطبَّع كما تُطبَّع الأسماء، فـ«أمازون» و«امازون» واحد.
 */
const KNOWN_MARKETPLACES = [
  'amazon', 'amazon.sa', 'amazon.ae', 'أمازون', 'noon', 'noon.com', 'نون', 'aliexpress', 'علي إكسبريس', 'علي اكسبريس',
  'temu', 'تيمو', 'shein', 'شي إن', 'شي ان', 'ebay', 'إيباي', 'etsy', 'namshi', 'نمشي', 'trendyol', 'ترينديول',
];
const STORE_PLATFORMS = ['سلة', 'salla', 'زد', 'zid', 'shopify', 'شوبيفاي', 'woocommerce', 'ووكومرس'];

/**
 * لشركة خدمات أو تطبيق: متاجر التطبيقات والأسواق العامّة ليست منافساً. التطبيق
 * لا ينافس «App Store» بل يُحمَّل منه، وشركة SEO لا تنافس «جرير».
 */
const NOT_RIVALS_FOR_NON_STORES = [
  'app store', 'apple app store', 'the app store', 'appstore', 'آب ستور', 'اب ستور', 'متجر التطبيقات', 'متجر آبل',
  'google play', 'google play store', 'play store', 'جوجل بلاي', 'قوقل بلاي', 'غوغل بلاي', 'متجر جوجل بلاي',
  'jarir', 'jarir bookstore', 'جرير', 'مكتبة جرير', 'extra', 'اكسترا', 'إكسترا',
];

const MENTION_KINDS: readonly MentionKind[] = ['store', 'marketplace', 'brand'];

/** نوع الذكر — والتقارير القديمة بلا نوعٍ تُقرأ متاجر، كما كانت تُعرض. */
export function mentionKind(mention: CompetitorMention): MentionKind {
  return mention.kind ?? 'store';
}

interface ExtractedShape {
  competitors?: { name?: unknown; domain?: unknown; kind?: unknown }[];
}

/**
 * يستخرج المتاجر المذكورة في الإجابة، ويستبعد متجر العميل نفسه.
 *
 * الصمام: كل اسم يعود من النموذج يُتحقّق من وجوده حرفياً في النص. النماذج
 * تخترع أسماء تبدو معقولة، ومنافس مخترع في تقرير يُقدَّم كدليل يُدمّر
 * مصداقية المنتج كله.
 */
export interface ExtractedCompetitors {
  competitors: CompetitorMention[];
  /**
   * كلفة نداء الاستخراج.
   *
   * تُعاد ولا تُبتلع. الفحص الكامل يستخرج من أربعين إجابة، فأربعون نداءً
   * لا تُحسب تجعل الرقم المعروض أقلّ ممّا صُرف — وعليه يقف سقفُ الإنفاق.
   * نفس عقد `buildProfile` و`generateQuestions`.
   */
  costMicros: number;
}

/**
 * اسمٌ كما يُعرض للتاجر: بلا نجوم Markdown ولا اسمٍ بديل بين قوسين.
 *
 * نموذج الاستخراج ينسخ أحياناً تنسيق الإجابة: «أمازون السعودية ** (** Amazon.sa **)**».
 * فنحذف علامات التنسيق، ونأخذ ما قبل القوس لأنه الاسم كما ورد في النص،
 * فيتوحّد «نون» و«نون (Noon)» في منافسٍ واحد. والصمام بعدها لا يتغيّر:
 * الاسم الناتج يجب أن يظهر في نص الإجابة فعلاً. `answerText` نفسه لا يُمسّ (القاعدة 05).
 */
export function cleanName(raw: string): string {
  const plain = raw.replace(/[*_`#]+/g, ' ').replace(/\s+/g, ' ').trim();
  const open = plain.indexOf('(');
  if (open === -1) return plain;
  const before = plain.slice(0, open).trim();
  if (before.length >= 3) return before;
  const inside = plain.slice(open + 1).replace(/\).*$/, '').trim();
  return inside.length >= 3 ? inside : plain.replace(/[()]/g, '').trim();
}

export async function extractCompetitors(
  answerText: string,
  profile: StoreProfile,
  llm: LlmProvider,
  brandName?: string
): Promise<ExtractedCompetitors> {
  // نصٌّ فارغ لا يُنادى عليه أصلاً — فلا كلفة.
  if (answerText.trim().length === 0) return { competitors: [], costMicros: 0 };

  const type: BusinessType = profile.type ?? 'store';
  const response = await llm.complete({
    system: EXTRACT_SYSTEM[type],
    user: answerText,
    json: true,
    temperature: 0,
    maxTokens: 600,
  });

  let parsed: ExtractedShape;
  try {
    parsed = parseJson<ExtractedShape>(response.text);
  } catch {
    // ردّ معطوب: لا منافسين خير من منافسين مخترعين — لكنّ النداء كلّف،
    // والكلفة تُحسب على ما صُرف لا على ما نجح.
    return { competitors: [], costMicros: response.costMicros };
  }

  const haystack = normalizeArabic(answerText);
  const own = storeAliases(profile, brandName);
  const seen = new Set<string>();
  const out: CompetitorMention[] = [];

  for (const entry of parsed.competitors ?? []) {
    if (typeof entry?.name !== 'string') continue;

    const name = cleanName(entry.name);
    if (name.length < 3) continue;

    const normalized = normalizeArabic(name);

    // الصمام: لا يُقبل اسم لا يظهر في النص فعلاً.
    if (!containsTerm(haystack, normalized)) continue;

    // متجر العميل ليس منافساً لنفسه.
    if (own.some((alias) => alias === normalized || containsTerm(normalized, alias))) continue;

    if (seen.has(normalized)) continue;

    // منصّة إنشاء متاجر ليست منافساً — مهما قال النموذج.
    if (STORE_PLATFORMS.some((p) => normalizeArabic(p) === normalized)) continue;

    // خدمة أو تطبيق: لا أسواق ولا متاجر تطبيقات — مهما قال النموذج.
    if (
      type !== 'store' &&
      [...NOT_RIVALS_FOR_NON_STORES, ...KNOWN_MARKETPLACES].some((p) => normalizeArabic(p) === normalized)
    ) {
      continue;
    }
    seen.add(normalized);

    const domain = typeof entry.domain === 'string' && entry.domain.length > 0 ? entry.domain : null;
    const known = [normalized, domain === null ? '' : normalizeArabic(domain)].some((n) =>
      KNOWN_MARKETPLACES.some((m) => normalizeArabic(m) === n)
    );
    const said = MENTION_KINDS.find((k) => k === entry.kind) ?? 'store';

    out.push({
      name,
      domain,
      position: haystack.indexOf(normalized),
      kind: known ? 'marketplace' : said,
    });
  }

  // الترتيب بموضع الظهور، ثم إعادة الترقيم من 1.
  return {
    competitors: out
      .sort((a, b) => a.position - b.position)
      .map((mention, index) => ({ ...mention, position: index + 1 })),
    costMicros: response.costMicros,
  };
}

// ── حصة الصوت ────────────────────────────────────────────────

export interface MentionSummary {
  storeMentions: number;
  total: number;
  /** المنافسون مرتّبون بعدد مرات الذكر تنازلياً. */
  ranked: { name: string; domain: string | null; mentions: number }[];
}

/** يجمّع نتائج كل الإجابات في صورة واحدة — هذه لوحة «حصة الصوت». */
export function summarize(
  answers: readonly { storeMentioned: boolean; competitors: readonly CompetitorMention[] }[]
): MentionSummary {
  const counts = new Map<string, { name: string; domain: string | null; mentions: number }>();

  for (const answer of answers) {
    // متجر واحد يُحسب مرة واحدة لكل إجابة مهما تكرّر داخلها.
    const withinAnswer = new Set<string>();

    for (const competitor of answer.competitors) {
      const key = normalizeArabic(competitor.name);
      if (withinAnswer.has(key)) continue;
      withinAnswer.add(key);

      const existing = counts.get(key);
      if (existing === undefined) {
        counts.set(key, { name: competitor.name, domain: competitor.domain, mentions: 1 });
      } else {
        existing.mentions++;
        existing.domain ??= competitor.domain;
      }
    }
  }

  return {
    storeMentions: answers.filter((a) => a.storeMentioned).length,
    total: answers.length,
    ranked: [...counts.values()].sort((a, b) => b.mentions - a.mentions),
  };
}

/**
 * الحضور لكل محرّك على حدة — أساس المصفوفة.
 *
 * البيانات كلّها موجودة أصلاً: كلّ `EngineAnswer` تحمل `engine`
 * و`storeMentioned` و`competitors`. هذا تجميعٌ لا جمعُ بياناتٍ جديد.
 *
 * **مصدر «لم يُقَس».** الإصدار اقترح ربطها بـ`warnings`، وفضّلتُ الفرق بين
 * `planned` و`answers`: المحرّك المطلوب الذي لم تعد منه إجابة واحدة لم
 * يُقَس، سواءٌ سقط أو لم يُعَدّ أصلاً. هذا فرقٌ بنيوي، بينما `warnings`
 * نصٌّ حرّ تحليلُه هشّ وينكسر بتغيير صياغة رسالة.
 *
 * والترتيب هو ترتيب `planned` لا ترتيب وصول الإجابات، فيبقى كلّ عمود في
 * مكانه بين فحص وآخر.
 */
export function summarizeByEngine(
  answers: readonly {
    engine: Engine;
    storeMentioned: boolean;
    competitors: readonly CompetitorMention[];
  }[],
  planned: readonly Engine[]
): EngineRow[] {
  return planned.map((engine) => {
    const mine = answers.filter((a) => a.engine === engine);

    // لا إجابة ⇒ ثقب. عرضه غياباً يجعل التاجر يقرأ عطلاً عندنا
    // غياباً عنده — القاعدة 06.
    if (mine.length === 0) {
      return { engine, coverage: 'not_measured', storeMentions: 0, answers: 0, ranked: [] };
    }

    // نفس مفتاح الهوية المستعمل في summarize: اختلاف التهجئة ليس منافساً
    // جديداً، وإلّا حُسب في المرحلة 4 تغيُّراً أسبوعياً وهو الاسم نفسه.
    const counts = new Map<string, { name: string; domain: string | null; mentions: number }>();

    for (const a of mine) {
      const withinAnswer = new Set<string>();

      for (const competitor of a.competitors) {
        const key = normalizeArabic(competitor.name);
        if (withinAnswer.has(key)) continue;
        withinAnswer.add(key);

        const existing = counts.get(key);
        if (existing === undefined) {
          counts.set(key, { name: competitor.name, domain: competitor.domain, mentions: 1 });
        } else {
          existing.mentions++;
          existing.domain ??= competitor.domain;
        }
      }
    }

    const storeMentions = mine.filter((a) => a.storeMentioned).length;

    return {
      engine,
      coverage: storeMentions > 0 ? 'mentioned' : 'absent',
      storeMentions,
      answers: mine.length,
      ranked: [...counts.values()]
        .sort((a, b) => b.mentions - a.mentions)
        .map((c) => ({ name: c.name, domain: c.domain, position: 1 })),
    };
  });
}


/**
 * يبني شبكة المصفوفة من مخرَج `summarizeByEngine`.
 *
 * صفٌّ للمتجر ثمّ صفٌّ لكل منافس، وعمودٌ لكل محرّك. البنية هنا لا في
 * المكوّن، لأنّ توحيد الهوية عبر المحرّكات منطقٌ يستحقّ اختباراً:
 * «بيت الأناقة» من محرّك و«بيت الاناقه» من آخر صفٌّ واحد لا صفّان.
 *
 * وحالة الخانة تأتي من حالة العمود أولاً: عمودٌ لم يُقَس تكون كلّ خاناته
 * `not_measured` — لا نقول عن منافسٍ إنّه غائبٌ من سطحٍ لم نسأله أصلاً.
 */
export function buildMatrix(
  byEngine: readonly EngineRow[],
  storeLabel: string
): MatrixRow[] {
  const engines = byEngine.map((r) => r.engine);

  const storeRow: MatrixRow = {
    name: storeLabel,
    domain: null,
    isStore: true,
    cells: byEngine.map((r) => ({ engine: r.engine, state: r.coverage })),
    present: byEngine.filter((r) => r.coverage === 'mentioned').length,
    measured: byEngine.filter((r) => r.coverage !== 'not_measured').length,
  };

  // اتحاد المنافسين بمفتاح موحَّد، مع الاحتفاظ بأول تهجئة ظهرت.
  const identity = new Map<string, { name: string; domain: string | null; at: Set<string> }>();

  for (const row of byEngine) {
    for (const competitor of row.ranked) {
      const key = normalizeArabic(competitor.name);
      const existing = identity.get(key);
      if (existing === undefined) {
        identity.set(key, {
          name: competitor.name,
          domain: competitor.domain,
          at: new Set([row.engine]),
        });
      } else {
        existing.at.add(row.engine);
        existing.domain ??= competitor.domain;
      }
    }
  }

  const rivalRows: MatrixRow[] = [...identity.values()].map((c) => {
    const cells = engines.map((engine) => {
      const column = byEngine.find((r) => r.engine === engine);
      // حالة العمود تسبق حضور الاسم: لا غيابَ من سطحٍ لم يُسأل.
      const state: EngineCoverage =
        column === undefined || column.coverage === 'not_measured'
          ? 'not_measured'
          : c.at.has(engine)
            ? 'mentioned'
            : 'absent';
      return { engine, state };
    });

    return {
      name: c.name,
      domain: c.domain,
      isStore: false,
      cells,
      present: cells.filter((x) => x.state === 'mentioned').length,
      measured: cells.filter((x) => x.state !== 'not_measured').length,
    };
  });

  // الأكثر حضوراً أولاً — التاجر يريد أن يعرف من يتصدّر عليه.
  rivalRows.sort((a, b) => b.present - a.present);

  return [storeRow, ...rivalRows];
}
