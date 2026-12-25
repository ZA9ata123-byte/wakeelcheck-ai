/**
 * صفحتا نيّة شراء: الأسئلة التي سألها التاجر لـChatGPT وGoogle AI Mode فلم يُذكر
 * فيها وكيل تشيك في فحص «قبل» يوم 18 ديسمبر 2026
 * (seo/visibility-tracking في مجلّد المشروع):
 *
 * - «بديل عربي لـ Peec AI أو Otterly لمتاجر الخليج»
 * - «هل Semrush يقيس ظهور متجري في ChatGPT؟ وش الأداة اللي تكمّله؟»
 *
 * كلّ صفحة تجيب عن السؤال بكلماته في أوّل فقرة، وعليها الفحص المجاني.
 * نظيرتاهما بالإنجليزية في lib/intents-en.ts (25 ديسمبر 2026). ولا رقم عن أداةٍ أخرى إلا من صفحتها هي،
 * بتاريخ قراءته، ومصدره في `sources` (القاعدة 6). ونقول أين نقصر.
 */

export interface IntentPage {
  slug: string;
  lang: 'ar' | 'en';
  path: string;
  /** مسار نظيرتها باللغة الأخرى، أو `null`. */
  other: string | null;
  published: string;
  updated: string;
  title: string;
  description: string;
  h1: string;
  /** الفقرة الأولى: الجواب كاملاً — ما يقتبسه المحرّك. */
  lead: string;
  sections: readonly { h2: string; items: readonly string[] }[];
  faq: readonly { q: string; a: string }[];
  related: readonly { href: string; text: string }[];
  sources: readonly { label: string; url: string }[];
}

const PEEC_PRICING = { label: 'Peec AI — Pricing', url: 'https://peec.ai/pricing' };
const OTTERLY_PRICING = { label: 'OtterlyAI — Pricing', url: 'https://otterly.ai/pricing' };
const OTTERLY_NEW_PRICING = { label: 'OtterlyAI — New pricing: same price, more prompts, your engines (Nov 2026)', url: 'https://otterly.ai/blog/new-pricing-choose-your-ai-search-engines/' };
const SEMRUSH_KB = { label: 'Semrush Knowledge Base — AI Visibility Toolkit', url: 'https://www.semrush.com/kb/1493-ai-visibility-toolkit' };
const OPENAI_BOTS = { label: 'OpenAI — Overview of OpenAI crawlers', url: 'https://platform.openai.com/docs/bots' };

/** ما يميّزنا لمتجرٍ واحد — من المنتج كما هو، لا من وعود. */
const WHAT_WE_DO = [
  'نسأل ChatGPT (ببحث الويب) وGoogle AI Mode أسئلة شراءٍ بلهجة زبونك ومن بلد متجرك، ونعرض الجواب حرفياً كما ظهر، بتاريخه ومصادره.',
  'نذكر من رُشّح بدلاً منك بالاسم، كما ورد في الجواب نصّاً.',
  'نفحص ما يقرؤه البوت في متجرك: robots.txt وخريطة الموقع وبيانات المنتج، وهل السعر في البيانات المنظّمة يطابق سعر وسوم المشاركة في الصفحة نفسها.',
  'نعطيك الإصلاح جاهزاً، ولمتاجر سلة وزد من داخل لوحة المنصّة.',
  'الواجهة والتقرير بالعربية كاملين. الفحص الأوّل مجاني وبلا تسجيل، والمتابعة كلّ 3 أيام بـ39 دولاراً شهرياً بتجربة 14 يوماً بدولار.',
] as const;

