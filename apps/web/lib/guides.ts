/**
 * الأدلة — محتوى يجيب عن أسئلة التاجر، بالعربية أولاً ثم الإنجليزية.
 *
 * كلّ دليل: الجواب في أوّل فقرة (المحرّكات تقتبس فقرات لا صفحات)، ثم الخطوات،
 * ثم المصادر الرسمية. لا رقم بلا مصدر، ولا وعد بالظهور — القاعدة 06.
 *
 * يُضاف دليلٌ بإضافة عنصرٍ هنا: الصفحة والخريطة والبيانات المنظّمة تتبعه.
 */

import { CRAWLER_GUIDES } from './crawler-guides';

export type GuideBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'ul' | 'ol'; items: readonly string[] }
  | { kind: 'code'; text: string }
  | { kind: 'note'; text: string }
  | { kind: 'link'; text: string; href: string };

export interface GuideBody {
  title: string;
  description: string;
  /** الجواب المختصر — أوّل ما يُقرأ، وما يُقتبس. */
  answer: string;
  blocks: readonly GuideBlock[];
}

export interface Guide {
  slug: string;
  published: string;
  updated: string;
  /** وجهة زرّ آخر الصفحة: الفحص في الرئيسية (الافتراضي)، أو فاحص الزواحف المجاني. */
  cta?: 'scan' | 'crawler-tool';
  ar: GuideBody;
  en: GuideBody;
  sources: readonly { label: string; url: string }[];
}

const OPENAI_BOTS = { label: 'OpenAI — Overview of OpenAI crawlers', url: 'https://platform.openai.com/docs/bots' };
const ANTHROPIC_BOTS = {
  label: 'Anthropic — Does Anthropic crawl data from the web?',
  url: 'https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler',
};
const GOOGLE_CRAWLERS = {
  label: 'Google Search Central — Google’s common crawlers (incl. Google-Extended)',
  url: 'https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers',
};
const OPENAI_SHOPPING = {
  label: 'OpenAI Help — Improving the visibility of your store in ChatGPT shopping',
  url: 'https://help.openai.com/en/articles/11128490-improving-the-visibility-of-your-store-in-chatgpt-shopping',
};
const SCHEMA_PRODUCT = { label: 'Schema.org — Product', url: 'https://schema.org/Product' };
const GEO_PAPER = {
  label: 'Aggarwal et al. — GEO: Generative Engine Optimization (arXiv:2311.09735)',
  url: 'https://arxiv.org/abs/2311.09735',
};
const SHOPIFY_ROBOTS = { label: 'Shopify Dev — Customize robots.txt (robots.txt.liquid)', url: 'https://shopify.dev/docs/storefronts/themes/seo/robots-txt' };
const SHOPIFY_AGENTIC = { label: 'Shopify — Agentic commerce momentum (Agentic Storefronts)', url: 'https://shopify.com/news/agentic-commerce-momentum' };
const SALLA_SEO = { label: 'Salla Help Center — Improve your store’s SEO', url: 'https://help.salla.sa/en/article/improve-store-seo/gmzx0xblr3ajerkciyoxke1e' };
const SALLA_GSC = { label: 'مركز مساعدة سلة — تحسين ظهور متجرك عبر Google Search Console', url: 'https://help.salla.sa/article/820644222' };
const OPENAI_INSTANT = { label: 'OpenAI — Buy it in ChatGPT: Instant Checkout and the Agentic Commerce Protocol', url: 'https://openai.com/index/buy-it-in-chatgpt/' };
const STRIPE_ACP = { label: 'Stripe — Instant Checkout in ChatGPT and the Agentic Commerce Protocol', url: 'https://stripe.com/newsroom/news/stripe-openai-instant-checkout' };
const GOOGLE_UCP = { label: 'Google Developers — Universal Commerce Protocol', url: 'https://developers.google.com/merchant/ucp' };
const GOOGLE_AP2 = { label: 'Google Cloud — Announcing the Agent Payments Protocol (AP2)', url: 'https://cloud.google.com/blog/products/ai-machine-learning/announcing-agents-to-payments-ap2-protocol' };
const PROFOUND_PRICING = { label: 'Profound — Pricing', url: 'https://www.tryprofound.com/pricing' };
const PROFOUND_CHANGE = {
  label: 'eclincher — Profound alternatives after Profound’s pricing change',
  url: 'https://www.eclincher.com/articles/profound-alternatives-8-ai-visibility-tools-after-profounds-pricing-change',
};
const PEEC_PRICING = { label: 'Peec AI — Pricing', url: 'https://peec.ai/pricing' };
const OTTERLY_PRICING = { label: 'Otterly.AI — Plans and pricing', url: 'https://help.otterly.ai/pricing-of-otterlyai' };
const GOOGLE_FEATURED_SNIPPETS = {
  label: 'Google Search Central — Featured snippets and your website',
  url: 'https://developers.google.com/search/docs/appearance/featured-snippets',
};
const GOOGLE_FAQ_CHANGE = {
  label: 'Google Search Central Blog — Changes to HowTo and FAQ rich results (August 2023)',
  url: 'https://developers.google.com/search/blog/2023/08/howto-faq-changes',
};
const GOOGLE_AI_FEATURES = {
  label: 'Google Search Central — AI features and your website',
  url: 'https://developers.google.com/search/docs/appearance/ai-features',
};

const OPENAI_BUSINESSES = {
  label: 'OpenAI — Introducing businesses in ChatGPT',
  url: 'https://openai.com/index/introducing-businesses-chatgpt/',
};
const OPENAI_BUSINESS_SETUP = {
  label: 'OpenAI Help Center — Setting up your business on ChatGPT',
  url: 'https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt',
};

const TC_WALLET = {
  label: 'TechCrunch — ChatGPT’s new Wallet lets AI agents shop and check out for you (Nov 13, 2026)',
  url: 'https://techcrunch.com/2026/11/13/chatgpts-new-wallet-lets-ai-agents-shop-and-check-out-for-you/',
};
const DIGIDAY_AGENTS = {
  label: 'Digiday — As AI shopping assistants multiply, retailers race to take back the purchase funnel',
  url: 'https://digiday.com/marketing/as-ai-shopping-assistants-multiply-retailers-race-to-take-back-the-purchase-funnel/',
};
const FORBES_AI_SHOPPERS = {
  label: 'Forbes — Forget “just Google it” as shoppers turn to AI for conversation (Dec 4, 2026)',
  url: 'https://www.forbes.com/sites/markfaithfull/2026/12/04/forget-just-google-it-as-shoppers--turn-to-ai-for-conversation/',
};
const QZ_CIRP = {
  label: 'Quartz — Amazon shoppers are picking ChatGPT and Gemini over Alexa for Shopping',
  url: 'https://qz.com/amazon-shoppers-chatgpt-gemini-alexa-shopping-ai-120826',
};

const GOOGLE_GENAI_REPORT = {
  label: 'Google Search Central — Introducing Search generative AI performance reports in Search Console',
  url: 'https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports',
};
const GOOGLE_GA4_AI = {
  label: 'Google Analytics Help — Search Console integration: Search AI features (AI Overviews and AI Mode)',
  url: 'https://support.google.com/analytics/answer/9164320',
};
const GOOGLE_GSC_API_AI = {
  label: 'Google Search Central — Generative AI performance data in the Search Console API',
  url: 'https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms',
};

