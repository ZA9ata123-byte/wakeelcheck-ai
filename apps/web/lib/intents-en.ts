/**
 * صفحات النيّة بالإنجليزية (25 ديسمبر 2026): Google AI Mode ذكرنا في 6 من 14
 * سؤالاً بالعربية و0 من 6 بالإنجليزية. كلّ صفحة سؤالٌ واحد، وجوابه في أوّل فقرة.
 *
 * القواعد نفسها: لا رقم عن أداةٍ أخرى إلا من موقعها هي وبتاريخه (القاعدة 6)،
 * ونقول أين نقصر، وSemrush مكمَّلٌ لا منافس.
 */

import type { IntentPage } from './intents';

const PEEC_PRICING = { label: 'Peec AI — Pricing', url: 'https://peec.ai/pricing' };
const OTTERLY_PRICING = { label: 'OtterlyAI — Pricing', url: 'https://otterly.ai/pricing' };
const OTTERLY_NEW_PRICING = { label: 'OtterlyAI — New pricing: same price, more prompts, your engines (Nov 2026)', url: 'https://otterly.ai/blog/new-pricing-choose-your-ai-search-engines/' };
const OTTERLY_CHANGELOG = { label: 'OtterlyAI — Changelog (Nov 10, 2026)', url: 'https://help.otterly.ai/changelog' };
const SEMRUSH_KB = { label: 'Semrush Knowledge Base — AI Visibility Toolkit', url: 'https://www.semrush.com/kb/1493-ai-visibility-toolkit' };
const SEMRUSH_PRICING = { label: 'Semrush — AI Visibility Toolkit pricing', url: 'https://www.semrush.com/pricing/ai/' };
const SEMRUSH_PROMPTS = { label: 'Semrush Knowledge Base — Prompt Tracking', url: 'https://www.semrush.com/kb/1503-prompt-tracking' };
const OPENAI_BOTS = { label: 'OpenAI — Overview of OpenAI crawlers', url: 'https://developers.openai.com/api/docs/bots' };

const DATES = { published: '2026-12-25', updated: '2026-12-25' } as const;

const NO_GUARANTEE = {
  q: 'Can AITCHEK guarantee that ChatGPT will recommend me?',
  a: 'No. Nobody controls what ChatGPT or Google answers. We show where you stand today, what stops the crawlers from understanding your site, and the fix, then ask the same questions again every 3 days so you can see whether it helped.',
} as const;

const WORLDWIDE = {
  q: 'Does AITCHEK work outside the Gulf and for sites that are not stores?',
  a: 'Yes. It works for any website, online store, service or app, in any country. It detects what you offer and where you operate, asks in your customers’ language, and reports in English or Arabic.',
} as const;

const OUR_PRICE = 'AITCHEK: free first scan with no signup. Monitoring is $39 a month or $390 a year for one website, with a 14-day trial for $1.';
const PRICES_CHANGE = 'Prices change: check each tool’s own page before you buy. The links are in the sources below.';

