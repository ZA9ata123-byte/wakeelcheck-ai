/**
 * الأدلة — محتوى يجيب عن أسئلة التاجر، بالعربية أولاً ثم الإنجليزية.
 *
 * كلّ دليل: الجواب في أوّل فقرة (المحرّكات تقتبس فقرات لا صفحات)، ثم الخطوات،
 * ثم المصادر الرسمية. لا رقم بلا مصدر، ولا وعد بالظهور — القاعدة 06.
 *
 * يُضاف دليلٌ بإضافة عنصرٍ هنا: الصفحة والخريطة والبيانات المنظّمة تتبعه.
 */
import { FEATURED_GUIDES } from './site-links';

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
  /** صورة غلاف خاصّة بالدليل (1200×630 في public/)، وإلا صورة الموقع العامّة. */
  image?: { ar: string; en: string };
  ar: GuideBody;
  en: GuideBody;
  sources: readonly { label: string; url: string }[];
}

const OPENAI_BOTS = { label: 'OpenAI — Overview of OpenAI crawlers', url: 'https://platform.openai.com/docs/bots' };
const ANTHROPIC_BOTS = {
  label: 'Anthropic — Does Anthropic crawl data from the web?',
  url: 'https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler',
};
const PERPLEXITY_BOTS = { label: 'Perplexity — Perplexity crawlers', url: 'https://docs.perplexity.ai/guides/bots' };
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
const TC_INSTANT_CHECKOUT = {
  label: 'TechCrunch — OpenAI’s plans to make ChatGPT more like Amazon aren’t going so well (Mar 24, 2026)',
  url: 'https://techcrunch.com/2026/03/24/openais-plans-to-make-chatgpt-more-like-amazon-arent-going-so-well',
};
const SEL_UCP_SHOPIFY = {
  label: 'Search Engine Land — Google opens native AI checkout to eligible Shopify merchants (Sep 22, 2026)',
  url: 'https://searchengineland.com/google-opens-native-ai-checkout-to-eligible-shopify-merchants-490407',
};
const PROFOUND_PRICING = { label: 'Profound — Pricing', url: 'https://www.tryprofound.com/pricing' };
const PROFOUND_CHANGE = {
  label: 'eclincher — Profound alternatives after Profound’s pricing change',
  url: 'https://www.eclincher.com/articles/profound-alternatives-8-ai-visibility-tools-after-profounds-pricing-change',
};
const PEEC_PRICING = { label: 'Peec AI — Pricing', url: 'https://peec.ai/pricing' };
const OTTERLY_PRICING = { label: 'OtterlyAI — Pricing', url: 'https://otterly.ai/pricing' };
const OTTERLY_NEW_PRICING = { label: 'OtterlyAI — New pricing: same price, more prompts, your engines (Nov 2026)', url: 'https://otterly.ai/blog/new-pricing-choose-your-ai-search-engines/' };
const OPENAI_AGENT_ACCESS = { label: 'OpenAI — Help ensure cloud browser access to your site', url: 'https://developers.openai.com/commerce/agent-access' };
const OPENAI_BOTS_DOC = { label: 'OpenAI — Overview of OpenAI crawlers (ChatGPT-User and robots.txt)', url: 'https://developers.openai.com/api/docs/bots' };
const OPENAI_DISCOVERY = { label: 'OpenAI — Powering product discovery in ChatGPT', url: 'https://openai.com/index/powering-product-discovery-in-chatgpt/' };
const GOOGLE_UCP_HELP = { label: 'Google Merchant Center Help — UCP-powered checkout on Google', url: 'https://support.google.com/merchants/answer/16837055' };
const RETAILDIVE_COMET = { label: 'Retail Dive — Amazon sues Perplexity over AI shopping agents (Nov 2025)', url: 'https://www.retaildive.com/news/amazon-sues-perplexity-ai-shop-ping-agents/804871/' };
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

const OPENAI_PUBLISHERS_FAQ = {
  label: 'OpenAI Help — Publishers and developers FAQ (utm_source=chatgpt.com)',
  url: 'https://help.openai.com/en/articles/12627856-publishers-and-developers-faq',
};
const GOOGLE_GA4_AI_CHANNEL = {
  label: 'Google Analytics Help — What’s new: the AI Assistant channel (May 13, 2026)',
  url: 'https://support.google.com/analytics/answer/9164320',
};
const VERCEL_WA_PRICING = { label: 'Vercel — Pricing for Web Analytics (UTM parameters by plan)', url: 'https://vercel.com/docs/analytics/limits-and-pricing' };
const VERCEL_AI_TRAFFIC = {
  label: 'Vercel Changelog — AI traffic insights now available in Vercel Observability (Oct 28, 2026)',
  url: 'https://vercel.com/changelog/ai-traffic-insights-now-available-in-vercel-observability',
};
const CLARITY_AI_TRAFFIC = {
  label: 'Microsoft Clarity Blog — AI traffic converts at 3x the rate of other channels (Nov 2025)',
  url: 'https://clarity.microsoft.com/blog/ai-traffic-converts-at-3x-the-rate-of-other-channels/',
};
const KAISER_SCHULZE = {
  label: 'Kaiser & Schulze — ChatGPT Referrals to E-Commerce Websites (Marketing Science, 2026)',
  url: 'https://pubsonline.informs.org/doi/full/10.1287/mksc.2025.0489',
};
const SEL_KAISER = {
  label: 'Search Engine Land — ChatGPT, LLM referrals convert worse than Google Search (study of 973 sites)',
  url: 'https://searchengineland.com/llms-google-referral-conversion-study-463747',
};
const SIEGE_ENGAGEMENT = {
  label: 'Siege Media — GA4 engagement rates by channel, 304 sites (Sep 2025)',
  url: 'https://www.siegemedia.com/research/ga4-engagement-rates',
};
const OPENAI_900M = {
  label: 'TechCrunch — ChatGPT reaches 900M weekly active users (27 Feb 2026)',
  url: 'https://techcrunch.com/2026/02/27/chatgpt-reaches-900m-weekly-active-users',
};
const GOOGLE_Q2_2026 = {
  label: 'Google — Q2 2026 earnings call: remarks from our CEO (AI Mode users)',
  url: 'https://blog.google/company-news/inside-google/message-ceo/alphabet-earnings-q2-2026/',
};
const SIMILARWEB_AIO = {
  label: 'TechCrunch — Google’s AI search is rapidly becoming the default (Similarweb data, Jul 2026)',
  url: 'https://techcrunch.com/2026/07/27/googles-ai-search-is-rapidly-becoming-the-default-new-data-shows/',
};
const PERPLEXITY_780M = {
  label: 'TechCrunch — Perplexity received 780 million queries last month, CEO says (Jun 2025)',
  url: 'https://techcrunch.com/2025/06/05/perplexity-received-780-million-queries-last-month-ceo-says',
};

