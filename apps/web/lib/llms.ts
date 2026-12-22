/**
 * /llms.txt — ملخّص الموقع بصيغة llmstxt.org: عنوان، وملخّص، وروابط مطلقة.
 *
 * مقترحٌ لا معيار: لم تُعلن محرّكات البحث الكبرى أنها تعتمده. نضعه لأنه رخيص
 * ولا يضرّ، ولأنّا نبني أداةً تفحصه — فأوّل موقعٍ يجتازها موقعنا. يُبنى من
 * القوائم نفسها التي تبني الخريطة، فلا يتأخّر عنها.
 */

import { GUIDES, guidePath } from './guides';
import { SITE } from './seo';
import { LANDINGS } from './landings';
import { INTENTS } from './intents';

export function llmsTxt(): string {
  const guides = GUIDES.map((g) => `- [${g.en.title}](${SITE}${guidePath(g.slug, 'en')}): ${g.en.description}`);
  return [
    '# AITCHEK',
    '',
    '> AITCHEK (Arabic name: وكيل تشيك) shows online stores the verbatim answer AI assistants give their',
    '> customers — which stores ChatGPT and Google AI Mode name, whether the store is among them, the sources',
    '> the answer relied on, the measured technical cause, and a ready-to-paste fix. Arabic and English.',
    '',
    'AITCHEK complements SEO tools such as Semrush and Ahrefs rather than replacing them: they measure where a',
    'site ranks in Google; AITCHEK shows what ChatGPT and Google AI Mode tell the store’s customers in the Gulf,',
    'who they recommend instead, and how to fix it.',
    '',
    '## What it measures',
    '',
    '- ChatGPT — via the OpenAI API with web search on.',
    '- Google AI Mode and Google AI Overviews — via SerpApi, from the store’s country.',
    '- Questions are written the way shoppers ask, in the store’s language and country.',
    '',
    '## What it does not measure',
    '',
    '- Perplexity: not measured today.',
    '- Gemini inside Chrome, Apple Intelligence, and per-user personalised answers. These surfaces have no',
    '  public interface; we say so rather than estimate them.',
    '',
    '## Pricing',
    '',
    '- Free scan: two buying questions on ChatGPT and Google AI Mode, full report, no signup.',
    '- Monitoring, the same two questions every 3 days: $39/month or $390/year. Starts with a 14-day trial for $1 (monthly) or $10 (yearly).',
    '',
    '## Principles',
    '',
    '- The answer is shown verbatim: no cleaning, trimming or rewording.',
    '- No number without a source. No guarantee of appearing in any answer.',
    '',
    '## Product',
    '',
    `- [AITCHEK — AI visibility scan](${SITE}/en): free scan of a store in ChatGPT and Google AI Mode`,
    `- [Free tools](${SITE}/en/tools): all of AITCHEK’s free tools on one page`,
    `- [AI crawler checker](${SITE}/en/tools/ai-crawlers): free tool that reads a site’s robots.txt and lists which AI search and training crawlers are allowed`,
    `- [llms.txt checker and generator](${SITE}/en/tools/llms-txt): free tool that checks a site’s llms.txt against the llmstxt.org format and generates one`,
    `- [AI robots.txt generator](${SITE}/en/tools/robots-txt-generator): free generator that keeps AI search crawlers allowed and lets you block training crawlers`,
    '',
    '## For stores in Saudi Arabia and the Gulf (Arabic)',
    '',
    ...LANDINGS.map((l) => `- [${l.title}](${SITE}${l.path}): free scan for stores on ${l.platform === 'salla' ? 'Salla' : 'Zid'}, what AITCHEK checks there, and the fixes inside the ${l.platform === 'salla' ? 'Salla' : 'Zid'} dashboard`),
    ...INTENTS.map((p) => `- [${p.title}](${SITE}${p.path}): ${p.slug === 'semrush-ai-visibility' ? 'what Semrush’s AI Visibility Toolkit measures, and how AITCHEK complements it for one store in the Gulf' : 'an Arabic alternative to Peec AI and Otterly for one store in Saudi Arabia and the Gulf, and when to stay with them'}`),
    '',
    '## Guides',
    '',
    ...guides,
    '',
    '## Optional',
    '',
    `- Arabic versions: the same paths without /en (for example ${SITE}/guides)`,
    `- [About](${SITE}/en/about)`,
    `- [Partner program](${SITE}/en/partners)`,
    `- [Terms](${SITE}/en/terms)`,
    `- [Privacy](${SITE}/en/privacy)`,
    `- [Refunds](${SITE}/en/refund)`,
    '- Contact: support@aitchek.online',
    '',
  ].join('\n');
}
