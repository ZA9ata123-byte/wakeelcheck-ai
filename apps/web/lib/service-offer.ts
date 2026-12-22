/**
 * «نشتغل بدلاً منك» — عرض الخدمة تحت نتيجة كلّ فحص (18 ديسمبر 2026).
 *
 * اللحظة التي يرى فيها التاجر أن ChatGPT لم يذكره، أو ذكر منافسه، هي اللحظة
 * التي يكون فيها أقرب إلى «صلّحوها لي». العرض لا يحجب شيئاً، ولا يدفع بضغطة:
 * الزرّ دفعٌ عبر Creem مباشرة، ثم يتواصل الفريق مع الزبون (قرار الرئيس، 18 ديسمبر).
 *
 * الأثمنة بالدولار في اللغتين، كما يُدفع في Creem (قرار الرئيس، 18 ديسمبر 2026).
 * خطة الإصلاح دفعةً واحدة كاملة (قرار الرئيس، 18 ديسمبر 2026).
 */

export type OfferLocale = 'ar' | 'en';
export type OfferType = 'store' | 'service' | 'app';

/** منتجات (أو صفحات خدمات) تشملها الخطة — قرار الرئيس، 22 ديسمبر 2026. */
export const FIX_ITEMS = 20;

/**
 * ما يستلمه من يشتري خطة الإصلاح — قائمةٌ واحدة للتقرير وبطاقة الخدمة وصفحة
 * `/fix`. كانت كلّ واحدة تَعِد بشيء (22 ديسمبر 2026)، فيُسأل الرئيس ما الصحيح.
 */
export const FIX_DELIVERS = {
  ar: {
    store: [
      'قياس قبل وبعد: وش يقول ChatGPT وGoogle AI لزبونك، ومين يُذكر بدالك.',
      'البيانات المنظمة لمنتجاتك: السعر والتوفّر والتقييم.',
      `أوصاف وصفحات ${FIX_ITEMS} منتجاً تختارها، والـSEO، والأسئلة الشائعة.`,
      'خريطة الموقع، والتسجيل في Bing، وتجهيز SPF وDMARC لبريدك.',
      'دليل شراء واحد يجاوب على سؤال زبونك.',
      'اشتراك الأداة مجاناً 3 أشهر: متابعة كل 3 أيام.',
    ],
    other: [
      'قياس قبل وبعد: وش يقول ChatGPT وGoogle AI لعميلك، ومين يُذكر بدالك.',
      'البيانات المنظمة لنشاطك وعنوانك وخدماتك.',
      `صفحات خدماتك (حتى ${FIX_ITEMS} صفحة)، والـSEO، والأسئلة الشائعة.`,
      'خريطة الموقع، والتسجيل في Bing، وتجهيز SPF وDMARC لبريدك.',
      'دليل واحد يجاوب على سؤال عميلك.',
      'اشتراك الأداة مجاناً 3 أشهر: متابعة كل 3 أيام.',
    ],
  },
  en: {
    store: [
      'A before-and-after measurement: what ChatGPT and Google AI tell your customers, and who they name instead.',
      'Structured data for your products: price, availability, rating.',
      `Descriptions and pages for ${FIX_ITEMS} products you choose, SEO, and FAQs.`,
      'Sitemap, Bing registration, and SPF and DMARC records ready for your email.',
      'One buying guide that answers your customer’s question.',
      'The tool free for 3 months: monitoring every 3 days.',
    ],
    other: [
      'A before-and-after measurement: what ChatGPT and Google AI tell your customers, and who they name instead.',
      'Structured data for your business, address and services.',
      `Your service pages (up to ${FIX_ITEMS}), SEO, and FAQs.`,
      'Sitemap, Bing registration, and SPF and DMARC records ready for your email.',
      'One guide that answers your customer’s question.',
      'The tool free for 3 months: monitoring every 3 days.',
    ],
  },
} as const;

const delivers = (locale: OfferLocale, type: OfferType): readonly string[] => FIX_DELIVERS[locale][type === 'store' ? 'store' : 'other'];

export interface ServiceOffer {
  title: string;
  lead: string;
  fix: Plan;
  care: Plan;
  /** رابط المتابعة ثلاثة أشهر مقدماً. */
  prepaid: string;
  /** ما يحدث بعد الدفع. */
  after: string;
}