export const GUIDES: readonly Guide[] = [
  {
    slug: 'appear-in-chatgpt',
    published: '2026-11-11',
    updated: '2026-12-16',
    sources: [OPENAI_BOTS, OPENAI_SHOPPING, ANTHROPIC_BOTS, GOOGLE_CRAWLERS, GOOGLE_AI_FEATURES, SCHEMA_PRODUCT],
    ar: {
      title: 'كيف يظهر متجرك في ChatGPT؟ 7 خطوات لمتجرك في سلة أو زد أو Shopify (2026)',
      description:
        'كيف تخلّي ChatGPT يقرا متجرك ويذكره: تسمح لـ OAI-SearchBot، وتحط السعر في كود الصفحة، وتضبط بيانات المنتج، وتسأل سؤال عميلك من بلده. سبع خطوات بالترتيب لصاحب متجر يشتغل لحاله.',
      answer:
        'متجرك يطلع في ChatGPT إذا قدر زاحف البحث حقه OAI-SearchBot يقرا صفحاتك، وإذا كانت صفحات منتجاتك واضحة للآلة (الاسم والسعر والتوفر في بيانات منظّمة)، وإذا فيه صفحات ثانية يعتمد عليها ChatGPT تذكرك. ما فيه طريقة مدفوعة تضمن لك الظهور، بس إذا غابت هالشروط ما راح يذكرك أبد.',
      blocks: [
        { kind: 'p', text: 'القوائم الطويلة عن الظهور في ChatGPT مكتوبة لشركات عندها فرق كاملة. صاحب المتجر اللي يشتغل لحاله عنده ساعتين في نهاية الأسبوع، وهذي النسخة المختصرة له: سبع خطوات بالترتيب، وكل خطوة تاخذ دقايق.' },
        { kind: 'h2', text: '1. اسمح لـ OAI-SearchBot في robots.txt، والتدريب قرارك' },
        {
          kind: 'p',
          text: 'عند OpenAI زاحفين مختلفين: OAI-SearchBot يقرا المواقع عشان يطلّعها في بحث ChatGPT، وGPTBot يجمع محتوى لتدريب النماذج. متاجر كثيرة نسخت ملف robots.txt يحجب «كل بوتات الذكاء الاصطناعي» عشان تحمي محتواها، فحجبت الاثنين واختفت من بحث ChatGPT بدون ما أحد ينبّهها. لو تبي تمنع التدريب وتبقى ظاهر، هذا الإعداد:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /' },
        {
          kind: 'note',
          text: 'اقرا الملف المنشور فعلاً: اكتب في المتصفح yourstore.com/robots.txt بنطاق متجرك، مو الملف اللي في الإعدادات. خدمات مثل Cloudflare تقدر تضيف قواعد تحجب بوتات الذكاء الاصطناعي بزر واحد.',
        },
        { kind: 'link', text: 'كل الزواحف بالتفصيل: OAI-SearchBot وGPTBot وClaudeBot وPerplexityBot', href: '/guides/ai-crawlers-search-vs-training' },
        { kind: 'h2', text: '2. خلّ السعر والوصف في كود الصفحة، مو بعد JavaScript' },
        {
          kind: 'p',
          text: 'بعض الزواحف ما تشغّل JavaScript. إذا اسم المنتج وسعره ووصفه ما يطلعون في HTML الخام، الزاحف يشوف صفحة شبه فاضية. افتح صفحة منتج، واضغط «عرض المصدر»، ودوّر على السعر. إذا ما لقيته، المشكلة هنا.',
        },
        { kind: 'h2', text: '3. بيانات المنتج المنظّمة، وسعرها نفس سعر الصفحة' },
        {
          kind: 'p',
          text: 'كل صفحة منتج تحتاج بيانات Product وOffer بصيغة Schema.org: الاسم، والماركة، والسعر، والعملة، والتوفر. وأهم شي إن السعر في البيانات هو نفسه اللي في الصفحة. خلص التخفيض وبقي السعر القديم في البيانات؟ الصفحة تقول شي والبيانات تقول شي ثاني، والآلة ما تثق في أي واحد منهم.',
        },
        {
          kind: 'ul',
          items: [
            'المنصات مثل Shopify وسلة وزد تضيف جزء من هالبيانات تلقائي؛ تأكد من الناقص.',
            'لا تضيف تقييمات (AggregateRating) إلا إذا كانت من مراجعات حقيقية.',
          ],
        },
        { kind: 'h2', text: '4. اسأل ChatGPT سؤال عميلك، بلغته ومن بلده' },
        {
          kind: 'p',
          text: 'سؤال «أفضل متجر عبايات في الرياض» بالعربي من السعودية يعطيك جواب غير جواب نفس السؤال بالإنجليزي من أمريكا. تعلّمنا هالشي بنفسنا: أداتنا مرة صنّفت متجر إيطالي على إنه سعودي، فسألت أسئلة غلط في بلد غلط، وصلّحنا الخطأ. السؤال ما يُحسب إلا إذا كان نفس اللي يكتبه عميلك، من المكان اللي هو فيه.',
        },
        { kind: 'h2', text: '5. سجّل مين انذكر بدالك' },
        {
          kind: 'p',
          text: 'هذي قائمة منافسينك الحقيقية. كثير مرات ما يكون المتجر اللي تراقبه، بل سوق مثل أمازون ونون، أو مقالة «أفضل 10». ما تقدر تسد فجوة ما تعرف اسمها.',
        },
        { kind: 'h2', text: '6. أول فقرة في كل صفحة هي الجواب' },
        {
          kind: 'p',
          text: 'وش المنتج، ولمين، وبكم، ومتى يوصل. بعدها القصة. ChatGPT ومحركات الإجابة تقتبس فقرات مو صفحات كاملة، فعطها فقرة تستاهل الاقتباس.',
        },
        { kind: 'h2', text: '7. خلّ أحد غيرك يذكرك' },
        {
          kind: 'p',
          text: 'لما ChatGPT يجاوب على «أفضل متجر عطور في الكويت»، غالباً يعتمد على صفحات ثانية: قوائم «أفضل المتاجر»، ومقالات، ومنتديات. ابدأ بذكر واحد برا موقعك: موقع تقييمات، أو دليل، أو جواب حقيقي في نقاش في مجالك. إنك تقول عن نفسك إنك الأفضل هذا ادعاء، وإن غيرك يقولها هذي إشارة.',
        },
        { kind: 'h2', text: 'ChatGPT Shopping: كيف توصل منتجاتك' },
        {
          kind: 'p',
          text: 'في ChatGPT تجربة تسوّق تعرض المنتجات والمتاجر. OpenAI تشرح في صفحة المساعدة كيف تحسّن ظهور متجرك فيها، وإن منتجات Shopify توصلها عن طريق كتالوج Shopify، والمتاجر الثانية تعتمد على الزحف أو على ملف منتجات. راجع الصفحة الرسمية في المصادر تحت، لأن التفاصيل تتغيّر.',
        },
        { kind: 'h2', text: 'وش تأجّله الحين' },
        {
          kind: 'ul',
          items: [
            'مقارنة أجوبة واجهات API مع التطبيقات: مفيدة، بس مو مستعجلة لمتجر.',
            'ملف llms.txt والبيانات الإضافية: تجربة مو أساس. نقول هالكلام وإحنا نقدّم أداة مجانية لـ llms.txt.',
            'التوثيق والأكواد للوكلاء: هذا للشركات التقنية مو للمتاجر.',
            'قياس حصتك في عشرات الأسئلة: ابدأ بثلاث أسئلة تراهن عليها.',
          ],
        },
        { kind: 'h2', text: 'وبعدها: نفس الأسئلة كل أسبوع' },
        {
          kind: 'p',
          text: 'الأجوبة تتغيّر من أسبوع لأسبوع، وفحص واحد ما يقول لك شي كثير. نفس الثلاث أسئلة كل أسبوع تقول لك إذا تحسيناتك نفعت أو لا.',
        },
        {
          kind: 'note',
          text: 'وكيل تشيك يسوّي هذا كله عنك: يسأل ChatGPT وGoogle AI Mode أسئلة عميلك من بلده وبلغته، ويعرض لك الجواب حرفياً ومين انذكر بدالك، ويفحص robots.txt والبيانات المنظّمة، ويعطيك الحل. أول فحص مجاني.',
        },
      ],
    },
    en: {
      title: 'How to rank in ChatGPT: a 7-step checklist to get your store into its answers (2026)',
      description:
        'How to get ChatGPT to read and name your store: allow OAI-SearchBot, put the price in the page’s HTML, fix your product data, and ask your customer’s question from their country. Seven steps in order, for a store owner working alone.',
      answer:
        'Your store can appear in ChatGPT when its search crawler, OAI-SearchBot, can read it, when your product pages are clear to machines (name, price and availability in structured data), and when other pages ChatGPT relies on mention you. There is no paid route and no guarantee — but without these conditions, it will never name you.',
      blocks: [
        { kind: 'p', text: 'Long checklists for showing up in ChatGPT are written for companies with whole teams. A store owner working alone has two hours at the weekend. This is the short version: seven steps, in order, each a few minutes.' },
        { kind: 'h2', text: '1. Allow OAI-SearchBot in robots.txt; training is your call' },
        {
          kind: 'p',
          text: 'OpenAI runs two different crawlers: OAI-SearchBot reads sites to surface them in ChatGPT search, and GPTBot collects content for model training. Many stores copied a robots.txt that blocks “all AI bots” to protect their content, blocked both, and disappeared from ChatGPT search with no warning. To opt out of training and stay visible:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /' },
        {
          kind: 'note',
          text: 'Read the live file at https://yourstore/robots.txt, not the one in your settings: services such as Cloudflare can add rules that block AI crawlers with a single toggle.',
        },
        { kind: 'link', text: 'Every AI crawler explained: OAI-SearchBot, GPTBot, ClaudeBot, PerplexityBot', href: '/en/guides/ai-crawlers-search-vs-training' },
        { kind: 'h2', text: '2. Put the price and description in the HTML, not only after JavaScript' },
        {
          kind: 'p',
          text: 'Some crawlers do not run JavaScript. If your product name, price and description are not in the page’s raw HTML, the crawler sees an almost empty page. Open a product page, view the source and search for your price. If it is missing, that is the problem.',
        },
        { kind: 'h2', text: '3. Structured product data, with a price that matches the page' },
        {
          kind: 'p',
          text: 'Every product page needs Schema.org Product and Offer data: name, brand, price, currency and availability. Above all, the structured price must match the visible one. The sale ended and the data still carries the old price? The page says one thing and the data another, and machines trust neither.',
        },
        {
          kind: 'ul',
          items: [
            'Platforms like Shopify, Salla and Zid add part of this automatically; check what is missing.',
            'Do not add ratings (AggregateRating) unless they come from real reviews.',
          ],
        },
        { kind: 'h2', text: '4. Ask ChatGPT your customer’s question, in their language, from their country' },
        {
          kind: 'p',
          text: '“Best abaya store in Riyadh” asked in Arabic from Saudi Arabia returns a different answer from the same question in English from the US. We learned this ourselves: our tool once profiled an Italian store as a Saudi one and asked the wrong questions in the wrong country, and we fixed it. A question only counts if it is what your customer actually types, where they actually are.',
        },
        { kind: 'h2', text: '5. Write down who was named instead of you' },
        {
          kind: 'p',
          text: 'This is your real competitor list. Often it is not the store you watch, but a marketplace like Amazon, or a “best 10” article. You cannot close a gap you have not named.',
        },
        { kind: 'h2', text: '6. The first paragraph of every page is the answer' },
        {
          kind: 'p',
          text: 'What it is, who it is for, the price, when it arrives. Then the story. ChatGPT and other answer engines quote paragraphs, not whole pages, so give them one worth quoting.',
        },
        { kind: 'h2', text: '7. Get someone else to mention you' },
        {
          kind: 'p',
          text: 'When ChatGPT answers “best perfume store in Kuwait”, it often relies on other pages: “best of” lists, articles, forums. Start with one mention outside your own site: a review site, a directory, or a real answer in a discussion in your niche. Your site saying you are the best is a claim; someone else saying it is a signal.',
        },
        { kind: 'h2', text: 'ChatGPT shopping: how your products get there' },
        {
          kind: 'p',
          text: 'ChatGPT has a shopping experience that shows products and stores. OpenAI’s help page explains how to improve a store’s visibility there, and that Shopify products reach it through the Shopify Catalog while other stores rely on crawling or a product feed. Check the official page in the sources below — the details change.',
        },
        { kind: 'h2', text: 'What to skip for now' },
        {
          kind: 'ul',
          items: [
            'Comparing API answers with the consumer apps: useful, not urgent for a store.',
            'llms.txt and extra schema: an experiment, not a foundation. We say this while offering a free llms.txt tool.',
            'Docs and code samples for agents: that is for software companies, not shops.',
            'Share of voice across dozens of prompts: start with three questions you would bet on.',
          ],
        },
        { kind: 'h2', text: 'Then: the same questions every week' },
        {
          kind: 'p',
          text: 'Answers change from week to week, and a single check says little. The same three questions every week tell you whether your fixes worked.',
        },
        {
          kind: 'note',
          text: 'AITCHEK does all of this for you: it asks ChatGPT and Google AI Mode your customers’ questions from their country and language, shows the answer verbatim and who was named instead of you, checks robots.txt and structured data, and gives you the fix. The first scan is free.',
        },
      ],
    },
  },
  {
    slug: 'ai-crawlers-search-vs-training',
    published: '2026-11-11',
    updated: '2026-12-16',
    cta: 'crawler-tool',
    sources: [OPENAI_BOTS, ANTHROPIC_BOTS, PERPLEXITY_BOTS, GOOGLE_CRAWLERS],
    ar: {
      title: 'OAI-SearchBot أو GPTBot؟ دليل زواحف الذكاء الاصطناعي كامل: وش تسمح له في robots.txt (2026)',
      description:
        'كل زواحف الذكاء الاصطناعي في صفحة وحدة: ما هو OAI-SearchBot وGPTBot وChatGPT-User وClaudeBot وPerplexityBot وGoogle-Extended، أيها للبحث وأيها للتدريب، وكيف تضبط robots.txt عشان متجرك يطلع في ChatGPT وGoogle.',
      answer:
        'زواحف البحث هي اللي تقرّر إذا متجرك يطلع في الإجابات أو لا: OAI-SearchBot حق ChatGPT، وClaude-SearchBot حق Claude، وPerplexityBot حق Perplexity، وGooglebot حق Google (ومنه AI Overviews وAI Mode)، وBingbot اللي يعتمد عليه Copilot. أما GPTBot وClaudeBot وGoogle-Extended فللتدريب: لو منعتها ما يختفي متجرك من البحث، بس محتواك ما ينستخدم في تدريب النماذج.',
      blocks: [
        { kind: 'h2', text: 'جدول زواحف الذكاء الاصطناعي: بحث أو تدريب' },
        {
          kind: 'ul',
          items: [
            'OpenAI: OAI-SearchBot للبحث في ChatGPT · GPTBot للتدريب · ChatGPT-User يفتح صفحة لما يطلبها مستخدم.',
            'Anthropic: Claude-SearchBot للبحث في Claude · ClaudeBot للتدريب · Claude-User يفتح صفحة لما يطلبها مستخدم.',
            'Perplexity: PerplexityBot للبحث · Perplexity-User يفتح صفحة لما يسأل المستخدم.',
            'Google: Googlebot للبحث وإجاباته الذكية · Google-Extended رمز يتحكّم في استخدام محتواك لنماذج Gemini، وما يأثر على ظهورك في بحث Google.',
            'Microsoft: Bingbot لبحث Bing، وعليه يعتمد Copilot.',
          ],
        },
        { kind: 'h2', text: 'الغلطة اللي تخفي متاجر كثيرة' },
        {
          kind: 'p',
          text: 'متاجر كثيرة، وحتى بعض الأدوات، تحسب GPTBot هو «زاحف ChatGPT» وتحكم على الظهور منه. بس توثيق OpenAI يفصل بينهم: OAI-SearchBot للبحث، وGPTBot للتدريب. يعني المتجر اللي يمنع GPTBot بس ما اختفى من بحث ChatGPT، والمتجر اللي يسمح لـ GPTBot ويمنع OAI-SearchBot هو اللي اختفى. والغلطة الثانية قاعدة User-agent: * تحجب الكل، فتشمل زواحف البحث والتدريب مع بعض.',
        },
        { kind: 'h2', text: 'ما هو OAI-SearchBot؟ زاحف بحث ChatGPT' },
        {
          kind: 'p',
          text: 'حسب توثيق OpenAI، OAI-SearchBot يقرا المواقع عشان تطلع في بحث ChatGPT. لما عميلك يسأل ChatGPT عن منتج ويدوّر ChatGPT في الويب، يعتمد على اللي قراه هالزاحف، والمواقع اللي تحجبه ما تنعرض في الإجابات. وما ينستخدم لتدريب النماذج. السماح له سطرين:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /' },
        { kind: 'h2', text: 'ما هو GPTBot؟ وهل منعه يخفيك من ChatGPT؟' },
        {
          kind: 'p',
          text: 'GPTBot هو الزاحف اللي تجمع فيه OpenAI محتوى ممكن ينستخدم في تدريب نماذجها. منعه يعني إنك ما تبي محتواك يدخل في التدريب، وما يخفيك من بحث ChatGPT دام OAI-SearchBot مسموح. السماح له أو منعه قرارك، وما يأثر على ظهورك. لو تبي تمنع التدريب وتبقى ظاهر:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /' },
        { kind: 'h2', text: 'ما هو ChatGPT-User؟ وليش يزور متجرك' },
        {
          kind: 'p',
          text: 'ChatGPT-User مو زاحف آلي: يفتح صفحة معيّنة لما مستخدم يطلب من ChatGPT هالشي في المحادثة، أو لما GPT مخصص يشتغل له. توثيق OpenAI يقول إن زياراته يبدأها المستخدم، فممكن قواعد robots.txt ما تنطبق عليها. وإذا شفته في سجلات متجرك، غالباً معناه إن أحد سأل ChatGPT عنك أو عن منتجك. خلّ السعر والتوفر واضحين في الصفحة عشان اللي يقوله ChatGPT عنك يكون صح.',
        },
        { kind: 'h2', text: 'ما هو ClaudeBot؟ والفرق بينه وبين Claude-SearchBot وClaude-User' },
        {
          kind: 'p',
          text: 'عند Anthropic ثلاث زواحف: ClaudeBot يجمع بيانات ممكن تنستخدم في تدريب نماذج Claude، وClaude-SearchBot للبحث، ومنعه ممكن يقلل ظهورك في نتائج بحث Claude، وClaude-User لطلبات المستخدمين. توثيق Anthropic يقول إن زواحفها تحترم robots.txt، فلو تبي تمنع التدريب وتبقى ظاهر، امنع ClaudeBot وخلّ Claude-SearchBot مسموح.',
        },
        { kind: 'h2', text: 'ما هو PerplexityBot؟' },
        {
          kind: 'p',
          text: 'PerplexityBot هو زاحف البحث عند Perplexity: يقرا المواقع عشان يعرضها ويحط روابطها في نتائج البحث. وPerplexity تقول إنه ما ينستخدم لتدريب نماذج الذكاء الاصطناعي. يعني منعه ما يحمي محتواك من التدريب، بس يخفيك من إجابات Perplexity، وما لك أي مكسب.',
        },
        { kind: 'h2', text: 'ما هو Google-Extended؟ وهل منعه يخفيك من Google؟' },
        {
          kind: 'p',
          text: 'Google-Extended مو زاحف مستقل، بل رمز تكتبه في robots.txt تقرّر فيه إذا محتواك ينستخدم لنماذج Gemini. الزحف نفسه يصير بزواحف Google العادية، وحسب Google هالرمز ما يأثر على ظهور موقعك ولا ترتيبه في البحث. وانتبه: لا تمنع Googlebot بداله، لأن Googlebot هو اللي يطلّعك في بحث Google وفي AI Overviews وAI Mode.',
        },
        { kind: 'h2', text: 'ملف robots.txt المقترح لمتجر يبي يطلع في ChatGPT وGoogle' },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /',
        },
        {
          kind: 'p',
          text: 'زواحف التدريب قرارك: السماح لها ما يضر ظهورك، ومنعها ما يخفيك. لا تحجب صفحات المنتجات والتصنيفات عن زواحف البحث، وخلّ الحجب على صفحات مثل السلة والحساب والدفع.',
        },
        { kind: 'h2', text: 'كيف تتأكد إن متجرك مو حاجب زواحف البحث' },
        {
          kind: 'ol',
          items: [
            'افتح yourstore.com/robots.txt بنطاق متجرك، المنشور فعلاً مو اللي في الإعدادات.',
            'دوّر على مجموعة باسم الزاحف؛ إذا ما فيه، الحكم لمجموعة User-agent: *. وتأكد إن Disallow: / مو موجودة في المجموعة اللي تنطبق عليه.',
            'إذا تستخدم Cloudflare، راجع خيارات حجب بوتات الذكاء الاصطناعي: ممكن تحجب زواحف البحث مع زواحف التدريب.',
          ],
        },
        {
          kind: 'note',
          text: 'أو اكتب نطاق متجرك في فاحص الزواحف المجاني تحت: يقرا robots.txt المنشور بالمجموعات حسب معيار RFC 9309، ويقول لك في ثواني أي زواحف البحث وأي زواحف التدريب مسموحة أو محجوبة.',
        },
        { kind: 'link', text: 'وكلاء التسوّق بالذكاء الاصطناعي: كيف يختارون المتجر، وكيف تتأكّد أنك لا تحظرهم', href: '/guides/ai-shopping-agents' },
      ],
    },
    en: {
      title: 'OAI-SearchBot vs GPTBot: every AI crawler explained, and which to allow in robots.txt (2026)',
      description:
        'Every AI crawler on one page: what OAI-SearchBot, GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot and Google-Extended are, which are for search and which for training, and how to set robots.txt so your store appears in ChatGPT and Google.',
      answer:
        'Live-search crawlers decide whether you appear in answers: OAI-SearchBot for ChatGPT, Claude-SearchBot for Claude, PerplexityBot for Perplexity, Googlebot for Google (including AI Overviews and AI Mode), and Bingbot, which Copilot relies on. GPTBot, ClaudeBot and Google-Extended are about training: blocking them stops your content being used for training, and does not hide you from search.',
      blocks: [
        { kind: 'h2', text: 'AI crawlers at a glance: search or training' },
        {
          kind: 'ul',
          items: [
            'OpenAI: OAI-SearchBot for ChatGPT search · GPTBot for training · ChatGPT-User opens a page when a user asks.',
            'Anthropic: Claude-SearchBot for Claude search · ClaudeBot for training · Claude-User opens a page when a user asks.',
            'Perplexity: PerplexityBot for search · Perplexity-User fetches a page when a user asks a question.',
            'Google: Googlebot for Search and its AI answers · Google-Extended is a token that controls use of your content for Gemini models, and does not affect appearing in Google Search.',
            'Microsoft: Bingbot for Bing search, which Copilot relies on.',
          ],
        },
        { kind: 'h2', text: 'The mistake that hides many stores' },
        {
          kind: 'p',
          text: 'Many stores, and some tools, treat GPTBot as “the ChatGPT crawler” and judge visibility by it. OpenAI’s documentation separates them: OAI-SearchBot for search, GPTBot for training. A store that blocks only GPTBot has not disappeared from ChatGPT search; a store that allows GPTBot but blocks OAI-SearchBot has. The second mistake is a User-agent: * rule that disallows everything, which covers search and training crawlers at once.',
        },
        { kind: 'h2', text: 'What is OAI-SearchBot? ChatGPT’s search crawler' },
        {
          kind: 'p',
          text: 'According to OpenAI’s crawler documentation, OAI-SearchBot reads websites so they can be surfaced in ChatGPT search. When a shopper asks ChatGPT about a product and ChatGPT searches the web, it relies on what this crawler has read, and sites that block it are not shown in its answers. It is not used for training. Allowing it takes two lines:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /' },
        { kind: 'h2', text: 'What is GPTBot? Does blocking it hide you from ChatGPT?' },
        {
          kind: 'p',
          text: 'GPTBot is the crawler OpenAI uses to collect content that may be used to train its models. Blocking it says you do not want your content used that way; it does not hide you from ChatGPT search as long as OAI-SearchBot is allowed. Allowing or blocking it is your call, and it does not affect visibility. To opt out of training and stay visible:',
        },
        { kind: 'code', text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /' },
        { kind: 'h2', text: 'What is ChatGPT-User? Why it visits your store' },
        {
          kind: 'p',
          text: 'ChatGPT-User is not an automatic crawler: it opens a specific page when a user asks ChatGPT to during a conversation, or when a custom GPT acts for them. OpenAI’s documentation notes these visits are user-initiated, so robots.txt rules may not apply to them. If you see it in your logs, it usually means someone asked ChatGPT about you or your product. Keep price and availability clear on the page, so what ChatGPT says about you is accurate.',
        },
        { kind: 'h2', text: 'What is ClaudeBot? ClaudeBot vs Claude-SearchBot vs Claude-User' },
        {
          kind: 'p',
          text: 'Anthropic runs three agents: ClaudeBot collects web data that may be used to train Claude models; Claude-SearchBot is for search, and blocking it may reduce your visibility in Claude’s search results; Claude-User serves user requests. Anthropic’s documentation says its crawlers respect robots.txt, so to opt out of training and stay visible, block ClaudeBot and leave Claude-SearchBot allowed.',
        },
        { kind: 'h2', text: 'What is PerplexityBot?' },
        {
          kind: 'p',
          text: 'PerplexityBot is Perplexity’s search crawler: it reads sites to surface and link them in its search results. Perplexity says it is not used to train AI models. So blocking it does not protect your content from training; it only hides you from Perplexity’s answers, with nothing gained in return.',
        },
        { kind: 'h2', text: 'What is Google-Extended? Does blocking it hide you from Google?' },
        {
          kind: 'p',
          text: 'Google-Extended is not a separate crawler but a token you write in robots.txt to decide whether your content may be used for Gemini models. Crawling is done by Google’s usual crawlers, and according to Google the token does not affect your site’s inclusion or ranking in Search. Do not block Googlebot instead: Googlebot is what shows you in Google Search, AI Overviews and AI Mode.',
        },
        { kind: 'h2', text: 'A suggested robots.txt for a store that wants to appear in ChatGPT and Google' },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /',
        },
        {
          kind: 'p',
          text: 'Training crawlers are your call: allowing them does not hurt visibility, and blocking them does not hide you. Never block product or category pages from search crawlers; limit blocks to pages like cart, account and checkout.',
        },
        { kind: 'h2', text: 'How to check your store does not block search crawlers' },
        {
          kind: 'ol',
          items: [
            'Open https://yourstore/robots.txt as it is published, not as it appears in your settings.',
            'Look for a group naming the crawler; if there is none, the User-agent: * group applies. Make sure Disallow: / is not in the group that applies to it.',
            'If you use Cloudflare, review its AI-bot blocking options: they can block search crawlers along with training crawlers.',
          ],
        },
        {
          kind: 'note',
          text: 'Or type your store’s domain into the free crawler checker below: it reads your published robots.txt by groups following RFC 9309, and tells you in seconds which search and training crawlers are allowed or blocked.',
        },
        { kind: 'link', text: 'AI shopping agents: examples, and how to get your store ready', href: '/en/guides/ai-shopping-agents' },
      ],
    },
  },
  {
    slug: 'agentic-commerce',
    published: '2026-11-28',
    updated: '2026-12-16',
    sources: [OPENAI_INSTANT, STRIPE_ACP, GOOGLE_UCP, GOOGLE_AP2, SHOPIFY_AGENTIC, TC_INSTANT_CHECKOUT, SEL_UCP_SHOPIFY],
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
        { kind: 'h2', text: 'آخر التطوّرات (ديسمبر 2026)' },
        {
          kind: 'ul',
          items: [
            'OpenAI: في مارس 2026 نقلت TechCrunch أن OpenAI لم تعد تجعل Instant Checkout ميزةً مستقلة أولوية، وأنها تسمح للتجّار باستعمال صفحات الدفع الخاصّة بهم. صار تركيز ChatGPT على اكتشاف المنتجات، وبقي ACP معياراً مفتوحاً.',
            'Google: في سبتمبر 2026 فتحت Google الدفع داخل AI Mode وتطبيق Gemini، عبر UCP، لتجّار Shopify المؤهّلين، حسب Search Engine Land: تاجرٌ في الولايات المتحدة يبيع لزبائن فيها، وله حساب Merchant Center ومنتجات مؤهّلة. الميزة مفعّلة افتراضياً، ويمكن إيقافها من قنوات البيع في Shopify.',
          ],
        },
        { kind: 'note', text: 'الإعلانات تتطوّر بسرعة، والشروط تتغيّر. راجع المصادر أسفل الصفحة قبل أن تبني عليها.' },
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
        { kind: 'link', text: 'وكلاء التسوّق بالذكاء الاصطناعي: كيف يختارون المتجر، وكيف تتأكّد أنك لا تحظرهم', href: '/guides/ai-shopping-agents' },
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
        { kind: 'h2', text: 'Latest changes (December 2026)' },
        {
          kind: 'ul',
          items: [
            'OpenAI: in March 2026 TechCrunch reported that OpenAI was deprioritizing Instant Checkout as a stand-alone feature and letting merchants use their own checkout. ChatGPT’s focus moved to product discovery, and ACP remains an open standard.',
            'Google: in September 2026 Google opened checkout inside AI Mode and the Gemini app, through UCP, to eligible Shopify merchants, per Search Engine Land: US-based, selling to US customers, with a Merchant Center account and eligible products. It is on by default, and merchants can turn it off in Shopify’s sales channels.',
          ],
        },
        { kind: 'note', text: 'These announcements move fast, and the conditions change. Check the sources at the bottom before building on them.' },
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
        { kind: 'link', text: 'AI shopping agents: examples, and how to get your store ready', href: '/en/guides/ai-shopping-agents' },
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
        { kind: 'link', text: 'وكلاء التسوّق بالذكاء الاصطناعي: كيف يختارون المتجر، وكيف تتأكّد أنك لا تحظرهم', href: '/guides/ai-shopping-agents' },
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
        { kind: 'link', text: 'AI shopping agents: examples, and how to get your store ready', href: '/en/guides/ai-shopping-agents' },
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
        { kind: 'link', text: 'افحص متجرك على سلة مجاناً: هل يظهر في ChatGPT؟', href: '/salla' },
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
        { kind: 'link', text: 'وكلاء التسوّق بالذكاء الاصطناعي: كيف يختارون المتجر، وكيف تتأكّد أنك لا تحظرهم', href: '/guides/ai-shopping-agents' },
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
        { kind: 'link', text: 'AI shopping agents: examples, and how to get your store ready', href: '/en/guides/ai-shopping-agents' },
      ],
    },
  },
  {
    slug: 'ai-visibility-tools-compared',
    published: '2026-11-28',
    updated: '2026-12-28',
    sources: [PROFOUND_PRICING, PROFOUND_CHANGE, PEEC_PRICING, OTTERLY_PRICING, OTTERLY_NEW_PRICING],
    ar: {
      title: 'أفضل أدوات GEO وAEO للمتاجر (2026): Profound وPeec AI وOtterly وAITCHEK',
      description:
        'مقارنة صادقة لأدوات GEO وAEO التي تقيس ظهورك في ChatGPT وGoogle AI: الأسعار المعلنة في أواخر 2026، وعدد الأسئلة، ولمن تصلح كلّ أداة — ومتى لا نكون نحن الخيار الأنسب.',
      answer:
        'لفرقٍ تسويقية تريد مئات الأسئلة ولوحات للعملاء: Peec AI (من 95$ شهرياً لـ50 سؤالاً) أو Otterly (من 29$ لـ16 سؤالاً على أربعة محرّكات). وللشركات الكبيرة: Profound بعرض سعرٍ خاص. ولمتجرٍ واحد يريد أن يرى الجواب حرفياً، بالعربية أو الإنجليزية، مع السبب التقني والإصلاح: AITCHEK بـ39$ شهرياً وفحصٍ أوّل مجاني.',
      blocks: [
        { kind: 'h2', text: 'الأسعار كما أُعلنت في أواخر 2026' },
        {
          kind: 'ul',
          items: [
            'Otterly.AI — Lite 29$ شهرياً (16 سؤالاً على أربعة محرّكات)، وStandard 189$ (120)، وPremium 489$ (400). ومنذ 10 نوفمبر 2026 صارت محرّكاتها كلّها، ومنها Google AI Mode وGemini، ضمن كلّ خطّة.',
            'Peec AI — Starter 95$ شهرياً (50 سؤالاً)، وPro 245$ (150)، وAdvanced 495$ (350). ثلاثة محرّكات في الخطط العادية، وPerplexity إضافة.',
            'Profound — حذفت خطّتيها الذاتيتين (99$ و399$) في سبتمبر 2026 حسب تقارير منشورة؛ والأسعار الآن بعرضٍ من فريق المبيعات.',
            'AITCHEK — فحصٌ أوّل مجاني بلا تسجيل. والمتابعة 39$ شهرياً أو 390$ سنوياً: متجرٌ واحد، سؤالا فحصك على 3 محرّكات كلّ 3 أيام، ونشرة بالبريد.',
          ],
        },
        { kind: 'note', text: 'الأسعار تتغيّر: راجع صفحة كلّ أداة قبل الشراء. الروابط في المصادر أسفل الصفحة.' },
        { kind: 'h2', text: 'متى تختار غيرنا' },
        {
          kind: 'ul',
          items: [
            'إن كنت تتابع عشرات أو مئات الأسئلة: نحن نتابع سؤالين لكلّ متجر — أقلّ بكثير من Peec وOtterly.',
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
      title: 'Best GEO tools (generative engine optimization) in 2026: Profound, Peec AI, Otterly and AITCHEK',
      description:
        'An honest comparison of GEO and AEO tools that track your visibility in ChatGPT and Google AI: prices as published in late 2026, prompt limits, who each tool fits — and when we are not the right choice.',
      answer:
        'For marketing teams that want hundreds of prompts and client dashboards: Peec AI (from $95/month for 50 prompts) or Otterly (from $29 for 16 prompts on four engines). For large companies: Profound, priced by quote. For a single website or store, anywhere, that wants to see the answer verbatim, in English or Arabic, with the technical cause and the fix: AITCHEK at $39/month with a free first scan.',
      blocks: [
        { kind: 'h2', text: 'What does a generative engine optimization tool do?' },
        {
          kind: 'p',
          text: 'It asks AI engines such as ChatGPT and Google AI Mode the questions your customers ask, then records whether your brand is named, who is named instead, and which sources the answer used. You will see the same thing sold as an AI visibility tool, an LLM visibility tracker or an AEO tool. What separates them is how many prompts and engines they track, how often they ask, whether you can read the full answer, and whether they tell you what to fix.',
        },
        { kind: 'h2', text: 'Prices as published in late 2026' },
        {
          kind: 'ul',
          items: [
            'Otterly.AI — Lite $29/month (16 prompts on four engines), Standard $189 (120), Premium $489 (400). Since November 10, 2026 every plan includes all its engines, Google AI Mode and Gemini among them.',
            'Peec AI — Starter $95/month (50 prompts), Pro $245 (150), Advanced $495 (350). Three engines on standard plans; Perplexity is an add-on.',
            'Profound — removed its self-serve plans ($99 and $399) in September 2026 according to published reports; pricing is now by quote from sales.',
            'AITCHEK — free first scan with no signup. Monitoring is $39/month or $390/year: one store, your scan’s 2 questions across 3 engines every 3 days, and an email digest.',
          ],
        },
        { kind: 'note', text: 'Prices change: check each tool’s page before buying. Links are in the sources at the bottom of this page.' },
        { kind: 'h2', text: 'When to choose someone else' },
        {
          kind: 'ul',
          items: [
            'If you track dozens or hundreds of prompts: we track 2 questions per store — far fewer than Peec or Otterly.',
            'If you are an agency running many clients: we do not offer agency dashboards or an API yet.',
            'If you are a large company that wants custom reporting and a support team: that is what Profound sells.',
          ],
        },
        { kind: 'h2', text: 'When we are the best fit' },
        {
          kind: 'ul',
          items: [
            'You have one website, store or service, in any country: we ask in your customers’ language and from your country, and the report reads in English or Arabic.',
            'You want the evidence, not a score: we show the ChatGPT and Google AI Mode answer verbatim, and who was named instead of you.',
            'You want to know why: we check which crawlers are allowed, your product data and price consistency, and give you the fix ready to paste.',
            'You want to try before you pay: the first scan is free, and the trial is 14 days for $1.',
          ],
        },
        { kind: 'link', text: 'Peec AI vs Otterly: prices and prompts side by side', href: '/en/alternatives/peec-ai-otterly' },
        { kind: 'link', text: 'A Peec AI alternative for a single website', href: '/en/alternatives/peec-ai' },
        { kind: 'link', text: 'An Otterly alternative that also checks your site', href: '/en/alternatives/otterly' },
        { kind: 'link', text: 'Does Semrush track AI visibility?', href: '/en/semrush-ai-visibility' },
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
    slug: 'generative-engine-optimization',
    published: '2026-11-28',
    updated: '2026-12-16',
    sources: [GEO_PAPER, GOOGLE_AI_FEATURES, GOOGLE_FEATURED_SNIPPETS, GOOGLE_FAQ_CHANGE, OPENAI_BOTS, SCHEMA_PRODUCT],
    ar: {
      title: 'ما هو GEO؟ تحسين الظهور في محركات الذكاء الاصطناعي، والفرق بين GEO وSEO وAEO وAI SEO',
      description:
        'GEO يعني إن ChatGPT وPerplexity وGoogle AI يذكرون متجرك في إجاباتهم. وش الفرق بينه وبين SEO وAEO، ووش يعني AI SEO، والخطوات العملية لمتجرك، وسبعة أسئلة قبل ما تشتري أداة.',
      answer:
        'GEO (Generative Engine Optimization) يعني تشتغل عشان ChatGPT وPerplexity وإجابات Google الذكية يذكرون متجرك بالاسم لما أحد يسألهم عن اللي تبيعه. الفرق عن SEO إن النتيجة مو ترتيب في قائمة روابط، بل اسمك داخل جواب مكتوب، أو غيابه. ويسمّونه بعد AEO وAI SEO وLLM SEO، والأساس واحد: صفحات تنقرا، وجواب واضح، وناس غيرك يذكرونك.',
      blocks: [
        { kind: 'h2', text: 'من وين جا مصطلح GEO' },
        {
          kind: 'p',
          text: 'المصطلح جا من بحث أكاديمي انتشر في نوفمبر 2023 بعنوان «GEO: Generative Engine Optimization»، درس كيف محركات الإجابة التوليدية تختار اللي تقتبسه. البحث جرّب طرق لتعديل المحتوى، ولقى إن إضافة الأرقام والاقتباسات والإحالة لمصادر موثوقة رفعت ظهور المحتوى في الأجوبة لين 40٪ في تجاربه، والأثر اختلف من مجال لمجال. أما حشو الكلمات المفتاحية، الحيلة القديمة، فما نفع.',
        },
        { kind: 'h2', text: 'الفرق بين GEO وSEO' },
        {
          kind: 'ul',
          items: [
            'النتيجة: في SEO عشر روابط يختار منها العميل. في GEO جواب واحد، فيه اسم أو اثنين أو ولا أحد.',
            'القياس: في SEO المركز والنقرات في Search Console. في GEO هل انذكرت في جواب سؤال عميلك، ومين انذكر بدالك.',
            'الإشارة: في SEO الروابط لصفحتك. في GEO إن اسمك ينذكر في مصادر مستقلة يثق فيها النموذج، حتى بدون رابط.',
            'الوقت: في SEO الترتيب يتغيّر ببطء. في GEO الأجوبة تتغيّر من سؤال لسؤال ومن يوم ليوم، فتحتاج تقيس كل أسبوع.',
          ],
        },
        {
          kind: 'p',
          text: 'والثابت: Google تقول في وثيقتها عن ميزات الذكاء الاصطناعي في البحث إن الظهور في AI Overviews وAI Mode ما يحتاج متطلبات تقنية إضافية. يكفي إن الصفحة مفهرسة ومؤهلة تطلع بمقتطف في البحث العادي، وبعدها ما فيه ضمان. وبحث ChatGPT يقرا الويب بزاحفه OAI-SearchBot. يعني الصفحة اللي ما تنفهرس وما تنقرا ما تترتّب وما تنقتبس.',
        },
        { kind: 'h2', text: 'هل GEO يلغي السيو؟' },
        {
          kind: 'p',
          text: 'لا. المحركات التوليدية تبحث في الويب وبعدين تكتب، فاللي ما يطلع في البحث نادراً يدخل الجواب. بس السيو لحاله ما يكفي: صفحة في المركز الأول ممكن ما تنذكر في جواب ChatGPT إذا فقرتها الأولى مو جواب، أو إذا ما أحد غيرك يذكر اسمك.',
        },
        { kind: 'h2', text: 'وش الفرق بين AEO وGEO؟' },
        {
          kind: 'ul',
          items: [
            'الهدف: AEO إنك تكون أنت الجواب. GEO إنك تنذكر وتنقتبس داخل جواب مكتوب.',
            'وين: AEO في المقتطفات المميزة في Google وSiri وAlexa ومساعد Google. GEO في ChatGPT وPerplexity وGemini وClaude وGoogle AI Mode وAI Overviews.',
            'كيف المحرك يختار: AEO صفحة وحدة تجاوب على السؤال بوضوح. GEO يجمع من مصادر كثيرة، ويقتبس اللي يثق فيه ويتكرر في مواقع مستقلة.',
            'وش تقيس: AEO هل صفحتك طلعت كجواب. GEO هل انذكر اسمك، وبأي صفة، ومين انذكر بدالك.',
          ],
        },
        {
          kind: 'p',
          text: 'وتنبيه عن FAQ: كان FAQ Schema أشهر أداة AEO، بس من أغسطس 2023 صارت Google تعرض نتائج FAQ الموسّعة بس لمواقع حكومية وصحية معروفة. كتابة الصفحة سؤال وجواب للحين تنفع لأن المحركات تقرا النص، بس لا تنتظر شكل خاص في نتائج Google من الـ Schema لحاله.',
        },
        { kind: 'h2', text: 'وش يعني AI SEO؟ معنيين مختلفين' },
        {
          kind: 'p',
          text: 'AI SEO له معنيين. الأول: تستخدم الذكاء الاصطناعي في شغل السيو العادي، مثل كتابة المسودات واقتراح العناوين وتجميع الكلمات وقراءة تقارير Search Console. هذا يوفّر وقتك، بس هدفه للحين الترتيب في نتائج Google. الثاني: تخلّي صفحاتك تنقرا وتنفهم وتنقتبس لما ChatGPT أو Google AI Mode يكتب جواب، وهذا هو GEO نفسه.',
        },
        { kind: 'h2', text: 'خطوات GEO العملية لمتجرك' },
        {
          kind: 'ol',
          items: [
            'اسمح لزواحف البحث: OAI-SearchBot حق ChatGPT، وClaude-SearchBot، وPerplexityBot، وGooglebot، وBingbot. منع زواحف التدريب ما يخفيك، ومنع هذي يخفيك.',
            'خلّ الاسم والسعر والوصف في HTML الخام، مو بعد ما يشتغل JavaScript.',
            'أضف بيانات Product وOffer المنظّمة، وسعرها نفس سعر الصفحة.',
            'خلّ عنوان الصفحة هو السؤال، والجواب في أول فقرة بجملتين أو ثلاث.',
            'حط رقم أو معلومة لها مصدر ما هي موجودة في صفحات منافسينك.',
            'اسم واحد لعلامتك في كل مكان، وخلّ اسمك ينذكر في المقارنات والمراجعات والنقاشات في مجالك.',
          ],
        },
        { kind: 'link', text: 'الخطوات بالتفصيل: كيف يظهر متجرك في ChatGPT', href: '/guides/appear-in-chatgpt' },
        { kind: 'h2', text: 'سبعة أسئلة قبل ما تشتري أداة AI SEO' },
        {
          kind: 'ol',
          items: [
            'تعرض لي الجواب حرفياً؟ رقم مثل «ظهورك 42٪» بدون الجواب اللي انبنى عليه ما تقدر تراجعه.',
            'تعرض لي مين انذكر بدالي؟ المنافس اللي انذكر هو اللي تحتاج تعرفه.',
            'تسأل من بلدي وبلغة عميلي؟ جواب ChatGPT لعميل في الكويت غير جوابه لعميل في أمريكا.',
            'تعرض لي المصادر اللي اعتمد عليها الجواب؟ هناك تعرف وين لازم تنذكر.',
            'تفحص الأسباب التقنية؟ زواحف البحث المحجوبة وبيانات المنتج تفسّر الغياب أكثر من أي رقم.',
            'تقيس مع الوقت؟ الأجوبة تتغيّر من أسبوع لأسبوع، وقياس واحد صورة مو اتجاه.',
            'تقول لي وش اللي ما تقيسه؟ بعض الإجابات ما لها واجهة عامة، والأداة اللي تدّعي إنها تقيس كل شي تخمّن.',
          ],
        },
        { kind: 'h2', text: 'كيف تقيس GEO بدل ما تخمّن' },
        {
          kind: 'p',
          text: 'اسأل المحركات أسئلة عميلك الحقيقية، مثل «وين أشتري عطر عربي في الكويت؟»، وشوف هل انذكرت، ومين انذكر بدالك، ووش المصادر اللي اعتمد عليها الجواب. وكرّر نفس الأسئلة كل أسبوع، لأن التحسّن ما يبان إلا بالمقارنة. والاهتمام بالموضوع يزيد: في أمريكا «generative engine optimization» حوالي 4,400 بحث في الشهر (+45٪)، و«answer engine optimization» حوالي 2,400 (+51٪)، حسب بيانات Google Ads عن طريق DataForSEO، نوفمبر 2026.',
        },
        {
          kind: 'note',
          text: 'وكيل تشيك مبني على هالسبعة: يسأل ChatGPT وGoogle AI Mode أسئلة عميلك من بلده وبلغته، ويعرض الجواب حرفياً ومين انذكر بدالك، والمصادر، والسبب التقني والحل، ويتابع كل 3 أيام، ويقول لك وش اللي ما يقيسه. أول فحص مجاني.',
        },
      ],
    },
    en: {
      title: 'What is GEO (Generative Engine Optimization)? AI search optimization vs SEO, AEO and AI SEO (2026)',
      description:
        'GEO is getting ChatGPT, Perplexity and Google’s AI answers to name your store. How it differs from SEO and AEO, the two meanings of AI SEO, the practical steps for a store, and seven questions to ask before buying a tool.',
      answer:
        'Generative Engine Optimization (GEO) is the work of getting ChatGPT, Perplexity and Google’s AI answers to name your store when they are asked about what you sell. Unlike SEO, the result is not a rank in a list of links but your name inside a written answer — or its absence. It is also called AEO, AI SEO or LLM SEO, and the foundation is the same: readable pages, a clear answer, and other people mentioning you.',
      blocks: [
        { kind: 'h2', text: 'Where the term GEO comes from' },
        {
          kind: 'p',
          text: 'It was coined in an academic paper published in November 2023, “GEO: Generative Engine Optimization”, which studied how generative answer engines choose what to cite. The paper tested ways of rewriting content and found that adding statistics, quotations and citations to credible sources raised content visibility in generative engine answers by up to 40% in its experiments. The effect varied by field. Keyword stuffing — the old trick — did not help.',
        },
        { kind: 'h2', text: 'GEO vs SEO: what changes' },
        {
          kind: 'ul',
          items: [
            'Result: SEO gives ten links the shopper chooses from. GEO gives one answer, with one or two names in it, or none.',
            'Measurement: SEO is position and clicks in Search Console. GEO is whether you were named in the answer to your customer’s question, and who was named instead.',
            'Signal: SEO counts links to your page. GEO counts your name being mentioned on independent sources the model trusts, even without a link.',
            'Time: SEO rankings move slowly. GEO answers change from question to question and day to day, so you need to measure weekly.',
          ],
        },
        {
          kind: 'p',
          text: 'What stays the same: Google says in its documentation on AI features in Search that appearing in AI Overviews and AI Mode has no extra technical requirements. The page needs to be indexed and eligible for a snippet in regular Search, and even then there is no guarantee. ChatGPT search reads the web with its OAI-SearchBot crawler. A page that is not indexed or readable is neither ranked nor cited.',
        },
        { kind: 'h2', text: 'Does GEO replace SEO?' },
        {
          kind: 'p',
          text: 'No. Generative engines search the web and then write, so what does not show up in search rarely enters the answer. But SEO alone is not enough: a page ranked first may not be named in ChatGPT’s answer if its first paragraph is not an answer, or if nobody else mentions your name.',
        },
        { kind: 'h2', text: 'AEO vs GEO: what is the difference?' },
        {
          kind: 'ul',
          items: [
            'Goal: AEO is being the answer. GEO is being named and cited inside a written answer.',
            'Where: AEO shows in Google featured snippets, Siri, Alexa and Google Assistant. GEO shows in ChatGPT, Perplexity, Gemini, Claude, Google AI Mode and AI Overviews.',
            'How the engine picks: AEO wants one page that answers the question clearly. GEO gathers from several sources and cites what it trusts and sees repeated on independent sites.',
            'What you measure: AEO asks whether your page showed as the answer. GEO asks whether your name was mentioned, how, and who was named instead.',
          ],
        },
        {
          kind: 'p',
          text: 'A note on FAQ markup: FAQ schema used to be the best-known AEO tool, but since August 2023 Google shows FAQ rich results only for well-known government and health sites. Writing pages as question and answer still helps, because engines read the text — but do not expect a special Google result from the schema alone.',
        },
        { kind: 'h2', text: 'What is AI SEO? Two different meanings' },
        {
          kind: 'p',
          text: 'AI SEO has two meanings. The first is using AI to do the usual SEO work: drafting, suggesting titles, clustering keywords, reading Search Console reports. It saves time, but the goal is still ranking on Google’s results page. The second is making your pages readable, understood and quoted when ChatGPT or Google AI Mode writes an answer — which is GEO itself.',
        },
        { kind: 'h2', text: 'Practical GEO steps for a store' },
        {
          kind: 'ol',
          items: [
            'Allow the search crawlers: OAI-SearchBot (ChatGPT), Claude-SearchBot, PerplexityBot, Googlebot and Bingbot. Blocking training crawlers does not hide you; blocking these does.',
            'Put the name, price and description in the raw HTML, not only after JavaScript runs.',
            'Add Product and Offer structured data, with a price that matches the page.',
            'Title the page as the question, and answer it in the first paragraph in two or three sentences.',
            'Add a number or fact, with its source, that your competitors’ pages do not have.',
            'Use one brand name everywhere, and get mentioned in comparisons, reviews and discussions in your niche.',
          ],
        },
        { kind: 'link', text: 'The steps in detail: how to rank in ChatGPT', href: '/en/guides/appear-in-chatgpt' },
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
        { kind: 'h2', text: 'How to measure GEO instead of guessing' },
        {
          kind: 'p',
          text: 'Ask the engines your customers’ real questions — “where can I buy Arabic perfume in Kuwait?” — and look at whether you were named, who was named instead, and which sources the answer relied on. Repeat the same questions weekly: progress only shows by comparison. Interest is rising: in the US, “generative engine optimization” gets about 4,400 searches a month (+45%) and “answer engine optimization” about 2,400 (+51%), per Google Ads data via DataForSEO, November 2026.',
        },
        {
          kind: 'note',
          text: 'We built AITCHEK around those seven questions: it asks ChatGPT and Google AI Mode your customers’ questions from their country and language, shows the answer verbatim and who was named instead of you, the sources, the technical cause and the fix, tracks it every 3 days, and says what it does not measure. The first scan is free.',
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
        { kind: 'link', text: 'وكلاء التسوّق بالذكاء الاصطناعي: كيف يختارون المتجر، وكيف تتأكّد أنك لا تحظرهم', href: '/guides/ai-shopping-agents' },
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
        { kind: 'link', text: 'AI shopping agents: examples, and how to get your store ready', href: '/en/guides/ai-shopping-agents' },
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
        { kind: 'link', text: 'وكلاء التسوّق بالذكاء الاصطناعي: كيف يختارون المتجر، وكيف تتأكّد أنك لا تحظرهم', href: '/guides/ai-shopping-agents' },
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
        { kind: 'link', text: 'AI shopping agents: examples, and how to get your store ready', href: '/en/guides/ai-shopping-agents' },
      ],
    },
  },
  {
    slug: 'ai-shopping-agents',
    published: '2026-12-09',
    updated: '2026-12-25',
    sources: [OPENAI_BOTS_DOC, OPENAI_AGENT_ACCESS, OPENAI_DISCOVERY, OPENAI_INSTANT, GOOGLE_UCP_HELP, TC_WALLET, DIGIDAY_AGENTS, RETAILDIVE_COMET, FORBES_AI_SHOPPERS, QZ_CIRP],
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
            'ChatGPT-User: يفتح صفحة لأن مستخدماً طلبها. وتقول OpenAI إن قواعد robots.txt قد لا تنطبق على هذه الزيارات، فلا تعتمد عليه في ضبطها.',
            'GPTBot: يجمع بيانات التدريب. حظره قرارك، ولا يخفيك من الأجوبة.',
          ],
        },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\n# التدريب: قرارك\nUser-agent: GPTBot\nDisallow: /',
        },
        { kind: 'link', text: 'افحص مجاناً أيّ زواحف الذكاء الاصطناعي يحظرها متجرك', href: '/tools/ai-crawlers' },
        { kind: 'h2', text: 'حظرٌ لا تراه في robots.txt' },
        {
          kind: 'p',
          text: 'قد يكون robots.txt سليماً ويُردّ الوكيل مع ذلك. جدار الحماية، مثل Cloudflare، يقف أمام المتجر وقد يوقف كلّ ما ليس متصفّحاً عادياً. وتوضّح OpenAI أن زيارات ChatGPT من متصفّحه السحابي نيابةً عن المستخدم منفصلة عن زواحفها، ويسمح بها صاحب الموقع في جدار الحماية لا في robots.txt. إن كنت تستعمل حمايةً من البوتات، فراجع قاعدتها لبوتات الذكاء الاصطناعي.',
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
      title: 'AI shopping agents: what they are, examples, and how to get your store ready (2026)',
      description:
        'What AI shopping agents are, how ChatGPT, Google AI Mode and Perplexity shop for a customer, who blocks them, and a 15-minute checklist to open your store to them.',
      answer:
        'AI shopping agents are programs that search, compare and buy on a shopper’s behalf. Examples are ChatGPT, Google AI Mode and Gemini, and Perplexity’s Comet browser. To be recommended, a store needs three things: search crawlers allowed in robots.txt, a firewall that does not turn agents away, and product pages whose price and availability can be read without JavaScript. Amazon blocks these agents on purpose; many small stores block them by accident.',
      blocks: [
        { kind: 'h2', text: 'What is an AI shopping agent?' },
        {
          kind: 'p',
          text: 'A search engine gives the shopper a list and leaves the work to them. An agent does the work: it takes a request such as “running shoes for flat feet under $100, delivered by Friday”, reads several stores, compares price, stock and delivery, and comes back with one or two choices. Some agents stop at the recommendation and send the shopper to your site; others can go as far as filling in the checkout.',
        },
        { kind: 'h2', text: 'Examples of AI shopping agents in 2026' },
        {
          kind: 'ul',
          items: [
            'ChatGPT: researches and compares products from the web and from merchant feeds. OpenAI says it now lets merchants use their own checkout while it focuses on product discovery, so your own site still closes the sale.',
            'Google AI Mode and Gemini: recommend products inside the answer, and show a checkout button on eligible listings through the Universal Commerce Protocol (UCP). It started in the US with participating merchants.',
            'Perplexity Comet: a browser with an assistant that can act on a page for the user. Amazon sued Perplexity over it in November 2025.',
            'Alexa for Shopping: Amazon’s own assistant, inside Amazon’s store.',
          ],
        },
        { kind: 'link', text: 'ACP, UCP and AP2: the protocols behind agent checkout, explained', href: '/en/guides/agentic-commerce' },
        { kind: 'h2', text: 'What changed at the end of 2026' },
        {
          kind: 'ul',
          items: [
            'ChatGPT Wallet (November 13, 2026): subscribers add a card, and the agent helps them choose a product and complete the purchase. A limited US rollout to Pro subscribers.',
            'Amazon: the largest retailer to ban AI agents, steering its shoppers to its own assistant, Alexa.',
            'Shoppers are choosing: in a CIRP survey, Amazon shoppers who use AI pick ChatGPT and Gemini about twice as often as Alexa for Shopping.',
            'The visitor is worth more: Forbes (December 4) cited Salesforce data showing shoppers arriving from AI referrals were twice as likely to convert as typical shoppers.',
          ],
        },
        { kind: 'h2', text: 'How does an agent choose which store to recommend?' },
        {
          kind: 'p',
          text: 'Nobody outside these companies knows the full recipe, but OpenAI has published part of it: product results are organic, not paid, and when several merchants sell the same item, ChatGPT considers availability, price, quality and whether the merchant is the primary seller. All of these are facts the agent has to read somewhere. If your page does not state them clearly, a store that does has the advantage.',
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
            'ChatGPT-User: opens a page because a user asked for it. OpenAI says robots.txt rules may not apply to these visits, so do not rely on robots.txt to control it either way.',
            'GPTBot: collects training data. Blocking it is your call, and it does not hide you from answers.',
          ],
        },
        {
          kind: 'code',
          text: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\n# Training: your call\nUser-agent: GPTBot\nDisallow: /',
        },
        { kind: 'link', text: 'Check for free which AI crawlers your robots.txt blocks', href: '/en/tools/ai-crawlers' },
        { kind: 'h2', text: 'The block you cannot see in robots.txt' },
        {
          kind: 'p',
          text: 'Your robots.txt can be perfect and the agent still gets turned away. Firewalls and bot protection, such as Cloudflare’s, often sit in front of the store and challenge anything that is not an ordinary browser. OpenAI documents this case: when ChatGPT browses for a user from its cloud browser, those visits are separate from its crawlers, and the site owner allows them in the firewall, not in robots.txt. If you use bot protection, look for its rule on AI bots or verified bots and read what it does today.',
        },
        { kind: 'h2', text: 'What the agent needs from your product page' },
        {
          kind: 'ol',
          items: [
            'Permission to read: the crawlers above are allowed.',
            'The description and price in the HTML, not only after JavaScript.',
            'Product structured data with a price and availability that match the page.',
            'An answer at the top of the page: what it is, who it is for, the price, and when it arrives.',
            'Shipping, returns and sizes written as text. An agent can miss what exists only inside an image.',
          ],
        },
        { kind: 'link', text: 'How to write a product page AI can read, with an example', href: '/en/guides/product-page-for-ai' },
        { kind: 'h2', text: 'A 15-minute checklist to get your store ready' },
        {
          kind: 'ol',
          items: [
            'Open yourstore.com/robots.txt and make sure OAI-SearchBot, Googlebot and PerplexityBot are not blocked.',
            'Open your firewall or CDN settings and check what they do with AI bots.',
            'Open your best-selling product, choose “View page source”, and search for the price. If it is not there, an agent that does not run JavaScript will not see it.',
            'Test the same page in Google’s Rich Results Test and fix any missing price or availability.',
            'Compare the price in the structured data with the price on the page. They must match.',
            'Ask ChatGPT and Google AI Mode for what you sell, without your store’s name. Write down who is recommended.',
            'Fix the first problem you found, then ask the same question again in a few days.',
          ],
        },
        { kind: 'link', text: 'On Shopify? See what is open by default and what to check', href: '/en/guides/shopify-ai-visibility' },
        { kind: 'h2', text: 'Common questions' },
        {
          kind: 'ul',
          items: [
            'Should I allow AI shopping agents? For most small stores, yes. An agent that cannot read you recommends someone else. The exception is a business that sells access to its content.',
            'If I block GPTBot, do I disappear from ChatGPT? No. GPTBot is for training. OAI-SearchBot is the one that decides whether you can appear in ChatGPT search answers.',
            'Do I have to join a program? Not to be recommended: ChatGPT and Google also read the open web. Checkout inside the assistant is different, and is limited to participating merchants and countries.',
            'Can I pay to be recommended? OpenAI says product results are not sponsored. Ads are labelled and separate.',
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
    slug: 'strongest-store-ai-visibility',
    published: '2026-12-21',
    updated: '2026-12-21',
    sources: [OPENAI_BOTS, SCHEMA_PRODUCT, GOOGLE_AI_FEATURES],
    ar: {
      title: 'من بين أكثر من 90 فحصاً: ماذا فعل المتجر الأقوى ليذكره ChatGPT؟',
      description:
        'متجر أغطية جوال وهدايا مطبوعة حسب الطلب حصل على 97 من 100 وذُكر في 3 من 4 إجابات ذكاء اصطناعي. نقاط قوته كما ظهرت في تقرير الفحص، ولماذا لم يصل إلى 100%.',
      answer:
        'من بين أكثر من 90 فحصاً أجريناها على AITCHEK منذ إطلاق الأداة، كان الأقوى متجراً لأغطية الجوال والهدايا المطبوعة حسب الطلب: الوحيد الذي جمع بين أعلى نتيجة تقنية (97 من 100) وظهورٍ في 3 من 4 إجابات. نجح في 22 فحصاً من 23، وذكره ChatGPT في الإجابتين، وGoogle AI Mode في إجابة من اثنتين. سرّه أساس تقني مكتمل، وصفحات تجيب عن أسئلة الزبون بأرقام واضحة: ماذا يبيع، وكيف يطلب، وكم السعر، وكم يكلّف التوصيل.',
      blocks: [
        { kind: 'h2', text: 'لماذا هذا المتجر بالذات؟' },
        { kind: 'p', text: 'نفحص كل يوم متاجر من السعودية والكويت والإمارات وغيرها، وأغلبها يحصل على صفر من 4: يسأل الزبون ChatGPT أو Google «أين أشتري…؟» ولا يرد اسم المتجر في أي إجابة. ثم ظهر متجر مختلف. لن نذكر اسمه، فالفكرة ليست الدعاية له، بل أن ترى بالأرقام ما الذي يجعل الذكاء الاصطناعي يختار متجراً ويترك غيره.' },
        {
          kind: 'ul',
          items: [
            'النتيجة التقنية: 97 من 100.',
            'الظهور: 3 من 4 إجابات (سؤالان، وكل سؤال على ChatGPT وGoogle AI Mode).',
            'السؤال الأول: أين أشتري أغطية جوال ولوحات وأكواباً وملابس مطبوعة حسب الطلب؟',
            'السؤال الثاني: أي المتاجر أفضل في الأسعار والتوصيل لهذه المنتجات؟',
          ],
        },
        { kind: 'h2', text: 'الدرس الأول: الأساس التقني مكتمل تقريباً' },
        {
          kind: 'ul',
          items: [
            'robots.txt موجود، ولا يحظر أي زاحف بحث (ChatGPT وGoogle وBing وPerplexity وClaude)، ويذكر رابط خريطة الموقع.',
            'خريطة الموقع تعمل وتردّ بشكل سليم.',
            'كل صفحة منتج فحصناها فيها مخطط المنتج والسعر والتقييمات والعلامة، ومعلنٌ فيها التوفّر والعملة.',
            'السعر متطابق بين البيانات المنظّمة وما يراه الزبون.',
            'هوية المتجر معرّفة برمجياً (Organization)، ومسار التصفّح كذلك (BreadcrumbList).',
            'عنوان رئيسي واحد (H1) في كل صفحة منتج.',
            'ملف llms.txt موجود وغني: نحو 9 آلاف حرف تشرح المتجر للنماذج اللغوية.',
          ],
        },
        { kind: 'p', text: 'الفحص الوحيد الذي لم ينجح: صورتان من ست صور في صفحات المنتجات بلا نص بديل (alt).' },
        { kind: 'h2', text: 'الدرس الثاني: الصفحة الرئيسية تقول ما يبيعه في جملة واحدة' },
        { kind: 'p', text: 'حين سألنا ChatGPT «أين أشتري…؟» لم يذكر متجراً آخر. قدّم هذا المتجر وحده مكاناً واحداً تجد فيه الأغطية واللوحات والإطارات والأكواب والملابس، واستشهد بالصفحة الرئيسية. المساعد الذكي لا يخمّن ما تبيعه من صور المنتجات، بل يقتبس جملة مكتوبة.' },
        { kind: 'h2', text: 'الدرس الثالث: صفحة تشرح طريقة الطلب خطوة بخطوة' },
        { kind: 'p', text: 'استشهد ChatGPT بصفحة خاصة بالطباعة حسب الطلب، ونقل خطواتها: ارفع صورتك أو تصميمك، واستلم معاينة مجانية قبل الطباعة، وأكمل الطلب عبر واتساب، وادفع عند الاستلام. حين تكون هذه التفاصيل في صفحة واحدة واضحة، يجيب بها المساعد نيابةً عنك.' },
        { kind: 'h2', text: 'الدرس الرابع: الأرقام مكتوبة، لا مخبّأة في السلّة' },
        { kind: 'p', text: 'في سؤال الأسعار والتوصيل بنى ChatGPT جدول مقارنة بين هذا المتجر ومنافس واحد: سعر يبدأ من رقم محدد لكل صنف، ورسوم توصيل ثابتة، ومدة التوصيل بالأيام، والدفع عند الاستلام. كل ذلك من صفحتين: صفحة الطباعة حسب الطلب وصفحة الشحن. المتجر الذي لا يظهر سعر توصيله إلا في آخر خطوة من الدفع لا يدخل هذا الجدول أصلاً.' },
        { kind: 'h2', text: 'الدرس الخامس: مقالات تربط المنتج بالمكان' },
        { kind: 'p', text: 'في Google AI Mode ذُكر المتجر بسبب مقال في مدوّنته عن أغطية الجوال المطبوعة في مناطق محددة من بلده، لا بسبب صفحة منتج. ووصفه Google بأنه بلا حدّ أدنى للطلب، ومعه معاينة قبل الطباعة ودفع عند الاستلام.' },
        { kind: 'h2', text: 'لماذا لم يصل إلى 100%؟' },
        { kind: 'p', text: 'في سؤال «أين أشتري…؟» على Google AI Mode، قسّم Google الإجابة حسب نوع المنتج: متجر متخصص في الأغطية، ومتجر هدايا للأكواب والملابس، ومحلات تأطير محلية للوحات. ولم يرد اسم متجرنا. أن تكون «كل شيء في مكان واحد» نقطة قوة في ChatGPT، لكن Google يميل إلى المتخصص في كل صنف. فاجعل لكل صنف رئيسي صفحة قوية خاصة به.' },
        { kind: 'h2', text: 'الأساس التقني وحده لا يكفي' },
        { kind: 'p', text: 'في فحص آخر حصل موقع على 97 أيضاً، ولم يُذكر في أي إجابة من أربع. كلاهما ممتاز تقنياً، والفرق أن المتجر الأقوى كتب بوضوح ما يحتاج المساعد أن يقوله للزبون. الأساس التقني يجعل متجرك مقروءاً، والمحتوى الواضح يجعله قابلاً للاقتباس.' },
        { kind: 'h2', text: 'خلاصة لصاحب المتجر' },
        {
          kind: 'ol',
          items: [
            'اكتب في صفحتك الرئيسية جملة واحدة تقول ماذا تبيع ولمن.',
            'خصّص صفحة تشرح طريقة الطلب خطوة بخطوة.',
            'اكتب الأسعار المبدئية ورسوم التوصيل ومدّته في صفحة ظاهرة.',
            'أكمل البيانات المنظّمة لكل منتج: السعر والتوفّر والعملة والتقييمات والعلامة.',
            'اكتب مقالات تجيب عن أسئلة زبونك في مدينته.',
            'أضف نصاً بديلاً لكل صورة.',
          ],
        },
        { kind: 'note', text: 'هذه نتيجة فحص واحد بسؤالين في لحظة محددة (21 ديسمبر 2026). إجابات الذكاء الاصطناعي تتغيّر، ولا أحد يضمن الظهور.' },
        { kind: 'note', text: 'AITCHEK يسأل ChatGPT وGoogle AI Mode أسئلة زبونك من بلد متجرك، ويعرض الإجابة حرفياً ومن ذُكر بدلاً منك، ويفحص الأساس التقني لمتجرك. الفحص الأوّل مجاني.' },
        { kind: 'link', text: 'الخطوات بالتفصيل: كيف يظهر متجرك في ChatGPT', href: '/guides/appear-in-chatgpt' },
      ],
    },
    en: {
      title: 'Out of 90+ scans: what the strongest store did to get named by ChatGPT',
      description:
        'A phone case and custom print store scored 97/100 and was named in 3 of 4 AI answers. Its strengths, straight from the scan report, and why it still didn’t reach 100%.',
      answer:
        'Out of more than 90 scans run on AITCHEK since launch, the strongest was a store selling phone cases and custom-printed gifts: the only one to combine the top technical score (97/100) with being named in 3 of 4 answers. It passed 22 of 23 checks; ChatGPT named it in both answers and Google AI Mode in one of two. Behind it: a near-complete technical base, and pages that answer the shopper’s questions with clear numbers: what it sells, how to order, what it costs, and what delivery costs.',
      blocks: [
        { kind: 'h2', text: 'Why this store?' },
        { kind: 'p', text: 'We scan stores from Saudi Arabia, Kuwait, the UAE and elsewhere every day, and most score 0 of 4: a shopper asks ChatGPT or Google “where can I buy…?” and the store’s name appears in no answer. Then a different store showed up. We won’t name it: the point is not to promote it but to show, with numbers, what makes AI pick one store over another.' },
        {
          kind: 'ul',
          items: [
            'Technical score: 97/100.',
            'Visibility: 3 of 4 answers (two questions, each asked to ChatGPT and Google AI Mode).',
            'Question 1: where can I buy custom-printed phone cases, canvas prints, frames, mugs and clothing?',
            'Question 2: which stores have the best prices and delivery for these products?',
          ],
        },
        { kind: 'h2', text: 'Lesson 1: the technical base is almost complete' },
        {
          kind: 'ul',
          items: [
            'robots.txt is present, blocks no search crawler (ChatGPT, Google, Bing, Perplexity, Claude), and lists the sitemap.',
            'The sitemap is reachable.',
            'Every product page we checked carries Product, Offer, AggregateRating and Brand schema, and declares availability and currency.',
            'Prices match between structured data and what the shopper sees.',
            'Organization and BreadcrumbList schema are present.',
            'One H1 per product page.',
            'llms.txt is present and substantive: about 9,000 characters describing the store.',
          ],
        },
        { kind: 'p', text: 'The only failed check: 2 of 6 product images had no alt text.' },
        { kind: 'h2', text: 'Lesson 2: the home page says what it sells in one sentence' },
        { kind: 'p', text: 'Asked “where can I buy…?”, ChatGPT named no other store. It presented this one as a single place for cases, canvas prints, frames, mugs and clothing, citing the home page. An assistant doesn’t guess what you sell from product photos; it quotes a written sentence.' },
        { kind: 'h2', text: 'Lesson 3: a page that explains how to order, step by step' },
        { kind: 'p', text: 'ChatGPT cited a dedicated custom-print page and relayed its steps: upload your photo or design, get a free preview before printing, order over WhatsApp, pay on delivery. When those details sit on one clear page, the assistant can answer for you.' },
        { kind: 'h2', text: 'Lesson 4: the numbers are written down, not hidden in the cart' },
        { kind: 'p', text: 'For the prices and delivery question, ChatGPT built a comparison table between this store and one competitor: a “from” price per category, a flat delivery fee, delivery time in days, and cash on delivery, all taken from two pages, the custom-print page and the shipping page. A store that shows delivery cost only at the last checkout step can’t make that table at all.' },
        { kind: 'h2', text: 'Lesson 5: blog posts that tie the product to a place' },
        { kind: 'p', text: 'Google AI Mode named the store through a blog post about custom phone cases in specific areas of its country, not through a product page, and described it as having no minimum order, a preview before printing and cash on delivery.' },
        { kind: 'h2', text: 'Why not 100%?' },
        { kind: 'p', text: 'On the “where can I buy…?” question, Google AI Mode split its answer by product type: a phone case specialist for cases, a gift shop for mugs and clothing, local framers for canvas. Our store wasn’t named. Being “everything in one place” helps in ChatGPT; Google leans towards the specialist for each category. Give each main category its own strong page.' },
        { kind: 'h2', text: 'A technical base alone is not enough' },
        { kind: 'p', text: 'In another scan, a site also scored 97 and was named in none of its 4 answers. Both are technically excellent; the stronger store also wrote down clearly what an assistant needs to tell the shopper. A technical base makes your store readable; clear content makes it quotable.' },
        { kind: 'h2', text: 'Checklist for store owners' },
        {
          kind: 'ol',
          items: [
            'One sentence on your home page: what you sell and to whom.',
            'A page explaining how to order, step by step.',
            'Starting prices, delivery fee and delivery time on a visible page.',
            'Complete product structured data: price, availability, currency, ratings, brand.',
            'Articles that answer your shopper’s questions in their city.',
            'Alt text on every image.',
          ],
        },
        { kind: 'note', text: 'This is one scan, two questions, at one moment (21 December 2026). AI answers change, and nobody can guarantee visibility.' },
        { kind: 'note', text: 'AITCHEK asks ChatGPT and Google AI Mode your shoppers’ questions from your store’s country, shows the answer verbatim and who was named instead of you, and checks your store’s technical base. The first scan is free.' },
        { kind: 'link', text: 'The steps in detail: how to rank in ChatGPT', href: '/en/guides/appear-in-chatgpt' },
      ],
    },
  },
  {
    slug: 'track-chatgpt-traffic',
    published: '2026-12-22',
    updated: '2026-12-22',
    image: { ar: '/guides/track-chatgpt-traffic-ar.png', en: '/guides/track-chatgpt-traffic-en.png' },
    sources: [
      OPENAI_BOTS,
      OPENAI_PUBLISHERS_FAQ,
      GOOGLE_GA4_AI_CHANNEL,
      VERCEL_WA_PRICING,
      VERCEL_AI_TRAFFIC,
      KAISER_SCHULZE,
      SIEGE_ENGAGEMENT,
      CLARITY_AI_TRAFFIC,
    ],
    ar: {
      title: 'كيف تعرف أن ChatGPT يرسل لك زواراً ويقرأ موقعك؟ تجربتنا بالأرقام (2026)',
      description:
        'جاءتنا أول زيارة من ChatGPT فظهرت في Google Analytics وحده، وقرأت روبوتات OpenAI صفحاتنا الجديدة. أين تجد زوار ChatGPT في تحليلاتك، ولماذا تحسبهم أدوات كثيرة دخولاً مباشراً، وهل يبقى زائر ChatGPT أطول من زائر Google، وماذا يعني كل روبوت.',
      answer:
        'ابحث في مكانين. للزوار: Google Analytics 4، في قناة AI Assistant أو المصدر chatgpt.com. وللروبوتات: سجلّات موقعك أو لوحة الاستضافة، فإن رأيت OAI-SearchBot فهذا روبوت البحث في ChatGPT يقرأ صفحاتك ليجيب بها. أدوات تحليلات أخرى قد تحسب زائر ChatGPT دخولاً مباشراً، وهذا ما حدث معنا يوم 21 ديسمبر 2026: أول زيارة من ChatGPT ظهرت في Google Analytics وحده، ولم تظهر في Vercel Analytics.',
      blocks: [
        { kind: 'h2', text: 'ما الذي حدث معنا يوم 21 ديسمبر 2026' },
        { kind: 'p', text: 'aitchek.online موقع جديد وزواره قليلون. في ذلك اليوم سجّل Google Analytics سبع جلسات، منها جلسة واحدة من ChatGPT، وكانت أطول جلسة في اليوم: دقيقة و53 ثانية و10 تفاعلات، ومتوسط الجلسة في ذلك اليوم 23 ثانية.' },
        {
          kind: 'ul',
          items: [
            'Google Analytics: الجلسة مسجّلة بالمصدر والوسيط chatgpt.com / ai-assistant.',
            'Vercel Analytics: خلال سبعة أيام لم يظهر chatgpt.com بين المصادر إطلاقاً.',
            'صفحة AI Traffic في Vercel (آخر 12 ساعة): قرأ OAI-SearchBot الموقع 11 مرة، وأرسل GPTBot خمسة طلبات، منها قراءة دليل نشرناه قبلها بيوم.',
            'وظهرت معها روبوتات من Meta وAmazon وApple.',
          ],
        },
        { kind: 'note', text: 'هذه أرقام صغيرة لموقع واحد. نذكرها لأنها حقيقية، لا لأنها قاعدة.' },
        { kind: 'h2', text: 'هل يبقى زائر ChatGPT أطول من زائر Google والسوشيال ميديا؟' },
        { kind: 'p', text: 'زائرنا من ChatGPT بقي خمسة أضعاف متوسط اليوم تقريباً. لكنها زيارة واحدة، والزيارة الواحدة لا تثبت شيئاً. لهذا قرأنا ما وجدته دراسات أكبر بكثير:' },
        {
          kind: 'ul',
          items: [
            'دراسة في مجلة Marketing Science (أبريل 2026) على 973 متجراً إلكترونياً، بين أغسطس 2024 ويوليو 2025: زوار ChatGPT أقل قليلاً من زوار بحث Google المجاني في مدة الجلسة وفي الشراء، فاحتمال الشراء من زائر Google أعلى بنحو 13%. وهم أفضل بكثير من زوار إعلانات السوشيال ميديا، الذين كان احتمال شرائهم أقل بنحو 53%. وتحسّن شراء زوار ChatGPT خلال الأشهر الاثني عشر التي درسها الباحثان، لكن الإيراد من كل زيارة بقي أقل من أغلب القنوات.',
            'بيانات Siege Media من 304 مواقع، من يوليو 2023 إلى يوليو 2025: نسبة الجلسات المتفاعلة 63.4% لزوار ChatGPT مقابل 61.6% لزوار بحث Google المجاني. فارق صغير، لكنه يضع ChatGPT في مستوى Google لا تحته.',
            'Microsoft Clarity (نوفمبر 2025) على أكثر من 1200 موقع إخباري: زوار المساعدات اشتركوا بنسبة أعلى من زوار البحث، وزوار Perplexity بنحو سبعة أضعاف. لكنها مواقع أخبار لا متاجر، وبيانات شهر واحد، وMicrosoft تملك Copilot الذي جاء في المقدّمة.',
          ],
        },
        { kind: 'p', text: 'الخلاصة: زائر ChatGPT لم يتفوّق على زائر Google بعد، لكنه قريب منه، وأفضل بوضوح من زائر السوشيال ميديا، ويتحسّن. وفي دراسة المتاجر كانت زيارات المساعدات أقل من 0.2% من الزيارات، وأكثر من 90% منها من ChatGPT. فالعدد اليوم صغير والجودة قريبة من Google، ولهذا يستحق أن يظهر متجرك في ChatGPT من الآن دون أن تترك Google.' },
        { kind: 'note', text: 'لم نجد دراسة موثوقة منشورة عن مدة بقاء زوار Google AI Mode أو شرائهم، فلم نذكر أرقاماً عنها.' },
        { kind: 'h2', text: 'لماذا لا تظهر زيارة ChatGPT في كل أداة؟' },
        { kind: 'p', text: 'تقول OpenAI إن ChatGPT يضيف الوسم utm_source=chatgpt.com إلى الروابط التي يرسل منها الزوار. الأداة التي تقرأ هذا الوسم تعرف أن الزائر جاء من ChatGPT. أما الأداة التي تعتمد على المصدر (referrer) وحده فقد لا ترى شيئاً، لأن المتصفح لا يرسل المصدر في كل زيارة، فتحسبها دخولاً مباشراً.' },
        { kind: 'p', text: 'في Vercel مثلاً، تقرير وسوم UTM متاح فقط في خطة Pro مع إضافة Web Analytics Plus وفي خطة Enterprise. لهذا لم يُظهر لنا Vercel زائر ChatGPT، والأرجح أن الوسم هو ما قرأه Google Analytics.' },
        { kind: 'p', text: 'وهناك زوار لن تعرف أي أداة مصدرهم: من قرأ اسمك في ChatGPT ثم كتبه بنفسه في المتصفح، أو نسخ الرابط بلا الوسم. فالرقم الذي تراه هو الحدّ الأدنى، لا العدد كله.' },
        { kind: 'h2', text: 'كيف تجد زوار ChatGPT في Google Analytics 4' },
        {
          kind: 'ol',
          items: [
            'افتح التقارير، ثم الاكتساب (Acquisition)، ثم اكتساب الزيارات (Traffic acquisition).',
            'في عمود مجموعة القنوات الافتراضية للجلسة ابحث عن AI Assistant. أضافت Google هذه القناة في مايو 2026، وتجمع فيها زيارات ChatGPT وGemini وClaude.',
            'لترى كل مساعد وحده، غيّر العمود إلى مصدر الجلسة ووسيطها، وابحث عن chatgpt.com.',
            'أضف بُعد صفحة الهبوط لتعرف الصفحة التي دخل منها الزائر، فهي الصفحة التي يثق بها ChatGPT.',
          ],
        },
        { kind: 'note', text: 'لم تنشر Google قائمة كاملة بالمساعدات التي تدخل قناة AI Assistant، فإن لم تجد مساعداً فيها فابحث عنه في مصدر الجلسة.' },
        { kind: 'h2', text: 'كيف تعرف أن ChatGPT يقرأ موقعك: الروبوتات الثلاثة' },
        {
          kind: 'ul',
          items: [
            'OAI-SearchBot: يجمع الصفحات لتظهر في إجابات البحث في ChatGPT. تقول OpenAI إن الموقع الذي يحظره لن يظهر في هذه الإجابات. وجوده في سجلّاتك أهم علامة.',
            'GPTBot: يجمع محتوى قد يُستعمل في تدريب نماذج OpenAI. حظره لا يخفي متجرك من بحث ChatGPT.',
            'ChatGPT-User: يفتح صفحتك حين يطلبها مستخدم في محادثة. ليس زاحفاً آلياً، وتقول OpenAI إن قواعد robots.txt قد لا تنطبق عليه.',
            'OAI-AdsBot: يزور فقط الصفحات المقدّمة إعلاناتٍ في ChatGPT، فلن تراه إن لم تعلن.',
          ],
        },
        { kind: 'p', text: 'تجد هذه الأسماء في سجلّات الخادم، في حقل وكيل المستخدم (user agent)، أو في لوحة الاستضافة. في Vercel مثلاً صفحة AI Traffic داخل Observability، أُضيفت في أكتوبر 2026، وتعرض كل روبوت تحقّقت منه Vercel والصفحات التي طلبها. وتذكّر أن أي أحد يستطيع أن يكتب اسم روبوت في طلبه، فاعتمد على ما تتحقّق منه الاستضافة.' },
        { kind: 'h2', text: 'قراءة الروبوت ليست ذِكراً لاسمك' },
        { kind: 'p', text: 'أن يقرأ OAI-SearchBot صفحتك يعني أنها صارت في متناول بحث ChatGPT، لا أن ChatGPT يذكر متجرك حين يسأله الزبون. وزيارة من ChatGPT لا تخبرك أي سؤال أظهرك، ولا من ذُكر معك أو بدلاً منك. هذا تعرفه بطريقة واحدة: أن تسأل ChatGPT أسئلة زبونك نفسها وتقرأ الإجابة.' },
        { kind: 'h2', text: 'ماذا تفعل هذا الأسبوع' },
        {
          kind: 'ol',
          items: [
            'تأكّد أن robots.txt لا يحظر OAI-SearchBot، ولا يحظر كل الروبوتات بقاعدة User-agent: * دون قصد.',
            'افتح Google Analytics 4، وابحث عن قناة AI Assistant، وسجّل الرقم كل أسبوع.',
            'انظر في صفحات الهبوط: الصفحة التي يرسل منها ChatGPT زواراً تستحق صفحات مثلها.',
            'بعد نشر صفحة جديدة راقب سجلّات الروبوتات: قرأ GPTBot دليلنا الجديد خلال يوم من نشره.',
            'لا تحكم من زيارة أو زيارتين، وقارن الأسابيع لا الأيام.',
          ],
        },
        { kind: 'note', text: 'AITCHEK يفحص هل يحظر متجرك روبوتات الذكاء الاصطناعي، ويسأل ChatGPT وGoogle AI Mode أسئلة زبونك، ويعرض الإجابة حرفياً ومن ذُكر بدلاً منك. الفحص الأوّل مجاني.' },
        { kind: 'link', text: 'كل روبوتات الذكاء الاصطناعي وما تسمح له في robots.txt', href: '/guides/ai-crawlers-search-vs-training' },
        { kind: 'link', text: 'افحص robots.txt مجاناً: هل يحظر متجرك روبوتات ChatGPT؟', href: '/tools/ai-crawlers' },
      ],
    },
    en: {
      title: 'How to tell if ChatGPT sends you visitors and reads your site: our real numbers (2026)',
      description:
        'Our first ChatGPT visit showed up in Google Analytics only, and OpenAI’s bots read our new pages. Where ChatGPT visitors appear in your analytics, why many tools count them as direct, how ChatGPT visitors compare with Google visitors, and what each bot means.',
      answer:
        'Look in two places. For visitors: Google Analytics 4, under the AI Assistant channel or the source chatgpt.com. For bots: your server logs or hosting dashboard; if you see OAI-SearchBot, that is ChatGPT’s search bot reading your pages so it can answer with them. Other analytics tools may count a ChatGPT visitor as direct traffic. That is what happened to us on 21 December 2026: our first ChatGPT visit showed up in Google Analytics only, not in Vercel Analytics.',
      blocks: [
        { kind: 'h2', text: 'What happened to us on 21 December 2026' },
        { kind: 'p', text: 'aitchek.online is a new site with few visitors. That day Google Analytics logged seven sessions. One came from ChatGPT, and it was the longest of the day: 1 minute 53 seconds and 10 interactions, against an average session of 23 seconds that day.' },
        {
          kind: 'ul',
          items: [
            'Google Analytics: the session is recorded with source / medium chatgpt.com / ai-assistant.',
            'Vercel Analytics: over seven days, chatgpt.com never appeared among the referrers.',
            'Vercel’s AI Traffic page (last 12 hours): OAI-SearchBot read the site 11 times, and GPTBot made five requests, one of them for a guide we had published the day before.',
            'Bots from Meta, Amazon and Apple showed up too.',
          ],
        },
        { kind: 'note', text: 'These are small numbers from one site. We share them because they are real, not because they are a rule.' },
        { kind: 'h2', text: 'Do ChatGPT visitors stay longer than Google or social media visitors?' },
        { kind: 'p', text: 'Our ChatGPT visitor stayed about five times the day’s average. But it is one visit, and one visit proves nothing. So we read what much larger studies found:' },
        {
          kind: 'ul',
          items: [
            'A study in Marketing Science (April 2026) of 973 e-commerce sites, August 2024 to July 2025: ChatGPT visitors were slightly behind Google organic search on session time and purchases, with Google visitors about 13% more likely to buy. They were far ahead of paid social visitors, who were about 53% less likely to buy. ChatGPT visitors’ purchase rate improved over the twelve months the authors studied, but revenue per visit stayed below most channels.',
            'Siege Media data from 304 sites, July 2023 to July 2025: an engagement rate of 63.4% for ChatGPT visitors against 61.6% for Google organic search. A small gap, but it puts ChatGPT level with Google, not below it.',
            'Microsoft Clarity (November 2025), on more than 1,200 news sites: visitors from AI assistants subscribed at a higher rate than search visitors, and Perplexity visitors at about seven times the rate. But these are news sites, not stores, the data covers one month, and Microsoft owns Copilot, which came out on top.',
          ],
        },
        { kind: 'p', text: 'The upshot: ChatGPT visitors haven’t overtaken Google visitors yet, but they are close, clearly better than social media visitors, and improving. In the store study, AI assistants sent under 0.2% of visits, and over 90% of those came from ChatGPT. The volume is small today and the quality is close to Google, which is why it is worth getting your store into ChatGPT now, without leaving Google.' },
        { kind: 'note', text: 'We found no reliable published study on how long Google AI Mode visitors stay or how often they buy, so we give no numbers for it.' },
        { kind: 'h2', text: 'Why a ChatGPT visit doesn’t show up in every tool' },
        { kind: 'p', text: 'OpenAI says ChatGPT adds utm_source=chatgpt.com to the links it sends visitors through. A tool that reads that tag knows the visitor came from ChatGPT. A tool that relies on the referrer alone may see nothing, because browsers don’t send a referrer on every visit, and it counts the visit as direct.' },
        { kind: 'p', text: 'In Vercel, for example, the UTM report is only available on Pro with the Web Analytics Plus add-on and on Enterprise. That is why Vercel didn’t show us the ChatGPT visitor; most likely the tag is what Google Analytics read.' },
        { kind: 'p', text: 'Some visitors no tool can attribute: someone who read your name in ChatGPT and typed it into the browser, or copied the link without the tag. The number you see is a floor, not the full count.' },
        { kind: 'h2', text: 'How to find ChatGPT visitors in Google Analytics 4' },
        {
          kind: 'ol',
          items: [
            'Open Reports, then Acquisition, then Traffic acquisition.',
            'In the Session default channel group column, look for AI Assistant. Google added this channel in May 2026 and groups visits from ChatGPT, Gemini and Claude in it.',
            'To see each assistant on its own, switch the column to Session source / medium and look for chatgpt.com.',
            'Add Landing page to see which page the visitor entered on: that is the page ChatGPT trusts.',
          ],
        },
        { kind: 'note', text: 'Google hasn’t published the full list of assistants in the AI Assistant channel, so if one is missing there, look for it in Session source.' },
        { kind: 'h2', text: 'How to tell if ChatGPT reads your site: the three bots' },
        {
          kind: 'ul',
          items: [
            'OAI-SearchBot: collects pages so they can appear in ChatGPT’s search answers. OpenAI says sites that block it won’t be shown in those answers. Seeing it in your logs is the signal that matters most.',
            'GPTBot: collects content that may be used to train OpenAI’s models. Blocking it doesn’t hide your store from ChatGPT search.',
            'ChatGPT-User: opens your page when a user asks for it in a chat. It is not an automatic crawler, and OpenAI says robots.txt rules may not apply to it.',
            'OAI-AdsBot: only visits pages submitted as ads on ChatGPT, so you won’t see it unless you advertise.',
          ],
        },
        { kind: 'p', text: 'You find these names in your server logs, in the user agent field, or in your hosting dashboard. On Vercel, for example, the AI Traffic page in Observability, added in October 2026, lists each bot Vercel has verified and the pages it requested. Remember that anyone can put a bot’s name in a request, so rely on what your host verifies.' },
        { kind: 'h2', text: 'A bot reading your page is not ChatGPT naming you' },
        { kind: 'p', text: 'OAI-SearchBot reading your page means it is now within reach of ChatGPT search, not that ChatGPT names your store when a shopper asks. And a visit from ChatGPT doesn’t tell you which question surfaced you, or who was named alongside or instead of you. There is one way to find that out: ask ChatGPT your shoppers’ own questions and read the answer.' },
        { kind: 'h2', text: 'What to do this week' },
        {
          kind: 'ol',
          items: [
            'Check that robots.txt doesn’t block OAI-SearchBot, or block every bot by accident with User-agent: *.',
            'Open Google Analytics 4, find the AI Assistant channel, and note the number every week.',
            'Look at landing pages: a page ChatGPT sends visitors to deserves more pages like it.',
            'After you publish a new page, watch your bot logs: GPTBot read our new guide within a day of publishing.',
            'Don’t judge from one or two visits; compare weeks, not days.',
          ],
        },
        { kind: 'note', text: 'AITCHEK checks whether your store blocks AI bots, asks ChatGPT and Google AI Mode your shoppers’ questions, and shows the answer word for word and who was named instead of you. The first scan is free.' },
        { kind: 'link', text: 'Every AI crawler, and which to allow in robots.txt', href: '/en/guides/ai-crawlers-search-vs-training' },
        { kind: 'link', text: 'Free robots.txt check: does your store block ChatGPT’s bots?', href: '/en/tools/ai-crawlers' },
      ],
    },
  },
  {
    slug: 'ai-visibility-free-vs-monitoring',
    published: '2026-12-22',
    updated: '2026-12-22',
    image: { ar: '/guides/ai-visibility-free-vs-monitoring-ar.png', en: '/guides/ai-visibility-free-vs-monitoring-en.png' },
    sources: [PERPLEXITY_BOTS, KAISER_SCHULZE, SEL_KAISER, SIEGE_ENGAGEMENT, OPENAI_900M, GOOGLE_Q2_2026, SIMILARWEB_AIO, PERPLEXITY_780M],
    ar: {
      title: 'الفحص المجاني أم المتابعة المدفوعة؟ ماذا تحصل عليه، ولماذا يهمّ ظهور متجرك في ChatGPT وGoogle AI (2026)',
      description:
        'ما الذي يقيسه فحص AITCHEK المجاني، وما الذي تضيفه المتابعة المدفوعة، ولماذا صار ظهور متجرك في ChatGPT وGoogle AI Mode وAI Overviews يستحق القياس، بأرقام الدراسات وأرقامنا.',
      answer:
        'الفحص المجاني يعطيك صورة يوم واحد: هل يذكر ChatGPT وGoogle AI Mode متجرك حين يسأل زبونك سؤال شراء، ومن ذكرا بدلاً منك، وما الذي يمنعهما تقنياً. المتابعة المدفوعة تعيد الأسئلة نفسها كل 3 أيام، وتضيف Google AI Overviews حين تظهر للسؤال، وترسل لك بالبريد ما تغيّر، فتعرف هل نجح ما أصلحته. والقياس يستحق لأن جمهور هذه المحركات صار بمئات الملايين، ونسبة تفاعل زائر ChatGPT قريبة من زائر بحث Google، وإن كان زائر Google ما زال يشتري أكثر.',
      blocks: [
        { kind: 'h2', text: 'لماذا صار هذا الظهور يستحق القياس' },
        { kind: 'p', text: 'الزبون لم يعد يبحث في Google العادي وحده. هذه أرقام أعلنتها الشركات نفسها أو جهات قياس معروفة:' },
        {
          kind: 'ul',
          items: [
            'ChatGPT: أعلنت OpenAI في 27 فبراير 2026 أن مستخدميه الأسبوعيين بلغوا 900 مليون.',
            'Google AI Mode: قال الرئيس التنفيذي لـGoogle في 22 يوليو 2026 إن مستخدميه الشهريين تجاوزوا مليار مستخدم منذ توسيعه عالمياً.',
            'Google AI Overviews: بحسب بيانات Similarweb المنشورة في يوليو 2026، صارت النظرة العامة بالذكاء الاصطناعي تظهر في 43% من عمليات البحث، بعد أن كانت 15% قبل نحو عام.',
            'Perplexity: قال رئيسه التنفيذي إنه استقبل 780 مليون سؤال في مايو 2025، بنموّ يزيد على 20% شهرياً. هذا آخر رقم رسمي وجدناه.',
          ],
        },
        { kind: 'p', text: 'حين يجيب المحرّك بثلاثة متاجر أو أربعة، فالمتجر الذي لا يُذكر لا يراه الزبون، مهما كان ترتيبه في نتائج Google العادية.' },
        { kind: 'h2', text: 'ماذا يساوي زائر يأتي من ChatGPT؟ ما تقوله الدراسات' },
        { kind: 'p', text: 'أوسع دراسة منشورة حتى الآن نشرها الباحثان Maximilian Kaiser وChristian Schulze في مجلة Marketing Science في أبريل 2026. حلّلا بيانات Google Analytics لـ973 متجراً إلكترونياً مجموع إيراداتها نحو 20 مليار دولار، على مدى 12 شهراً بين أغسطس 2024 ويوليو 2025، وقارنا أكثر من 50 ألف عملية شراء جاءت من ChatGPT بـ164 مليون عملية من القنوات الأخرى.' },
        {
          kind: 'ul',
          items: [
            'الشراء: زائر بحث Google العادي يشتري أكثر بنحو 13% من زائر ChatGPT، وإعلانات البحث المدفوعة تتفوّق عليه كذلك.',
            'مقارنةً بإعلانات السوشيال: زائر ChatGPT يتفوّق بوضوح، فاحتمال شراء زائر إعلانات السوشيال أقل منه بنحو 53%.',
            'البقاء في الموقع: جلسة زائر ChatGPT أقصر، ويتصفّح صفحات أقل من زائر البحث، لكنه يبقى أطول من زائر إعلانات السوشيال.',
            'الاتجاه: نسبة الشراء من ChatGPT ترتفع مع الوقت، ومتوسط قيمة الطلب ينخفض. والنتائج أقوى في المنتجات المعقّدة التي يحتاج فيها الزبون إلى مقارنة وشرح.',
            'الحجم: كانت زيارات ChatGPT نحو 0.2% فقط من زيارات هذه المتاجر، أي أصغر من بحث Google العادي بنحو 200 مرة، بحسب عرض Search Engine Land للدراسة.',
          ],
        },
        { kind: 'p', text: 'ودراسة ثانية من Siege Media على 304 مواقع، بين يوليو 2023 ويوليو 2025، وجدت نسبة التفاعل متقاربة جداً: 63.4% لزائر ChatGPT مقابل 61.6% لزائر البحث العضوي، و42.6% لزائر إعلانات السوشيال.' },
        { kind: 'note', text: 'الخلاصة الأمينة: ChatGPT لا يحلّ محلّ Google اليوم. زواره قليلون، وجودتهم قريبة من زوار البحث وأعلى بكثير من زوار إعلانات السوشيال. لذلك ابدأ بأن تعرف هل يذكرك، قبل أن تنفق عليه شيئاً.' },
        { kind: 'h2', text: 'ما رأيناه نحن في فحوصاتنا' },
        { kind: 'p', text: 'أرقامنا صغيرة، ونذكرها لأنها حقيقية:' },
        {
          kind: 'ul',
          items: [
            'في 17 ديسمبر 2026 فحصنا 16 متجراً سعودياً صغيراً يبيع عبر الإنترنت، بسؤال شراء عام لكل متجر في ChatGPT وGoogle AI Mode. لم يُذكر أيّ منها، وذُكرت بدلاً منها متاجر كبيرة ومنصّات معروفة.',
            'أعلى نتيجة تقنية سجّلناها 97 من 100، وحصل عليها موقعان: أحدهما ذُكر في 3 إجابات من 4، والآخر لم يُذكر في أيّ إجابة. الجاهزية التقنية شرط، لكنها لا تكفي وحدها.',
            'يوم 21 ديسمبر 2026 جاءت أول زيارة من ChatGPT إلى موقعنا، وكانت أطول جلسة من سبع جلسات في ذلك اليوم: دقيقة و53 ثانية.',
          ],
        },
        { kind: 'link', text: 'كيف حصل أقوى متجر فحصناه على ذِكر في 3 إجابات من 4', href: '/guides/strongest-store-ai-visibility' },
        { kind: 'h2', text: 'ما الذي يعطيك إياه الفحص المجاني' },
        {
          kind: 'ul',
          items: [
            'سؤالان من أسئلة زبونك قبل الشراء، يُطرحان على ChatGPT وGoogle AI Mode من بلد متجرك وبلغته.',
            'الإجابة حرفياً كما كتبها المحرّك، والمتاجر التي ذُكرت بدلاً منك، والروابط التي استشهد بها.',
            'فحص الجاهزية التقنية كاملاً: robots.txt وروبوتات الذكاء الاصطناعي، والبيانات المنظّمة للمنتج والسعر، واتساق السعر والتوفّر، وملف llms.txt وغيرها، مع خطوة الإصلاح لكل قاعدة.',
            'فحص أمني للنطاق وشهادة الأمان.',
            'بلا بطاقة. والفحص الثاني يطلب بريدك الإلكتروني فقط.',
          ],
        },
        { kind: 'h2', text: 'ما الذي تضيفه المتابعة المدفوعة' },
        {
          kind: 'ul',
          items: [
            'الأسئلة نفسها كل 3 أيام: تُثبَّت أسئلة فحصك المجاني ولا تتبدّل، فتقارن إجابة اليوم بإجابة المرة السابقة على السؤال نفسه.',
            'محرّك ثالث: Google AI Overviews، إلى جانب ChatGPT وAI Mode، ويُقاس حين تظهر النظرة العامة للسؤال.',
            'نشرة بالبريد بعد كل قياس تقول ما تغيّر: أيّ محرّك بدأ يذكرك أو توقّف، وأيّ منافس ظهر أو اختفى، وأيّ قاعدة تقنية أُصلحت أو تراجعت. وإن تعذّر قياس محرّك في تلك المرة، تقول النشرة ذلك ولا تسكت عنه.',
            'قبل وبعد: حين تصلح صفحة أو تضيف بيانات منظّمة، ترى في القياس التالي هل تغيّر شيء.',
          ],
        },
        { kind: 'p', text: 'السعر: دولار واحد لأول 14 يوماً، ثم 39 دولاراً شهرياً، وتستطيع الإلغاء متى شئت. والاشتراك السنوي بـ390 دولاراً، أي بشهرين مجاناً. الاشتراك لمتجر واحد.' },
        { kind: 'h2', text: 'لماذا لا يكفي فحص واحد' },
        { kind: 'p', text: 'إجابة ChatGPT ليست صفحة ثابتة مثل نتائج البحث. المحرّك يبحث في الويب لحظة السؤال، فقد تتغيّر الأسماء وترتيبها بين يوم وآخر للسؤال نفسه. رأينا ذلك في قياساتنا: تبدّل ترتيب المنافسين بين قياسات متقاربة للسؤال نفسه. الفحص الواحد يقول لك أين أنت اليوم، ولا يقول هل كان ما فعلته هو سبب التغيير.' },
        { kind: 'h2', text: 'وماذا عن Perplexity؟' },
        { kind: 'p', text: 'Perplexity محرّك إجابات له جمهوره، ويقرأ المواقع عبر روبوته PerplexityBot. لا نقيس ظهورك فيه اليوم، لا في الفحص المجاني ولا في المتابعة. ما تستطيع فعله الآن هو أن تتأكّد أن robots.txt يسمح لـPerplexityBot، فالمحرّك لا يذكر متجراً لا يستطيع قراءته.' },
        { kind: 'link', text: 'افحص robots.txt مجاناً: أيّ روبوتات الذكاء الاصطناعي تستطيع قراءة متجرك', href: '/tools/ai-crawlers' },
        { kind: 'h2', text: 'متى يكفيك المجاني، ومتى تشترك' },
        {
          kind: 'ul',
          items: [
            'يكفيك المجاني إن كنت تريد أن تعرف وضعك اليوم، أو لم تبدأ بعد في إصلاح شيء.',
            'اشترك حين تبدأ الإصلاح وتريد أن تعرف هل نجح، أو حين يكون لك منافسون معروفون وتريد أن ترى هل يتقدّمون عليك في الإجابات.',
            'لا تشترك إن كنت تنتظر وعداً بالظهور: لا أحد يستطيع أن يضمن ما يكتبه ChatGPT أو Google.',
          ],
        },
        { kind: 'note', text: 'AITCHEK يسأل ChatGPT وGoogle AI Mode أسئلة زبونك من بلد متجرك، ويعرض الإجابة حرفياً ومن ذُكر بدلاً منك، ويفحص جاهزية متجرك التقنية. الفحص الأوّل مجاني.' },
        { kind: 'link', text: 'كيف تعرف أن ChatGPT يرسل لك زواراً ويقرأ موقعك', href: '/guides/track-chatgpt-traffic' },
      ],
    },
    en: {
      title: 'Free scan or paid monitoring? What you get, and why your store’s visibility in ChatGPT and Google AI matters (2026)',
      description:
        'What AITCHEK’s free scan measures, what paid monitoring adds, and why your store’s visibility in ChatGPT, Google AI Mode and AI Overviews is now worth measuring, with study data and our own numbers.',
      answer:
        'The free scan gives a one-day picture: whether ChatGPT and Google AI Mode name your store when a shopper asks a buying question, who they name instead, and what blocks them technically. Paid monitoring repeats the same questions every 3 days, adds Google AI Overviews when one shows, and emails you what changed, so you know whether your fix worked. It is worth measuring: these engines reach hundreds of millions of people, and ChatGPT visitors engage about as much as Google search visitors, though Google visitors still buy more.',
      blocks: [
        { kind: 'h2', text: 'Why this visibility is now worth measuring' },
        { kind: 'p', text: 'Shoppers no longer search classic Google alone. These figures come from the companies themselves or from well-known measurement firms:' },
        {
          kind: 'ul',
          items: [
            'ChatGPT: OpenAI announced on 27 February 2026 that it had 900 million weekly active users.',
            'Google AI Mode: Google’s CEO said on 22 July 2026 that it had passed 1 billion monthly active users since its global expansion.',
            'Google AI Overviews: according to Similarweb data published in July 2026, AI Overviews appeared in 43% of searches, up from 15% about a year earlier.',
            'Perplexity: its CEO said it received 780 million queries in May 2025, growing more than 20% a month. That is the latest official figure we found.',
          ],
        },
        { kind: 'p', text: 'When an engine answers with three or four stores, a store that isn’t named is invisible to that shopper, whatever its rank in classic Google results.' },
        { kind: 'h2', text: 'What is a ChatGPT visitor worth? What the studies say' },
        { kind: 'p', text: 'The largest published study so far is by Maximilian Kaiser and Christian Schulze in Marketing Science (April 2026). They analysed Google Analytics data from 973 online stores with about $20 billion in combined revenue, over 12 months from August 2024 to July 2025, comparing more than 50,000 purchases from ChatGPT with 164 million from other channels.' },
        {
          kind: 'ul',
          items: [
            'Buying: classic Google search visitors were about 13% more likely to buy than ChatGPT visitors, and paid search did better too.',
            'Against social ads: ChatGPT visitors clearly win; paid social visitors were about 53% less likely to buy.',
            'Time on site: ChatGPT sessions were shorter, with fewer pages viewed than search sessions, but longer than paid social sessions.',
            'Trend: ChatGPT’s conversion rate rose over time while average order value fell. Results were stronger for complex products, where shoppers need comparison and explanation.',
            'Size: ChatGPT brought only about 0.2% of these stores’ sessions, roughly 200 times less than Google organic search, according to Search Engine Land’s write-up of the study.',
          ],
        },
        { kind: 'p', text: 'A second study, by Siege Media across 304 sites from July 2023 to July 2025, found engagement rates very close: 63.4% for ChatGPT visitors against 61.6% for organic search, and 42.6% for paid social.' },
        { kind: 'note', text: 'The honest takeaway: ChatGPT does not replace Google today. Its visitors are few, their quality is close to search visitors and far above social ad visitors. So start by finding out whether it names you, before you spend anything on it.' },
        { kind: 'h2', text: 'What we have seen in our own scans' },
        { kind: 'p', text: 'Our numbers are small, and we share them because they are real:' },
        {
          kind: 'ul',
          items: [
            'On 17 December 2026 we scanned 16 small Saudi online stores, one general buying question each, in ChatGPT and Google AI Mode. None was named; large stores and well-known marketplaces were named instead.',
            'The highest technical score we have recorded is 97 out of 100, shared by two sites. One was named in 3 of 4 answers, the other in none. Technical readiness is required, but it is not enough on its own.',
            'On 21 December 2026 our site got its first visit from ChatGPT, and it was the longest of seven sessions that day: 1 minute 53 seconds.',
          ],
        },
        { kind: 'link', text: 'How the strongest store we scanned got named in 3 of 4 answers', href: '/en/guides/strongest-store-ai-visibility' },
        { kind: 'h2', text: 'What the free scan gives you' },
        {
          kind: 'ul',
          items: [
            'Two of your shoppers’ pre-purchase questions, asked to ChatGPT and Google AI Mode from your store’s country and in its language.',
            'The answer word for word, the stores named instead of you, and the links the engine cited.',
            'The full technical readiness check: robots.txt and AI bots, product and price structured data, price and availability consistency, llms.txt and more, with the fix for each rule.',
            'A security check of your domain and certificate.',
            'No card. Your second scan only asks for your email.',
          ],
        },
        { kind: 'h2', text: 'What paid monitoring adds' },
        {
          kind: 'ul',
          items: [
            'The same questions every 3 days: your free scan’s questions are fixed, so you compare today’s answer with the previous one for the same question.',
            'A third engine: Google AI Overviews, alongside ChatGPT and AI Mode, measured when an overview shows for the question.',
            'An email after every measurement with what changed: which engine started or stopped naming you, which competitor appeared or disappeared, which technical rule was fixed or slipped. If an engine couldn’t be measured that time, the digest says so instead of staying silent.',
            'Before and after: when you fix a page or add structured data, the next measurement shows whether anything changed.',
          ],
        },
        { kind: 'p', text: 'Price: $1 for the first 14 days, then $39 a month, cancel anytime. Yearly is $390, two months free. One subscription covers one store.' },
        { kind: 'h2', text: 'Why one scan isn’t enough' },
        { kind: 'p', text: 'A ChatGPT answer is not a fixed page like search results. The engine searches the web at the moment of the question, so the names and their order can change from one day to the next for the same question. We have seen it in our own measurements: the order of competitors shifted between measurements of the same question taken close together. One scan tells you where you stand today; it can’t tell you whether what you did caused a change.' },
        { kind: 'h2', text: 'What about Perplexity?' },
        { kind: 'p', text: 'Perplexity is an answer engine with its own audience, and it reads sites through its PerplexityBot crawler. We don’t measure your visibility there today, in the free scan or in monitoring. What you can do now is make sure robots.txt allows PerplexityBot: an engine doesn’t name a store it cannot read.' },
        { kind: 'link', text: 'Free robots.txt check: which AI bots can read your store', href: '/en/tools/ai-crawlers' },
        { kind: 'h2', text: 'When free is enough, and when to subscribe' },
        {
          kind: 'ul',
          items: [
            'Free is enough if you want to know where you stand today, or you haven’t started fixing anything yet.',
            'Subscribe when you start fixing and want to know whether it worked, or when you have known competitors and want to see if they move ahead of you in the answers.',
            'Don’t subscribe if you’re looking for a promise of visibility: nobody can guarantee what ChatGPT or Google writes.',
          ],
        },
        { kind: 'note', text: 'AITCHEK asks ChatGPT and Google AI Mode your shoppers’ questions from your store’s country, shows the answer word for word and who was named instead of you, and checks your store’s technical readiness. The first scan is free.' },
        { kind: 'link', text: 'How to tell if ChatGPT sends you visitors and reads your site', href: '/en/guides/track-chatgpt-traffic' },
      ],
    },
  },
];

export const guideBySlug = (slug: string): Guide | undefined => GUIDES.find((g) => g.slug === slug);

/** صورة الدليل: غلافه إن كان له غلاف، وإلا صورة الموقع العامّة. */
export const guideImage = (guide: Guide, lang: 'ar' | 'en'): string => guide.image?.[lang] ?? `/brand/og-${lang}.png`;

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

/** أقرباء كل دليل بالموضوع. الاختبار يُلزم كلَّ دليلٍ جديد بثلاثة هنا. */
export const RELATED: Readonly<Record<string, readonly string[]>> = {
  'appear-in-chatgpt': ['generative-engine-optimization', 'ai-citations', 'strongest-store-ai-visibility', 'ai-visibility-free-vs-monitoring'],
  'ai-crawlers-search-vs-training': ['track-chatgpt-traffic', 'shopify-ai-visibility', 'salla-ai-visibility'],
  'agentic-commerce': ['chatgpt-business-hub', 'product-page-for-ai', 'shopify-ai-visibility'],
  'shopify-ai-visibility': ['product-page-for-ai', 'agentic-commerce', 'ai-crawlers-search-vs-training'],
  'salla-ai-visibility': ['product-page-for-ai', 'strongest-store-ai-visibility', 'ai-crawlers-search-vs-training'],
  'google-ai-mode-and-ai-overviews': ['generative-engine-optimization', 'ai-citations', 'ai-visibility-tools-compared'],
  'ai-visibility-tools-compared': ['track-chatgpt-traffic', 'google-ai-mode-and-ai-overviews', 'strongest-store-ai-visibility', 'ai-visibility-free-vs-monitoring'],
  'ai-citations': ['generative-engine-optimization', 'track-chatgpt-traffic', 'google-ai-mode-and-ai-overviews'],
  'generative-engine-optimization': ['ai-citations', 'google-ai-mode-and-ai-overviews', 'ai-visibility-tools-compared'],
  'product-page-for-ai': ['shopify-ai-visibility', 'salla-ai-visibility', 'agentic-commerce'],
  'chatgpt-business-hub': ['agentic-commerce', 'product-page-for-ai', 'ai-visibility-tools-compared'],
  'ai-shopping-agents': ['agentic-commerce', 'chatgpt-business-hub', 'product-page-for-ai'],
  'strongest-store-ai-visibility': ['product-page-for-ai', 'salla-ai-visibility', 'ai-citations', 'ai-visibility-free-vs-monitoring'],
  'track-chatgpt-traffic': ['ai-crawlers-search-vs-training', 'ai-citations', 'chatgpt-business-hub', 'ai-visibility-free-vs-monitoring'],
  'ai-visibility-free-vs-monitoring': ['ai-visibility-tools-compared', 'track-chatgpt-traffic', 'strongest-store-ai-visibility'],
};

/**
 * أدلّةٌ يقترحها الدليل في آخره: الدليلان الأقرب إلى الصفحة الأولى أوّلاً
 * (lib/site-links)، ثم أقرباؤه بالموضوع — فلا يبقى دليلٌ بلا روابط تصله.
 */
export function relatedGuides(slug: string): Guide[] {
  const slugs = new Set<string>([...FEATURED_GUIDES, ...(RELATED[slug] ?? [])]);
  slugs.delete(slug);
  return [...slugs].map(guideBySlug).filter((g): g is Guide => !!g);
}

/** روابط «ابدأ من هنا» بلغة الصفحة (components/FeaturedGuides). */
export function featuredGuideLinks(lang: 'ar' | 'en'): { href: string; title: string }[] {
  return FEATURED_GUIDES.map(guideBySlug)
    .filter((g): g is Guide => !!g)
    .map((g) => ({ href: guidePath(g.slug, lang), title: g[lang].title }));
}
