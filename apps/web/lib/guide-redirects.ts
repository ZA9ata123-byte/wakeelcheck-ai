/**
 * أدلّةٌ دُمجت في أخواتها (16 ديسمبر 2026): من 23 صفحة لكلّ لغة إلى 12 أقوى.
 *
 * قوقل لم يفهرس أغلب الصفحات الخفيفة، فجمعنا كلّ مجموعة في صفحة واحدة تحمل
 * أفضل ما فيها. كلّ رابطٍ قديم يُحوَّل بـ301 إلى بيته الجديد بلغتيه، حتى لا
 * يضيع ما وصل إليه من روابط وزيارات. لا يُحذف سطرٌ من هنا: الروابط القديمة
 * تبقى في الويب سنوات.
 */

export const MERGED_GUIDES: Readonly<Record<string, string>> = {
  'aeo-checklist-small-store': 'appear-in-chatgpt',
  'what-is-oai-searchbot': 'ai-crawlers-search-vs-training',
  'what-is-gptbot': 'ai-crawlers-search-vs-training',
  'what-is-claudebot': 'ai-crawlers-search-vs-training',
  'what-is-perplexitybot': 'ai-crawlers-search-vs-training',
  'what-is-google-extended': 'ai-crawlers-search-vs-training',
  'what-is-chatgpt-user': 'ai-crawlers-search-vs-training',
  'ai-seo': 'generative-engine-optimization',
  'geo-vs-seo': 'generative-engine-optimization',
  'aeo-vs-geo': 'generative-engine-optimization',
};

export interface GuideRedirect {
  source: string;
  destination: string;
  statusCode: 301;
}

/** تحويلات Next.js: 301 صريحة (permanent: true تعطي 308). */
export function guideRedirects(): GuideRedirect[] {
  return Object.entries(MERGED_GUIDES).flatMap(([from, to]) => [
    { source: `/guides/${from}`, destination: `/guides/${to}`, statusCode: 301 as const },
    { source: `/en/guides/${from}`, destination: `/en/guides/${to}`, statusCode: 301 as const },
  ]);
}