export const GUIDES: readonly Guide[] = [
  {
    slug: 'appear-in-chatgpt',
    published: '2026-11-11',
    updated: '2026-11-11',
    sources: [OPENAI_BOTS, OPENAI_SHOPPING, ANTHROPIC_BOTS, GOOGLE_CRAWLERS, SCHEMA_PRODUCT],
    ar: {
      title: 'كيف يظهر متجرك في إجابات ChatGPT؟ الدليل العملي للمتاجر العربية',
      description:
        'الخطوات التي تجعل ChatGPT قادراً على قراءة متجرك وذكره: السماح لـOAI-SearchBot، وصفحات تُقرأ بلا JavaScript، وبيانات منتج منظّمة، وحضورٌ في الصفحات التي يعتمد عليها.',
      answer:
        'يظهر متجرك في ChatGPT حين يستطيع زاحف البحث OAI-SearchBot قراءته، وحين تكون صفحات منتجاته واضحةً للآلة (اسم وسعر وتوفّر في بيانات منظّمة)، وحين تذكرك صفحاتٌ أخرى يعتمد عليها ChatGPT في جوابه. لا توجد طريقة مدفوعة للظهور، ولا ضمان؛ لكن هذه الشروط إن غابت فلن يذكرك أبداً.',
      blocks: [
        { kind: 'h2', text: '1. اسمح للزاحف الصحيح: OAI-SearchBot لا GPTBot' },
        {
          kind: 'p',
          text: 'لدى OpenAI زاحفان مختلفان: OAI-SearchBot يقرأ المواقع ليظهرها في بحث ChatGPT، وGPTBot يجمع محتوى لتدريب النماذج. منعُ GPTBot لا يُخفيك من البحث، أمّا منعُ OAI-SearchBot فيُخفيك. افتح ملف robots.txt في متجرك وتأكّد أن OAI-SearchBot غير محظور:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /' },
        {
          kind: 'note',
          text: 'اقرأ الملف المنشور فعلاً — اكتب في المتصفح yourstore.com/robots.txt بنطاق متجرك — لا الملف في إعداداتك: خدمات مثل Cloudflare قد تضيف قواعد تحظر زواحف الذكاء الاصطناعي بزرّ واحد.',
        },
        { kind: 'h2', text: '2. اجعل صفحاتك تُقرأ بلا JavaScript' },
        {
          kind: 'p',
          text: 'بعض الزواحف لا تشغّل JavaScript. إن كان اسم المنتج وسعره ووصفه لا يظهرون في HTML الخام للصفحة، فالزاحف يرى صفحة فارغة. افتح «عرض المصدر» في المتصفّح وابحث عن اسم منتجك؛ إن لم تجده، فالمشكلة هنا.',
        },
        { kind: 'h2', text: '3. بيانات المنتج المنظّمة' },
        {
          kind: 'p',
          text: 'أضف إلى كلّ صفحة منتج بيانات Product وOffer بصيغة Schema.org: الاسم، والعلامة، والسعر، والعملة، والتوفّر. وتأكّد أن السعر في البيانات المنظّمة هو نفسه الظاهر في الصفحة — التناقض يجعل الآلة لا تثق بأيٍّ منهما.',
        },
        {
          kind: 'ul',
          items: [
            'المنصّات مثل Shopify وسلة وزد تضيف جزءاً من هذه البيانات تلقائياً؛ تحقّق ممّا ينقص.',
            'لا تضف تقييماتٍ (AggregateRating) إلا إن كانت مراجعات حقيقية.',
          ],
        },
        { kind: 'h2', text: '4. ChatGPT Shopping' },
        {
          kind: 'p',
          text: 'لدى ChatGPT تجربة تسوّق تعرض المنتجات والمتاجر. تشرح OpenAI في صفحة المساعدة كيف تُحسَّن رؤية المتجر فيها، وأنّ منتجات Shopify تصلها عبر كتالوج Shopify، بينما تعتمد المتاجر الأخرى على الزحف أو على ملفّ منتجات. راجع الصفحة الرسمية في المصادر أدناه، فالتفاصيل تتغيّر.',
        },
        { kind: 'h2', text: '5. كن حاضراً حيث يقرأ ChatGPT' },
        {
          kind: 'p',
          text: 'حين يجيب ChatGPT عن «أفضل متجر عطور في الكويت» يستند غالباً إلى صفحات أخرى: قوائم «أفضل المتاجر»، ومقالات، ومنتديات. في تقريرنا نعرض هذه المصادر بالاسم لكلّ إجابة، لأن الظهور فيها طريقٌ للظهور في الجواب.',
        },
        { kind: 'h2', text: '6. قِس، ثم قِس مجدداً' },
        {
          kind: 'p',
          text: 'الإجابات تتغيّر من يوم لآخر. اسأل ChatGPT أسئلة زبونك الحقيقية، وسجّل من ذُكر ومن غاب، وكرّر ذلك أسبوعياً. إجابة واحدة لا تثبت شيئاً؛ الاتجاه عبر الأسابيع هو المؤشّر.',
        },
        {
          kind: 'note',
          text: 'وكيل تشيك يفعل هذا كلّه: يسأل ChatGPT وGoogle AI Mode أسئلة زبونك، ويعرض الإجابة حرفياً، ومن ذُكر بدلاً منك، ويفحص robots.txt والبيانات المنظّمة، ويعطيك الإصلاح. الفحص الأول مجاني.',
        },
      ],
    },
    en: {
      title: 'How to rank in ChatGPT: get your store into its answers (practical guide)',
      description:
        'What makes ChatGPT able to read and name your store: allowing OAI-SearchBot, pages readable without JavaScript, structured product data, and presence on the pages it relies on.',
      answer:
        'Your store can appear in ChatGPT when its search crawler, OAI-SearchBot, can read it, when your product pages are clear to machines (name, price and availability in structured data), and when other pages ChatGPT relies on mention you. There is no paid route and no guarantee — but without these conditions, it will never name you.',
      blocks: [
        { kind: 'h2', text: '1. Allow the right crawler: OAI-SearchBot, not GPTBot' },
        {
          kind: 'p',
          text: 'OpenAI runs two different crawlers: OAI-SearchBot reads sites to surface them in ChatGPT search, and GPTBot collects content for model training. Blocking GPTBot does not hide you from search; blocking OAI-SearchBot does. Open your robots.txt and make sure OAI-SearchBot is not blocked:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /' },
        {
          kind: 'note',
          text: 'Read the live file at https://yourstore/robots.txt, not the one in your settings: services such as Cloudflare can add rules that block AI crawlers with a single toggle.',
        },
        { kind: 'h2', text: '2. Make pages readable without JavaScript' },
        {
          kind: 'p',
          text: 'Some crawlers do not run JavaScript. If your product name, price and description are not in the page’s raw HTML, the crawler sees an empty page. Open “view source” and search for your product name; if it is missing, that is the problem.',
        },
        { kind: 'h2', text: '3. Structured product data' },
        {
          kind: 'p',
          text: 'Add Schema.org Product and Offer data to every product page: name, brand, price, currency and availability. Make sure the structured price matches the visible one — a mismatch makes machines trust neither.',
        },
        {
          kind: 'ul',
          items: [
            'Platforms like Shopify, Salla and Zid add part of this automatically; check what is missing.',
            'Do not add ratings (AggregateRating) unless they come from real reviews.',
          ],
        },
        { kind: 'h2', text: '4. ChatGPT shopping' },
        {
          kind: 'p',
          text: 'ChatGPT has a shopping experience that shows products and stores. OpenAI’s help page explains how to improve a store’s visibility there, and that Shopify products reach it through the Shopify Catalog while other stores rely on crawling or a product feed. Check the official page in the sources below — the details change.',
        },
        { kind: 'h2', text: '5. Be present where ChatGPT reads' },
        {
          kind: 'p',
          text: 'When ChatGPT answers “best perfume store in Kuwait”, it often relies on other pages: “best of” lists, articles, forums. Our report names these sources for every answer, because being on them is a route into the answer.',
        },
        { kind: 'h2', text: '6. Measure, then measure again' },
        {
          kind: 'p',
          text: 'Answers change from day to day. Ask ChatGPT your customers’ real questions, log who was named and who was not, and repeat weekly. One answer proves nothing; the trend across weeks is the signal.',
        },
        {
          kind: 'note',
          text: 'AITCHEK does all of this: it asks ChatGPT and Google AI Mode your customers’ questions, shows the answer verbatim and who was named instead of you, checks robots.txt and structured data, and gives you the fix. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'ai-crawlers-search-vs-training',
    published: '2026-11-11',
    updated: '2026-11-11',
    sources: [OPENAI_BOTS, ANTHROPIC_BOTS, GOOGLE_CRAWLERS],
    ar: {
      title: 'OAI-SearchBot أم GPTBot؟ أيّ زواحف الذكاء الاصطناعي تقرّر ظهور متجرك',
      description:
        'الفرق بين زواحف البحث المباشر وزواحف التدريب عند OpenAI وAnthropic وGoogle، وما الذي تمنعه أو تسمح به في robots.txt دون أن تختفي من الإجابات.',
      answer:
        'زواحف البحث المباشر هي التي تقرّر ظهورك في الإجابات: OAI-SearchBot عند ChatGPT، وClaude-SearchBot عند Claude، وGooglebot عند Google (ومنه AI Overviews وAI Mode)، وBingbot عند Copilot. أمّا GPTBot وClaudeBot وGoogle-Extended فللتدريب؛ منعها يمنع استعمال محتواك في التدريب، ولا يُخفيك من البحث.',
      blocks: [
        { kind: 'h2', text: 'الجدول المختصر' },
        {
          kind: 'ul',
          items: [
            'OpenAI — OAI-SearchBot: البحث في ChatGPT · GPTBot: التدريب · ChatGPT-User: صفحات يفتحها ChatGPT بطلب مستخدم.',
            'Anthropic — Claude-SearchBot: البحث في Claude · ClaudeBot: التدريب · Claude-User: صفحات يفتحها Claude بطلب مستخدم.',
            'Google — Googlebot: البحث وإجاباته الذكية · Google-Extended: يتحكّم في استعمال المحتوى لنماذج Gemini، ولا يؤثّر في الظهور في بحث Google.',
            'Microsoft — Bingbot: بحث Bing، وعليه يعتمد Copilot.',
          ],
        },
        { kind: 'h2', text: 'الخطأ الشائع' },
        {
          kind: 'p',
          text: 'كثير من المتاجر، وبعض الأدوات، تعدّ GPTBot «زاحف ChatGPT» وتحكم على الظهور به. لكن توثيق OpenAI يفصل بينهما: OAI-SearchBot للبحث، وGPTBot للتدريب. فمتجرٌ يمنع GPTBot وحده لم يختفِ من بحث ChatGPT، ومتجرٌ يسمح لـGPTBot ويمنع OAI-SearchBot اختفى منه.',
        },
        { kind: 'h2', text: 'إعداد robots.txt المقترح لمتجر يريد الظهور' },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /',
        },
        {
          kind: 'p',
          text: 'أمّا زواحف التدريب فقرارك: السماح لها لا يضرّ الظهور، ومنعها لا يُخفيك. لا تمنع صفحات المنتجات أو التصنيفات عن زواحف البحث، واحصر المنع في صفحات مثل السلّة والحساب والدفع.',
        },
        { kind: 'h2', text: 'كيف تتأكّد' },
        {
          kind: 'ol',
          items: [
            'افتح yourstore.com/robots.txt (بنطاق متجرك) كما هو منشور، لا كما في الإعدادات.',
            'ابحث عن مجموعة User-agent: * وعن أيّ مجموعة باسم زاحف بحث، وتأكّد أن Disallow: / غير موجود فيها.',
            'إن كنت تستعمل Cloudflare، تأكّد أن خيارات حظر بوتات الذكاء الاصطناعي لا تشمل زواحف البحث.',
          ],
        },
        {
          kind: 'note',
          text: 'وكيل تشيك يقرأ robots.txt بالمجموعات وفق المعيار RFC 9309، ويفصل في تقريره بين زواحف البحث المباشر وزواحف التدريب، فلا يُقال لك إنك محجوب عن ChatGPT وأنت لم تمنع إلا التدريب.',
        },
      ],
    },
    en: {
      title: 'OAI-SearchBot or GPTBot? Which AI crawlers decide whether your store appears',
      description:
        'The difference between live-search and training crawlers at OpenAI, Anthropic and Google, and what you can block in robots.txt without disappearing from AI answers.',
      answer:
        'Live-search crawlers decide whether you appear in answers: OAI-SearchBot for ChatGPT, Claude-SearchBot for Claude, Googlebot for Google (including AI Overviews and AI Mode), and Bingbot for Copilot. GPTBot, ClaudeBot and Google-Extended are about training: blocking them stops your content being used for training, and does not hide you from search.',
      blocks: [
        { kind: 'h2', text: 'The short table' },
        {
          kind: 'ul',
          items: [
            'OpenAI — OAI-SearchBot: ChatGPT search · GPTBot: training · ChatGPT-User: pages ChatGPT opens at a user’s request.',
            'Anthropic — Claude-SearchBot: Claude search · ClaudeBot: training · Claude-User: pages Claude opens at a user’s request.',
            'Google — Googlebot: Search and its AI answers · Google-Extended: controls use of content for Gemini models, and does not affect appearing in Google Search.',
            'Microsoft — Bingbot: Bing search, which Copilot relies on.',
          ],
        },
        { kind: 'h2', text: 'The common mistake' },
        {
          kind: 'p',
          text: 'Many stores, and some tools, treat GPTBot as “the ChatGPT crawler” and judge visibility by it. OpenAI’s documentation separates them: OAI-SearchBot for search, GPTBot for training. A store that blocks only GPTBot has not disappeared from ChatGPT search; a store that allows GPTBot but blocks OAI-SearchBot has.',
        },
        { kind: 'h2', text: 'A suggested robots.txt for a store that wants to appear' },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /',
        },
        {
          kind: 'p',
          text: 'Training crawlers are your call: allowing them does not hurt visibility, and blocking them does not hide you. Never block product or category pages from search crawlers; limit blocks to pages like cart, account and checkout.',
        },
        { kind: 'h2', text: 'How to check' },
        {
          kind: 'ol',
          items: [
            'Open https://yourstore/robots.txt as it is published, not as it appears in your settings.',
            'Find the User-agent: * group and any group naming a search crawler, and make sure Disallow: / is not in it.',
            'If you use Cloudflare, make sure its AI-bot blocking options do not include search crawlers.',
          ],
        },
        {
          kind: 'note',
          text: 'AITCHEK parses robots.txt by groups following RFC 9309, and separates live-search crawlers from training crawlers in its report — so you are never told you are blocked from ChatGPT when you only blocked training.',
        },
      ],
    },
  },
  {
    slug: 'what-is-oai-searchbot',
    published: '2026-11-27',
    updated: '2026-11-27',
    cta: 'crawler-tool',
    sources: [OPENAI_BOTS, OPENAI_SHOPPING],
    ar: {
      title: 'ما هو OAI-SearchBot؟ زاحف بحث ChatGPT، وهل تسمح له في متجرك',
      description:
        'OAI-SearchBot هو الزاحف الذي يقرأ به ChatGPT المواقع ليظهرها في إجابات البحث. الفرق بينه وبين GPTBot وChatGPT-User، وكيف تسمح له في robots.txt، وكيف تتأكّد أن متجرك لا يحظره.',
      answer:
        'OAI-SearchBot هو الزاحف الذي تستعمله OpenAI لاكتشاف المواقع وقراءتها حتى تظهر في إجابات البحث في ChatGPT. ولا يُستعمل لتدريب النماذج — ذاك GPTBot. إن حظره ملف robots.txt في متجرك، فلن يستطيع بحث ChatGPT عرض صفحاتك في إجاباته. والسماح له سطران: User-agent: OAI-SearchBot ثم Allow: /.',
      blocks: [
        { kind: 'h2', text: 'ماذا يفعل OAI-SearchBot' },
        {
          kind: 'p',
          text: 'حسب توثيق OpenAI لزواحفها، يقرأ OAI-SearchBot المواقع لتظهر في ميزات البحث في ChatGPT. فحين يسأل زبونٌ ChatGPT عن منتج ويبحث ChatGPT في الويب، يعتمد على ما قرأه هذا الزاحف. والمواقع التي تمنعه لا تُعرض في إجابات البحث.',
        },
        { kind: 'h2', text: 'OAI-SearchBot وGPTBot وChatGPT-User: ثلاثة زواحف لثلاثة أغراض' },
        {
          kind: 'ul',
          items: [
            'OAI-SearchBot — البحث في ChatGPT. هو ما يقرّر ظهورك في الإجابات.',
            'GPTBot — جمع محتوى لتدريب نماذج OpenAI. منعه لا يُخفيك من بحث ChatGPT.',
            'ChatGPT-User — يفتح صفحةً بعينها حين يطلب مستخدمٌ من ChatGPT ذلك أثناء المحادثة، لا زحفاً آلياً.',
          ],
        },
        {
          kind: 'p',
          text: 'الخلط بين الأوّل والثاني أكثر خطأٍ نراه: متجرٌ يمنع GPTBot يظنّ أنه اختفى من ChatGPT ولم يختفِ، ومتجرٌ يسمح لـGPTBot ويمنع OAI-SearchBot يظنّ أنه ظاهر وهو محجوب عن البحث.',
        },
        { kind: 'h2', text: 'كيف تسمح له' },
        { kind: 'p', text: 'أضف هذه المجموعة إلى ملف robots.txt في جذر متجرك:' },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /' },
        {
          kind: 'p',
          text: 'وإن أردت منع التدريب مع البقاء ظاهراً في البحث، فامنع GPTBot وحده واترك OAI-SearchBot مسموحاً:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /' },
        { kind: 'h2', text: 'كيف تتأكّد أن متجرك لا يحظره' },
        {
          kind: 'ol',
          items: [
            'افتح yourstore.com/robots.txt بنطاق متجرك، كما هو منشور لا كما في إعداداتك.',
            'ابحث عن مجموعة باسم OAI-SearchBot؛ فإن لم توجد فالحكم لمجموعة User-agent: *. وتأكّد أن Disallow: / ليست في المجموعة التي تنطبق عليه.',
            'إن كنت تستعمل Cloudflare، راجع خيارات حظر بوتات الذكاء الاصطناعي: قد تحظر زواحف البحث مع زواحف التدريب.',
          ],
        },
        {
          kind: 'note',
          text: 'أو اكتب نطاق متجرك في فاحص الزواحف المجاني أسفل هذه الصفحة: يقرأ robots.txt المنشور بالمجموعات، ويقول لك في ثوانٍ هل OAI-SearchBot مسموح أم محظور.',
        },
        { kind: 'h2', text: 'هل السماح له يضمن ظهورك؟' },
        {
          kind: 'p',
          text: 'لا. السماح شرطٌ لا ضمان: بعده يحتاج ChatGPT أن يفهم صفحاتك (محتوى يُقرأ بلا JavaScript، وبيانات منتج منظّمة) وأن يجد ما يجعلك جواباً مناسباً. لكن إن كان محظوراً، فلن يذكرك بحث ChatGPT مهما كان متجرك جيداً.',
        },
      ],
    },
    en: {
      title: 'What is OAI-SearchBot? ChatGPT’s search crawler, explained for store owners',
      description:
        'OAI-SearchBot is the crawler ChatGPT uses to read websites so they can appear in search answers. How it differs from GPTBot and ChatGPT-User, how to allow it in robots.txt, and how to check your store does not block it.',
      answer:
        'OAI-SearchBot is the crawler OpenAI uses to discover and read websites so they can appear in ChatGPT search answers. It is not used to train OpenAI’s models — that is GPTBot. If your store’s robots.txt blocks OAI-SearchBot, ChatGPT search cannot show your pages in its answers. Allowing it takes two lines: User-agent: OAI-SearchBot, then Allow: /.',
      blocks: [
        { kind: 'h2', text: 'What OAI-SearchBot does' },
        {
          kind: 'p',
          text: 'According to OpenAI’s crawler documentation, OAI-SearchBot reads websites so they can be surfaced in ChatGPT’s search features. When a shopper asks ChatGPT about a product and ChatGPT searches the web, it relies on what this crawler has read. Sites that block it are not shown in search answers.',
        },
        { kind: 'h2', text: 'OAI-SearchBot vs GPTBot vs ChatGPT-User' },
        {
          kind: 'ul',
          items: [
            'OAI-SearchBot — ChatGPT search. This is the one that decides whether you appear in answers.',
            'GPTBot — collects content to train OpenAI’s models. Blocking it does not hide you from ChatGPT search.',
            'ChatGPT-User — opens a specific page when a user asks ChatGPT to during a conversation; it is not automatic crawling.',
          ],
        },
        {
          kind: 'p',
          text: 'Mixing up the first two is the most common mistake we see: a store that blocks GPTBot thinks it has vanished from ChatGPT and has not, while a store that allows GPTBot but blocks OAI-SearchBot thinks it is visible and is in fact hidden from search.',
        },
        { kind: 'h2', text: 'How to allow it' },
        { kind: 'p', text: 'Add this group to the robots.txt file at the root of your store:' },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /' },
        {
          kind: 'p',
          text: 'If you want to opt out of training but stay visible in search, block GPTBot alone and leave OAI-SearchBot allowed:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /' },
        { kind: 'h2', text: 'How to check your store does not block it' },
        {
          kind: 'ol',
          items: [
            'Open https://yourstore/robots.txt as it is published, not as it appears in your settings.',
            'Look for a group named OAI-SearchBot; if there is none, the User-agent: * group applies. Make sure Disallow: / is not in the group that applies to it.',
            'If you use Cloudflare, review its AI-bot blocking options: they can block search crawlers along with training crawlers.',
          ],
        },
        {
          kind: 'note',
          text: 'Or type your store’s domain into the free crawler checker below: it reads your published robots.txt by groups and tells you in seconds whether OAI-SearchBot is allowed or blocked.',
        },
        { kind: 'h2', text: 'Does allowing it guarantee you appear?' },
        {
          kind: 'p',
          text: 'No. Allowing it is a requirement, not a guarantee: ChatGPT still needs to understand your pages (content readable without JavaScript, structured product data) and find a reason to make you the answer. But if it is blocked, ChatGPT search will not name you, however good your store is.',
        },
      ],
    },
  },
  {
    slug: 'agentic-commerce',
    published: '2026-11-28',
    updated: '2026-11-28',
    sources: [OPENAI_INSTANT, STRIPE_ACP, GOOGLE_UCP, GOOGLE_AP2, SHOPIFY_AGENTIC],
    ar: {
      title: 'ما هي التجارة بالوكلاء (Agentic Commerce)؟ ACP وUCP وAP2 للمتاجر (2026)',
      description:
        'حين يشتري المساعد الذكي بدل الزبون: ما هي بروتوكولات ACP (OpenAI وStripe) وUCP وAP2 (Google)، وأين تعمل اليوم، وما الذي يُعدّه متجرك من الآن.',
      answer:
        'التجارة بالوكلاء أن يبحث المساعد الذكي — ChatGPT أو Gemini أو AI Mode — عن المنتج ويقارن ويُتمّ الشراء نيابةً عن الزبون. ولها ثلاثة بروتوكولات مفتوحة: ACP من OpenAI وStripe للشراء داخل ChatGPT، وUCP من Google للشراء في AI Mode وGemini، وAP2 من Google لإثبات ما أذن به المستخدم في الدفع. وأغلبها اليوم لتجّار الولايات المتحدة.',
      blocks: [
        { kind: 'h2', text: 'البروتوكولات الثلاثة' },
        {
          kind: 'ul',
          items: [
            'ACP (Agentic Commerce Protocol) — أعلنته OpenAI مع Stripe في سبتمبر 2025 مع «Instant Checkout» في ChatGPT. ينقل الطلب من ChatGPT إلى نظام التاجر، ويبقى التاجر من يقبل الطلب ويقبض ويشحن.',
            'UCP (Universal Commerce Protocol) — من Google، يتيح الشراء المباشر في AI Mode وتطبيق Gemini، والتاجر يبقى البائع المسجّل. وتقول Google إن الميزة متاحة لتجّار مختارين في الولايات المتحدة حالياً.',
            'AP2 (Agent Payments Protocol) — من Google في سبتمبر 2025: «تفويضات» موقّعة رقمياً تثبت ما أذن به المستخدم للوكيل أن يشتريه، ليُحاسَب كلّ طرف على ما فعل.',
          ],
        },
        { kind: 'note', text: 'الإعلانات تتطوّر بسرعة: تقارير مارس 2026 قالت إن تكامل Shopify مع ChatGPT صار يُتمّ الشراء في متجر التاجر لا داخل المحادثة. راجع المصادر أسفل الصفحة قبل أن تبني عليها.' },
        { kind: 'h2', text: 'ماذا يعني لمتجرك' },
        {
          kind: 'p',
          text: 'قبل أن يشتري الوكيل، عليه أن يجد منتجك ويفهمه ويختاره. والشراء نفسه آخر خطوة؛ والخطوات قبله هي ما يملكه التاجر اليوم، أينما كان بلده.',
        },
        {
          kind: 'ol',
          items: [
            'بيانات منتجٍ يقرؤها الوكيل: الاسم والسعر والعملة والتوفّر والشحن، في بيانات Product المنظّمة وفي كتالوج المنصّة (Shopify Catalog، أو Google Merchant Center لـUCP).',
            'صفحاتٌ تُقرأ: لا تحظر زواحف البحث (OAI-SearchBot وGooglebot)، واجعل المحتوى نصّاً لا JavaScript وحده.',
            'أن تكون الجواب: الوكيل يقارن، ويختار من يذكره الويب ويثق به. متجرٌ لا يُذكر لا يُشترى منه.',
          ],
        },
        { kind: 'h2', text: 'وفي العالم العربي؟' },
        {
          kind: 'p',
          text: 'الشراء المباشر عبر هذه البروتوكولات ما زال في أغلبه لتجّار الولايات المتحدة. لكن البحث بالوكيل يعمل اليوم في كلّ مكان: زبونٌ في الرياض يسأل ChatGPT «أين أشتري…؟» فيذكر متجراً أو اثنين. من يُذكر الآن هو من سيُشترى منه حين يصل الشراء المباشر.',
        },
        {
          kind: 'note',
          text: 'AITCHEK يقيس هذه الخطوة: يسأل ChatGPT وGoogle AI Mode أسئلة زبونك، ويعرض الجواب حرفياً ومن ذُكر بدلاً منك، ويفحص بيانات منتجك وزواحف البحث. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'What is agentic commerce? ACP, UCP and AP2 explained for online stores (2026)',
      description:
        'When the AI assistant buys for the shopper: what the ACP (OpenAI and Stripe), UCP and AP2 (Google) protocols are, where they work today, and what your store should prepare now.',
      answer:
        'Agentic commerce is when an AI assistant — ChatGPT, Gemini or AI Mode — finds a product, compares options and completes the purchase on the shopper’s behalf. It has three open protocols: ACP from OpenAI and Stripe for buying inside ChatGPT, UCP from Google for buying in AI Mode and Gemini, and AP2 from Google for proving what a user authorized an agent to pay for. Most of it is limited to US merchants today.',
      blocks: [
        { kind: 'h2', text: 'The three protocols' },
        {
          kind: 'ul',
          items: [
            'ACP (Agentic Commerce Protocol) — announced by OpenAI with Stripe in September 2025, alongside Instant Checkout in ChatGPT. It passes the order from ChatGPT to the merchant’s systems; the merchant still accepts the order, charges and fulfils it.',
            'UCP (Universal Commerce Protocol) — from Google, enabling direct purchases in AI Mode and the Gemini app, with the merchant staying merchant of record. Google says the checkout feature is available to select US merchants for now.',
            'AP2 (Agent Payments Protocol) — from Google in September 2025: cryptographically signed “mandates” that prove what a user authorized an agent to buy, so each party is accountable for what it did.',
          ],
        },
        { kind: 'note', text: 'These announcements move fast: reports in March 2026 said Shopify’s ChatGPT integration now completes purchases on the merchant’s own store rather than inside the chat. Check the sources at the bottom before building on them.' },
        { kind: 'h2', text: 'What it means for your store' },
        {
          kind: 'p',
          text: 'Before an agent can buy, it has to find your product, understand it and choose it. The purchase is the last step; the steps before it are what any merchant controls today, wherever they are.',
        },
        {
          kind: 'ol',
          items: [
            'Product data an agent can read: name, price, currency, availability and shipping, in Product structured data and in your platform’s catalog (Shopify Catalog, or Google Merchant Center for UCP).',
            'Readable pages: do not block search crawlers (OAI-SearchBot, Googlebot), and keep content as text, not only JavaScript.',
            'Being the answer: the agent compares, and picks who the web names and trusts. A store that is not named is not bought from.',
          ],
        },
        { kind: 'h2', text: 'Outside the US?' },
        {
          kind: 'p',
          text: 'Direct purchase through these protocols is still mostly for US merchants. But agent-led search already works everywhere: a shopper in Dubai asks ChatGPT “where can I buy…?” and it names one or two stores. Whoever is named now is who will be bought from when direct purchase arrives.',
        },
        {
          kind: 'note',
          text: 'AITCHEK measures that step: it asks ChatGPT and Google AI Mode your customers’ questions, shows the answer verbatim and who was named instead of you, and checks your product data and search crawlers. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'shopify-ai-visibility',
    published: '2026-11-28',
    updated: '2026-11-28',
    sources: [SHOPIFY_ROBOTS, SHOPIFY_AGENTIC, OPENAI_BOTS],
    ar: {
      title: 'متجرك على Shopify في ChatGPT وGoogle AI: ما تفعله Shopify عنك، وما يبقى عليك',
      description:
        'Shopify تضع منتجاتك في ChatGPT عبر Agentic Storefronts وتولّد robots.txt تلقائياً. ما الذي يعنيه ذلك لظهورك في الإجابات، وما الذي تتحقّق منه بنفسك.',
      answer:
        'Shopify تفعل جزءاً كبيراً عنك: تولّد robots.txt تلقائياً، وتتيح منتجات المتاجر المؤهّلة لمستخدمي ChatGPT عبر Agentic Storefronts. لكن أن يكون منتجك في كتالوج ChatGPT غير أن يُذكر متجرك حين يُسأل «ما أفضل متجر لـ…؟». تحقّق بنفسك من ثلاثة: robots.txt المنشور، وبيانات المنتج، وهل تُذكر فعلاً.',
      blocks: [
        { kind: 'h2', text: 'ما تفعله Shopify عنك' },
        {
          kind: 'ul',
          items: [
            'robots.txt: تولّده Shopify لكلّ متجر. ويمكن تخصيصه بإضافة قالب robots.txt.liquid إلى الثيم، فيحلّ محلّ الملف المولَّد.',
            'ChatGPT: منذ مارس 2026 أعلنت Shopify أن منتجات المتاجر المؤهّلة تصير قابلةً للاكتشاف في ChatGPT عبر Agentic Storefronts، للمتاجر الموجودة في Shopify Catalog التي تبيع لمشترين في الولايات المتحدة. وتختار أيّ شركاء الذكاء الاصطناعي يصلهم كتالوجك.',
          ],
        },
        { kind: 'h2', text: 'ما يبقى عليك' },
        {
          kind: 'ol',
          items: [
            'افتح yourstore.com/robots.txt كما هو منشور: التقارير مختلفة حول ما تحظره القواعد الافتراضية من زواحف الذكاء الاصطناعي، وتطبيقاتٌ تعدّل الملف. المهمّ ألّا يُحظر OAI-SearchBot وGooglebot وBingbot وPerplexityBot.',
            'إن خصّصت robots.txt.liquid، لا تضع OAI-SearchBot مع GPTBot في قائمة الحظر نفسها: الأوّل للبحث والثاني للتدريب.',
            'تحقّق من بيانات المنتج المنظّمة في ثيمك: الاسم والسعر والتوفّر، بسعرٍ يطابق الصفحة.',
            'جدار حماية أو تطبيق حماية من البوتات قد يرفض زواحف الذكاء الاصطناعي حتى لو سمح بها robots.txt.',
          ],
        },
        { kind: 'h2', text: 'الكتالوج ليس الجواب' },
        {
          kind: 'p',
          text: 'Agentic Storefronts يجعل منتجك متاحاً لـChatGPT ليعرضه ويُشترى. لكن حين يسأل زبونٌ سؤالاً مفتوحاً — «أين أشتري عطراً عربياً أصلياً؟» — يكتب ChatGPT جواباً يذكر فيه متجراً أو اثنين، ويختارهما من مصادر الويب. هنا لا يكفي أن تكون في الكتالوج: يجب أن تكون الجواب.',
        },
        {
          kind: 'note',
          text: 'AITCHEK يسأل ChatGPT وGoogle AI Mode أسئلة زبونك، ويعرض الجواب حرفياً ومن ذُكر بدلاً منك، ويفحص robots.txt وبيانات المنتج في متجرك على Shopify. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'Your Shopify store in ChatGPT and Google AI: what Shopify does for you, and what is left to you',
      description:
        'Shopify puts products in ChatGPT through Agentic Storefronts and generates robots.txt automatically. What that means for your visibility in AI answers, and what to check yourself.',
      answer:
        'Shopify does a lot for you: it generates robots.txt automatically, and makes eligible stores’ products available to ChatGPT users through Agentic Storefronts. But having your product in ChatGPT’s catalog is not the same as your store being named when someone asks “what is the best store for…?”. Check three things yourself: your published robots.txt, your product data, and whether you are actually named.',
      blocks: [
        { kind: 'h2', text: 'What Shopify does for you' },
        {
          kind: 'ul',
          items: [
            'robots.txt: Shopify generates it for every store. You can customize it by adding a robots.txt.liquid template to your theme, which replaces the generated file.',
            'ChatGPT: since March 2026 Shopify has said eligible stores’ products become discoverable in ChatGPT through Agentic Storefronts, for stores in Shopify Catalog that sell to US buyers. You choose which AI partners receive your catalog.',
          ],
        },
        { kind: 'h2', text: 'What is left to you' },
        {
          kind: 'ol',
          items: [
            'Open yourstore.com/robots.txt as it is published: reports differ on which AI crawlers the default rules block, and apps can change the file. What matters is that OAI-SearchBot, Googlebot, Bingbot and PerplexityBot are not blocked.',
            'If you customize robots.txt.liquid, do not put OAI-SearchBot in the same block list as GPTBot: the first is for search, the second for training.',
            'Check your theme’s product structured data: name, price and availability, with a price that matches the page.',
            'A firewall or bot-protection app can reject AI crawlers even when robots.txt allows them.',
          ],
        },
        { kind: 'h2', text: 'The catalog is not the answer' },
        {
          kind: 'p',
          text: 'Agentic Storefronts makes your product available for ChatGPT to show and sell. But when a shopper asks an open question — “where can I buy authentic Arabic perfume?” — ChatGPT writes an answer that names one or two stores, chosen from web sources. Being in the catalog is not enough there: you have to be the answer.',
        },
        {
          kind: 'note',
          text: 'AITCHEK asks ChatGPT and Google AI Mode your customers’ questions, shows the answer verbatim and who was named instead of you, and checks robots.txt and product data on your Shopify store. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'salla-ai-visibility',
    published: '2026-11-28',
    updated: '2026-11-28',
    sources: [SALLA_SEO, SALLA_GSC, OPENAI_BOTS],
    ar: {
      title: 'متجرك على سلة في ChatGPT وGoogle AI: الإعدادات خطوةً بخطوة',
      description:
        'أين تجد ملف robots.txt وخريطة الموقع وإعدادات SEO في لوحة سلة، وكيف تتأكّد أن ChatGPT وGoogle يستطيعان قراءة متجرك وذكره.',
      answer:
        'في سلة، إعدادات الظهور في لوحة التحكم: أدوات التسويق ← تحسين محركات البحث، وفيها تحسينات الصفحة الرئيسية وخريطة الموقع وملف Robots.txt. تأكّد أن الملف لا يحظر زواحف البحث (OAI-SearchBot لـChatGPT، وGooglebot، وBingbot)، واربط متجرك بـGoogle Search Console، وأكمل عنوان كلّ منتج ووصفه.',
      blocks: [
        { kind: 'h2', text: 'أين الإعدادات في لوحة سلة' },
        {
          kind: 'ol',
          items: [
            'من القائمة الجانبية للوحة التحكم: أدوات التسويق ← تحسين محركات البحث.',
            'تحت الإعدادات العامة: تحسينات الصفحة الرئيسية (العنوان والوصف)، وخريطة الموقع، وملف Robots.txt.',
            'لكلّ تصنيف: زرّ (...) في صفّه ← تحسينات SEO. وللمنتجات إعداداتها كذلك.',
          ],
        },
        { kind: 'note', text: 'أسماء القوائم من مركز مساعدة سلة، وقد تتغيّر مع تحديث اللوحة. وتذكر أدلّة غير رسمية أن بعض إعدادات SEO المتقدّمة تحتاج باقةً أعلى — راجع باقتك.' },
        { kind: 'h2', text: 'robots.txt: ما يجب ألّا يحظره' },
        {
          kind: 'p',
          text: 'افتح «ملف Robots.txt» في إعدادات سلة، وتأكّد أن زواحف البحث غير محظورة: OAI-SearchBot (بحث ChatGPT)، وGooglebot (Google وإجاباته الذكية)، وBingbot (Bing وCopilot)، وPerplexityBot. أمّا GPTBot وClaudeBot فللتدريب: منعها قرارك، ولا يُخفيك من الإجابات.',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Googlebot\nAllow: /' },
        { kind: 'h2', text: 'Google Search Console' },
        {
          kind: 'p',
          text: 'يشرح مركز مساعدة سلة ربط المتجر بـGoogle Search Console: تضيف نطاق متجرك بلا https://، وتتحقّق من الملكية بسجلّ DNS في إعدادات نطاق المتجر. بعدها ترى ما يُظهرك Google له، وتطلب فهرسة صفحاتك الجديدة.',
        },
        { kind: 'h2', text: 'ثم: هل تُذكر فعلاً؟' },
        {
          kind: 'p',
          text: 'الإعدادات تجعل متجرك قابلاً للقراءة، لكنها لا تقول لك هل يذكرك ChatGPT حين يسأله زبونٌ سعودي «أين أشتري…؟»، ولا من يذكر بدلاً منك. هذا يُقاس بسؤاله فعلاً.',
        },
        {
          kind: 'note',
          text: 'AITCHEK يسأل ChatGPT وGoogle AI Mode أسئلة زبونك من بلد متجرك، ويعرض الجواب حرفياً ومن ذُكر بدلاً منك، ويفحص robots.txt وبيانات المنتج في متجرك على سلة. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'Your Salla store in ChatGPT and Google AI: the settings, step by step',
      description:
        'Where to find robots.txt, the sitemap and SEO settings in the Salla dashboard, and how to make sure ChatGPT and Google can read and name your store.',
      answer:
        'In Salla, visibility settings live in the dashboard under Marketing tools → Search engine optimization, with Home page improvements, Sitemap and Robots.txt file. Make sure the file does not block search crawlers (OAI-SearchBot for ChatGPT, Googlebot, Bingbot), connect your store to Google Search Console, and complete every product’s title and description.',
      blocks: [
        { kind: 'h2', text: 'Where the settings are in Salla' },
        {
          kind: 'ol',
          items: [
            'From the dashboard side menu: Marketing tools → Search engine optimization.',
            'Under general settings: Home page improvements (title and description), Sitemap, and Robots.txt file.',
            'For each category: the (...) button on its row → SEO improvements. Products have their own settings too.',
          ],
        },
        { kind: 'note', text: 'Menu names are from the Salla Help Center and may change with dashboard updates. Unofficial guides say some advanced SEO settings need a higher plan — check yours.' },
        { kind: 'h2', text: 'robots.txt: what it must not block' },
        {
          kind: 'p',
          text: 'Open “Robots.txt file” in Salla’s settings and make sure search crawlers are not blocked: OAI-SearchBot (ChatGPT search), Googlebot (Google and its AI answers), Bingbot (Bing and Copilot), and PerplexityBot. GPTBot and ClaudeBot are for training: blocking them is your call and does not hide you from answers.',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Googlebot\nAllow: /' },
        { kind: 'h2', text: 'Google Search Console' },
        {
          kind: 'p',
          text: 'The Salla Help Center explains connecting your store to Google Search Console: add your store domain without https://, and verify ownership with a DNS record in your store’s domain settings. Then you can see what Google shows you for, and request indexing for new pages.',
        },
        { kind: 'h2', text: 'Then: are you actually named?' },
        {
          kind: 'p',
          text: 'The settings make your store readable, but they do not tell you whether ChatGPT names you when a Saudi shopper asks “where can I buy…?”, or who it names instead. That is measured by actually asking it.',
        },
        {
          kind: 'note',
          text: 'AITCHEK asks ChatGPT and Google AI Mode your customers’ questions from your store’s country, shows the answer verbatim and who was named instead of you, and checks robots.txt and product data on your Salla store. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'google-ai-mode-and-ai-overviews',
    published: '2026-11-28',
    updated: '2026-12-11',
    sources: [GOOGLE_AI_FEATURES, GOOGLE_CRAWLERS, GOOGLE_GENAI_REPORT, GOOGLE_GSC_API_AI, GOOGLE_GA4_AI],
    ar: {
      title: 'Google AI Mode وAI Overviews: كيف يظهر متجرك في إجابات Google الذكية (2026)',
      description:
        'ما الفرق بين AI Overviews وAI Mode، وما الذي يجعل صفحتك رابطاً داعماً في جوابهما حسب توثيق Google، وكيف تتحكّم في ذلك وتقيسه.',
      answer:
        'AI Overviews ملخّصٌ يكتبه Google أعلى بعض نتائج البحث، وAI Mode وضع بحثٍ محادِث للأسئلة المركّبة، وكلاهما يعرض روابط لصفحاتٍ استند إليها. وحسب Google، لا تحتاج صفحتك تحسيناً خاصاً لتظهر فيهما: أن يقرأها Googlebot، وأن تُفهرس وتكون مؤهّلة لعرض مقتطف في البحث. وGoogle-Extended لا يؤثّر في ذلك.',
      blocks: [
        { kind: 'h2', text: 'الفرق بين الاثنين' },
        {
          kind: 'ul',
          items: [
            'AI Overviews — ملخّصٌ يظهر أعلى صفحة النتائج العادية لبعض الأسئلة، مع روابط للمصادر.',
            'AI Mode — تبويبٌ يحوّل البحث إلى محادثة. يقسّم السؤال إلى أسئلةٍ فرعية ويبحث فيها معاً (ما يسمّيه Google «query fan-out»)، فيظهر فيه طيفٌ أوسع من الصفحات.',
          ],
        },
        { kind: 'h2', text: 'ما الذي يجعل صفحتك رابطاً في الجواب' },
        {
          kind: 'ol',
          items: [
            'أن يقرأها Googlebot: لا تحظره في robots.txt، ولا تحجب الصفحة بتسجيل دخول.',
            'أن تكون مفهرسة ومؤهّلة لعرض مقتطف: لا noindex ولا nosnippet عليها.',
            'أن يكون المحتوى المهمّ نصّاً ظاهراً في الصفحة، لا داخل صور أو JavaScript وحده.',
            'أن تطابق البيانات المنظّمة ما يظهر في الصفحة: السعر في Product هو السعر الظاهر.',
            'أن تجيب الصفحة عن السؤال نفسه: صفحة منتجٍ واضحة، وصفحات تجيب عن أسئلة زبونك قبل الشراء.',
          ],
        },
        { kind: 'h2', text: 'كيف تتحكّم فيما يُعرض' },
        {
          kind: 'p',
          text: 'الظهور في الميزات الذكية جزءٌ من بحث Google، فيُضبط بأدوات البحث نفسها: nosnippet وdata-nosnippet وmax-snippet تحدّ ما يُقتبس، وnoindex يُخرج الصفحة. أمّا Google-Extended فيتعلّق بتدريب نماذج Gemini، ولا يُخرجك من AI Overviews ولا AI Mode.',
        },
        { kind: 'h2', text: 'كيف تقيسه' },
        {
          kind: 'p',
          text: 'صار في Search Console تقريرٌ لأداء الميزات الذكية (منذ يونيو 2026)، وفي ديسمبر 2026 فتحه Google في الـAPI أيضاً، ببيانات تبدأ من 18 مايو 2026: ترى منه الظهور والنقرات من هذه الميزات. ومنذ ديسمبر 2026 تظهر الأرقام نفسها في Google Analytics أيضاً: اربط Search Console من الإدارة ← روابط المنتجات، فترى الظهور والنقرات ونسبة النقر من AI Overviews وAI Mode بجانب بقية زيارات متجرك. لكن هذه التقارير لا تعطي السؤال الذي أظهرك ولا متوسّط المركز، ولا تقول لك ماذا قال الجواب ولا من ذُكر فيه بدلاً منك.',
        },
        {
          kind: 'note',
          text: 'لهذا بنينا AITCHEK: يسأل Google AI Mode أسئلة زبونك من بلد متجرك، ويعرض الجواب حرفياً ومن ذُكر فيه، ويقارنه بـChatGPT. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'Google AI Mode and AI Overviews: how your store gets cited in Google’s AI answers (2026)',
      description:
        'How AI Overviews and AI Mode differ, what makes your page a supporting link in their answers according to Google’s documentation, and how to control and measure it.',
      answer:
        'AI Overviews is a summary Google writes at the top of some search results, and AI Mode is a conversational search mode for complex questions; both show links to pages they relied on. According to Google, your page needs no special optimization to appear in them: Googlebot must be able to crawl it, and it must be indexed and eligible to show a snippet in Search. Google-Extended does not affect this.',
      blocks: [
        { kind: 'h2', text: 'How the two differ' },
        {
          kind: 'ul',
          items: [
            'AI Overviews — a summary at the top of the regular results page for some queries, with links to sources.',
            'AI Mode — a tab that turns search into a conversation. It splits the question into subtopics and searches them together (what Google calls “query fan-out”), so a wider range of pages can appear.',
          ],
        },
        { kind: 'h2', text: 'What makes your page a link in the answer' },
        {
          kind: 'ol',
          items: [
            'Googlebot can read it: do not block it in robots.txt, and do not put the page behind a login.',
            'It is indexed and eligible for a snippet: no noindex or nosnippet on it.',
            'The important content is visible text on the page, not only inside images or JavaScript.',
            'Structured data matches what the page shows: the price in Product is the price on the page.',
            'The page answers the actual question: clear product pages, and pages that answer your customers’ pre-purchase questions.',
          ],
        },
        { kind: 'h2', text: 'How to control what is shown' },
        {
          kind: 'p',
          text: 'Appearing in AI features is part of Google Search, so it is controlled with the same tools: nosnippet, data-nosnippet and max-snippet limit what is quoted, and noindex removes the page. Google-Extended is about training Gemini models, and does not remove you from AI Overviews or AI Mode.',
        },
        { kind: 'h2', text: 'How to measure it' },
        {
          kind: 'p',
          text: 'Search Console now has a generative AI performance report (since June 2026), and in December 2026 Google opened it in the API too, with data going back to May 18, 2026: you can see impressions and clicks from these features. Since December 2026 the same numbers show up in Google Analytics too: link Search Console under Admin → Product links, and you get impressions, clicks and click-through rate from AI Overviews and AI Mode next to the rest of your store’s traffic. But these reports do not give the query that surfaced you or an average position, and they do not tell you what the answer said or who was named in it instead of you.',
        },
        {
          kind: 'note',
          text: 'That is why we built AITCHEK: it asks Google AI Mode your customers’ questions from your store’s country, shows the answer verbatim and who was named, and compares it with ChatGPT. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'ai-visibility-tools-compared',
    published: '2026-11-28',
    updated: '2026-11-30',
    sources: [PROFOUND_PRICING, PROFOUND_CHANGE, PEEC_PRICING, OTTERLY_PRICING],
    ar: {
      title: 'أفضل أدوات GEO وAEO للمتاجر (2026): Profound وPeec AI وOtterly وAITCHEK',
      description:
        'مقارنة صادقة لأدوات GEO وAEO التي تقيس ظهورك في ChatGPT وGoogle AI: الأسعار المعلنة في نوفمبر 2026، وعدد الأسئلة، ولمن تصلح كلّ أداة — ومتى لا نكون نحن الخيار الأنسب.',
      answer:
        'لفرقٍ تسويقية تريد مئات الأسئلة ولوحات للعملاء: Peec AI (من 95$ شهرياً لـ50 سؤالاً) أو Otterly (من 29$ لـ15 سؤالاً). وللشركات الكبيرة: Profound بعرض سعرٍ خاص. ولمتجرٍ واحد يريد أن يرى الجواب حرفياً، بالعربية أو الإنجليزية، مع السبب التقني والإصلاح: AITCHEK بـ39$ شهرياً وفحصٍ أوّل مجاني.',
      blocks: [
        { kind: 'h2', text: 'الأسعار كما أُعلنت في نوفمبر 2026' },
        {
          kind: 'ul',
          items: [
            'Otterly.AI — Lite 29$ شهرياً (15 سؤالاً)، وStandard 189$ (100 سؤال)، وPremium أعلى منه. Google AI Mode وGemini إضافةٌ مدفوعة.',
            'Peec AI — Starter 95$ شهرياً (50 سؤالاً)، وPro 245$ (150)، وAdvanced 495$ (350). ثلاثة محرّكات في الخطط العادية، وPerplexity إضافة.',
            'Profound — حذفت خطّتيها الذاتيتين (99$ و399$) في سبتمبر 2026 حسب تقارير منشورة؛ والأسعار الآن بعرضٍ من فريق المبيعات.',
            'AITCHEK — فحصٌ أوّل مجاني بلا تسجيل. والمتابعة 39$ شهرياً أو 390$ سنوياً: متجرٌ واحد، 3 أسئلة على 4 محرّكات كلّ أسبوع، ونشرة بالبريد.',
          ],
        },
        { kind: 'note', text: 'الأسعار تتغيّر: راجع صفحة كلّ أداة قبل الشراء. الروابط في المصادر أسفل الصفحة.' },
        { kind: 'h2', text: 'متى تختار غيرنا' },
        {
          kind: 'ul',
          items: [
            'إن كنت تتابع عشرات أو مئات الأسئلة: نحن نتابع 3 أسئلة لكلّ متجر — أقلّ بكثير من Peec وOtterly.',
            'إن كنت وكالةً تدير عملاء كثيرين: لا نقدّم لوحات وكالات ولا واجهة برمجة بعد.',
            'إن كنت شركة كبيرة تريد تقارير مخصّصة وفريق دعم: هذا ما تبيعه Profound.',
          ],
        },
        { kind: 'h2', text: 'متى نكون الأنسب' },
        {
          kind: 'ul',
          items: [
            'متجرٌ عربي أو خليجي أو مغاربي: نسأل بلغة متجرك ومن بلده، والواجهة والتقرير بالعربية كاملين.',
            'تريد الدليل لا الرقم: نعرض جواب ChatGPT وGoogle AI Mode حرفياً، ومن ذُكر بدلاً منك.',
            'تريد أن تعرف لماذا: نفحص الزواحف المسموحة وبيانات المنتج واتّساق الأسعار، ونعطيك الإصلاح جاهزاً.',
            'تريد أن تجرّب قبل أن تدفع: الفحص الأوّل مجاني، والتجربة 14 يوماً بدولار.',
          ],
        },
        {
          kind: 'p',
          text: 'كتبنا هذه المقارنة ونحن طرفٌ فيها، فاعتمدنا ما أعلنته كلّ أداة عن نفسها وذكرنا مصدره، وقلنا أين نقصر.',
        },
      ],
    },
    en: {
      title: 'Best GEO tools for online stores (2026): Profound vs Peec AI vs Otterly vs AITCHEK',
      description:
        'An honest comparison of GEO and AEO tools that track your visibility in ChatGPT and Google AI: prices as published in November 2026, prompt limits, who each tool fits — and when we are not the right choice.',
      answer:
        'For marketing teams that want hundreds of prompts and client dashboards: Peec AI (from $95/month for 50 prompts) or Otterly (from $29 for 15 prompts). For large companies: Profound, priced by quote. For a single store that wants to see the answer verbatim, in Arabic or English, with the technical cause and the fix: AITCHEK at $39/month with a free first scan.',
      blocks: [
        { kind: 'h2', text: 'Prices as published in November 2026' },
        {
          kind: 'ul',
          items: [
            'Otterly.AI — Lite $29/month (15 prompts), Standard $189 (100 prompts), Premium above that. Google AI Mode and Gemini are paid add-ons.',
            'Peec AI — Starter $95/month (50 prompts), Pro $245 (150), Advanced $495 (350). Three engines on standard plans; Perplexity is an add-on.',
            'Profound — removed its self-serve plans ($99 and $399) in September 2026 according to published reports; pricing is now by quote from sales.',
            'AITCHEK — free first scan with no signup. Monitoring is $39/month or $390/year: one store, 3 questions across 4 engines every week, and an email digest.',
          ],
        },
        { kind: 'note', text: 'Prices change: check each tool’s page before buying. Links are in the sources at the bottom of this page.' },
        { kind: 'h2', text: 'When to choose someone else' },
        {
          kind: 'ul',
          items: [
            'If you track dozens or hundreds of prompts: we track 3 questions per store — far fewer than Peec or Otterly.',
            'If you are an agency running many clients: we do not offer agency dashboards or an API yet.',
            'If you are a large company that wants custom reporting and a support team: that is what Profound sells.',
          ],
        },
        { kind: 'h2', text: 'When we are the best fit' },
        {
          kind: 'ul',
          items: [
            'An Arabic, Gulf or Maghreb store: we ask in your store’s language and from its country, and the whole interface and report are in Arabic.',
            'You want the evidence, not a score: we show the ChatGPT and Google AI Mode answer verbatim, and who was named instead of you.',
            'You want to know why: we check which crawlers are allowed, your product data and price consistency, and give you the fix ready to paste.',
            'You want to try before you pay: the first scan is free, and the trial is 14 days for $1.',
          ],
        },
        {
          kind: 'p',
          text: 'We wrote this comparison as one of the tools in it, so we relied on what each tool publishes about itself, cited the source, and said where we fall short.',
        },
      ],
    },
  },
  {
    slug: 'ai-citations',
    published: '2026-11-30',
    updated: '2026-12-09',
    sources: [OPENAI_BOTS, OPENAI_SHOPPING, GOOGLE_AI_FEATURES, GEO_PAPER, GOOGLE_GENAI_REPORT],
    ar: {
      title: 'AI citations: كيف يقتبس ChatGPT وGoogle AI صفحتك ويضعان رابطها في الجواب',
      description:
        'الاقتباس في إجابات الذكاء الاصطناعي هو الرابط تحت الجواب. من أين تأتي هذه الروابط، وما الذي يجعل صفحتك واحدةً منها، وكيف تعرف هل اقتُبست.',
      answer:
        'الاقتباس (citation) في إجابات الذكاء الاصطناعي هو الرابط الذي يضعه ChatGPT أو Google AI تحت الجواب أو داخله، ليقول من أين جاءت المعلومة. لا يأتي من فراغ: يبحث المحرّك في الويب، ويقرأ صفحات، ويقتبس منها. فلتُقتبس، يجب أن تقرأ زواحفُ بحثه صفحتك، وأن تجيب صفحتك عن السؤال بوضوح، وأن يكون فيها ما لا يوجد في غيرها.',
      blocks: [
        { kind: 'h2', text: 'من أين تأتي الروابط في الجواب' },
        {
          kind: 'ul',
          items: [
            'ChatGPT: حين يبحث في الويب، يقرأ صفحاتٍ يصل إليها زاحفه OAI-SearchBot ويعرضها مصادرَ للجواب. الموقع الذي يحظر OAI-SearchBot لا يُعرض في إجابات البحث.',
            'Google AI Overviews وAI Mode: يعرضان روابط داعمة من صفحاتٍ مفهرسة في بحث Google ومؤهّلة لعرض مقتطف.',
          ],
        },
        { kind: 'h2', text: 'ما الذي يجعل صفحتك مُقتبسة' },
        {
          kind: 'ol',
          items: [
            'أن تُقرأ: زواحف البحث مسموحة، والمحتوى نصٌّ في HTML لا JavaScript وحده.',
            'أن تجيب في أوّل فقرة: المحرّك يقتبس فقرةً تجيب عن السؤال، لا صفحةً تدور حوله.',
            'أن يكون فيها ما لا يوجد في غيرها: رقمٌ قِسته، أو سعرٌ بتاريخ، أو تجربةٌ حقيقية. وجد بحث GEO الأكاديمي أن إضافة الإحصاءات والاقتباسات والإحالة إلى مصادر رفعت ظهور المحتوى في تجاربه.',
            'أن تكون صادقة ومُسندة: اذكر مصادرك أنت أيضاً، فالمحرّك يثق بما يتّفق مع مصادر أخرى.',
            'للمتاجر: بيانات Product المنظّمة بسعرٍ يطابق الصفحة — ChatGPT وGoogle يقرآن السعر والتوفّر منها.',
          ],
        },
        { kind: 'h2', text: 'كيف تعرف هل اقتُبست' },
        {
          kind: 'p',
          text: 'تقرير الميزات الذكية في Search Console يعطيك ظهورك ونقراتك في Google AI، وتحليلات موقعك قد تُظهر زياراتٍ من chatgpt.com. لكنّ أيّاً منهما لا يقول لك: أيّ سؤالٍ أظهرك، وهل ذُكر اسمك في الجواب، ومن اقتُبس بدلاً منك. هذا يُعرف بسؤال المحرّك نفسه.',
        },
        {
          kind: 'note',
          text: 'AITCHEK يسأل ChatGPT وGoogle AI Mode أسئلة زبونك، ويعرض الجواب حرفياً مع المصادر التي اقتبسها، ومن ذُكر بدلاً منك. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'AI citations: how ChatGPT and Google AI cite your page and link to it in the answer',
      description:
        'A citation in an AI answer is the link under it. Where those links come from, what makes your page one of them, and how to know whether you were cited.',
      answer:
        'An AI citation is the link ChatGPT or Google AI places under or inside an answer to show where the information came from. It does not come from nowhere: the engine searches the web, reads pages, and quotes them. To be cited, its search crawler has to read your page, your page has to answer the question clearly, and it has to contain something other pages do not.',
      blocks: [
        { kind: 'h2', text: 'Where the links in an answer come from' },
        {
          kind: 'ul',
          items: [
            'ChatGPT: when it searches the web, it reads pages its OAI-SearchBot crawler can reach and shows them as sources. A site that blocks OAI-SearchBot is not shown in search answers.',
            'Google AI Overviews and AI Mode: they show supporting links from pages indexed in Google Search and eligible to show a snippet.',
          ],
        },
        { kind: 'h2', text: 'What makes your page cited' },
        {
          kind: 'ol',
          items: [
            'It can be read: search crawlers allowed, and content as HTML text, not only JavaScript.',
            'It answers in the first paragraph: engines quote a paragraph that answers the question, not a page that circles it.',
            'It contains something others do not: a number you measured, a dated price, a real test. The academic GEO paper found that adding statistics, quotations and citations to sources raised content visibility in its experiments.',
            'It is honest and sourced: cite your own sources too, since engines trust what agrees with other sources.',
            'For stores: Product structured data with a price that matches the page — ChatGPT and Google read price and availability from it.',
          ],
        },
        { kind: 'h2', text: 'How to know whether you were cited' },
        {
          kind: 'p',
          text: 'The generative AI report in Search Console gives you impressions and clicks in Google AI, and your analytics may show visits from chatgpt.com. But neither tells you which question surfaced you, whether your name appeared in the answer, or who was cited instead. You find that out by asking the engine itself.',
        },
        {
          kind: 'note',
          text: 'AITCHEK asks ChatGPT and Google AI Mode your customers’ questions, and shows the answer verbatim with the sources it cited, and who was named instead of you. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'ai-seo',
    published: '2026-11-28',
    updated: '2026-11-28',
    sources: [GOOGLE_AI_FEATURES, OPENAI_BOTS, GEO_PAPER],
    ar: {
      title: 'ما هو AI SEO؟ معنيان مختلفان، وما يجب أن تقيسه أداة AI SEO (2026)',
      description:
        'AI SEO قد يعني استعمال الذكاء الاصطناعي في السيو، أو تحسين ظهورك في إجابات الذكاء الاصطناعي. الفرق بينهما، وسبعة أشياء تسأل عنها قبل أن تشتري أداة AI SEO.',
      answer:
        'لـ«AI SEO» معنيان: استعمال الذكاء الاصطناعي لأداء أعمال السيو المعتادة (كتابة، وبحث كلمات، وتحليل)، أو تحسين ظهورك داخل إجابات ChatGPT وGoogle AI وPerplexity — ويُسمّى أيضاً GEO. الأوّل يوفّر الوقت؛ والثاني يقرّر هل يذكرك المساعد الذكي حين يسأله زبونك. وأداة AI SEO الجيّدة للمعنى الثاني تريك الجواب نفسه، لا رقماً وحده.',
      blocks: [
        { kind: 'h2', text: 'المعنى الأوّل: الذكاء الاصطناعي يعمل لسيوك' },
        {
          kind: 'p',
          text: 'كتابة المسوّدات، واقتراح العناوين، وتجميع الكلمات، وقراءة تقارير Search Console. مفيد، لكنه سيو تقليدي بأداة أسرع: الهدف ما زال الترتيب في صفحة نتائج Google.',
        },
        { kind: 'h2', text: 'المعنى الثاني: سيوك يعمل للذكاء الاصطناعي' },
        {
          kind: 'p',
          text: 'أن تُقرأ صفحاتك وتُفهم وتُقتبس حين يكتب ChatGPT أو Google AI Mode جواباً. هذا ما يُسمّى GEO أو AEO.',
        },
        { kind: 'link', text: 'اقرأ الدليل: ما هو GEO؟', href: '/guides/generative-engine-optimization' },
        { kind: 'h2', text: 'سبعة أشياء تسأل عنها قبل أن تشتري أداة AI SEO' },
        {
          kind: 'ol',
          items: [
            'هل تريني الجواب حرفياً؟ رقمٌ مثل «ظهورك 42٪» بلا الجواب الذي بُني عليه لا يُراجع.',
            'هل تريني من ذُكر بدلاً منّي؟ المنافس المذكور هو ما تحتاج أن تعرفه.',
            'هل تسأل من بلدي وبلغة زبوني؟ جواب ChatGPT لزبونٍ في الكويت غير جوابه لزبونٍ في أمريكا.',
            'هل تريني المصادر التي استند إليها الجواب؟ هناك تعرف أين يجب أن تُذكر.',
            'هل تفحص الأسباب التقنية؟ زواحف البحث المحظورة وبيانات المنتج تُفسّر الغياب أكثر من أيّ رقم.',
            'هل تقيس عبر الزمن؟ الإجابات تتغيّر من أسبوع لآخر؛ القياس الواحد صورةٌ لا اتجاه.',
            'هل تقول ما لا تقيسه؟ بعض الإجابات لا واجهة عامة لها؛ أداةٌ تدّعي أنها تقيس كلّ شيء تخمّن.',
          ],
        },
        {
          kind: 'note',
          text: 'بنينا AITCHEK على هذه السبعة: الجواب حرفياً، ومن ذُكر، ومن بلد متجرك وبلغته، والمصادر، والسبب التقني، ومتابعة أسبوعية — ونقول ما لا نقيسه. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'What is AI SEO? AI search optimization explained, and what to measure (2026)',
      description:
        'AI SEO can mean using AI to do SEO, or optimizing to appear in AI answers. How they differ, and seven questions to ask before you buy an AI SEO tool.',
      answer:
        '“AI SEO” has two meanings: using AI to do the usual SEO work (writing, keyword research, analysis), or optimizing your visibility inside ChatGPT, Google AI and Perplexity answers — also called GEO. The first saves time; the second decides whether the assistant names you when your customer asks. A good AI SEO tool for the second meaning shows you the answer itself, not just a score.',
      blocks: [
        { kind: 'h2', text: 'Meaning one: AI working for your SEO' },
        {
          kind: 'p',
          text: 'Drafting content, suggesting titles, clustering keywords, reading Search Console reports. Useful, but it is classic SEO with a faster tool: the goal is still ranking on Google’s results page.',
        },
        { kind: 'h2', text: 'Meaning two: your SEO working for AI' },
        {
          kind: 'p',
          text: 'Making your pages readable, understood and quoted when ChatGPT or Google AI Mode writes an answer. This is what is called GEO or AEO.',
        },
        { kind: 'link', text: 'Read the guide: what is Generative Engine Optimization?', href: '/en/guides/generative-engine-optimization' },
        { kind: 'h2', text: 'Seven questions to ask before buying an AI SEO tool' },
        {
          kind: 'ol',
          items: [
            'Does it show me the answer verbatim? A number like “42% visibility” without the answer behind it cannot be checked.',
            'Does it show who was named instead of me? The competitor being named is what you need to know.',
            'Does it ask from my country and in my customer’s language? ChatGPT’s answer for a shopper in Kuwait is not its answer for one in the US.',
            'Does it show the sources the answer relied on? That is where you learn where you need to be mentioned.',
            'Does it check the technical causes? Blocked search crawlers and product data explain absence better than any score.',
            'Does it measure over time? Answers change week to week; one measurement is a snapshot, not a trend.',
            'Does it say what it does not measure? Some answers have no public interface; a tool that claims to measure everything is guessing.',
          ],
        },
        {
          kind: 'note',
          text: 'We built AITCHEK around these seven: the answer verbatim, who was named, from your store’s country and language, the sources, the technical cause, and weekly monitoring — and we say what we do not measure. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'generative-engine-optimization',
    published: '2026-11-28',
    updated: '2026-11-28',
    sources: [GEO_PAPER, GOOGLE_AI_FEATURES, OPENAI_BOTS, SCHEMA_PRODUCT],
    ar: {
      title: 'ما هو GEO (تحسين محرّكات الذكاء الاصطناعي)؟ الدليل العملي للمتاجر',
      description:
        'GEO أو Generative Engine Optimization: أن يذكرك ChatGPT وPerplexity وGoogle AI في إجاباتهم. الفرق بينه وبين SEO، والخطوات العملية، وكيف تقيسه بدل أن تخمّنه.',
      answer:
        'GEO (Generative Engine Optimization) هو العمل على أن يذكرك ChatGPT وPerplexity وإجابات Google الذكية حين يُسألون عمّا تبيع. يختلف عن SEO في أن النتيجة ليست ترتيباً في قائمة روابط، بل اسمك داخل جوابٍ مكتوب — أو غيابه. ويُسمّى أيضاً AEO (تحسين محرّكات الإجابة) وLLM SEO.',
      blocks: [
        { kind: 'h2', text: 'من أين جاء المصطلح' },
        {
          kind: 'p',
          text: 'صاغه بحثٌ أكاديمي نُشر في نوفمبر 2023 بعنوان «GEO: Generative Engine Optimization»، درس كيف تختار محرّكات الإجابة التوليدية ما تقتبسه، وكيف يغيّر شكلُ المحتوى فرصَ اقتباسه.',
        },
        { kind: 'h2', text: 'SEO وGEO: ما الذي يتغيّر' },
        {
          kind: 'ul',
          items: [
            'SEO: يرى الزبون عشرة روابط ويختار. GEO: يقرأ جواباً واحداً، وفيه اسمٌ أو اثنان.',
            'SEO: تُقاس بالمركز في الصفحة الأولى. GEO: تُقاس بهل ذُكرت، وبأيّ صفة، ومن ذُكر بدلاً منك.',
            'الأساس واحد: صفحاتٌ تُقرأ، ومحتوى يجيب عن السؤال، وثقةٌ من مواقع أخرى. GEO لا يلغي SEO بل يبني عليه.',
          ],
        },
        { kind: 'h2', text: 'الخطوات العملية لمتجر' },
        {
          kind: 'ol',
          items: [
            'اسمح لزواحف البحث: OAI-SearchBot (ChatGPT)، وClaude-SearchBot، وPerplexityBot، وGooglebot، وBingbot. منع زواحف التدريب لا يُخفيك، ومنع هذه يُخفيك.',
            'اجعل صفحاتك تُقرأ بلا JavaScript: الاسم والسعر والوصف في HTML الخام.',
            'أضف بيانات Product وOffer المنظّمة، بسعرٍ يطابق الصفحة.',
            'اكتب الجواب في أوّل فقرة: المحرّكات تقتبس فقرات لا صفحات كاملة.',
            'اسمٌ واحد لعلامتك في كلّ مكان: موقعك، وملفاتك، والأدلة التي تذكرك.',
            'كن مذكوراً حيث تبحث المحرّكات: مقالات المقارنة، والمراجعات، والنقاشات في مجالك.',
          ],
        },
        { kind: 'h2', text: 'كيف تقيسه بدل أن تخمّنه' },
        {
          kind: 'p',
          text: 'اسأل المحرّكات أسئلة زبونك الحقيقية — «أين أشتري عطراً عربياً في الكويت؟» — وانظر هل ذُكرت، ومن ذُكر بدلاً منك، وما المصادر التي استند إليها الجواب. ثم كرّر القياس أسبوعياً: الإجابات تتغيّر، والتحسّن لا يُرى إلا بالمقارنة.',
        },
        {
          kind: 'note',
          text: 'هذا ما يفعله AITCHEK: يسأل ChatGPT وGoogle AI Mode أسئلة زبونك، ويعرض الجواب حرفياً ومن ذُكر بدلاً منك، والسبب التقني والإصلاح. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'What is Generative Engine Optimization (GEO)? A practical guide for online stores',
      description:
        'GEO, or Generative Engine Optimization: getting named by ChatGPT, Perplexity and Google’s AI answers. How it differs from SEO, the practical steps, and how to measure it instead of guessing.',
      answer:
        'Generative Engine Optimization (GEO) is the work of getting ChatGPT, Perplexity and Google’s AI answers to name you when they are asked about what you sell. Unlike SEO, the result is not a rank in a list of links but your name inside a written answer — or its absence. It is also called AEO (answer engine optimization) or LLM SEO.',
      blocks: [
        { kind: 'h2', text: 'Where the term comes from' },
        {
          kind: 'p',
          text: 'It was coined in an academic paper published in November 2023, “GEO: Generative Engine Optimization”, which studied how generative answer engines choose what to cite, and how the form of content changes its chances of being cited.',
        },
        { kind: 'h2', text: 'SEO vs GEO: what changes' },
        {
          kind: 'ul',
          items: [
            'SEO: the shopper sees ten links and chooses. GEO: they read one answer, with one or two names in it.',
            'SEO is measured by position on page one. GEO is measured by whether you were named, how, and who was named instead.',
            'The foundation is the same: readable pages, content that answers the question, and trust from other sites. GEO does not replace SEO; it builds on it.',
          ],
        },
        { kind: 'h2', text: 'Practical steps for a store' },
        {
          kind: 'ol',
          items: [
            'Allow the search crawlers: OAI-SearchBot (ChatGPT), Claude-SearchBot, PerplexityBot, Googlebot and Bingbot. Blocking training crawlers does not hide you; blocking these does.',
            'Make your pages readable without JavaScript: name, price and description in the raw HTML.',
            'Add Product and Offer structured data, with a price that matches the page.',
            'Put the answer in the first paragraph: engines quote paragraphs, not whole pages.',
            'Use one name for your brand everywhere: your site, your profiles, and the guides that mention you.',
            'Be mentioned where engines look: comparison articles, reviews and discussions in your niche.',
          ],
        },
        { kind: 'h2', text: 'How to measure it instead of guessing' },
        {
          kind: 'p',
          text: 'Ask the engines your customers’ real questions — “where can I buy Arabic perfume in Kuwait?” — and look at whether you were named, who was named instead, and which sources the answer relied on. Then repeat it weekly: answers change, and progress only shows by comparison.',
        },
        {
          kind: 'note',
          text: 'This is what AITCHEK does: it asks ChatGPT and Google AI Mode your customers’ questions, shows the answer verbatim and who was named instead of you, with the technical cause and the fix. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'aeo-vs-geo',
    published: '2026-11-30',
    updated: '2026-11-30',
    sources: [GEO_PAPER, GOOGLE_FEATURED_SNIPPETS, GOOGLE_FAQ_CHANGE, GOOGLE_AI_FEATURES, OPENAI_BOTS],
    ar: {
      title: 'AEO وGEO: ما الفرق بينهما، وأيّهما يحتاجه متجرك؟',
      description:
        'AEO أن تكون الجواب المباشر في Google والمساعدات الصوتية، وGEO أن يذكرك ChatGPT وPerplexity وGoogle AI في جوابٍ يكتبونه. الفرق بجدول، وما يشتركان فيه، وخطوات المتجر لكليهما.',
      answer:
        'AEO (Answer Engine Optimization) هو أن تكون صفحتك الجوابَ المباشر الذي يعرضه محرّكٌ أو مساعدٌ صوتي، مثل المقتطف المميّز في Google. وGEO (Generative Engine Optimization) هو أن يذكرك ويقتبسك ChatGPT وPerplexity وGoogle AI حين يكتبون جواباً من عدّة مصادر. الأوّل يسأل: هل أنا الجواب؟ والثاني: هل أنا في الجواب، وهل يثق بي؟ ويشتركان في الأساس نفسه.',
      blocks: [
        { kind: 'h2', text: 'الفرق في جدول مختصر' },
        {
          kind: 'ul',
          items: [
            'الهدف — AEO: أن تكون أنت الجواب. GEO: أن تُذكر وتُقتبس داخل جوابٍ مكتوب.',
            'أين — AEO: المقتطفات المميّزة في Google، وSiri وAlexa ومساعد Google. GEO: ChatGPT وPerplexity وGemini وClaude وGoogle AI Mode وAI Overviews.',
            'كيف يختار المحرّك — AEO: صفحةٌ واحدة تجيب عن السؤال بوضوح. GEO: يجمع من عدّة مصادر، ويقتبس ما يثق به ويتكرّر في مواقع مستقلّة.',
            'ما تقيسه — AEO: هل ظهرت صفحتك جواباً. GEO: هل ذُكر اسمك، وبأيّ صفة، ومن ذُكر بدلاً منك.',
            'العمر — AEO: مع المقتطفات المميّزة والبحث الصوتي في العقد الماضي. GEO: صاغه بحثٌ أكاديمي في نوفمبر 2023.',
          ],
        },
        { kind: 'h2', text: 'ما يشتركان فيه' },
        {
          kind: 'p',
          text: 'كلاهما يبدأ من صفحةٍ تُقرأ وتجيب. المحرّك — تقليدياً كان أو توليدياً — لا يقتبس ما لا يستطيع زاحفه قراءته، ولا ما يدفن الجواب في الفقرة العاشرة. لهذا يُستعمل الاسمان أحياناً بمعنى واحد. والفرق الحقيقي في الخطوة الأخيرة: AEO يكسب بالوضوح، وGEO يحتاج الوضوح ثم الثقة — أن يذكرك آخرون.',
        },
        { kind: 'h2', text: 'ما يرجّح الاقتباس في GEO — من البحث' },
        {
          kind: 'p',
          text: 'البحث الذي صاغ المصطلح اختبر طرقاً لتعديل المحتوى، ووجد أن إضافة الأرقام، والاقتباسات، والإحالة إلى مصادر موثوقة رفعت ظهور المحتوى في أجوبة المحرّكات التوليدية حتى 40٪ في تجاربه. واختلف الأثر من مجالٍ إلى آخر. أمّا حشو الكلمات المفتاحية — الحيلة القديمة — فلم يُفد.',
        },
        { kind: 'h2', text: 'تنبيهٌ عن FAQ' },
        {
          kind: 'p',
          text: 'كان FAQ Schema أداة AEO الأشهر. منذ أغسطس 2023 قصرت Google نتائج FAQ الموسّعة على مواقع حكومية وصحّية معروفة. صياغة الصفحة سؤالاً وجواباً ما زالت تنفع لأن المحرّكات تقرأ النصّ، لكن لا تنتظر شكلاً خاصّاً في نتائج Google من الـSchema وحده.',
        },
        { kind: 'h2', text: 'خطوات المتجر: واحدةٌ تخدم الاثنين' },
        {
          kind: 'ol',
          items: [
            'اسمح لزواحف البحث: Googlebot وBingbot وOAI-SearchBot وPerplexityBot. منعها يُخفيك من الاثنين معاً.',
            'اجعل الاسم والسعر والوصف في HTML الخام، لا بعد تشغيل JavaScript.',
            'اكتب عنوان الصفحة بصيغة السؤال، والجواب في أوّل فقرة بجملتين أو ثلاث. (AEO)',
            'ضع رقماً أو معلومة لها مصدر لا توجد في صفحات منافسيك. (GEO)',
            'أضف بيانات Product وOffer المنظّمة بسعرٍ يطابق الصفحة.',
            'اسمٌ واحد لعلامتك في كلّ مكان، وكن مذكوراً في المقارنات والمراجعات والنقاشات في مجالك. (GEO)',
          ],
        },
        { kind: 'h2', text: 'أيّهما يحتاجه متجرك؟' },
        {
          kind: 'p',
          text: 'الاثنان، بالترتيب: AEO أوّلاً لأنه الأساس ويُنجز في صفحاتك، ثم GEO لأنه يبني على الأساس ويحتاج وقتاً. والطلب على الاثنين يصعد: في أمريكا، «generative engine optimization» نحو 4,400 بحث شهرياً (+45٪)، و«answer engine optimization» نحو 2,400 (+51٪) — حسب بيانات Google Ads عبر DataForSEO، نوفمبر 2026.',
        },
        {
          kind: 'note',
          text: 'AITCHEK يقيس الجانبين: هل تُقرأ صفحاتك (AEO)، وهل يذكرك ChatGPT وGoogle AI Mode ومن ذكروا بدلاً منك (GEO) — بالجواب حرفياً. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'AEO vs GEO: what is the difference, and which does your store need?',
      description:
        'AEO is becoming the direct answer in Google and voice assistants; GEO is getting named by ChatGPT, Perplexity and Google AI inside an answer they write. The difference in one table, what they share, and the steps for a store.',
      answer:
        'AEO (Answer Engine Optimization) is making your page the direct answer an engine or voice assistant shows, like a Google featured snippet. GEO (Generative Engine Optimization) is getting ChatGPT, Perplexity and Google AI to name and cite you when they write an answer from several sources. AEO asks “am I the answer?”; GEO asks “am I in the answer, and is it trusting me?” Both rest on the same foundation.',
      blocks: [
        { kind: 'h2', text: 'The difference at a glance' },
        {
          kind: 'ul',
          items: [
            'Goal — AEO: be the answer. GEO: be named and cited inside a written answer.',
            'Where — AEO: Google featured snippets, Siri, Alexa and Google Assistant. GEO: ChatGPT, Perplexity, Gemini, Claude, Google AI Mode and AI Overviews.',
            'How the engine picks — AEO: one page that answers the question clearly. GEO: it gathers from several sources and cites what it trusts and sees repeated on independent sites.',
            'What you measure — AEO: did your page show as the answer. GEO: was your name mentioned, how, and who was named instead.',
            'Age — AEO: grew with featured snippets and voice search over the past decade. GEO: coined in an academic paper in November 2023.',
          ],
        },
        { kind: 'h2', text: 'What they share' },
        {
          kind: 'p',
          text: 'Both start from a page that can be read and that answers. No engine, classic or generative, quotes what its crawler cannot read, or an answer buried in the tenth paragraph. That is why the two names are sometimes used interchangeably. The real difference is the last step: AEO wins on clarity; GEO needs clarity and then trust — other people mentioning you.',
        },
        { kind: 'h2', text: 'What makes GEO citations more likely — from the research' },
        {
          kind: 'p',
          text: 'The paper that coined the term tested ways of rewriting content and found that adding statistics, quotations and citations to credible sources raised content visibility in generative engine answers by up to 40% in its experiments. The effect varied by field. Keyword stuffing — the old trick — did not help.',
        },
        { kind: 'h2', text: 'A note on FAQ markup' },
        {
          kind: 'p',
          text: 'FAQ schema used to be the best-known AEO tool. Since August 2023 Google shows FAQ rich results only for well-known, authoritative government and health sites. Writing pages as question and answer still helps, because engines read the text — but do not expect a special Google result from the schema alone.',
        },
        { kind: 'h2', text: 'Store steps: one list that serves both' },
        {
          kind: 'ol',
          items: [
            'Allow the search crawlers: Googlebot, Bingbot, OAI-SearchBot and PerplexityBot. Blocking them hides you from both at once.',
            'Put the name, price and description in the raw HTML, not only after JavaScript runs.',
            'Title the page as the question, and answer it in the first paragraph in two or three sentences. (AEO)',
            'Add a number or fact, with its source, that your competitors’ pages do not have. (GEO)',
            'Add Product and Offer structured data with a price that matches the page.',
            'Use one brand name everywhere, and get mentioned in comparisons, reviews and discussions in your niche. (GEO)',
          ],
        },
        { kind: 'h2', text: 'Which one does your store need?' },
        {
          kind: 'p',
          text: 'Both, in order: AEO first, because it is the foundation and happens on your own pages; then GEO, because it builds on that foundation and takes time. Demand for both is rising: in the US, “generative engine optimization” gets about 4,400 searches a month (+45%) and “answer engine optimization” about 2,400 (+51%), per Google Ads data via DataForSEO, November 2026.',
        },
        {
          kind: 'note',
          text: 'AITCHEK measures both sides: whether your pages can be read (AEO), and whether ChatGPT and Google AI Mode name you and who they name instead (GEO) — with the answer verbatim. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'product-page-for-ai',
    published: '2026-12-04',
    updated: '2026-12-04',
    sources: [OPENAI_BOTS, OPENAI_SHOPPING, SCHEMA_PRODUCT, GEO_PAPER, GOOGLE_AI_FEATURES],
    ar: {
      title: 'كيف تكتب صفحة منتج يقتبسها ChatGPT وGoogle AI؟ (مع برومبت جاهز)',
      description:
        'الوصف الجميل لا يكفي: ChatGPT لا يقتبس صفحة لا يقرؤها، ولا جواباً مدفوناً في الفقرة العاشرة. الهيكل الذي يجعل صفحة منتجك جواباً، وبرومبت عربي جاهز، وما يجب ألّا تفعله.',
      answer:
        'صفحة المنتج التي يقتبسها ChatGPT وGoogle AI تبدأ بجوابٍ في فقرتها الأولى: ما المنتج، ولمن، وما المشكلة التي يحلّها. ثم مواصفاتٌ بالأرقام، وأسئلة زبائن حقيقية بأجوبة مباشرة، وسعرٌ وتوفّر يطابقان البيانات المنظّمة. وقبل كلّ هذا: أن يستطيع زاحف البحث قراءة الصفحة أصلاً.',
      blocks: [
        { kind: 'h2', text: 'الخطوة صفر: هل يقرأ ChatGPT صفحتك أصلاً؟' },
        {
          kind: 'p',
          text: 'أجمل وصفٍ في العالم لا يُقتبس إن كان زاحف البحث محجوباً، أو كان الوصف لا يظهر إلا بعد تشغيل JavaScript. تأكّد من أمرين: أن robots.txt يسمح لـ OAI-SearchBot (بحث ChatGPT) وGooglebot وBingbot، وأن الاسم والسعر والوصف موجودة في HTML الخام للصفحة.',
        },
        { kind: 'link', text: 'افحص في 10 ثوانٍ: هل زواحف الذكاء الاصطناعي تقرأ متجرك؟', href: '/tools/ai-crawlers' },
        { kind: 'h2', text: 'هيكل صفحة منتج تصلح جواباً' },
        {
          kind: 'ol',
          items: [
            'الفقرة الأولى جوابٌ كامل في جملتين أو ثلاث: ما المنتج، ولمن، وما الذي يحلّه. المحرّكات تقتبس فقرات، لا صفحات.',
            'مواصفات بالأرقام والوحدات: المقاس، والخامة، والوزن، والضمان، ومدّة التوصيل إلى المدن. السؤال المحدّد يحتاج جواباً محدّداً.',
            'خمسة أسئلة شائعة بأجوبة مباشرة — خذها من رسائل زبائنك الحقيقية في واتساب والدعم، لا من خيالك.',
            'مقارنة صادقة: متى تختار هذا المنتج، ومتى يناسبك غيره. الصفحة التي تعترف بالحدود يُوثق بها أكثر.',
            'السعر والتوفّر وتكلفة الشحن مكتوبةٌ في النصّ، ومطابقةٌ لبيانات Product وOffer المنظّمة.',
            'لغة زبونك: إن كان يسأل بالعربية من الرياض، فاكتب بالعربية واذكر المدن التي توصل إليها.',
          ],
        },
        { kind: 'h2', text: 'برومبت جاهز لكتابة الوصف' },
        {
          kind: 'code',
          text: 'تصرّف ككاتب صفحات منتجات لمتجر سعودي.\nاكتب صفحة لـ [اسم المنتج] بهذا الترتيب:\n1. فقرة أولى من جملتين: ما المنتج ولمن وما المشكلة التي يحلّها.\n2. المواصفات بالأرقام — استعمل فقط هذه المعلومات: [الصق المواصفات الحقيقية].\n3. خمسة أسئلة شائعة بأجوبة مباشرة — من هذه الأسئلة: [الصق أسئلة زبائنك].\n4. متى يناسب هذا المنتج، ومتى يناسبك غيره.\n5. السعر والتوصيل: [السعر] · [المدن ومدّة التوصيل].\nلغة بسيطة، بلا مبالغة، ولا تخترع أي رقم أو ميزة غير مذكورة أعلاه.',
        },
        {
          kind: 'note',
          text: 'السطر الأخير هو الأهمّ: النموذج يخترع مواصفات إن لم تعطه الحقيقية. راجع كلّ رقمٍ قبل النشر — رقمٌ خاطئ يقتبسه ChatGPT أسوأ من ألّا يقتبسك.',
        },
        { kind: 'h2', text: 'ما لا تفعله' },
        {
          kind: 'ul',
          items: [
            'حشو الكلمات المفتاحية: البحث الذي صاغ مصطلح GEO وجد أنه لم يرفع الظهور في أجوبة المحرّكات التوليدية.',
            'نصٌّ مخفي للمحرّكات وحدها: ما يراه الزاحف يجب أن يراه الزبون.',
            'مراجعات أو أرقام مختلقة، و«الأفضل في العالم» بلا دليل.',
            'سعرٌ في الصفحة يخالف السعر في البيانات المنظّمة: تناقضٌ يُضعف الثقة بالصفحة.',
          ],
        },
        { kind: 'h2', text: 'كيف تعرف أنه نجح' },
        {
          kind: 'p',
          text: 'اسأل ChatGPT سؤال زبونك قبل التعديل وبعده — «أفضل [منتجك] في [مدينتك]؟» — وسجّل هل ذُكرت ومن ذُكر بدلاً منك. التغيير لا يظهر في يوم: الزواحف تعود إلى الصفحة، والأجوبة تتغيّر. قِس كلّ أسبوع.',
        },
        {
          kind: 'note',
          text: 'AITCHEK يفعل هذا القياس عنك: يسأل ChatGPT وGoogle AI Mode أسئلة زبونك من بلده وبلغته، ويعرض الجواب حرفياً ومن ذُكر بدلاً منك، ويقول لك إن كانت المشكلة تقنية. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'How to write a product page ChatGPT and Google AI will quote (with a ready prompt)',
      description:
        'A beautiful description is not enough: ChatGPT does not quote a page it cannot read, or an answer buried in paragraph ten. The structure that turns your product page into an answer, a ready prompt, and what not to do.',
      answer:
        'A product page that ChatGPT and Google AI quote opens with an answer in its first paragraph: what the product is, who it is for, and what problem it solves. Then specs with numbers, real customer questions with direct answers, and a price and availability that match the structured data. Before all of that, the search crawler has to be able to read the page at all.',
      blocks: [
        { kind: 'h2', text: 'Step zero: can ChatGPT read your page at all?' },
        {
          kind: 'p',
          text: 'The best description in the world is never quoted if the search crawler is blocked, or if the text only appears after JavaScript runs. Check two things: that robots.txt allows OAI-SearchBot (ChatGPT search), Googlebot and Bingbot, and that the name, price and description are in the page’s raw HTML.',
        },
        { kind: 'link', text: 'Check in 10 seconds: can AI crawlers read your store?', href: '/en/tools/ai-crawlers' },
        { kind: 'h2', text: 'The structure of a product page that works as an answer' },
        {
          kind: 'ol',
          items: [
            'The first paragraph is a complete answer in two or three sentences: what it is, who it is for, what it solves. Engines quote paragraphs, not pages.',
            'Specs with numbers and units: size, material, weight, warranty, delivery time to each city. A specific question needs a specific answer.',
            'Five frequent questions with direct answers, taken from your real customers’ messages, not invented.',
            'An honest comparison: when to choose this product, and when something else fits better. Pages that admit limits are trusted more.',
            'Price, availability and shipping cost written in the text, and matching your Product and Offer structured data.',
            'Your customer’s language: if they ask in Arabic from Riyadh, write in Arabic and name the cities you deliver to.',
          ],
        },
        { kind: 'h2', text: 'A ready prompt for the description' },
        {
          kind: 'code',
          text: 'Act as a product page writer for an online store.\nWrite a page for [product name] in this order:\n1. A two-sentence first paragraph: what it is, who it is for, what problem it solves.\n2. Specs with numbers, using only this information: [paste the real specs].\n3. Five frequent questions with direct answers, from these questions: [paste your customers’ questions].\n4. When this product fits, and when something else fits better.\n5. Price and delivery: [price] · [cities and delivery time].\nPlain language, no hype, and do not invent any number or feature not listed above.',
        },
        {
          kind: 'note',
          text: 'The last line matters most: the model invents specs if you do not give it the real ones. Check every number before publishing. A wrong number quoted by ChatGPT is worse than not being quoted.',
        },
        { kind: 'h2', text: 'What not to do' },
        {
          kind: 'ul',
          items: [
            'Keyword stuffing: the paper that coined GEO found it did not raise visibility in generative engine answers.',
            'Text hidden for engines only: what the crawler sees, the customer should see.',
            'Invented reviews or numbers, and “best in the world” without evidence.',
            'A price on the page that differs from the price in your structured data: a contradiction that weakens trust in the page.',
          ],
        },
        { kind: 'h2', text: 'How to know it worked' },
        {
          kind: 'p',
          text: 'Ask ChatGPT your customer’s question before and after the change, such as “best [your product] in [your city]?”, and note whether you were named and who was named instead. It does not change in a day: crawlers come back to the page and answers shift. Measure every week.',
        },
        {
          kind: 'note',
          text: 'AITCHEK runs this measurement for you: it asks ChatGPT and Google AI Mode your customers’ questions from their country and language, shows the answer word for word and who was named instead, and tells you when the problem is technical. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'geo-vs-seo',
    published: '2026-12-07',
    updated: '2026-12-07',
    sources: [GOOGLE_AI_FEATURES, OPENAI_BOTS, GEO_PAPER],
    ar: {
      title: 'GEO أم SEO؟ ما الذي يتغيّر، وما الذي يبقى كما هو (2026)',
      description:
        'SEO يرتّبك في قائمة روابط، وGEO يجعلك اسماً داخل جوابٍ يكتبه الذكاء الاصطناعي. ما الذي يتغيّر في النتيجة والقياس، ولماذا لا يلغي GEO السيو، وكيف يعمل متجرٌ صغير على الاثنين معاً.',
      answer:
        'SEO هو أن تظهر صفحتك في قائمة نتائج البحث، وGEO هو أن يذكرك ChatGPT وGoogle AI بالاسم داخل جوابٍ مكتوب. الأساس واحد: صفحاتٌ تُقرأ، ومحتوى يجيب. والمختلف هو النتيجة وطريقة قياسها: في SEO مركزٌ ونقرات، وفي GEO هل ذُكرت، وبأيّ صفة، ومن ذُكر بدلاً منك. GEO لا يلغي SEO، بل يبني عليه.',
      blocks: [
        { kind: 'h2', text: 'ما الذي يتغيّر' },
        {
          kind: 'ul',
          items: [
            'النتيجة — SEO: عشرة روابط يختار منها الزبون. GEO: جوابٌ واحد، فيه اسمٌ أو اثنان أو لا أحد.',
            'القياس — SEO: المركز والنقرات في Search Console. GEO: هل ذُكرت في جواب سؤال زبونك، ومن ذُكر بدلاً منك.',
            'الإشارة — SEO: الروابط إلى صفحتك. GEO: أن يُذكر اسمك في مصادر مستقلّة يثق بها النموذج، ولو بلا رابط.',
            'الزمن — SEO: ترتيبٌ يتغيّر ببطء. GEO: أجوبة تتغيّر من سؤالٍ لآخر ومن يومٍ لآخر، فتحتاج قياساً متكرّراً.',
          ],
        },
        { kind: 'h2', text: 'ما الذي يبقى كما هو' },
        {
          kind: 'p',
          text: 'تقول Google في وثيقتها عن ميزات الذكاء الاصطناعي في البحث إن الظهور في AI Overviews وAI Mode لا يحتاج متطلّباتٍ تقنية إضافية: أن تكون الصفحة مفهرسة ومؤهّلة للظهور بمقتطف في البحث العادي — ولا ضمان للظهور بعد ذلك. وبحث ChatGPT يقرأ الويب بزاحفه OAI-SearchBot. فالصفحة التي لا تُفهرس ولا تُقرأ لا تُرتَّب ولا تُقتبس.',
        },
        {
          kind: 'ul',
          items: [
            'زواحف البحث مسموحة في robots.txt، والمحتوى في HTML لا بعد JavaScript.',
            'صفحة لكلّ سؤال، والجواب في أوّل فقرة.',
            'بيانات منظّمة صحيحة، وسعرٌ يطابق الصفحة.',
            'سرعةٌ معقولة وروابط داخلية بين صفحاتك.',
          ],
        },
        { kind: 'h2', text: 'هل يلغي GEO السيو؟' },
        {
          kind: 'p',
          text: 'لا. المحرّكات التوليدية تبحث في الويب ثم تكتب، فما لا يظهر في البحث نادراً ما يدخل الجواب. لكنّ السيو وحده لا يكفي: صفحةٌ في المركز الأوّل قد لا تُذكر في جواب ChatGPT إن لم تكن فقرتها الأولى جواباً، أو إن لم يذكر اسمَك أحدٌ غيرك.',
        },
        { kind: 'h2', text: 'متجرٌ صغير: كيف يعمل على الاثنين' },
        {
          kind: 'ol',
          items: [
            'الأساس التقني مرّة واحدة: الزواحف، وHTML، والبيانات المنظّمة. يخدم الاثنين.',
            'صفحات المنتجات والفئات بجوابٍ في أوّلها ومواصفات بالأرقام. يخدم الاثنين.',
            'Search Console لـ SEO كلّ أسبوع: ما الكلمات التي تظهر لها؟',
            'سؤال زبونك لـ ChatGPT وGoogle AI كلّ أسبوع: هل ذُكرت؟ ومن ذُكر بدلاً منك؟',
            'أن يُذكر اسمك خارج موقعك: المراجعات، والمقارنات، والنقاشات في مجالك. هذا ما يميّز GEO.',
          ],
        },
        {
          kind: 'note',
          text: 'AITCHEK يقيس الجانب الذي لا يقيسه Search Console: يسأل ChatGPT وGoogle AI Mode أسئلة زبونك من بلده وبلغته، ويعرض الجواب حرفياً، ومن ذُكر بدلاً منك — متجراً منافساً أو سوقاً كأمازون ونون. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'GEO vs SEO: what changes, and what stays the same (2026)',
      description:
        'SEO ranks you in a list of links; GEO gets you named inside an answer AI writes. What changes in the result and how you measure it, why GEO does not replace SEO, and how a small store works on both.',
      answer:
        'SEO is getting your page into the list of search results; GEO is getting ChatGPT and Google AI to name you inside a written answer. The foundation is the same: pages that can be read and content that answers. What differs is the result and how you measure it: in SEO a position and clicks, in GEO whether you were named, how, and who was named instead. GEO does not replace SEO; it builds on it.',
      blocks: [
        { kind: 'h2', text: 'What changes' },
        {
          kind: 'ul',
          items: [
            'The result. SEO: ten links the shopper chooses from. GEO: one answer, with one or two names in it, or none.',
            'The measurement. SEO: position and clicks in Search Console. GEO: whether you were named in the answer to your customer’s question, and who was named instead.',
            'The signal. SEO: links to your page. GEO: your name mentioned in independent sources the model trusts, even without a link.',
            'The pace. SEO: rankings that move slowly. GEO: answers that change from one question to the next and one day to the next, so you need repeated measurement.',
          ],
        },
        { kind: 'h2', text: 'What stays the same' },
        {
          kind: 'p',
          text: 'Google says in its documentation on AI features in Search that appearing in AI Overviews and AI Mode has no additional technical requirements: the page must be indexed and eligible to show with a snippet in regular Search, and even then nothing is guaranteed. ChatGPT search reads the web with its OAI-SearchBot crawler. A page that is not indexed and cannot be read is neither ranked nor quoted.',
        },
        {
          kind: 'ul',
          items: [
            'Search crawlers allowed in robots.txt, and content in the HTML, not only after JavaScript.',
            'One page per question, with the answer in the first paragraph.',
            'Valid structured data, and a price that matches the page.',
            'Reasonable speed and internal links between your pages.',
          ],
        },
        { kind: 'h2', text: 'Does GEO replace SEO?' },
        {
          kind: 'p',
          text: 'No. Generative engines search the web and then write, so what does not show up in search rarely makes it into the answer. But SEO alone is not enough: a page ranked first may still not be named in a ChatGPT answer if its first paragraph is not an answer, or if nobody else mentions your name.',
        },
        { kind: 'h2', text: 'A small store: how to work on both' },
        {
          kind: 'ol',
          items: [
            'The technical foundation, once: crawlers, HTML, structured data. It serves both.',
            'Product and category pages that open with an answer and give specs in numbers. Both again.',
            'Search Console for SEO every week: which queries do you show up for?',
            'Your customer’s question to ChatGPT and Google AI every week: were you named, and who was named instead?',
            'Your name mentioned outside your site: reviews, comparisons, discussions in your niche. This is what sets GEO apart.',
          ],
        },
        {
          kind: 'note',
          text: 'AITCHEK measures the side Search Console cannot: it asks ChatGPT and Google AI Mode your customers’ questions from their country and language, shows the answer word for word, and who was named instead of you, whether a competing store or a marketplace like Amazon or Noon. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'chatgpt-business-hub',
    published: '2026-12-08',
    updated: '2026-12-08',
    sources: [OPENAI_BUSINESSES, OPENAI_BUSINESS_SETUP, OPENAI_BOTS],
    ar: {
      title: 'ChatGPT Business Hub: كيف تسجّل متجرك، وما الذي لا يخبرك به (2026)',
      description:
        'Business Hub أداة من OpenAI يطالب بها صاحب النشاط بملفّه داخل ChatGPT ويصحّح معلوماته ويرى ملخّصاً لظهوره. خطوات التسجيل والتحقّق، وما تعرضه الإحصاءات، وما لا تخبرك به قبل أن تعتمد عليها.',
      answer:
        'ChatGPT Business Hub أداةٌ أطلقتها OpenAI بنسخة تجريبية في 10 نوفمبر 2026، يطالب بها صاحب النشاط بملفّه داخل ChatGPT، فيصحّح المعلومات التي يستعملها ChatGPT عنه ويرى ملخّصاً مجمّعاً لظهوره. سجّل متجرك فيها، لكن اعرف حدودها: لا تقول OpenAI إن التسجيل يرفع ظهورك في الأجوبة، ولا تريك من ذُكر بدلاً منك، ولا تقيس Google AI، ولا تفيدك إن كان متجرك يحظر زاحف بحث ChatGPT أصلاً.',
      blocks: [
        { kind: 'h2', text: 'خطوات التسجيل' },
        {
          kind: 'ol',
          items: [
            'افتح Business Hub من القائمة الجانبية في ChatGPT، أو من chatgpt.com/business-hub.',
            'ابحث عن نشاطك واختره.',
            'أثبت صلتك به: بالهاتف، أو البريد، أو نطاق موقعك، أو متجر Shopify.',
            'بعد قبول المطالبة، أكمل التحقّق عبر Persona. قد يُطلب منك هويةٌ رسمية، وبيانات السجلّ التجاري، وما يثبت أنك مخوَّل بتمثيل النشاط.',
            'بعد التحقّق: انشر تعديلات معلوماتك، واربط خلاصة منتجاتك، واطّلع على الإحصاءات.',
          ],
        },
        {
          kind: 'note',
          text: 'الأداة تجريبية، والأهلية تختلف بحسب البلد والنشاط. إن لم تجد الخيار متاحاً لمتجرك، فهذا متوقَّع في هذه المرحلة.',
        },
        { kind: 'h2', text: 'ما الذي تعرضه الإحصاءات' },
        {
          kind: 'p',
          text: 'ملخّصاً مجمّعاً لنشاطك في ChatGPT: كم مرّةً ذُكرت، والنقرات إلى موقعك، والمواضيع التي ظهرت فيها، على فترة أيام. ولا تظهر الأرقام إلا حين يبلغ النشاط حدّاً أدنى من المحادثات. ولا تشارك OpenAI محادثات المستخدمين نفسها.',
        },
        { kind: 'h2', text: 'ما الذي لا يخبرك به' },
        {
          kind: 'ul',
          items: [
            'نصّ الجواب: هل ذُكرت في جواب سؤال زبونك بالذات، وبأيّ صفة.',
            'من ذُكر بدلاً منك: المتجر المنافس، أو السوق كأمازون ونون.',
            'Google: الإحصاءات عن ChatGPT وحده، لا عن Google AI Mode وAI Overviews.',
            'السبب: لماذا لا تُذكر. هل صفحاتك تُقرأ؟ هل الوصف في HTML؟ هل السعر في البيانات المنظّمة يطابق الصفحة؟',
          ],
        },
        { kind: 'h2', text: 'قبل أن تسجّل: تأكّد أن ChatGPT يقرأ متجرك' },
        {
          kind: 'p',
          text: 'بحث ChatGPT يقرأ الويب بزاحفٍ اسمه OAI-SearchBot، وهو غير GPTBot الذي يجمع بيانات التدريب. متاجر كثيرة تحظر الاثنين معاً وهي تظنّ أنها تحظر التدريب فقط، فتختفي من بحث ChatGPT. تعديل ملفّك في Business Hub لا يُصلح هذا: الصفحة التي لا تُقرأ لا تُقتبس.',
        },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /',
        },
        {
          kind: 'note',
          text: 'AITCHEK يكمّل Business Hub ولا ينافسه: يسأل ChatGPT وGoogle AI Mode أسئلة زبونك من بلده وبلغته، ويعرض الجواب حرفياً، ومن ذُكر بدلاً منك، ويفحص إن كان متجرك يحظر زواحف الذكاء الاصطناعي. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'ChatGPT Business Hub: how to claim your store, and what it does not tell you (2026)',
      description:
        'Business Hub is OpenAI’s tool for claiming your business profile inside ChatGPT, correcting its information and seeing a summary of how you show up. The claim and verification steps, what the insights show, and what they leave out.',
      answer:
        'ChatGPT Business Hub is a tool OpenAI launched in beta on November 10, 2026. A business owner claims their profile inside ChatGPT, corrects the information ChatGPT uses about them, and sees an aggregated summary of how they show up. Claim your store, but know the limits: OpenAI does not say that claiming raises your visibility in answers, it does not show who was named instead of you, it does not cover Google AI, and it cannot help if your store blocks ChatGPT’s search crawler in the first place.',
      blocks: [
        { kind: 'h2', text: 'How to claim your business' },
        {
          kind: 'ol',
          items: [
            'Open Business Hub from the ChatGPT sidebar, or at chatgpt.com/business-hub.',
            'Search for your business and select it.',
            'Prove your connection to it: by phone, email, your website domain, or your Shopify store.',
            'Once the claim is approved, complete verification with Persona. You may be asked for a government ID, business registration details, and proof that you are authorized to represent the business.',
            'After verification: publish changes to your information, connect your product feed, and view your insights.',
          ],
        },
        {
          kind: 'note',
          text: 'The tool is in beta, and eligibility varies by country and type of business. If the option is not available for your store yet, that is expected at this stage.',
        },
        { kind: 'h2', text: 'What the insights show' },
        {
          kind: 'p',
          text: 'An aggregated summary of your activity in ChatGPT: how often you were mentioned, clicks to your website, and the topics you appeared in, over a period of days. Numbers only appear once activity passes a minimum number of conversations. OpenAI does not share users’ conversations themselves.',
        },
        { kind: 'h2', text: 'What it does not tell you' },
        {
          kind: 'ul',
          items: [
            'The answer itself: whether you were named in the answer to your customer’s specific question, and how.',
            'Who was named instead: the competing store, or a marketplace like Amazon.',
            'Google: the insights cover ChatGPT only, not Google AI Mode or AI Overviews.',
            'The reason: why you are not named. Can your pages be read? Is the description in the HTML? Does the price in your structured data match the page?',
          ],
        },
        { kind: 'h2', text: 'Before you claim: make sure ChatGPT can read your store' },
        {
          kind: 'p',
          text: 'ChatGPT search reads the web with a crawler called OAI-SearchBot, which is separate from GPTBot, the crawler that collects training data. Many stores block both while thinking they only block training, and disappear from ChatGPT search. Editing your Business Hub profile does not fix this: a page that cannot be read cannot be quoted.',
        },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /',
        },
        {
          kind: 'note',
          text: 'AITCHEK complements Business Hub rather than competing with it: it asks ChatGPT and Google AI Mode your customers’ questions from their country and language, shows the answer word for word and who was named instead of you, and checks whether your store blocks AI crawlers. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'ai-shopping-agents',
    published: '2026-12-09',
    updated: '2026-12-09',
    sources: [TC_WALLET, DIGIDAY_AGENTS, FORBES_AI_SHOPPERS, QZ_CIRP, OPENAI_BOTS],
    ar: {
      title: 'وكلاء التسوّق بالذكاء الاصطناعي: أمازون تحظرهم عن قصد، فهل يحظرهم متجرك بالغلط؟ (2026)',
      description:
        'ChatGPT صار يختار المنتج ويكمل الشراء، وأمازون تمنع وكلاء الذكاء الاصطناعي لتدفع الناس إلى مساعدها. ما الذي تغيّر في نوفمبر وديسمبر 2026، ولماذا لا يملك المتجر الصغير ترف الحظر، وكيف تتأكّد أن متجرك مفتوح لهم.',
      answer:
        'وكلاء التسوّق بالذكاء الاصطناعي برامج تبحث عن المنتج وتقارن وتشتري نيابةً عن الزبون. في نوفمبر 2026 أطلقت OpenAI محفظة ChatGPT Wallet ليكمل الوكيل الشراء، وأمازون اختارت أن تحظر هؤلاء الوكلاء لتدفع زبائنها إلى مساعدها Alexa. أمازون تحظر عن قصد ولها بديل؛ أما المتجر الصغير فقد يحظرهم بالغلط بسطرٍ في robots.txt، فلا يقرأ الوكيل صفحاته ولا يرشّحها.',
      blocks: [
        { kind: 'h2', text: 'ما الذي تغيّر' },
        {
          kind: 'ul',
          items: [
            'ChatGPT Wallet (13 نوفمبر 2026): يضيف المشترك بطاقته، ويساعده الوكيل في اختيار المنتج وإتمام الشراء. الإطلاق محدود في الولايات المتحدة لمشتركي Pro.',
            'أمازون: أكبر متجر يحظر وكلاء الذكاء الاصطناعي، ليوجّه زبائنه إلى مساعده Alexa.',
            'الزبائن يختارون: في استطلاع CIRP، مستخدمو الذكاء الاصطناعي من زبائن أمازون يختارون ChatGPT وGemini نحو ضعف ما يختارون Alexa للتسوّق.',
            'الزائر أثمن: نقلت Forbes (4 ديسمبر) عن Salesforce أن الزبائن القادمين من إحالات الذكاء الاصطناعي أرجح مرتين في الشراء من الزائر المعتاد.',
          ],
        },
        { kind: 'h2', text: 'لماذا لا يملك متجرك ترف الحظر' },
        {
          kind: 'p',
          text: 'أمازون تحظر لأن عندها مساعدها الخاص وجمهورها الضخم. المتجر الصغير ليس عنده بديل: إن لم يقرأ ChatGPT صفحتك، فالوكيل يختار منتجاً من متجرٍ يقرؤه. والأخطر أن كثيراً من المتاجر تحظر بلا قصد: نسخت قالب robots.txt يحظر «كل بوتات الذكاء الاصطناعي» وهي تظنّ أنها تحمي محتواها من التدريب فقط.',
        },
        { kind: 'h2', text: 'افرق بين ثلاثة زواحف من OpenAI' },
        {
          kind: 'ul',
          items: [
            'OAI-SearchBot: يقرأ الويب لبحث ChatGPT. حظره يخفيك من الأجوبة.',
            'ChatGPT-User: يفتح صفحة بطلب مستخدم أثناء المحادثة. حظره يمنع الوكيل من قراءة صفحة منتجك حين يُطلب منه.',
            'GPTBot: يجمع بيانات التدريب. حظره قرارك، ولا يخفيك من الأجوبة.',
          ],
        },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\n# التدريب: قرارك\nUser-agent: GPTBot\nDisallow: /',
        },
        { kind: 'h2', text: 'ما يحتاجه الوكيل من صفحة منتجك' },
        {
          kind: 'ol',
          items: [
            'أن يُسمح له بالقراءة: الزواحف أعلاه مسموحة.',
            'أن يجد الوصف والسعر في HTML، لا بعد JavaScript فقط.',
            'بيانات منظّمة للمنتج بسعرٍ وتوفّرٍ يطابقان الصفحة.',
            'جواب في أوّل الصفحة: ما المنتج، ولمن، وبكم، ومتى يصل.',
          ],
        },
        {
          kind: 'note',
          text: 'AITCHEK يفحص إن كان متجرك يحظر زواحف الذكاء الاصطناعي، ويسأل ChatGPT وGoogle AI Mode أسئلة زبونك، ويعرض الجواب حرفياً ومن ذُكر بدلاً منك. الفحص الأوّل مجاني.',
        },
      ],
    },
    en: {
      title: 'AI shopping agents: Amazon blocks them on purpose. Is your store blocking them by accident? (2026)',
      description:
        'ChatGPT now picks products and completes the purchase, and Amazon blocks AI agents to steer shoppers to its own assistant. What changed in November and December 2026, why a small store cannot afford to block, and how to make sure yours is open to them.',
      answer:
        'AI shopping agents are programs that search, compare and buy on a shopper’s behalf. In November 2026 OpenAI launched ChatGPT Wallet so the agent can complete the purchase, and Amazon chose to block these agents to push its shoppers toward its own assistant, Alexa. Amazon blocks on purpose and has an alternative; a small store may block them by accident with one line in robots.txt, so the agent never reads its pages and never recommends them.',
      blocks: [
        { kind: 'h2', text: 'What changed' },
        {
          kind: 'ul',
          items: [
            'ChatGPT Wallet (November 13, 2026): subscribers add a card, and the agent helps them choose a product and complete the purchase. A limited US rollout to Pro subscribers.',
            'Amazon: the largest retailer to ban AI agents, steering its shoppers to its own assistant, Alexa.',
            'Shoppers are choosing: in a CIRP survey, Amazon shoppers who use AI pick ChatGPT and Gemini about twice as often as Alexa for Shopping.',
            'The visitor is worth more: Forbes (December 4) cited Salesforce data showing shoppers arriving from AI referrals were twice as likely to convert as typical shoppers.',
          ],
        },
        { kind: 'h2', text: 'Why your store cannot afford to block' },
        {
          kind: 'p',
          text: 'Amazon blocks because it has its own assistant and a huge audience. A small store has no alternative: if ChatGPT cannot read your page, the agent picks a product from a store it can read. Worse, many stores block without meaning to: they copied a robots.txt template that blocks “all AI bots” while thinking they were only protecting their content from training.',
        },
        { kind: 'h2', text: 'Tell three OpenAI crawlers apart' },
        {
          kind: 'ul',
          items: [
            'OAI-SearchBot: reads the web for ChatGPT search. Blocking it hides you from answers.',
            'ChatGPT-User: opens a page when a user asks during a conversation. Blocking it stops the agent from reading your product page when asked to.',
            'GPTBot: collects training data. Blocking it is your call, and it does not hide you from answers.',
          ],
        },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\n# Training: your call\nUser-agent: GPTBot\nDisallow: /',
        },
        { kind: 'h2', text: 'What the agent needs from your product page' },
        {
          kind: 'ol',
          items: [
            'Permission to read: the crawlers above are allowed.',
            'The description and price in the HTML, not only after JavaScript.',
            'Product structured data with a price and availability that match the page.',
            'An answer at the top of the page: what it is, who it is for, the price, and when it arrives.',
          ],
        },
        {
          kind: 'note',
          text: 'AITCHEK checks whether your store blocks AI crawlers, asks ChatGPT and Google AI Mode your customers’ questions, and shows the answer word for word and who was named instead of you. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'aeo-checklist-small-store',
    published: '2026-12-09',
    updated: '2026-12-09',
    cta: 'crawler-tool',
    sources: [OPENAI_BOTS, GOOGLE_AI_FEATURES, SCHEMA_PRODUCT],
    ar: {
      title: 'قائمة AEO للمتجر الصغير: 7 خطوات هذا الأسبوع، وما تؤجّله (2026)',
      description:
        'قوائم الظهور في الذكاء الاصطناعي الطويلة مكتوبة لفرق كاملة. صاحب المتجر وحده يحتاج سبع خطوات بالترتيب، كلٌّ منها في دقائق: من robots.txt والسعر في HTML إلى سؤال عميلك من بلده ومن ذُكر بدلاً منك.',
      answer:
        'إن كنت تدير متجراً وحدك، فلا تبدأ بقائمة من 55 بنداً. ابدأ بسبع خطوات بهذا الترتيب: اسمح لزواحف البحث في robots.txt، وضع السعر والوصف في HTML، وطابق سعر البيانات المنظّمة مع الصفحة، واسأل سؤال عميلك بلغته ومن بلده، ودوّن من ذُكر بدلاً منك، واجعل أوّل فقرة في كل صفحة جواباً، واحصل على ذكرٍ واحد خارج موقعك. ثم أعد الأسئلة نفسها كل أسبوع.',
      blocks: [
        { kind: 'p', text: 'تنتشر قوائم طويلة للظهور في ChatGPT وGoogle AI، وكثيرٌ منها صحيح. لكنها مكتوبة لشركات عندها مكالمات مبيعات وفرق دعم وصفحات تقييم ومن يتابع التحسينات كل أسبوع. صاحب المتجر الصغير عنده ساعتان في نهاية الأسبوع. هذه النسخة المختصرة، بالترتيب الذي نبدأ به.' },
        { kind: 'h2', text: '1. افتح الباب لزواحف البحث، والتدريب قرارك' },
        { kind: 'p', text: 'لـ OpenAI زاحفان: GPTBot يجمع بيانات التدريب، وOAI-SearchBot يقرأ به بحث ChatGPT المواقع. متاجر كثيرة نسخت ملف robots.txt يحظر «كل بوتات الذكاء الاصطناعي» لتحمي محتواها، فحظرت الاثنين، واختفت من بحث ChatGPT بلا أي تنبيه.' },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /' },
        { kind: 'h2', text: '2. السعر والوصف في كود الصفحة' },
        { kind: 'p', text: 'افتح صفحة منتج، واعرض مصدر الصفحة، وابحث عن السعر. إن لم تجده فهو يظهر بعد JavaScript، وزواحف كثيرة سترى صفحة شبه فارغة.' },
        { kind: 'h2', text: '3. سعر البيانات المنظّمة يطابق الصفحة' },
        { kind: 'p', text: 'انتهى التخفيض وبقي السعر القديم في بيانات Product. الصفحة تقول شيئاً والبيانات تقول غيره. هذا التناقض سهل أن يفوتك، ويُضعف ثقة محرّكات الإجابة بصفحتك.' },
        { kind: 'h2', text: '4. اسأل سؤال عميلك، بلغته، ومن بلده' },
        { kind: 'p', text: 'سؤال «أفضل متجر عبايات في الرياض» بالعربية من السعودية يُنتج جواباً غير جواب السؤال نفسه بالإنجليزية من الولايات المتحدة. تعلّمنا هذا بأنفسنا: صنّفت أداتنا مرةً متجراً إيطالياً على أنه سعودي، فسألت أسئلةً خاطئة في بلدٍ خاطئ، وأصلحنا ذلك. السؤال لا يُحسب إلا إذا كان ما يكتبه عميلك فعلاً، من حيث هو.' },
        { kind: 'h2', text: '5. دوّن من ذُكر بدلاً منك' },
        { kind: 'p', text: 'هذه قائمة منافسيك الحقيقية. كثيراً ما لا يكون المتجر الذي تراقبه، بل سوقٌ كأمازون ونون، أو مقالة «أفضل 10». لا تسدّ فجوةً لم تسمّها.' },
        { kind: 'h2', text: '6. أوّل فقرة في كل صفحة هي الجواب' },
        { kind: 'p', text: 'ما المنتج، ولمن، وبكم، ومتى يصل. ثم القصة. المحرّكات تقتبس فقرات لا صفحات، فأعطها فقرةً تستحق الاقتباس.' },
        { kind: 'h2', text: '7. ذِكرٌ واحد خارج موقعك' },
        { kind: 'p', text: 'موقع تقييمات، أو دليل، أو جواب حقيقي في منتدى أو نقاش في مجالك. أن يقول موقعك إنك الأفضل ادّعاء، وأن يقولها غيرك إشارة.' },
        { kind: 'h2', text: 'ما نؤجّله الآن' },
        {
          kind: 'ul',
          items: [
            'مقارنة أجوبة واجهات API بالتطبيقات: مفيدة، لكنها ليست عاجلة لمتجر.',
            'llms.txt والبيانات الإضافية: تجربة، لا أساس. نقول هذا ونحن نقدّم أداةً مجانية لـ llms.txt.',
            'التوثيق والأكواد للوكلاء: هذا للشركات التقنية لا للمتاجر.',
            'قياس حصّتك في عشرات الأسئلة: ابدأ بثلاثة أسئلة تراهن عليها.',
          ],
        },
        { kind: 'h2', text: 'ثم أعد الأسئلة نفسها كل أسبوع' },
        { kind: 'p', text: 'الأجوبة تتغيّر من أسبوعٍ لآخر، وفحصٌ واحد لا يقول الكثير. الأسئلة الثلاثة نفسها كل أسبوع تقول لك هل نجحت تحسيناتك.' },
        {
          kind: 'note',
          text: 'الخطوة الأولى تأخذ عشر ثوانٍ: فاحص الزواحف المجاني يخبرك إن كان متجرك يحظر ChatGPT أو Google AI. وAITCHEK يتولّى الخطوتين الرابعة والخامسة: يسأل ChatGPT وGoogle AI Mode من بلد عميلك وبلغته، ويعرض الجواب حرفياً ومن ذُكر بدلاً منك.',
        },
      ],
    },
    en: {
      title: 'The AEO checklist for a small store: 7 steps this week, and what to skip (2026)',
      description:
        'Long AI-visibility checklists are written for whole teams. A store owner working alone needs seven steps in order, each a few minutes: from robots.txt and the price in your HTML to asking your customer’s question from their country and noting who was named instead of you.',
      answer:
        'If you run a store alone, don’t start with a 55-item checklist. Start with seven steps in this order: allow search crawlers in robots.txt, put the price and description in the HTML, match your structured-data price to the page, ask your customer’s question in their language and from their country, note who was named instead of you, make the first paragraph of every page an answer, and get one mention outside your own site. Then rerun the same questions every week.',
      blocks: [
        { kind: 'p', text: 'Long checklists for showing up in ChatGPT and Google AI are everywhere, and many of them are right. But they are written for companies with sales calls, support teams, review pages and someone who owns the reruns. A small store owner has two hours at the weekend. This is the short version, in the order we would do it.' },
        { kind: 'h2', text: '1. Let the search crawlers in; training is your call' },
        { kind: 'p', text: 'OpenAI runs two crawlers: GPTBot collects training data, and OAI-SearchBot is what ChatGPT search reads. Many stores copied a robots.txt that blocks “all AI bots” to protect their content, blocked both, and disappeared from ChatGPT search with no warning.' },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /' },
        { kind: 'h2', text: '2. Price and description in the HTML' },
        { kind: 'p', text: 'Open a product page, view the page source and search for your price. If it is not there, it loads with JavaScript, and many crawlers will see an almost empty page.' },
        { kind: 'h2', text: '3. Your structured-data price matches the page' },
        { kind: 'p', text: 'The sale ended and the Product data still carries the old price. The page says one thing, the data another. It is easy to miss, and it makes answer engines trust your page less.' },
        { kind: 'h2', text: '4. Ask your customer’s question, in their language, from their country' },
        { kind: 'p', text: '“Best abaya store in Riyadh” asked in Arabic from Saudi Arabia returns a different answer from the same question in English from the US. We learned this ourselves: our tool once profiled an Italian store as a Saudi one and asked the wrong questions in the wrong country, and we fixed it. A question only counts if it is what your customer actually types, where they actually are.' },
        { kind: 'h2', text: '5. Write down who was named instead of you' },
        { kind: 'p', text: 'This is your real competitor list. Often it is not the store you watch, but a marketplace like Amazon, or a “best 10” article. You cannot close a gap you have not named.' },
        { kind: 'h2', text: '6. The first paragraph of every page is the answer' },
        { kind: 'p', text: 'What it is, who it is for, the price, when it arrives. Then the story. Engines quote paragraphs, not pages, so give them one worth quoting.' },
        { kind: 'h2', text: '7. One mention outside your own site' },
        { kind: 'p', text: 'A review site, a directory, or a real answer in a forum or discussion in your niche. Your site saying you are the best is a claim; someone else saying it is a signal.' },
        { kind: 'h2', text: 'What we would skip for now' },
        {
          kind: 'ul',
          items: [
            'Comparing API answers with the consumer apps: useful, not urgent for a store.',
            'llms.txt and extra schema: an experiment, not a foundation. We say this while offering a free llms.txt tool.',
            'Docs and code samples for agents: that is for software companies, not shops.',
            'Share of voice across dozens of prompts: start with three questions you would bet on.',
          ],
        },
        { kind: 'h2', text: 'Then rerun the same questions every week' },
        { kind: 'p', text: 'Answers change from week to week, and a single check says little. The same three questions every week tell you whether your fixes worked.' },
        {
          kind: 'note',
          text: 'Step one takes ten seconds: the free crawler checker tells you whether your store blocks ChatGPT or Google AI. AITCHEK handles steps four and five: it asks ChatGPT and Google AI Mode from your customer’s country and language, and shows the answer word for word and who was named instead of you.',
        },
      ],
    },
  },
  ...CRAWLER_GUIDES,
];

export const guideBySlug = (slug: string): Guide | undefined => GUIDES.find((g) => g.slug === slug);

export const guidePath = (slug: string, lang: 'ar' | 'en'): string =>
  lang === 'ar' ? `/guides/${slug}` : `/en/guides/${slug}`;

/** وجهة زرّ آخر الدليل. */
export const guideCta = (guide: Guide, lang: 'ar' | 'en'): string =>
  guide.cta === 'crawler-tool'
    ? lang === 'ar'
      ? '/tools/ai-crawlers'
      : '/en/tools/ai-crawlers'
    : lang === 'ar'
      ? '/'
      : '/en';

/**
 * أدلّةٌ يقترحها الدليل في آخره — من مجموعته أولاً (أدلّة الزواحف معاً)، ثم
 * الباقي بترتيبه. ربطٌ داخلي يوزّع ما يصل إلى صفحةٍ على أخواتها.
 */
export function relatedGuides(slug: string, n = 3): Guide[] {
  const self = guideBySlug(slug);
  const others = GUIDES.filter((g) => g.slug !== slug);
  const same = others.filter((g) => g.cta === self?.cta);
  const rest = others.filter((g) => g.cta !== self?.cta);
  return [...same, ...rest].slice(0, n);
}