export const INTENTS_EN: readonly IntentPage[] = [
  {
    slug: 'peec-ai-alternative',
    lang: 'en',
    path: '/en/alternatives/peec-ai',
    other: null,
    ...DATES,
    title: 'Peec AI alternative for a single website or store — AITCHEK',
    description:
      'Looking for a Peec AI alternative for one website? See the exact ChatGPT and Google AI Mode answer, who was named instead of you, and what to fix. Free first scan.',
    h1: 'A Peec AI alternative for a single website or store',
    lead: 'If you run one website, store or service and want to know whether ChatGPT and Google AI Mode recommend it, AITCHEK is a simpler Peec AI alternative: it shows the exact answer, names who was recommended instead of you, checks your own pages for what blocks AI crawlers, and gives you the fix. The first scan is free and monitoring is $39 a month. If you are a marketing team tracking 50 prompts or more every day, Peec AI is the better fit, from $95 a month.',
    sections: [
      {
        h2: 'What you get with AITCHEK instead',
        items: [
          'The evidence, not only a score: the full ChatGPT and Google AI Mode answer, word for word, with its date and the sources it relied on.',
          'The names: who was recommended instead of you, exactly as the answer wrote them.',
          'A check of your own site: robots.txt, sitemap, structured data, and whether the price in your data matches the page.',
          'The fix, ready to paste, starting with the heaviest problem.',
          'An email after every measurement with what changed since the last one.',
        ],
      },
      {
        h2: 'When Peec AI is the better choice',
        items: [
          'You track dozens or hundreds of prompts. We track two questions per website; Peec AI starts at 50 prompts.',
          'You need daily tracking. We measure every 3 days.',
          'You run several brands or clients in one place. We do not offer agency dashboards or an API yet.',
          'You need engines we do not measure, such as Perplexity, Gemini or Claude.',
        ],
      },
      {
        h2: 'Peec AI pricing and AITCHEK pricing',
        items: [
          'Peec AI Starter: $95 a month for 50 prompts on 3 models of your choice, tracked daily.',
          'Peec AI Pro: $245 a month for 150 prompts. Advanced: $495 a month for 350 prompts.',
          OUR_PRICE,
          'Peec AI prices are as published on its pricing page, December 2026. Check it before you buy: prices change.',
        ],
      },
    ],
    faq: [
      {
        q: 'What is the cheapest way to check my visibility in ChatGPT?',
        a: 'Start with a free scan. AITCHEK asks ChatGPT and Google AI Mode two questions your customers would ask, and shows the answers in full with no signup. Pay for monitoring only when you start fixing things and want to see whether it worked.',
      },
      {
        q: 'How is AITCHEK different from Peec AI?',
        a: 'Peec AI is built for marketing teams that follow many prompts across several models. AITCHEK is built for the owner of one website: fewer questions, the full answer as evidence, a technical check of the site itself, and the fix.',
      },
      WORLDWIDE,
      NO_GUARANTEE,
    ],
    related: [
      { href: '/en/alternatives/otterly', text: 'An Otterly alternative that also checks your site' },
      { href: '/en/alternatives/peec-ai-otterly', text: 'Peec AI vs Otterly: which one fits you' },
      { href: '/en/guides/ai-visibility-tools-compared', text: 'GEO tools compared: Profound, Peec AI, Otterly and AITCHEK' },
      { href: '/en/guides/ai-shopping-agents', text: 'What AI shopping agents are, and how to get your store ready' },
    ],
    sources: [PEEC_PRICING, OPENAI_BOTS],
  },
  {
    slug: 'otterly-alternative',
    lang: 'en',
    path: '/en/alternatives/otterly',
    other: null,
    ...DATES,
    title: 'Otterly alternative that shows the answer and the fix — AITCHEK',
    description:
      'An Otterly.AI alternative for site owners: the full ChatGPT and Google AI Mode answer, who was named instead of you, a check of your site and the fix. Free scan.',
    h1: 'An Otterly alternative that shows you the answer and the fix',
    lead: 'Otterly.AI is a good low-cost prompt tracker: $29 a month covers 16 prompts on four engines. AITCHEK is an Otterly alternative for a different need. It asks fewer questions, two per website, and goes further on each: the full ChatGPT and Google AI Mode answer, who was named instead of you, a technical check of your own pages, and the fix ready to paste. The first scan is free, and monitoring is $39 a month.',
    sections: [
      {
        h2: 'Why a site owner might choose AITCHEK',
        items: [
          'You start with a real result: a free scan with no signup and no card.',
          'You do not have to write prompts. We read your site and build the questions your customers would ask, in their language.',
          'You see why, not only where: which crawlers your robots.txt blocks, what your structured data is missing, and what to fix first.',
          'You can hand the fix to a developer as it is.',
        ],
      },
      {
        h2: 'When Otterly is the better choice',
        items: [
          'You want more prompts for less money. For prompt volume, Otterly’s $29 plan beats ours.',
          'You want more engines: Otterly includes seven, among them Gemini, Perplexity and Claude. We measure ChatGPT, Google AI Mode and, in monitoring, Google AI Overviews.',
          'You already know which prompts matter to you and want to choose every one of them.',
        ],
      },
      {
        h2: 'Otterly pricing after the November 2026 change',
        items: [
          'Lite is $29 a month, Standard $189 and Premium $489. The prices did not change on November 10, 2026; what they include did.',
          'Every plan now includes all of Otterly’s engines, Google AI Mode among them. Older reviews still call it a paid add-on.',
          'Plans now work on credits: one prompt checked once on one engine is one credit, and Claude counts as three. Lite has 2,000 credits a month.',
          OUR_PRICE,
          PRICES_CHANGE,
        ],
      },
    ],
    faq: [
      {
        q: 'Is AITCHEK cheaper than Otterly?',
        a: 'The first scan is free. For monthly tracking, no: Otterly Lite is $29 and AITCHEK is $39. The difference is what you get: Otterly tracks more prompts, and AITCHEK checks your site and gives you the fix.',
      },
      {
        q: 'Does Otterly track Google AI Mode?',
        a: 'Yes. According to Otterly’s changelog of November 10, 2026, every plan includes all its engines, Google AI Mode among them. AITCHEK includes Google AI Mode in the free scan as well.',
      },
      WORLDWIDE,
      NO_GUARANTEE,
    ],
    related: [
      { href: '/en/alternatives/peec-ai', text: 'A Peec AI alternative for a single website' },
      { href: '/en/alternatives/peec-ai-otterly', text: 'Peec AI vs Otterly: which one fits you' },
      { href: '/en/guides/ai-visibility-free-vs-monitoring', text: 'Free scan or monitoring: when each is enough' },
      { href: '/en/guides/ai-shopping-agents', text: 'What AI shopping agents are, and how to get your store ready' },
    ],
    sources: [OTTERLY_PRICING, OTTERLY_NEW_PRICING, OTTERLY_CHANGELOG, OPENAI_BOTS],
  },
  {
    slug: 'peec-vs-otterly',
    lang: 'en',
    path: '/en/alternatives/peec-ai-otterly',
    other: '/alternatives/peec-ai-otterly',
    ...DATES,
    title: 'Peec AI vs Otterly (2026): prices, prompts, and who each fits',
    description:
      'Peec AI vs Otterly in December 2026: price, prompts and engines side by side, who each one fits, and a third option when you only have one website to look after.',
    h1: 'Peec AI vs Otterly: which one fits you, and when neither does',
    lead: 'Choose Otterly if budget comes first: from $29 a month for 16 prompts on four engines, with all its engines in every plan. Choose Peec AI if you are a marketing team that wants daily tracking and unlimited users: from $95 a month for 50 prompts on three models. If you have one website and want to know why AI does not name you and what to fix, AITCHEK does that: a free first scan, then $39 a month.',
    sections: [
      {
        h2: 'Price and prompts, side by side',
        items: [
          'Entry plan: Otterly Lite is $29 a month for 16 prompts on four engines. Peec AI Starter is $95 a month for 50 prompts on three models.',
          'Middle plan: Otterly Standard is $189 a month for 120 prompts on four engines. Peec AI Pro is $245 a month for 150 prompts on three models.',
          'Top self-serve plan: Otterly Premium is $489 a month for 400 prompts on four engines. Peec AI Advanced is $495 a month for 350 prompts on three models.',
          OUR_PRICE,
          PRICES_CHANGE,
        ],
      },
      {
        h2: 'Who each tool fits',
        items: [
          'Otterly: a freelancer or small team that knows its prompts and wants many engines at a low price.',
          'Peec AI: an in-house team or an agency that reports on share of voice every day.',
          'AITCHEK: the owner of one website, store or service, anywhere, who wants the exact answer and the fix rather than a dashboard.',
        ],
      },
      {
        h2: 'Where AITCHEK falls short of both',
        items: [
          'We track two questions per website, far fewer than either tool.',
          'We measure every 3 days, not daily.',
          'We cover ChatGPT, Google AI Mode and Google AI Overviews. We do not measure Perplexity, Gemini or Claude today.',
          'We do not offer agency dashboards or an API yet.',
        ],
      },
    ],
    faq: [
      {
        q: 'Is Peec AI or Otterly cheaper?',
        a: 'Otterly has the lower entry price: $29 a month against $95 for Peec AI, as published by each tool in December 2026. Peec AI’s first plan includes more prompts, 50 against 16, so compare the cost for the number of prompts and engines you need.',
      },
      {
        q: 'Do Peec AI and Otterly tell you what to fix?',
        a: 'Both offer recommendations next to their tracking; see each site for what is included in your plan. AITCHEK starts from the other end: it checks your own pages, says what stops AI crawlers from reading them, and gives you the fix.',
      },
      WORLDWIDE,
      NO_GUARANTEE,
    ],
    related: [
      { href: '/en/alternatives/peec-ai', text: 'A Peec AI alternative for a single website' },
      { href: '/en/alternatives/otterly', text: 'An Otterly alternative that also checks your site' },
      { href: '/en/guides/ai-visibility-tools-compared', text: 'GEO tools compared, with Profound' },
      { href: '/en/semrush-ai-visibility', text: 'Does Semrush track AI visibility?' },
    ],
    sources: [PEEC_PRICING, OTTERLY_PRICING, OTTERLY_NEW_PRICING, OTTERLY_CHANGELOG],
  },
  {
    slug: 'semrush-ai-visibility',
    lang: 'en',
    path: '/en/semrush-ai-visibility',
    other: '/semrush-ai-visibility',
    ...DATES,
    title: 'Does Semrush track AI visibility? What it covers and what to add',
    description:
      'Yes: Semrush’s AI Visibility Toolkit tracks prompts in ChatGPT and Google AI Mode. What it costs, what it covers, and what AITCHEK adds next to it for one site.',
    h1: 'Does Semrush track your visibility in ChatGPT and Google AI Mode?',
    lead: 'Yes. Semrush’s AI Visibility Toolkit tracks 25 prompts across ChatGPT, Google AI Mode and Gemini, and audits your site for AI search, for $99 a month per domain billed annually, as published in December 2026. If you already use Semrush for rankings and keywords, keep it. AITCHEK complements it when you want to read the exact answer your customer gets, see who was named instead of you, and receive the fix for your own pages, with a free first scan and monitoring at $39 a month.',
    sections: [
      {
        h2: 'What the Semrush AI Visibility Toolkit covers',
        items: [
          'Prompt Tracking: 25 prompts on the standalone toolkit, updated daily, on ChatGPT, Google AI Mode and Gemini. Fifty more prompts cost $60 a month.',
          'A site audit that looks for technical problems that can keep AI crawlers out.',
          'Reports that compare your brand with others, next to the keyword, ranking and backlink data Semrush is known for.',
        ],
      },
      {
        h2: 'What AITCHEK adds next to Semrush',
        items: [
          'Questions written for you: we read your site and ask what your customers would ask, in their language and from their country.',
          'The answer as evidence: word for word, with its date and sources, so you can read it rather than trust a score.',
          'The names recommended instead of you, exactly as they appear in the answer.',
          'A fix ready to paste for your robots.txt, sitemap or product data, starting with the heaviest problem.',
          'A free first scan with no signup, for any website, store or service, anywhere.',
        ],
      },
      {
        h2: 'When Semrush alone is enough',
        items: [
          'You manage a large site or many brands and want Google rankings and AI visibility in one place.',
          'You need more than two tracked questions, or daily updates.',
          'Your team already works in Semrush and has someone to turn its reports into fixes.',
        ],
      },
    ],
    faq: [
      {
        q: 'Does AITCHEK replace Semrush?',
        a: 'No, it complements it. Semrush measures your Google rankings, keywords and backlinks, and tracks prompts in AI search. AITCHEK focuses on one website: the exact answer, who was named instead of you, a check of your pages, and the fix.',
      },
      {
        q: 'How much does Semrush’s AI Visibility Toolkit cost?',
        a: 'Semrush lists it at $99 a month per domain, billed annually, with 25 tracked prompts, as of December 2026. Semrush also sells bundles that combine SEO and AI search. Check its pricing page before you buy.',
      },
      {
        q: 'What about Ahrefs?',
        a: 'The same idea applies: Ahrefs shows your rankings and backlinks in Google, and AITCHEK shows what ChatGPT and Google AI Mode tell your customer about you.',
      },
      WORLDWIDE,
      NO_GUARANTEE,
    ],
    related: [
      { href: '/en/alternatives/peec-ai-otterly', text: 'Peec AI vs Otterly: which one fits you' },
      { href: '/en/guides/ai-visibility-tools-compared', text: 'GEO tools compared: Profound, Peec AI, Otterly and AITCHEK' },
      { href: '/en/guides/track-chatgpt-traffic', text: 'How to tell if ChatGPT sends you visitors' },
      { href: '/en/guides/ai-shopping-agents', text: 'What AI shopping agents are, and how to get your store ready' },
    ],
    sources: [SEMRUSH_KB, SEMRUSH_PRICING, SEMRUSH_PROMPTS, OPENAI_BOTS],
  },
];

export const intentEnBySlug = (slug: string): IntentPage => {
  const page = INTENTS_EN.find((p) => p.slug === slug);
  if (!page) throw new Error(`unknown English intent page: ${slug}`);
  return page;
};
