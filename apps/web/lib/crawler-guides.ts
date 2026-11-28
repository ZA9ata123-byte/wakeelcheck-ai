/**
 * صفحة لكلّ زاحف يبحث عنه أصحاب المواقع باسمه — «What is GPTBot?» وأخواتها.
 *
 * Search Console أظهرنا أوّل ما أظهرنا لأسئلةٍ عن زاحفٍ باسمه، فالعنوان هو
 * السؤال، والجواب في أوّل فقرة: بحثٌ أم تدريب، وماذا يعني منعه. كلّ ادّعاء
 * من توثيق الشركة المالكة للزاحف، والمصدر في آخر الصفحة — القاعدة 06.
 */

import type { Guide } from './guides';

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

const DATE = '2026-11-27';

const checkAr = (bot: string): readonly string[] => [
  'افتح yourstore.com/robots.txt بنطاق متجرك، كما هو منشور لا كما في إعداداتك.',
  `ابحث عن مجموعة باسم ${bot}؛ فإن لم توجد فالحكم لمجموعة User-agent: *.`,
  'إن كنت تستعمل Cloudflare، راجع خيارات حظر بوتات الذكاء الاصطناعي: قد تحظر زواحف البحث مع زواحف التدريب.',
];
const checkEn = (bot: string): readonly string[] => [
  'Open https://yourstore/robots.txt as it is published, not as it appears in your settings.',
  `Look for a group named ${bot}; if there is none, the User-agent: * group applies.`,
  'If you use Cloudflare, review its AI-bot blocking options: they can block search crawlers along with training crawlers.',
];
const TOOL_NOTE_AR = 'أو اكتب نطاق متجرك في فاحص الزواحف المجاني أسفل هذه الصفحة: يقرأ robots.txt المنشور بالمجموعات، ويقول لك أيّ زواحف البحث وأيّ زواحف التدريب مسموحة أو محظورة.';
const TOOL_NOTE_EN = 'Or type your store’s domain into the free crawler checker below: it reads your published robots.txt by groups and tells you which search and training crawlers are allowed or blocked.';