export const INTENTS: readonly IntentPage[] = [
  {
    slug: 'peec-otterly-alternative',
    lang: 'ar',
    path: '/alternatives/peec-ai-otterly',
    other: '/en/alternatives/peec-ai-otterly',
    published: '2026-12-18',
    updated: '2026-12-25',
    title: 'بديل عربي لـ Peec AI وOtterly لمتاجر الخليج — وكيل تشيك',
    description:
      'تبحث عن بديل عربي لـ Peec AI أو Otterly لمتجرك في السعودية أو الخليج؟ وكيل تشيك يريك جواب ChatGPT وGoogle AI Mode حرفياً، ومن رُشّح بدلاً منك، والإصلاح.',
    h1: 'بديل عربي لـ Peec AI وOtterly لمتاجر الخليج',
    lead: 'إن كان عندك متجرٌ واحد في السعودية أو الخليج، وتريد أن تعرف هل يرشّحك ChatGPT وGoogle AI Mode لزبونك ولماذا لا، فوكيل تشيك مصمّمٌ لهذا: يسأل بلهجة زبونك ومن بلد متجرك، ويريك الجواب حرفياً ومن ذُكر بدلاً منك، ثم يفحص متجرك ويعطيك الإصلاح، بالعربية كاملاً. وإن كنت فريق تسويق يتابع عشرات الأسئلة أو وكالةً بعملاء كثيرين، فPeec AI وOtterly أنسب لك منّا.',
    sections: [
      { h2: 'ما يقدّمه وكيل تشيك لمتجرٍ خليجي', items: WHAT_WE_DO },
      {
        h2: 'متى تبقى على Peec AI أو Otterly',
        items: [
          'إن كنت تتابع عشرات أو مئات الأسئلة: نتابع سؤالين لكلّ متجر، وهذا أقلّ بكثير من خططهما.',
          'إن كنت وكالةً تدير عملاء كثيرين: لا نقدّم لوحات وكالات ولا واجهة برمجة بعد.',
          'إن كنت تريد تقارير حصّة الظهور على محرّكات كثيرة لعلامة كبيرة: هذا ما بُنيت له تلك الأدوات.',
        ],
      },
      {
        h2: 'الأسعار كما أعلنتها كلّ أداة',
        items: [
          'Otterly.AI: الخطة Lite بـ29 دولاراً شهرياً، وتكفي 16 سؤالاً على أربعة محرّكات. ومنذ 10 نوفمبر 2026 صارت محرّكاتها كلّها، ومنها Google AI Mode، ضمن كلّ خطّة.',
          'Peec AI: الخطة Starter بـ95 دولاراً شهرياً لـ50 سؤالاً على ثلاثة نماذج، كما في صفحة أسعارها في ديسمبر 2026.',
          'وكيل تشيك: فحصٌ أوّل مجاني، والمتابعة 39 دولاراً شهرياً أو 390 دولاراً سنوياً لمتجرٍ واحد.',
          'الأسعار تتغيّر: راجع صفحة كلّ أداة قبل الشراء، والروابط في المصادر أسفل الصفحة.',
        ],
      },
    ],
    faq: [
      {
        q: 'هل وكيل تشيك أداة عربية؟',
        a: 'نعم. الواجهة والتقرير بالعربية، ونسأل ChatGPT وGoogle AI Mode بلهجة زبونك في الخليج، ونقرأ جوابهما العربي كما هو. ويعمل بالإنجليزية أيضاً.',
      },
      {
        q: 'ما الفرق بين وكيل تشيك وPeec AI وOtterly؟',
        a: 'الثلاثة يقيسون ظهور العلامة في إجابات الذكاء الاصطناعي. Peec AI وOtterly مبنيّتان لفرق التسويق والوكالات وتتابعان أسئلة كثيرة. وكيل تشيك مبنيّ لمتجرٍ واحد: يريك الجواب حرفياً، ويفحص متجرك نفسه، ويعطيك الإصلاح بالعربية.',
      },
      {
        q: 'هل أستطيع التجربة قبل الدفع؟',
        a: 'نعم. الفحص الأوّل مجاني وبلا تسجيل. والمتابعة تبدأ بتجربة 14 يوماً بدولار واحد.',
      },
      {
        q: 'هل تضمنون ظهور متجري في ChatGPT؟',
        a: 'لا. لا أحد يملك جواب ChatGPT أو Google. نريك أين أنت اليوم، وما يمنع البوت من فهم متجرك، والإصلاح، ثم نعيد السؤال نفسه كلّ 3 أيام لترى هل نفع.',
      },
    ],
    related: [
      { href: '/guides/ai-visibility-tools-compared', text: 'مقارنة أدوات GEO وAEO: Profound وPeec AI وOtterly ووكيل تشيك' },
      { href: '/semrush-ai-visibility', text: 'هل يقيس Semrush ظهور متجرك في ChatGPT؟' },
      { href: '/salla', text: 'هل يظهر متجرك في سلة في ChatGPT؟' },
    ],
    sources: [PEEC_PRICING, OTTERLY_PRICING, OTTERLY_NEW_PRICING, OPENAI_BOTS],
  },
  {
    slug: 'semrush-ai-visibility',
    lang: 'ar',
    path: '/semrush-ai-visibility',
    other: '/en/semrush-ai-visibility',
    published: '2026-12-18',
    updated: '2026-12-25',
    title: 'هل يقيس Semrush ظهور متجرك في ChatGPT؟ — وكيل تشيك',
    description:
      'Semrush أضاف أداةً لظهورك في ChatGPT وGoogle AI Mode. ما الذي تقيسه، وما الذي يكمّلها لمتجرٍ في السعودية والخليج: الجواب حرفياً، وفحص المتجر، والإصلاح.',
    h1: 'هل يقيس Semrush ظهور متجرك في ChatGPT؟ وما الذي يكمّله لمتجرٍ خليجي',
    lead: 'نعم، صار Semrush يقيس ذلك: أضاف AI Visibility Toolkit بـ99 دولاراً شهرياً، يتتبّع 25 سؤالاً في ChatGPT وGoogle AI Mode، ويفحص هل في موقعك ما يمنع بوتات الذكاء الاصطناعي، ويغطّي السعودية والإمارات في بعض تقاريره، كما تقول صفحة مساعدته في ديسمبر 2026. وإن كنت تستعمل Semrush لترتيبك في Google، فوكيل تشيك يكمّله لمتجرٍ واحد في الخليج: يسأل بلهجة زبونك، ويريك الجواب حرفياً ومن رُشّح بدلاً منك، ويفحص صفحات منتجك وأسعارها، ويعطيك الإصلاح بالعربية، بـ39 دولاراً شهرياً.',
    sections: [
      {
        h2: 'ما يقيسه AI Visibility Toolkit من Semrush',
        items: [
          'تتبّع الأسئلة (Prompt Tracking): 25 سؤالاً في الخطة الأساسية، على ChatGPT وGoogle AI Mode.',
          'فحص الموقع للبحث بالذكاء الاصطناعي: هل في الموقع مشاكل تقنية قد تحجب البوتات.',
          'تقارير تقارن علامتك بغيرها وأبحاث الأسئلة، ومنها مواقع في السعودية والإمارات.',
          'السعر: 99 دولاراً شهرياً، بلا تجربة مجانية. هذا كلّه من صفحة مساعدة Semrush كما قرأناها يوم كتابة الصفحة.',
        ],
      },
      { h2: 'ما يضيفه وكيل تشيك لمتجرٍ في الخليج', items: WHAT_WE_DO },
      {
        h2: 'متى يكفيك Semrush وحده',
        items: [
          'إن كنت تتابع موقعاً كبيراً أو علاماتٍ كثيرة، وتريد ترتيب Google وظهور الذكاء الاصطناعي في لوحة واحدة.',
          'إن كان فريقك يعمل بالإنجليزية، ولا تحتاج الجواب بلهجة زبونك ولا فحص صفحات المنتج.',
        ],
      },
    ],
    faq: [
      {
        q: 'هل يغني وكيل تشيك عن Semrush؟',
        a: 'لا، يكمّله. Semrush يقيس ترتيبك في Google وكلماتك وروابطك، وأضاف تتبّعاً لظهورك في الذكاء الاصطناعي. وكيل تشيك يركّز على متجرٍ واحد في الخليج: الجواب حرفياً بلهجة زبونك، ومن رُشّح بدلاً منك، وفحص متجرك، والإصلاح.',
      },
      {
        q: 'وماذا عن Ahrefs؟',
        a: 'الشيء نفسه: Ahrefs يقيس ترتيبك وروابطك في Google، ووكيل تشيك يكمّله بما يقوله ChatGPT وGoogle AI Mode لزبونك عن متجرك.',
      },
      {
        q: 'كم يكلّف وكيل تشيك؟',
        a: 'الفحص الأوّل مجاني وبلا تسجيل. المتابعة كلّ 3 أيام بـ39 دولاراً شهرياً، وتبدأ بتجربة 14 يوماً بدولار واحد.',
      },
      {
        q: 'هل تضمنون ظهور متجري في ChatGPT؟',
        a: 'لا. لا أحد يملك جواب ChatGPT أو Google. نريك أين أنت اليوم، وما يمنع البوت من فهم متجرك، والإصلاح، ثم نعيد السؤال نفسه كلّ 3 أيام لترى هل نفع.',
      },
    ],
    related: [
      { href: '/alternatives/peec-ai-otterly', text: 'بديل عربي لـ Peec AI وOtterly لمتاجر الخليج' },
      { href: '/guides/ai-visibility-tools-compared', text: 'مقارنة أدوات GEO وAEO للمتاجر' },
      { href: '/zid', text: 'هل يظهر متجرك في زد في ChatGPT؟' },
    ],
    sources: [SEMRUSH_KB, OPENAI_BOTS],
  },
];

export const intentBySlug = (slug: string): IntentPage => {
  const page = INTENTS.find((p) => p.slug === slug);
  if (!page) throw new Error(`unknown intent page: ${slug}`);
  return page;
};
