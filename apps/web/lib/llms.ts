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
    '> AITCHEK (وكيل تشيك) shows online stores the verbatim answer ChatGPT and Google AI Mode give their customers, who is named instead of them, the technical cause, and the fix. Free first scan; weekly monitoring is $39/month.',
    '',
    'Available in English and Arabic. Arabic pages are at the same paths without the /en prefix.',
    '',
    '## Product',
    '',
    `- [AITCHEK — AI visibility scan](${SITE}/en): free scan of a store in ChatGPT and Google AI Mode`,
    `- [AI crawler checker](${SITE}/en/tools/ai-crawlers): free tool that reads a site’s robots.txt and lists which AI search and training crawlers are allowed`,
    '',
    '## Guides',
    '',
    ...guides,
    '',
    '## Optional',
    '',
    `- [Terms](${SITE}/en/terms)`,
    `- [Privacy](${SITE}/en/privacy)`,
    `- [Refunds](${SITE}/en/refund)`,
    '',
  ].join('\n');
}