export const CRAWLER_GUIDES: readonly Guide[] = [
  {
    slug: 'what-is-gptbot',
    published: DATE,
    updated: DATE,
    cta: 'crawler-tool',
    sources: [OPENAI_BOTS],
    ar: {
      title: 'ما هو GPTBot؟ وهل منعه يُخفي متجرك من ChatGPT؟',
      description:
        'GPTBot زاحف OpenAI لجمع محتوى تدريب النماذج، لا لبحث ChatGPT. ماذا يعني منعه، وكيف تمنعه دون أن تختفي من إجابات البحث.',
      answer:
        'GPTBot هو الزاحف الذي تجمع به OpenAI محتوى قد يُستعمل في تدريب نماذجها. ليس زاحف البحث: ظهورك في بحث ChatGPT يقرّره OAI-SearchBot. فمنعُ GPTBot يمنع استعمال محتواك في التدريب، ولا يُخفيك من إجابات بحث ChatGPT ما دام OAI-SearchBot مسموحاً.',
      blocks: [
        { kind: 'h2', text: 'ماذا يفعل GPTBot' },
        {
          kind: 'p',
          text: 'حسب توثيق OpenAI، يزحف GPTBot على محتوى قد يُستعمل في تدريب نماذجها التوليدية، ومنعه في robots.txt يعني أنك لا تريد استعمال محتواك في ذلك. وهو منفصل عن OAI-SearchBot الذي يقرأ المواقع لبحث ChatGPT، وعن ChatGPT-User الذي يفتح صفحة بطلب مستخدم.',
        },
        { kind: 'h2', text: 'كيف تمنع التدريب وتبقى ظاهراً في البحث' },
        { kind: 'code', text: 'User-agent: GPTBot\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /' },
        {
          kind: 'p',
          text: 'السماح لـGPTBot قرارك: لا يضرّ ظهورك، ومنعه لا يُخفيك. الخطأ الوحيد الخطير هو منع OAI-SearchBot ظنّاً أنه GPTBot، أو منع الاثنين معاً بقاعدة User-agent: * تحظر الكلّ.',
        },
        { kind: 'h2', text: 'كيف تتأكّد من إعداد متجرك' },
        { kind: 'ol', items: checkAr('GPTBot') },
        { kind: 'note', text: TOOL_NOTE_AR },
      ],
    },
    en: {
      title: 'What is GPTBot? And does blocking it hide your store from ChatGPT?',
      description:
        'GPTBot is OpenAI’s crawler for collecting model-training content, not for ChatGPT search. What blocking it means, and how to block it without disappearing from search answers.',
      answer:
        'GPTBot is the crawler OpenAI uses to collect content that may be used to train its models. It is not the search crawler: whether you appear in ChatGPT search is decided by OAI-SearchBot. Blocking GPTBot stops your content being used for training, and does not hide you from ChatGPT search answers as long as OAI-SearchBot is allowed.',
      blocks: [
        { kind: 'h2', text: 'What GPTBot does' },
        {
          kind: 'p',
          text: 'According to OpenAI’s documentation, GPTBot crawls content that may be used to train its generative models, and disallowing it in robots.txt signals that you do not want your content used that way. It is separate from OAI-SearchBot, which reads sites for ChatGPT search, and from ChatGPT-User, which opens a page at a user’s request.',
        },
        { kind: 'h2', text: 'How to opt out of training and stay visible in search' },
        { kind: 'code', text: 'User-agent: GPTBot\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /' },
        {
          kind: 'p',
          text: 'Allowing GPTBot is your call: it does not hurt visibility, and blocking it does not hide you. The one serious mistake is blocking OAI-SearchBot thinking it is GPTBot, or blocking both with a User-agent: * rule that disallows everything.',
        },
        { kind: 'h2', text: 'How to check your store’s setup' },
        { kind: 'ol', items: checkEn('GPTBot') },
        { kind: 'note', text: TOOL_NOTE_EN },
      ],
    },
  },
  {
    slug: 'what-is-claudebot',
    published: DATE,
    updated: DATE,
    cta: 'crawler-tool',
    sources: [ANTHROPIC_BOTS],
    ar: {
      title: 'ما هو ClaudeBot؟ وما الفرق بينه وبين Claude-SearchBot وClaude-User',
      description:
        'لدى Anthropic ثلاثة زواحف: ClaudeBot للتدريب، وClaude-SearchBot للبحث، وClaude-User لطلبات المستخدمين. أيّها تمنع، وأيّها تتركه ليظهر متجرك في Claude.',
      answer:
        'ClaudeBot هو زاحف Anthropic لجمع بيانات الويب التي قد تُستعمل في تدريب نماذج Claude. أمّا البحث فله زاحف آخر: Claude-SearchBot، ومنعه قد يقلّل ظهورك في نتائج بحث Claude. ولطلبات المستخدمين زاحف ثالث: Claude-User. فإن أردت منع التدريب والبقاء ظاهراً، فامنع ClaudeBot واترك Claude-SearchBot مسموحاً.',
      blocks: [
        { kind: 'h2', text: 'ثلاثة زواحف لثلاثة أغراض' },
        {
          kind: 'ul',
          items: [
            'ClaudeBot — جمع بيانات قد تُستعمل في تدريب النماذج.',
            'Claude-SearchBot — يقرأ المواقع لتحسين نتائج البحث في Claude. منعه قد يقلّل ظهورك فيها.',
            'Claude-User — يفتح صفحة حين يطلب مستخدمٌ من Claude ذلك.',
          ],
        },
        { kind: 'h2', text: 'إعداد يمنع التدريب ويُبقيك في البحث' },
        { kind: 'code', text: 'User-agent: ClaudeBot\nDisallow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: Claude-User\nAllow: /' },
        {
          kind: 'p',
          text: 'وتوثيق Anthropic يقول إن زواحفها تحترم robots.txt، فقاعدةٌ لـUser-agent: * تحظر الكلّ تشمل الثلاثة معاً — وهذا أكثر ما يُخفي المتاجر دون قصد.',
        },
        { kind: 'h2', text: 'كيف تتأكّد من إعداد متجرك' },
        { kind: 'ol', items: checkAr('ClaudeBot أو Claude-SearchBot') },
        { kind: 'note', text: TOOL_NOTE_AR },
      ],
    },
    en: {
      title: 'What is ClaudeBot? And how it differs from Claude-SearchBot and Claude-User',
      description:
        'Anthropic runs three crawlers: ClaudeBot for training, Claude-SearchBot for search, and Claude-User for user requests. Which to block, and which to keep so your store appears in Claude.',
      answer:
        'ClaudeBot is Anthropic’s crawler for collecting web data that may be used to train Claude models. Search has its own crawler, Claude-SearchBot, and blocking it may reduce your visibility in Claude’s search results. User requests have a third one, Claude-User. To opt out of training and stay visible, block ClaudeBot and keep Claude-SearchBot allowed.',
      blocks: [
        { kind: 'h2', text: 'Three crawlers, three purposes' },
        {
          kind: 'ul',
          items: [
            'ClaudeBot — collects data that may be used for model training.',
            'Claude-SearchBot — reads sites to improve search results in Claude. Blocking it may reduce your visibility there.',
            'Claude-User — opens a page when a user asks Claude to.',
          ],
        },
        { kind: 'h2', text: 'A setup that blocks training and keeps you in search' },
        { kind: 'code', text: 'User-agent: ClaudeBot\nDisallow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: Claude-User\nAllow: /' },
        {
          kind: 'p',
          text: 'Anthropic’s documentation says its crawlers respect robots.txt, so a User-agent: * rule that disallows everything covers all three at once — the most common way stores hide themselves by accident.',
        },
        { kind: 'h2', text: 'How to check your store’s setup' },
        { kind: 'ol', items: checkEn('ClaudeBot or Claude-SearchBot') },
        { kind: 'note', text: TOOL_NOTE_EN },
      ],
    },
  },
  {
    slug: 'what-is-perplexitybot',
    published: DATE,
    updated: DATE,
    cta: 'crawler-tool',
    sources: [PERPLEXITY_BOTS],
    ar: {
      title: 'ما هو PerplexityBot؟ زاحف بحث Perplexity، وهل تسمح له',
      description:
        'PerplexityBot يقرأ المواقع ليعرضها ويربط بها في نتائج بحث Perplexity، ولا يُستعمل لتدريب النماذج حسب Perplexity. كيف تسمح له وكيف تتأكّد.',
      answer:
        'PerplexityBot هو زاحف البحث عند Perplexity: يقرأ المواقع ليعرضها ويربط بها في نتائج بحثه. وتقول Perplexity إنه لا يُستعمل لتدريب نماذج الذكاء الاصطناعي. فمنعه يعني غالباً ألّا يظهر متجرك ولا يُربط في إجابات Perplexity — ولا مكسب لك في المقابل.',
      blocks: [
        { kind: 'h2', text: 'ماذا يفعل PerplexityBot' },
        {
          kind: 'p',
          text: 'حسب توثيق Perplexity، صُمّم PerplexityBot لعرض المواقع والربط بها في نتائج البحث، لا لجمع محتوى تدريب النماذج. ولها زاحف آخر، Perplexity-User، يفتح الصفحات حين يطرح المستخدم سؤالاً.',
        },
        { kind: 'h2', text: 'كيف تسمح له' },
        { kind: 'code', text: 'User-agent: PerplexityBot\nAllow: /' },
        {
          kind: 'p',
          text: 'ولأنه زاحف بحث لا تدريب، فمنعه لا يحمي محتواك من التدريب؛ يُخفيك فقط من إجابات Perplexity.',
        },
        { kind: 'h2', text: 'كيف تتأكّد من إعداد متجرك' },
        { kind: 'ol', items: checkAr('PerplexityBot') },
        { kind: 'note', text: TOOL_NOTE_AR },
      ],
    },
    en: {
      title: 'What is PerplexityBot? Perplexity’s search crawler, and whether to allow it',
      description:
        'PerplexityBot reads websites to surface and link them in Perplexity search results, and according to Perplexity is not used for model training. How to allow it and how to check.',
      answer:
        'PerplexityBot is Perplexity’s search crawler: it reads websites to surface and link them in its search results. Perplexity says it is not used to train AI models. Blocking it most likely means your store is not shown or linked in Perplexity answers — with nothing gained in return.',
      blocks: [
        { kind: 'h2', text: 'What PerplexityBot does' },
        {
          kind: 'p',
          text: 'According to Perplexity’s documentation, PerplexityBot is designed to surface and link websites in search results, not to collect content for training models. A separate agent, Perplexity-User, fetches pages when a user asks a question.',
        },
        { kind: 'h2', text: 'How to allow it' },
        { kind: 'code', text: 'User-agent: PerplexityBot\nAllow: /' },
        {
          kind: 'p',
          text: 'Because it is a search crawler, not a training one, blocking it does not protect your content from training; it only hides you from Perplexity’s answers.',
        },
        { kind: 'h2', text: 'How to check your store’s setup' },
        { kind: 'ol', items: checkEn('PerplexityBot') },
        { kind: 'note', text: TOOL_NOTE_EN },
      ],
    },
  },
  {
    slug: 'what-is-google-extended',
    published: DATE,
    updated: DATE,
    cta: 'crawler-tool',
    sources: [GOOGLE_CRAWLERS],
    ar: {
      title: 'ما هو Google-Extended؟ وهل منعه يُخفيك من بحث Google',
      description:
        'Google-Extended ليس زاحفاً منفصلاً بل رمزٌ في robots.txt يتحكّم في استعمال محتواك لنماذج Gemini. ولا يؤثّر في ظهورك ولا ترتيبك في بحث Google.',
      answer:
        'Google-Extended رمزٌ تكتبه في robots.txt لتقرّر هل يُستعمل محتواك في تدريب نماذج Gemini وفي تأسيس إجاباتها. وحسب Google، لا يؤثّر في ظهور موقعك في بحث Google ولا في ترتيبه. فمنعه قرارٌ عن التدريب، لا عن البحث؛ وظهورك في Google وإجاباته الذكية يقرّره Googlebot.',
      blocks: [
        { kind: 'h2', text: 'ما الذي يتحكّم فيه' },
        {
          kind: 'p',
          text: 'حسب توثيق Google، Google-Extended رمز منتج مستقلّ (product token) لا زاحف له اسمٌ خاص في الطلبات: الزحف نفسه يتمّ بزواحف Google المعتادة، والرمز يقول لـGoogle هل يُستعمل ما زُحف لنماذج Gemini.',
        },
        { kind: 'h2', text: 'كيف تمنع استعمال محتواك لـGemini' },
        { kind: 'code', text: 'User-agent: Google-Extended\nDisallow: /' },
        {
          kind: 'p',
          text: 'لا تمنع Googlebot بدلاً منه: Googlebot هو ما يُظهرك في بحث Google وفي إجاباته الذكية، ومنعه يُخفيك منها كلّها.',
        },
        { kind: 'h2', text: 'كيف تتأكّد من إعداد متجرك' },
        { kind: 'ol', items: checkAr('Google-Extended أو Googlebot') },
        { kind: 'note', text: TOOL_NOTE_AR },
      ],
    },
    en: {
      title: 'What is Google-Extended? And does blocking it hide you from Google Search?',
      description:
        'Google-Extended is not a separate crawler but a robots.txt token that controls whether your content is used for Gemini models. It does not affect your inclusion or ranking in Google Search.',
      answer:
        'Google-Extended is a token you write in robots.txt to decide whether your content is used to train Gemini models and to ground their answers. According to Google, it does not affect your site’s inclusion or ranking in Google Search. Blocking it is a training decision, not a search one; your visibility in Google and its AI answers is decided by Googlebot.',
      blocks: [
        { kind: 'h2', text: 'What it controls' },
        {
          kind: 'p',
          text: 'According to Google’s documentation, Google-Extended is a standalone product token with no user agent of its own in requests: crawling is done by Google’s usual crawlers, and the token tells Google whether what was crawled may be used for Gemini models.',
        },
        { kind: 'h2', text: 'How to opt out of Gemini use' },
        { kind: 'code', text: 'User-agent: Google-Extended\nDisallow: /' },
        {
          kind: 'p',
          text: 'Do not block Googlebot instead: Googlebot is what shows you in Google Search and its AI answers, and blocking it hides you from all of them.',
        },
        { kind: 'h2', text: 'How to check your store’s setup' },
        { kind: 'ol', items: checkEn('Google-Extended or Googlebot') },
        { kind: 'note', text: TOOL_NOTE_EN },
      ],
    },
  },
  {
    slug: 'what-is-chatgpt-user',
    published: '2026-11-28',
    updated: '2026-11-28',
    cta: 'crawler-tool',
    sources: [OPENAI_BOTS],
    ar: {
      title: 'ما هو ChatGPT-User؟ ولماذا يزور متجرك وكيف يختلف عن OAI-SearchBot',
      description:
        'ChatGPT-User ليس زاحفاً آلياً: يفتح صفحة حين يطلبها مستخدمٌ في محادثة. ما الفرق بينه وبين OAI-SearchBot وGPTBot، وماذا يعني ظهوره في سجلّات متجرك.',
      answer:
        'ChatGPT-User هو الوكيل الذي يفتح به ChatGPT صفحةً بعينها حين يطلب منه مستخدمٌ ذلك أثناء المحادثة، أو حين يعمل GPT مخصّص لحسابه. ليس زاحف بحث يجمع الصفحات آلياً (ذاك OAI-SearchBot)، ولا زاحف تدريب (ذاك GPTBot). فظهوره في سجلّات متجرك يعني غالباً أن شخصاً سأل ChatGPT عنك أو عن منتجك.',
      blocks: [
        { kind: 'h2', text: 'ثلاثة وكلاء عند OpenAI' },
        {
          kind: 'ul',
          items: [
            'OAI-SearchBot — يقرأ المواقع آلياً لتظهر في بحث ChatGPT.',
            'GPTBot — يجمع محتوى قد يُستعمل في تدريب النماذج.',
            'ChatGPT-User — يفتح صفحة واحدة بطلب مستخدم، لحظة طلبها.',
          ],
        },
        { kind: 'h2', text: 'هل يحترم robots.txt؟' },
        {
          kind: 'p',
          text: 'يذكر توثيق OpenAI أن زيارات ChatGPT-User يبدؤها مستخدم، ولذلك قد لا تنطبق عليها قواعد robots.txt. وليس هو ما يقرّر ظهورك في بحث ChatGPT؛ ذاك OAI-SearchBot. فإن أردت الظهور، فالأهمّ ألّا يُحظر OAI-SearchBot.',
        },
        { kind: 'h2', text: 'ماذا يعني لمتجرك' },
        {
          kind: 'p',
          text: 'حين يسأل زبونٌ ChatGPT «قارن لي هذا المنتج» أو «افتح هذه الصفحة»، يفتحها ChatGPT-User ويقرأ ما فيها في تلك اللحظة. فصفحةٌ تُقرأ بلا JavaScript، وسعرٌ وتوفّرٌ واضحان في HTML وفي بيانات Product المنظّمة، تجعل ما يقوله ChatGPT عنك صحيحاً.',
        },
        { kind: 'h2', text: 'كيف تتأكّد من إعداد متجرك' },
        { kind: 'ol', items: checkAr('OAI-SearchBot أو ChatGPT-User') },
        { kind: 'note', text: TOOL_NOTE_AR },
      ],
    },
    en: {
      title: 'What is ChatGPT-User? Why it visits your store, and how it differs from OAI-SearchBot',
      description:
        'ChatGPT-User is not an automatic crawler: it opens a page when a user asks for it in a conversation. How it differs from OAI-SearchBot and GPTBot, and what it means when it shows up in your logs.',
      answer:
        'ChatGPT-User is the agent ChatGPT uses to open a specific page when a user asks it to during a conversation, or when a custom GPT acts for them. It is not a search crawler that collects pages automatically (that is OAI-SearchBot), nor a training crawler (that is GPTBot). Seeing it in your store’s logs usually means someone asked ChatGPT about you or your product.',
      blocks: [
        { kind: 'h2', text: 'Three agents at OpenAI' },
        {
          kind: 'ul',
          items: [
            'OAI-SearchBot — reads sites automatically so they can appear in ChatGPT search.',
            'GPTBot — collects content that may be used to train models.',
            'ChatGPT-User — opens one page at a user’s request, at the moment they ask.',
          ],
        },
        { kind: 'h2', text: 'Does it follow robots.txt?' },
        {
          kind: 'p',
          text: 'OpenAI’s documentation notes that ChatGPT-User visits are initiated by a user, so robots.txt rules may not apply to them. It is also not what decides whether you appear in ChatGPT search — OAI-SearchBot is. If you want to appear, what matters most is that OAI-SearchBot is not blocked.',
        },
        { kind: 'h2', text: 'What it means for your store' },
        {
          kind: 'p',
          text: 'When a shopper asks ChatGPT to “compare this product” or “open this page”, ChatGPT-User fetches it and reads what is there right then. A page that reads without JavaScript, with price and availability clear in the HTML and in Product structured data, makes what ChatGPT says about you accurate.',
        },
        { kind: 'h2', text: 'How to check your store’s setup' },
        { kind: 'ol', items: checkEn('OAI-SearchBot or ChatGPT-User') },
        { kind: 'note', text: TOOL_NOTE_EN },
      ],
    },
  },
];
