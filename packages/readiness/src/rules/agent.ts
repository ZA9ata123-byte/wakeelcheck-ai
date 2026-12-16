/**
 * قواعد جاهزية المتجر لوكلاء التسوّق.
 *
 * السؤال غير سؤال الجاهزية الأساسية. تلك تسأل: هل يقرأ محرّك البحث الذكي
 * متجرك ليذكره في إجابة؟ وهذه تسأل: لو طلب مشترٍ من وكيلٍ أن يشتري له، هل
 * يجد الوكيل متجرك، ويفهم منتجاتك، ويُتمّ الشراء؟
 *
 * المصادر (قُرئت في 16 ديسمبر 2026):
 * - ملف UCP في `/.well-known/ucp`: developers.google.com/merchant/ucp.
 * - بيانات المنتج التي توصي بها Google لقوائم التجّار: المعرّفات (gtin، sku،
 *   mpn)، والوصف، والشحن `shippingDetails`، وسياسة الإرجاع
 *   `hasMerchantReturnPolicy` — ويجوز إعلانهما مرّة على مستوى `Organization`.
 * - وكلاء المستخدم (ChatGPT-User، Perplexity-User، Claude-User) يزورون الصفحة
 *   بطلب المشتري. وOpenAI وPerplexity تقولان إن robots.txt «قد لا ينطبق»
 *   عليهم، لذلك وزن قاعدتهم خفيف: حظرهم إشارة نيّة لا قفلٌ مضمون.
 *
 * لا تكرّر هذه القواعد ما في الجاهزية الأساسية: السعر والعملة والتوفّر هناك.
 */

import type { Rule, ScanContext } from '../context.ts';
import { result } from '../context.ts';
import { isAllowed } from '../robots.ts';
import { readPage, type PageFacts } from '../jsonld.ts';
import { hasCapability } from '../ucp.ts';

// ── أدوات ────────────────────────────────────────────────────

function filled(value: unknown): boolean {
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number') return true;
  if (Array.isArray(value)) return value.some(filled);
  if (value !== null && typeof value === 'object') return Object.keys(value).length > 0;
  return false;
}

/** هل في الصفحة عقدة من هذه الأنواع تحمل أحد هذه المفاتيح بقيمة؟ */
function nodeHas(facts: PageFacts, types: readonly string[], keys: readonly string[]): boolean {
  return facts.jsonLd.some(
    (n) => n.types.some((t) => types.includes(t)) && keys.some((k) => filled(n.raw[k]))
  );
}

/** هل في الصفحة أيّ عقدة تحمل أحد هذه المفاتيح، أو من أحد هذه الأنواع؟ */
function anyNode(facts: PageFacts, keys: readonly string[], types: readonly string[]): boolean {
  return facts.jsonLd.some(
    (n) => keys.some((k) => filled(n.raw[k])) || n.types.some((t) => types.includes(t))
  );
}

function productPages(ctx: ScanContext): PageFacts[] {
  return ctx.products.map(readPage);
}

function allPages(ctx: ScanContext): PageFacts[] {
  return [readPage(ctx.home), ...ctx.products.map(readPage)];
}

const UCP_PATH = '/.well-known/ucp';

// ── يجدك: هل يعرف الوكيل ما يستطيع فعله في متجرك؟ ──────────────

const ucpProfile: Rule = {
  key: 'agent.ucp_profile',
  weight: 8,
  active: true,
  evaluate(ctx) {
    const ucp = ctx.ucp ?? null;
    const passed = ucp !== null && ucp.version !== null;

    return result(
      passed,
      {
        ar: passed
          ? 'متجرك ينشر ملف UCP — وكلاء التسوّق يعرفون منه ما يستطيعون فعله فيه'
          : 'لا يوجد ملف UCP في متجرك — الوكيل لا يجد دليلاً رسمياً على ما يستطيع فعله فيه',
        en: passed
          ? 'Your store publishes a UCP profile — shopping agents read it to learn what they can do'
          : 'No UCP profile found — agents have no official guide to what they can do in your store',
      },
      ucp !== null && passed
        ? `GET ${UCP_PATH} → version ${ucp.version ?? '—'}, transports: ${ucp.transports.join(', ') || '—'}`
        : ucp === null
          ? `GET ${UCP_PATH} → not found`
          : `GET ${UCP_PATH} → no version`,
      passed
        ? undefined
        : `GET https://${ctx.domain}${UCP_PATH}\n` +
            '{ "ucp": { "version": "2026-08-25", "services": { ... }, "capabilities": { ... } } }\n' +
            '// سلة وShopify وزد تولّد هذا الملف تلقائياً. إن غاب في متجرٍ على إحداها فراسل دعم المنصّة.'
    );
  },
};

