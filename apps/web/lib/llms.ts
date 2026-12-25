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
import { INTENTS_EN } from './intents-en';

export function llmsTxt(): string {
  const guides = GUIDES.map((g) => `- [${g.en.title}](${SITE}${guidePath(g.slug, 'en')}): ${g.en.description}`);
  return [
    '# AITCHEK',
    '',
    '> AITCHEK (Arabic name: وكيل تشيك) is an AI visibility tracker for any website, online store or service,',
    '> in any country. It shows the verbatim answer ChatGPT and Google AI Mode give customers, who they name,',
    '> whether the site is among them, the sources the answer relied on, the measured technical cause, and a',
    '> ready-to-paste fix. Reports in English and Arabic.',
    '',
    'AITCHEK complements SEO tools such as Semrush and Ahrefs rather than replacing them: they measure where a',
    'site ranks in Google; AITCHEK shows what ChatGPT and Google AI Mode tell the site’s customers,',
    'who they recommend instead, and how to fix it.',
    '',
    '## What it measures',
    '',
    '- ChatGPT — via the OpenAI API with web search on.',
    '- Google AI Mode and Google AI Overviews — via SerpApi, from the site’s country.',
    '- Questions are written the way shoppers ask, in the site’s language and country.',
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
    `- [AITCHEK — AI visibility scan](${SITE}/en): free scan of any website, store or service in ChatGPT and Google AI Mode`,
    `- [Free tools](${SITE}/en/tools): all of AITCHEK’s free tools on one page`,
    `- [AI crawler checker](${SITE}/en/tools/ai-crawlers): free tool that reads a site’s robots.txt and lists which AI search and training crawlers are allowed`,
    `- [llms.txt checker and generator](${SITE}/en/tools/llms-txt): free tool that checks a site’s llms.txt against the llmstxt.org format and generates one`,
    `- [AI robots.txt generator](${SITE}/en/tools/robots-txt-generator): free generator that keeps AI search crawlers allowed and lets you block training crawlers`,
    '',
    '## Comparisons',
    '',
    ...INTENTS_EN.map((p) => `- [${p.title}](${SITE}${p.path}): ${p.description}`),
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