interface Plan {
  name: string;
  price: string;
  terms: string;
  items: string;
  cta: string;
}

export function serviceOffer(locale: OfferLocale, type: OfferType, mentioned: number, answers: number): ServiceOffer {
  const missed = answers > 0 && mentioned === 0;
  if (locale === 'ar') {
    const who = type === 'store' ? 'متجرك' : 'نشاطك';
    return {
      title: 'تبينا نصلّحها بدالك؟',
      lead: missed
        ? `الذكاء الاصطناعي ما ذكر ${who} في أيّ إجابة. نشتغل عليها بدالك، وتستلمها جاهزة خلال أسبوعين.`
        : `نشتغل بدالك على اللي يمنع ${who} يطلع أكثر، وتستلمه جاهزاً خلال أسبوعين.`,
      fix: {
        name: 'خطة الإصلاح',
        price: '$533',
        terms: 'دفعة واحدة · تسليم خلال أسبوعين',
        items: delivers(locale, type).join(' · '),
        cta: 'ابدأ خطة الإصلاح',
      },
      care: {
        name: 'المتابعة الشهرية',
        price: '$133 شهرياً',
        terms: 'حد أدنى 3 أشهر · أو $360 مقدماً',
        items: 'فحص كل 3 أيام في ChatGPT وGoogle AI، تقرير شهري بمن يسبقك، وإصلاح أو نصيحة كل شهر. الأداة داخلة.',
        cta: 'اشترك في المتابعة',
      },
      prepaid: 'أو 3 أشهر مقدماً بـ$360 (وفّر 10%)',
      after: 'بعد الدفع نتواصل معك على بريدك خلال يوم عمل، ونبدأ.',
    };
  }
  const who = type === 'store' ? 'your store' : type === 'app' ? 'your app' : 'your business';
  return {
    title: 'Want us to fix it for you?',
    lead: missed
      ? `AI did not mention ${who} in any answer. We do the work for you and hand it over within two weeks.`
      : `We work on what keeps ${who} from showing up more, and hand it over within two weeks.`,
    fix: {
      name: 'Fix Plan',
      price: '$533',
      terms: 'One payment · delivered within two weeks',
      items: delivers(locale, type).join(' · '),
      cta: 'Start the Fix Plan',
    },
    care: {
      name: 'Monthly Care',
      price: '$133/month',
      terms: '3-month minimum · or $360 prepaid',
      items: 'Checks every 3 days on ChatGPT and Google AI, a monthly report on who ranks ahead of you, and one fix or recommendation a month. Tool included.',
      cta: 'Start Monthly Care',
    },
    prepaid: 'Or 3 months prepaid for $360 (save 10%)',
    after: 'After you pay, we email you within one business day and get started.',
  };
}

/** بعد العودة من الدفع لخدمة: ما يحدث الآن. */
export const serviceThanks = {
  ar: 'تم الدفع، شكراً لك. نتواصل معك على بريدك خلال يوم عمل.',
  en: 'Payment received, thank you. We will email you within one business day.',
} as const;

/**
 * الشريط الذي يطلع أسفل التقرير بعد ثوانٍ: جملة واحدة وزرٌّ ينزل إلى العرض.
 * لا نافذة تغطّي الجواب — التاجر جاء ليرى الدليل، والدليل أوّلاً.
 */
export function serviceNudge(locale: OfferLocale, type: OfferType, missed: boolean): { text: string; cta: string; close: string } {
  if (locale === 'ar') {
    const who = type === 'store' ? 'متجرك' : 'نشاطك';
    return {
      text: missed ? `الذكاء الاصطناعي ما ذكر ${who}. نصلّحها لك خلال أسبوعين.` : `تبي ${who} يطلع أكثر؟ نشتغل عليها بدالك.`,
      cta: 'شوف خطة الإصلاح',
      close: 'إغلاق',
    };
  }
  const who = type === 'store' ? 'your store' : type === 'app' ? 'your app' : 'your business';
  return {
    text: missed ? `AI did not mention ${who}. We can fix that in two weeks.` : `Want ${who} to show up more? We do the work for you.`,
    cta: 'See the Fix Plan',
    close: 'Close',
  };
}

/** يظهر الشريط مرّة في الجلسة: بعد هذه المدّة، أو حين ينزل الزائر نصف الصفحة. */
export const NUDGE_DELAY_MS = 12_000;
export const NUDGE_KEY = 'aitchek-offer-nudge';