const ucpCatalog: Rule = {
  key: 'agent.ucp_catalog',
  weight: 6,
  active: true,
  evaluate(ctx) {
    const ucp = ctx.ucp ?? null;
    const search = hasCapability(ucp, 'shopping.catalog.search');
    const lookup = hasCapability(ucp, 'shopping.catalog.lookup');
    const passed = search || lookup;

    return result(
      passed,
      {
        ar: passed
          ? 'الوكيل يستطيع البحث في منتجاتك مباشرةً عبر ملف UCP'
          : 'الوكيل لا يستطيع البحث في كتالوجك عبر UCP — عليه أن يتصفّح صفحاتك واحدة واحدة',
        en: passed
          ? 'Agents can search your catalog directly through UCP'
          : 'Agents cannot search your catalog through UCP — they must browse page by page',
      },
      ucp === null
        ? `no UCP profile`
        : `catalog.search=${search ? 'yes' : 'no'} catalog.lookup=${lookup ? 'yes' : 'no'}`
    );
  },
};

/**
 * وكلاء المستخدم: الزيارة التي يطلبها المشتري نفسه («افتح هذا المتجر وقارن»).
 * أسماؤهم من توثيق OpenAI وPerplexity وAnthropic.
 */
const USER_FETCHERS = ['ChatGPT-User', 'Perplexity-User', 'Claude-User'] as const;

const userFetchers: Rule = {
  key: 'agent.user_fetchers',
  weight: 3,
  active: true,
  evaluate(ctx) {
    const blocked = USER_FETCHERS.filter((agent) => !isAllowed(ctx.robots, agent, '/'));
    const passed = blocked.length === 0;

    return result(
      passed,
      {
        ar: passed
          ? 'robots.txt لا يحظر الوكلاء الذين يزورون متجرك بطلب المشتري'
          : `robots.txt يحظر ${blocked.join(' و')} — هؤلاء يزورون متجرك حين يطلب المشتري ذلك`,
        en: passed
          ? 'robots.txt does not block agents visiting on a shopper’s request'
          : `robots.txt blocks ${blocked.join(', ')} — they visit when a shopper asks them to`,
      },
      USER_FETCHERS.map((a) => `${a}: ${blocked.includes(a) ? 'blocked' : 'allowed'}`).join(' · '),
      passed ? undefined : blocked.map((a) => `User-agent: ${a}\nAllow: /`).join('\n\n')
    );
  },
};

// ── يفهمك: هل يقارن الوكيل منتجك بغيره بثقة؟ ────────────────────

const ID_KEYS = ['sku', 'gtin', 'gtin8', 'gtin12', 'gtin13', 'gtin14', 'mpn', 'isbn'] as const;

const productIds: Rule = {
  key: 'agent.product_ids',
  weight: 6,
  active: true,
  needs: 'products',
  evaluate(ctx) {
    const pages = productPages(ctx);
    const hits = pages.filter((f) => nodeHas(f, ['product', 'offer'], ID_KEYS)).length;
    const passed = hits > 0;

    return result(
      passed,
      {
        ar: passed
          ? 'منتجاتك تحمل معرّفاً (SKU أو GTIN) — الوكيل يطابقها ويقارنها بثقة'
          : pages.length === 0
            ? 'لم نعثر على صفحات منتجات لفحص معرّفاتها'
            : 'منتجاتك بلا معرّف (SKU أو GTIN) — الوكيل لا يتأكّد أنه يقارن المنتج نفسه',
        en: passed
          ? 'Products carry an identifier (SKU or GTIN)'
          : pages.length === 0
            ? 'No product pages found to check identifiers'
            : 'Products have no identifier (SKU or GTIN)',
      },
      `${hits}/${pages.length} product page(s) carry sku/gtin/mpn`,
      passed ? undefined : '"sku": "ABY-1042",\n"gtin13": "6281234567890"'
    );
  },
};

const productBasics: Rule = {
  key: 'agent.product_basics',
  weight: 5,
  active: true,
  needs: 'products',
  evaluate(ctx) {
    const pages = productPages(ctx);
    const complete = (f: PageFacts): boolean =>
      f.jsonLd.some(
        (n) =>
          n.types.includes('product') &&
          filled(n.raw['name']) &&
          filled(n.raw['image']) &&
          filled(n.raw['description'])
      );
    const hits = pages.filter(complete).length;
    const passed = hits > 0;

    return result(
      passed,
      {
        ar: passed
          ? 'مخطط المنتج يحمل الاسم والصورة والوصف'
          : pages.length === 0
            ? 'لم نعثر على صفحات منتجات لفحص الاسم والصورة والوصف'
            : 'مخطط المنتج ينقصه الاسم أو الصورة أو الوصف — الوكيل يعرض للمشتري ما يجده فيه',
        en: passed
          ? 'Product schema carries name, image and description'
          : pages.length === 0
            ? 'No product pages found to check name, image and description'
            : 'Product schema is missing name, image or description',
      },
      `${hits}/${pages.length} product page(s) carry name+image+description`,
      passed
        ? undefined
        : '"name": "عباية سوداء",\n"image": ["https://DOMAIN/abaya.jpg"],\n"description": "عباية كريب بقصّة واسعة…"'
    );
  },
};

