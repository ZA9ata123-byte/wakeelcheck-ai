/**
 * الأدوات المجانية — مصدرٌ واحد لصفحة «الأدوات» ولـ«أدوات أخرى» أسفل كلّ أداة.
 * كلّ بطاقة سؤالٌ يطرحه التاجر، لا اسمٌ تقنيّ.
 */

export type ToolSlug = 'ai-crawlers' | 'robots-txt-generator' | 'llms-txt';

interface ToolCopy {
  name: string;
  question: string;
  time: string;
  cta: string;
}

export interface FreeTool {
  slug: ToolSlug;
  ar: ToolCopy;
  en: ToolCopy;
}

export const FREE_TOOLS: readonly FreeTool[] = [
  {
    slug: 'ai-crawlers',
    ar: { name: 'هل ChatGPT محجوب عن متجرك؟', question: 'نقول لك في ثوانٍ هل ChatGPT وقوقل يقدرون يقرؤون متجرك، أو فيه شي يمنعهم.', time: '10 ثوانٍ', cta: 'افحص متجرك' },
    en: { name: 'AI crawler checker', question: 'Can ChatGPT and Google AI read your store, or are they blocked from it?', time: '10 seconds', cta: 'Check your store' },
  },
  {
    slug: 'robots-txt-generator',
    ar: { name: 'كيف أخلّي ChatGPT يقرأ متجري؟', question: 'نجهّز لك ملفاً تحطه في متجرك: يسمح للذكاء الاصطناعي بالقراءة، ويحمي السلة والدفع والحسابات.', time: 'دقيقة واحدة', cta: 'جهّز الملف' },
    en: { name: 'AI robots.txt generator', question: 'A file that keeps ChatGPT reading your store and keeps cart, checkout and accounts private.', time: '1 minute', cta: 'Build the file' },
  },
  {
    slug: 'llms-txt',
    ar: { name: 'هل الذكاء الاصطناعي يفهم متجرك؟', question: 'نشوف هل عندك تعريف مختصر لمتجرك يقرؤه الذكاء الاصطناعي، أو نجهّزه لك في دقيقتين.', time: 'دقيقتان', cta: 'افحص متجرك' },
    en: { name: 'llms.txt checker and generator', question: 'Is your llms.txt valid? Or create one in two minutes.', time: '2 minutes', cta: 'Check the file' },
  },
];

export const toolPath = (slug: ToolSlug, lang: 'ar' | 'en'): string => (lang === 'ar' ? `/tools/${slug}` : `/en/tools/${slug}`);

export const toolsIndexPath = (lang: 'ar' | 'en'): string => (lang === 'ar' ? '/tools' : '/en/tools');
