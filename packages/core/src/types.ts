/**
 * العقود المشتركة لكل حزم وكيل تشيك.
 *
 * هذا الملف هو المرجع الوحيد لأشكال البيانات. لا يستورد شيئاً، ولا يحتوي منطقاً —
 * تغييره يعني تغيير عقد بين حزمتين، فتعامل معه كواجهة عامة.
 */

export type Platform = 'salla' | 'zid' | 'shopify' | 'woocommerce' | 'magento' | 'custom';

/**
 * الأسطح التي نسأل.
 *
 * إضافة عضو هنا **لا تُشغّله**: `ScanPlan.engines` تعدّد صراحةً ما يُسأل،
 * وما لم يُذكر فيها لا يُنادى ولا يُكلّف ولا يظهر عموداً. يحرس ذلك اختبارٌ
 * في `packages/pipeline`.
 */
export type Engine = 'chatgpt' | 'ai_overviews' | 'ai_mode' | 'perplexity' | 'copilot';

export type ScanKind = 'quick' | 'full' | 'monitor';

export type ScanStatus = 'queued' | 'running' | 'done' | 'failed';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type QuestionIntent = 'discovery' | 'price' | 'shipping' | 'comparison';

/** كل نص يظهر للمستخدم يأتي بلغتين — الواجهة تختار حسب locale. */
export interface Bilingual {
  ar: string;
  en: string;
}

// ─────────────────────────────────────────────────────────────
// ملف المتجر — ما نعرفه قبل طرح أي سؤال
// ─────────────────────────────────────────────────────────────

/**
 * نوع النشاط: متجرٌ يبيع منتجات، أم شركة تبيع خدمة، أم تطبيق.
 *
 * 17 ديسمبر 2026: شركة SEO وشات بوت (tmken.sa) سُئل عنها كمتجر «منتجات
 * رقمية» فجاء جرير، ووكالة وتطبيق رسبا في سبع قواعد منتجات لا تخصّهما.
 * النوع يقرّر الأسئلة والقواعد والكلام في التقرير.
 */
export type BusinessType = 'store' | 'service' | 'app';

export interface StoreProfile {
  domain: string;
  /** غائبٌ في التقارير قبل 17 ديسمبر 2026 — يُقرأ متجراً. */
  type?: BusinessType;
  /** `custom` حين لا بصمة منصّةٍ معروفة — لا يُخمَّن. */
  platform: Platform;
  /** ما يقدّمه بالدقّة وبكلمات زبونه: «عبايات نسائية»، «خدمات SEO وشات بوت للمتاجر». */
  category: string;
  /** المدينة إن ذُكرت صراحةً، وإلا null. */
  city: string | null;
  /**
   * البلد بالعربية («الكويت») من النطاق والهاتف ولغة الصفحة والعملة — أدلّةٌ
   * في الصفحة لا تخمينُ نموذج. بلا دليلٍ: null، فلا يُذكر في الأسئلة.
   */
  country: string | null;
  /** BCP-47، مثل "ar-SA". */
  locale: string;
  currency: string | null;
  /** حتى 10 روابط منتجات — القواعد تُقيَّم عليها لا على الصفحة الرئيسية. */
  productUrls: string[];
}

// ─────────────────────────────────────────────────────────────
// المرآة
// ─────────────────────────────────────────────────────────────

export interface BuyingQuestion {
  id: string;
  text: string;
  intent: QuestionIntent;
}

/**
 * من ذُكر في الإجابة: متجرٌ منافس مباشر، أم سوقٌ يبيع الجميع (أمازون، نون)،
 * أم علامةٌ تجارية لمصنّع. للتاجر فرقٌ كبير بين «ذهب زبوني إلى منافسي» و«ذهب إلى نون».
 */
export type MentionKind = 'store' | 'marketplace' | 'brand';

export interface CompetitorMention {
  name: string;
  domain: string | null;
  /** ترتيب أول ظهور في نص الإجابة. 1 = الأول. */
  position: number;
  /** غائبٌ في التقارير المحفوظة قبل 5 ديسمبر 2026 — يُقرأ متجراً (`mentionKind`). */
  kind?: MentionKind;
}

