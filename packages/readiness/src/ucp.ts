/**
 * قراءة ملف UCP — `/.well-known/ucp`.
 *
 * UCP (Universal Commerce Protocol) معيارٌ مفتوح تقرؤه وكلاء التسوّق لتعرف ما
 * يستطيعون فعله في المتجر: البحث في الكتالوج، والسلة، والدفع. وGoogle تطلب
 * نشره في هذا المسار (developers.google.com/merchant/ucp، «Publish your UCP
 * profile at /.well-known/ucp»).
 *
 * ما رأيناه على متاجر خليجية حقيقية في 16 ديسمبر 2026:
 * - سلة: بحث وسلة ودفع (Apple Pay بمدى وفيزا وماستركارد).
 * - Shopify: بحث وسلة ودفع.
 * - زد: بحث ورابط شراء (`permalink`) فقط، بلا معالج دفع.
 *
 * الملف يولّده المنصّة لا التاجر، فشكله قد يتغيّر بين الإصدارات. لذلك نقرأ
 * بتسامح: الكائن أو المصفوفة، داخل `ucp` أو في الجذر. ولا نُصدر حكماً إلا على
 * ما وجدناه فعلاً — ملفٌّ لا يُقرأ يُعامَل كغائب، لا كناجح.
 */

export interface UcpProfile {
  /** «2026-08-25»، أو null إن غاب. */
  version: string | null;
  /** أسماء القدرات كما وردت: «dev.ucp.shopping.checkout». */
  capabilities: string[];
  /** أسماء الخدمات: «dev.ucp.shopping». */
  services: string[];
  /** طرق النقل المعلنة: rest، mcp، embedded. */
  transports: string[];
  /** معالجات الدفع بأسمائها المقروءة: «Apple Pay». */
  paymentHandlers: string[];
}

type Obj = Record<string, unknown>;

function isObj(v: unknown): v is Obj {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/** أسماء مدخلات قسمٍ يأتي كائناً (المفتاح هو الاسم) أو مصفوفةً (`name`). */
function namesOf(section: unknown): string[] {
  if (isObj(section)) return Object.keys(section);
  if (Array.isArray(section)) {
    return section
      .map((item) => (isObj(item) ? (item['name'] ?? item['id']) : item))
      .filter((n): n is string => typeof n === 'string' && n.length > 0);
  }
  return [];
}

function entriesOf(section: unknown): unknown[] {
  if (isObj(section)) return Object.values(section).flatMap((v) => (Array.isArray(v) ? v : [v]));
  if (Array.isArray(section)) return section;
  return [];
}

/** اسمٌ يفهمه التاجر لكل معالج دفع: `name` ثم `type` ثم مفتاح القسم. */
function paymentNames(section: unknown): string[] {
  const out: string[] = [];
  if (isObj(section)) {
    for (const [key, value] of Object.entries(section)) {
      const items = Array.isArray(value) ? value : [value];
      for (const item of items) {
        const name = isObj(item) ? (item['name'] ?? item['type'] ?? key) : key;
        if (typeof name === 'string' && name.length > 0) out.push(name);
      }
    }
  } else if (Array.isArray(section)) {
    for (const item of section) {
      const name = isObj(item) ? (item['name'] ?? item['type'] ?? item['id']) : item;
      if (typeof name === 'string' && name.length > 0) out.push(name);
    }
  }
  return [...new Set(out)];
}

/** يُرجع null حين لا يوجد ملف، أو حين لا يكون JSON يحمل `ucp`. */
export function parseUcp(text: string | null): UcpProfile | null {
  if (text === null || text.trim().length === 0) return null;

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    // صفحة HTML أُعيدت بحالة 200 لمسار غير موجود — ليست ملف UCP.
    return null;
  }
  if (!isObj(json)) return null;

  const root = json['ucp'];
  if (!isObj(root)) return null;

  const version = typeof root['version'] === 'string' ? root['version'] : null;
  const transports = new Set<string>();
  for (const entry of entriesOf(root['services'])) {
    if (isObj(entry) && typeof entry['transport'] === 'string') transports.add(entry['transport']);
  }

  return {
    version,
    capabilities: namesOf(root['capabilities']),
    services: namesOf(root['services']),
    transports: [...transports],
    paymentHandlers: paymentNames(root['payment_handlers'] ?? json['payment_handlers']),
  };
}

/** هل يعلن الملف قدرةً بعينها؟ المقارنة على آخر الاسم: «catalog.search». */
export function hasCapability(profile: UcpProfile | null, suffix: string): boolean {
  if (profile === null) return false;
  return profile.capabilities.some((c) => c === suffix || c.endsWith(`.${suffix}`));
}