/**
 * الشحن والإرجاع: يجوز إعلانهما على العرض أو مرّة واحدة على مستوى المتجر
 * (`Organization`) كما توصي Google — فنقرأ الرئيسية وصفحات المنتجات معاً.
 */
const shipping: Rule = {
  key: 'agent.shipping',
  weight: 5,
  active: true,
  evaluate(ctx) {
    const pages = allPages(ctx);
    const passed = pages.some((f) =>
      anyNode(f, ['shippingDetails', 'hasShippingService'], ['offershippingdetails', 'shippingservice'])
    );

    return result(
      passed,
      {
        ar: passed
          ? 'الشحن معلن برمجياً — الوكيل يعرف الكلفة والمدة قبل أن يقترح متجرك'
          : 'الشحن غير معلن برمجياً — الوكيل لا يعرف كلفته ولا مدّته فيقدّم متجراً يعرفهما',
        en: passed
          ? 'Shipping is declared in structured data'
          : 'Shipping is not declared — agents cannot tell the cost or delivery time',
      },
      `${passed ? 'shippingDetails found' : 'no shippingDetails'} on ${pages.length} page(s)`,
      passed
        ? undefined
        : '"shippingDetails": {\n  "@type": "OfferShippingDetails",\n' +
            '  "shippingRate": { "@type": "MonetaryAmount", "value": "25", "currency": "SAR" },\n' +
            '  "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "SA" }\n}'
    );
  },
};

const returns: Rule = {
  key: 'agent.returns',
  weight: 5,
  active: true,
  evaluate(ctx) {
    const pages = allPages(ctx);
    const passed = pages.some((f) => anyNode(f, ['hasMerchantReturnPolicy'], ['merchantreturnpolicy']));

    return result(
      passed,
      {
        ar: passed
          ? 'سياسة الإرجاع معلنة برمجياً'
          : 'سياسة الإرجاع غير معلنة برمجياً — المشتري يسأل عنها، والوكيل لا يجد جواباً',
        en: passed
          ? 'Return policy is declared in structured data'
          : 'Return policy is not declared — shoppers ask, and the agent finds no answer',
      },
      `${passed ? 'MerchantReturnPolicy found' : 'no MerchantReturnPolicy'} on ${pages.length} page(s)`,
      passed
        ? undefined
        : '"hasMerchantReturnPolicy": {\n  "@type": "MerchantReturnPolicy",\n  "applicableCountry": "SA",\n' +
            '  "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",\n' +
            '  "merchantReturnDays": 7\n}'
    );
  },
};

// ── يشتري: هل يُتمّ الوكيل الدفع؟ ───────────────────────────────

const ucpCheckout: Rule = {
  key: 'agent.ucp_checkout',
  weight: 6,
  active: true,
  evaluate(ctx) {
    const ucp = ctx.ucp ?? null;
    const checkout = hasCapability(ucp, 'shopping.checkout');
    const permalink = hasCapability(ucp, 'shopping.permalink');
    const handlers = ucp?.paymentHandlers ?? [];
    const passed = checkout && handlers.length > 0;

    return result(
      passed,
      {
        ar: passed
          ? `الوكيل يستطيع إتمام الشراء من متجرك (${handlers.join('، ')})`
          : permalink
            ? 'الوكيل يرسل للمشتري رابط الشراء، لكنه لا يُتمّ الدفع داخل المحادثة'
            : checkout
              ? 'ملف UCP يعلن الدفع بلا أيّ طريقة دفع — الوكيل لا يُتمّ الشراء'
              : 'الوكيل لا يستطيع إتمام الشراء من متجرك',
        en: passed
          ? `Agents can complete a purchase (${handlers.join(', ')})`
          : permalink
            ? 'Agents can send a buy link, but cannot pay inside the conversation'
            : checkout
              ? 'UCP declares checkout with no payment handler'
              : 'Agents cannot complete a purchase in your store',
      },
      ucp === null
        ? 'no UCP profile'
        : `checkout=${checkout ? 'yes' : 'no'} permalink=${permalink ? 'yes' : 'no'} ` +
            `payment_handlers=${handlers.length > 0 ? handlers.join(', ') : 'none'}`
    );
  },
};

/** ترتيبها هنا ترتيب عرضها: يجدك، يفهمك، يشتري. */
export const AGENT_RULES: readonly Rule[] = [
  ucpProfile,
  ucpCatalog,
  userFetchers,
  productIds,
  productBasics,
  shipping,
  returns,
  ucpCheckout,
];