/**
 * العقد المركزي: هذا ما يبيعه المنتج.
 *
 * `answerText` يُخزَّن حرفياً كما خرج من المحرك. لا تنظيف، لا اقتصاص،
 * لا إعادة صياغة — تعديله يُبطل قيمته كدليل.
 */
export interface EngineAnswer {
  questionId: string;
  engine: Engine;
  answerText: string;
  citedUrls: string[];
  storeMentioned: boolean;
  competitors: CompetitorMention[];
  /** ISO 8601. */
  capturedAt: string;
  /** التكلفة بالدولار × 1e6، للمحاسبة الدقيقة بلا كسور عشرية. */
  costMicros: number;
}

/**
 * حالة المتجر عند محرّك واحد.
 *
 * ثلاث حالات لا اثنتان. `not_measured` ليست `absent`: محرّك سقط اليوم
 * يترك ثقباً، وعرضه كغياب يجعل التاجر يقرأ عطلاً عندنا غياباً عنده —
 * خرق صامت للقاعدة 06.
 */
export type EngineCoverage = 'mentioned' | 'absent' | 'not_measured';

/** صفٌّ واحد في المصفوفة — محرّك واحد وما ظهر فيه. */
export interface EngineRow {
  engine: Engine;
  coverage: EngineCoverage;
  /** كم إجابة من هذا المحرّك ذُكر فيها المتجر. */
  storeMentions: number;
  /** كم إجابة عادت من هذا المحرّك. صفر ⇒ `not_measured`. */
  answers: number;
  /** المنافسون في إجابات هذا المحرّك وحده، مرتّبون تنازلياً. */
  ranked: readonly CompetitorMention[];
}

/** حالة خانة واحدة في المصفوفة. */
export interface MatrixCell {
  engine: Engine;
  state: EngineCoverage;
}

/**
 * صفٌّ في المصفوفة — المتجر أو منافس، وحضورُه عبر الأسطح.
 *
 * الهوية موحَّدة عبر المحرّكات: «بيت الأناقة» و«بيت الاناقه» صفٌّ واحد،
 * وإلّا ظهر الاسم مرّتين وبدا منافسَين اثنين.
 */
export interface MatrixRow {
  name: string;
  domain: string | null;
  /** صفُّ المتجر يُميَّز بصرياً — هو ما جاء التاجر ليراه. */
  isStore: boolean;
  cells: readonly MatrixCell[];
  /** كم عموداً ظهر فيه. */
  present: number;
  /** كم عموداً قِيس فعلاً — مقام النسبة، فلا يُحسب ما لم يُقَس. */
  measured: number;
}

/**
 * لماذا لم يُفحص منافسٌ ظهر في المصفوفة.
 *
 * يُذكر ولا يُحذف. منافسٌ سقط بلا سبب معروض يجعل التاجر يقرأ القائمة
 * كاملةً وهي ناقصة — القاعدة 06 على من غاب كما على من حضر.
 */
export type RivalSkipReason =
  /** اسمٌ بلا نطاق: لا شيء نفحصه. */
  | 'no_domain'
  /** تجاوز السقف — السقف يحمي الزمن والميزانية، لا يخفي أحداً. */
  | 'over_cap'
  /** النطاق موجود ولم يُجب. */
  | 'unreachable';

export interface RivalSkipped {
  name: string;
  domain: string | null;
  reason: RivalSkipReason;
}

/**
 * اختلافٌ **مرصود** بين المتجر ومنافس — قاعدةٌ ضبطها أحدهما دون الآخر.
 *
 * «مرصود» لا «سبب». أن يضبط منافسٌ قاعدةً وأن يظهر في سبعة محرّكات
 * واقعتان رأيناهما؛ وأنّ الأولى هي ما صنعت الثانية ادّعاءٌ لم نقسه.
 * القاعدة 06 على السببية كما هي على الأرقام: لا نسبة بلا دليل.
 *
 * `evidence` من الطرف الذي **نجح** دائماً — هو وحده عنده ما يُرى.
 */
