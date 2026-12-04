/**
 * /llms.txt — ملخّص الموقع بصيغة llmstxt.org: عنوان، وملخّص، وروابط مطلقة.
 *
 * مقترحٌ لا معيار: لم تُعلن محرّكات البحث الكبرى أنها تعتمده. نضعه لأنه رخيص
 * ولا يضرّ، ولأنّا نبني أداةً تفحصه — فأوّل موقعٍ يجتازها موقعنا. يُبنى من
 * القوائم نفسها التي تبني الخريطة، فلا يتأخّر عنها.
 */

import { GUIDES, guidePath } from './guides';
import { SITE } from './seo';

export function llmsTxt(): string {
  const guides = GUIDES.map((g) => `- [${g.en.title}](${SITE}${guidePath(g.slug, 'en')}): ${g.en.description}`);
  return [
    '# AITCHEK',
    '',
    '> AITCHEK (Arabic name: وكيل تشيك) shows online stores the verbatim answer AI assistants give their',
    '> customers — which stores ChatGPT and Google AI Mode name, whether the store is among them, the sources',
    '> the answer relied on, the measured technical cause, and a ready-to-paste fix. Arabic and English.',
    '',
    '## What it measures',
    '',
    '- ChatGPT — via the OpenAI API with web search on.',
    '- Google AI Mode and Google AI Overviews — via DataForSEO, from the store’s country.',
    '- Perplexity — in weekly monitoring.',
    '- Questions are written the way shoppers ask, in the store’s language and country.',
    '',
    '## What it does not measure',
    '',
    '- Gemini inside Chrome, Apple Intelligence, and per-user personalised answers. These surfaces have no',
    '  public interface; we say so rather than estimate them.',
    '',
    '## Pricing',
    '',
    '- Free scan: two buying questions on ChatGPT and Google AI Mode, full report, no signup.',
    '- Weekly monitoring: $39/month or $390/year. Starts with a 14-day trial for $1 (monthly) or $10 (yearly).',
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