// ── العرض عند النتيجة ────────────────────────────────────────

/**
 * من طلعت نتيجته ضعيفة هو أقرب زبون للخدمة، وكان يهبط ثلاث شاشات ليراها
 * (22 ديسمبر 2026). فالحكم في أعلى التقرير بأرقام فحصه، والعرض بعد «من ذُكر
 * بدلاً منك» مباشرةً: ماذا يستلم، وما نحتاج منه، وزرّ دفعٍ واحد. لا واتساب (قرار
 * الرئيس): من يريد يدفع، ثم نتواصل نحن.
 */
export interface ResultFacts {
  type: OfferType;
  mentioned: number;
  answers: number;
  /** قواعد الجاهزية الراسبة، ونصيبها من الوزن (0 إلى 1). */
  failed: number;
  failedShare: number;
}

export interface ResultOffer {
  verdict: string;
  found: string;
  title: string;
  getTitle: string;
  gets: readonly string[];
  /** ما نحتاجه منه. */
  need: string;
  price: string;
  time: string;
  pay: string;
  /** ما يحدث بعد الدفع مباشرةً. */
  after: string;
  /** زرّ أعلى التقرير، ينزل إلى العرض. */
  jump: string;
  fine: string;
}

/** موقعٌ رسب في هذا القدر من وزن القواعد يحتاج إصلاحاً، ولو ذُكر. */
const WEAK_SHARE = 0.4;

const FOUND_AR = (n: number): string =>
  n === 1 ? 'شيئاً واحداً يحتاج إصلاحاً' : n === 2 ? 'شيئين يحتاجان إصلاحاً' : n <= 10 ? `${n} أشياء تحتاج إصلاحاً` : `${n} شيئاً يحتاج إصلاحاً`;

/** `null` لنتيجةٍ جيدة: لا نبيع إصلاحاً لمن لا يحتاجه. */
export function resultOffer(locale: OfferLocale, f: ResultFacts): ResultOffer | null {
  const missed = f.answers > 0 && f.mentioned === 0;
  if (!missed && f.failedShare < WEAK_SHARE) return null;

  const { price } = serviceOffer(locale, f.type, f.mentioned, f.answers).fix;

  if (locale === 'ar') {
    const who = f.type === 'store' ? 'متجرك' : 'نشاطك';
    return {
      verdict: f.answers > 0 ? `ذُكر ${who} في ${f.mentioned} من ${f.answers} إجابات.` : '',
      found: f.failed > 0 ? `ولقينا في موقعك ${FOUND_AR(f.failed)}.` : '',
      title: 'تبينا نصلّحها بدالك؟',
      getTitle: 'وش تستلم',
      gets: delivers(locale, f.type),
      need: 'نحتاج منك: تضيفنا موظفاً في لوحة موقعك بصلاحيات محدّدة، بدون كلمة مرور.',
      price: `${price} دفعة واحدة`,
      time: 'جاهزة خلال أسبوعين من إضافتنا',
      pay: 'ادفع وابدأ',
      after: 'بعد الدفع تطلع لك استمارة دقيقتين، ونراسلك خلال يوم عمل.',
      jump: 'صلّحوها لي',
      fine: 'نضمن لك تطبيق كل اللي فوق. ولا أحد يضمن ما يكتبه ChatGPT أو Google.',
    };
  }
  const who = f.type === 'store' ? 'Your store' : f.type === 'app' ? 'Your app' : 'Your business';
  return {
    verdict: f.answers > 0 ? `${who} was named in ${f.mentioned} of ${f.answers} answers.` : '',
    found: f.failed > 0 ? `We found ${f.failed} thing${f.failed === 1 ? '' : 's'} to fix on your site.` : '',
    title: 'Want us to fix it for you?',
    getTitle: 'What you get',
    gets: delivers(locale, f.type),
    need: 'From you: add us as a staff member on your site with limited permissions, no password.',
    price: `${price}, one payment`,
    time: 'Done within two weeks of adding us',
    pay: 'Pay and start',
    after: 'After payment you get a two-minute form, and we email you within one business day.',
    jump: 'Fix it for me',
    fine: 'We guarantee everything above gets done. Nobody can guarantee what ChatGPT or Google writes.',
  };
}
