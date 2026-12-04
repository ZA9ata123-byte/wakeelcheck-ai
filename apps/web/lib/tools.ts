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
    ar: { name: 'فاحص زواحف الذكاء الاصطناعي', question: 'هل ChatGPT وGoogle AI يستطيعان قراءة متجرك، أم أنهما محجوبان عنه؟', time: '10 ثوانٍ', cta: 'افحص متجرك' },
    en: { name: 'AI crawler checker', question: 'Can ChatGPT and Google AI read your store, or are they blocked from it?', time: '10 seconds', cta: 'Check your store' },
  },
  {
    slug: 'robots-txt-generator',
    ar: { name: 'مولّد robots.txt للذكاء الاصطناعي', question: 'ملفٌّ يُبقي ChatGPT يقرأ متجرك، ويحمي السلّة والدفع والحسابات.', time: 'دقيقة واحدة', cta: 'أنشئ الملف' },
    en: { name: 'AI robots.txt generator', question: 'A file that keeps ChatGPT reading your store and keeps cart, checkout and accounts private.', time: '1 minute', cta: 'Build the file' },
  },
  {
    slug: 'llms-txt',
    ar: { name: 'فاحص ومولّد llms.txt', question: 'هل ملف llms.txt في موقعك صحيح؟ أو أنشئ واحداً في دقيقتين.', time: 'دقيقتان', cta: 'افحص الملف' },
    en: { name: 'llms.txt checker and generator', question: 'Is your llms.txt valid? Or create one in two minutes.', time: '2 minutes', cta: 'Check the file' },
  },
];

export const toolPath = (slug: ToolSlug, lang: 'ar' | 'en'): string => (lang === 'ar' ? `/tools/${slug}` : `/en/tools/${slug}`);

export const toolsIndexPath = (lang: 'ar' | 'en'): string => (lang === 'ar' ? '/tools' : '/en/tools');
