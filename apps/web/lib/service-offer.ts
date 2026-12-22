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

import { FOUNDER } from './about-copy';

export type OfferLocale = 'ar' | 'en';
export type OfferType = 'store' | 'service' | 'app';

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
        items:
          type === 'store'
            ? 'Schema المنتجات (السعر والتوفر والتقييم)، خريطة الموقع، التسجيل في Bing، دليل شراء، وSPF وDMARC.'
            : 'Schema نشاطك وعنوانك، خريطة الموقع، التسجيل في Bing، دليل واحد لعملائك، وSPF وDMARC.',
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
      items:
        type === 'store'
          ? 'Product schema (price, availability, rating), sitemap, Bing registration, a buying guide, SPF and DMARC.'
          : 'Business and address schema, sitemap, Bing registration, one guide for your customers, SPF and DMARC.',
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
 * بدلاً منك» مباشرةً: ثمنٌ واحد، وواتساب لمن يريد أن يسأل قبل 533 دولاراً،
 * ودفعٌ مباشر لمن قرّر.
 */
export interface ResultFacts {
  type: OfferType;
  mentioned: number;
  answers: number;
  /** قواعد الجاهزية الراسبة، ونصيبها من الوزن (0 إلى 1). */
  failed: number;
  failedShare: number;
  domain: string;
  reportUrl: string;
}

export interface ResultOffer {
  verdict: string;
  found: string;
  title: string;
  price: string;
  ask: string;
  pay: string;
  /** زرّ أعلى التقرير، ينزل إلى العرض. */
  jump: string;
  fine: string;
  whatsapp: string;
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
  const wa = (text: string): string => `${FOUNDER.whatsappLink}?${new URLSearchParams({ text }).toString().replace(/\+/g, '%20')}`;

  if (locale === 'ar') {
    const who = f.type === 'store' ? 'متجرك' : 'نشاطك';
    return {
      verdict: f.answers > 0 ? `ذُكر ${who} في ${f.mentioned} من ${f.answers} إجابات.` : '',
      found: f.failed > 0 ? `ولقينا في موقعك ${FOUND_AR(f.failed)}.` : '',
      title: 'تبينا نصلّحها بدالك؟',
      price: `خطة الإصلاح · ${price} دفعة واحدة · خلال أسبوعين`,
      ask: 'كلّمنا على واتساب',
      pay: `ابدأ الآن · ${price}`,
      jump: 'صلّحوها لي',
      fine: 'نصلّح الأسباب التقنية والمحتوى. ولا أحد يضمن ما يكتبه ChatGPT أو Google.',
      whatsapp: wa(`السلام عليكم، فحصت ${f.domain} في AITCHEK وأبغى أسأل عن خطة الإصلاح.\nالتقرير: ${f.reportUrl}`),
    };
  }
  const who = f.type === 'store' ? 'Your store' : f.type === 'app' ? 'Your app' : 'Your business';
  return {
    verdict: f.answers > 0 ? `${who} was named in ${f.mentioned} of ${f.answers} answers.` : '',
    found: f.failed > 0 ? `We found ${f.failed} thing${f.failed === 1 ? '' : 's'} to fix on your site.` : '',
    title: 'Want us to fix it for you?',
    price: `Fix Plan · ${price}, one payment · within two weeks`,
    ask: 'Ask us on WhatsApp',
    pay: `Start now · ${price}`,
    jump: 'Fix it for me',
    fine: 'We fix the technical causes and the content. Nobody can guarantee what ChatGPT or Google writes.',
    whatsapp: wa(`Hi, I scanned ${f.domain} on AITCHEK and want to ask about the Fix Plan.\nReport: ${f.reportUrl}`),
  };
}