export interface ObservedDifference {
  ruleKey: string;
  weight: number;
  detail: Bilingual;
  evidence: string;
}

/** منافسٌ فُحص بنفس القواعد التي فُحص بها المتجر. */
export interface RivalProfile {
  name: string;
  domain: string;
  /** كم محرّكاً ذكره — وهو سبب اختياره للفحص. */
  present: number;
  /** كم محرّكاً قِيس فعلاً، فلا يُقرأ «٣ من ٧» وقد قِيس أربعة. */
  measured: number;
  /** جاهزيته بنفس الميزان الموزون — قابلة للمقارنة برقم المتجر. */
  score: number;
  /** ما ضبطه ولم يضبطه المتجر، الأثقل وزناً أولاً — ترتيب الإصلاح. */
  ahead: readonly ObservedDifference[];
  /** ما ضبطه المتجر ولم يضبطه — يوازن الصورة فلا تُقرأ إدانةً. */
  behind: readonly ObservedDifference[];
}

/**
 * ملفّ المنافسين: من يسبقك، وبأي اختلافٍ مرصود.
 *
 * السقف جزءٌ من التقرير لا إعداد مخفيّ: من رأى ثلاثة وجب أن يعرف أنّ
 * ثلاثة هو ما فُحص، لا ما وُجد.
 */
export interface RivalReport {
  profiled: readonly RivalProfile[];
  skipped: readonly RivalSkipped[];
  /** السقف المطبَّق فعلاً. */
  cap: number;
  /** درجة المتجر وقت المقارنة — بلا مرجع لا معنى لرقم المنافس. */
  storeScore: number;
}

/**
 * نبرة النشرة الأسبوعية.
 *
 * - `alert`: ما يستحقّ القطع — اختفاء، أو قاعدةٌ انكسرت، أو اسمٌ جديد ظهر في
 *   محرّكين فأكثر. اسمٌ في محرّكٍ واحد تقلّبٌ عاديّ: سطرٌ لا إنذار.
 * - `good`: تحسّنٌ في ظهورك أو موقعك بلا سوء.
 * - `quiet`: قورن ولا شيء يستدعي تدخّلاً.
 * - `incomparable`: لم يُقارَن الظهور ولم تتغيّر القواعد — لا يُدّعى هدوء.
 * - `baseline`: أوّل قياس — لا ماضيَ يُقارَن به بعد.
 */
export type DigestTone = 'alert' | 'good' | 'quiet' | 'incomparable' | 'baseline';

/** أين يقف المتجر الآن — من القياس الأخير وحده، لا من المقارنة. */
export interface Standing {
  /** كم إجابةً ذكرته، من كم إجابةٍ قِيست. */
  mentioned: number;
  answers: number;
  /** الأكثر ذكراً، وعددُ إجابات كلّ اسم. فارغةٌ إن لم يتكرّر اسم. */
  top: readonly { name: string; answers: number }[];
  /** أثقل ما يُصلَح في الموقع، أو `null` إن نجحت القواعد كلّها. */
  next: Bilingual | null;
}

/** ما يقرؤه التاجر عن أسبوعه — تبنيه `weeklyDigest` من `diffScans`. */
export interface Digest {
  tone: DigestTone;
  headline: Bilingual;
  /** الأخبار، الأهمّ أولاً. */
  lines: readonly Bilingual[];
  /** غائبةٌ في النشرات المحفوظة قبل 24 ديسمبر 2026. */
  standing?: Standing;
  /** على ماذا بُني الحكم — يُعرض دائماً، فلا يُقرأ الخبر بلا مقامه. */
  basis: Bilingual;
}

export interface ShareOfVoice {
  /** كم مرة ذُكر المتجر من إجمالي الإجابات. */
  store: number;
  /** أكثر منافس ذُكر، أو null إن لم يُذكر أحد. */
  top: CompetitorMention | null;
  /** إجمالي الإجابات المفحوصة. */
  total: number;
  /**
   * تفصيل لكل محرّك — إضافةً إلى الإجمالي أعلاه لا بدلاً منه.
   *
   * الترتيب هو ترتيب المحرّكات المطلوبة في الخطة، فيبقى العمود في مكانه
   * حتى حين لا يعود منه شيء.
   */
  byEngine: readonly EngineRow[];
}

// ─────────────────────────────────────────────────────────────
// الأمان
// ─────────────────────────────────────────────────────────────

export type SecurityKind =
  | 'domain_expiry'
  | 'tls_expiry'
  | 'no_dmarc'
  | 'no_spf'
  | 'exposed_secret'
  | 'dangling_cname'
  | 'missing_headers'
  | 'cookie_flags'
  | 'mixed_content'
  | 'directory_listing';

export interface SecurityFinding {
  kind: SecurityKind;
  severity: Severity;
  title: Bilingual;
  detail: Bilingual;
  /**
   * دليل مطموس دائماً. لا يحتوي قيمة سرّ كاملة في أي حال —
   * مرّر كل قيمة على `maskSecret` قبل وضعها هنا.
   */
  evidence: string;
  /** ISO 8601 لما ينتهي (نطاق أو شهادة). */
  expiresAt?: string;
}

// ─────────────────────────────────────────────────────────────
// الجاهزية
// ─────────────────────────────────────────────────────────────

export interface RuleResult {
  /** مفتاح دلالي مثل "schema.product" — لا أرقام. */
  key: string;
  passed: boolean;
  weight: number;
  detail: Bilingual;
  evidence: string;
  /** كود جاهز للصق يُصلح الإخفاق، إن وُجد. */
  fixSnippet?: string;
}

// ─────────────────────────────────────────────────────────────
// نتيجة الفحص — ما ترجعه GET /api/scan/:id
// ─────────────────────────────────────────────────────────────

export interface ScanResult {
  id: string;
  kind: ScanKind;
  status: ScanStatus;
  profile: StoreProfile | null;
  questions: BuyingQuestion[];
  answers: EngineAnswer[];
  security: SecurityFinding[];
  rules: RuleResult[];
  shareOfVoice: ShareOfVoice;
  /**
   * ملفّ المنافسين — اختياري عمداً.
   *
   * فحص المنافسين زياراتُ شبكة إضافية، وموضعُ تشغيلها (نفس الطلب أو طلبٌ
   * ثانٍ أو عامل) قرارٌ ينتظر قياس مهلة Vercel (#9). فالحقل غيابُه حالةٌ
   * مشروعة تعني «لم يُطلب بعد» لا «لا منافس له».
   */
  rivals?: RivalReport;
  /** نشرة المتابعة: ما تغيّر منذ الفحص السابق. لفحوص المتابعة وحدها. */
  digest?: Digest;
  /**
   * ما لم يكتمل ولماذا: «chatgpt/q1: chatgpt exceeded 31000ms».
   *
   * يُحفظ لأن «لا إجابة» بلا سبب لا تُشخَّص ولا تُشرح للتاجر. رسائلُ
   * أخطاءٍ عامة فقط — لا مفتاح فيها ولا عنوان اتصال (القاعدة 01).
   */
  warnings?: string[];
  error?: string;
}

// ─────────────────────────────────────────────────────────────
// الجلب
// ─────────────────────────────────────────────────────────────

export interface FetchResult {
  status: number;
  /** أسماء الترويسات بحروف صغيرة. */
  headers: Record<string, string>;
  body: string;
  /** زمن وصول الترويسات بالمللي ثانية، مقيساً من الخادم لا من المتصفح. */
  ttfbMs: number;
  /** الرابط النهائي بعد إعادات التوجيه. */
  finalUrl: string;
  /** عدد إعادات التوجيه المتبعة. */
  redirects: number;
}

export interface FetchOptions {
  timeoutMs?: number;
  maxBytes?: number;
  method?: 'GET' | 'HEAD';
  headers?: Record<string, string>;
  maxRedirects?: number;
}
