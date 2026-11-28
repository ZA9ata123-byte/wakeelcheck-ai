/**
 * مولّد robots.txt لزواحف الذكاء الاصطناعي — خالصٌ بلا Node، يُستورد في
 * المتصفّح.
 *
 * القاعدة: زواحف البحث المباشر مسموحةٌ دائماً — المولّد لا يكتب ملفّاً يُخفي
 * المتجر. زواحف التدريب بقرار التاجر. والصفحات الخاصّة (السلّة والحساب
 * والدفع) محظورةٌ على الجميع، ومنهم المذكورون بالاسم: مجموعةٌ مسمّاة تُلغي
 * مجموعة * عندهم، فتُكرَّر فيها.
 */

export interface GenCrawler {
  agent: string;
  purpose: 'search' | 'training';
}

/** نفس زواحف الفاحص (lib/crawler-check.ts) — يحرسه اختبار. */
export const GEN_CRAWLERS: readonly GenCrawler[] = [
  { agent: 'OAI-SearchBot', purpose: 'search' },
  { agent: 'ChatGPT-User', purpose: 'search' },
  { agent: 'Googlebot', purpose: 'search' },
  { agent: 'Bingbot', purpose: 'search' },
  { agent: 'PerplexityBot', purpose: 'search' },
  { agent: 'Claude-SearchBot', purpose: 'search' },
  { agent: 'Claude-User', purpose: 'search' },
  { agent: 'GPTBot', purpose: 'training' },
  { agent: 'ClaudeBot', purpose: 'training' },
  { agent: 'Google-Extended', purpose: 'training' },
];

export interface RobotsOptions {
  /** زواحف تدريبٍ يمنعها التاجر. ما ليس زاحف تدريبٍ معروفاً يُتجاهل. */
  blockTraining: readonly string[];
  /** مساراتٌ خاصّة تُحظر على الجميع، مثل /cart. */
  privatePaths: readonly string[];
  /** رابط الخريطة المطلق، أو فارغ. */
  sitemap: string;
}

function cleanPath(p: string): string | null {
  const t = p.trim();
  if (t === '' || /\s/.test(t)) return null;
  return t.startsWith('/') ? t : `/${t}`;
}

export function buildRobotsTxt(o: RobotsOptions): string {
  const training = new Set(GEN_CRAWLERS.filter((c) => c.purpose === 'training').map((c) => c.agent));
  const blocked = new Set(o.blockTraining.filter((a) => training.has(a)));
  const paths = [...new Set(o.privatePaths.map(cleanPath).filter((p): p is string => p !== null))];
  const privateLines = paths.map((p) => `Disallow: ${p}`);

  const groups: string[] = [];
  for (const c of GEN_CRAWLERS) {
    const lines = blocked.has(c.agent) ? ['Disallow: /'] : ['Allow: /', ...privateLines];
    const note = c.purpose === 'search' ? '# live search — decides whether you appear in answers' : '# training';
    groups.push([note, `User-agent: ${c.agent}`, ...lines].join('\n'));
  }
  groups.push(['# everyone else', 'User-agent: *', 'Allow: /', ...privateLines].join('\n'));

  const sitemap = /^https?:\/\/\S+$/i.test(o.sitemap.trim()) ? `\nSitemap: ${o.sitemap.trim()}\n` : '';
  return `${groups.join('\n\n')}\n${sitemap}`;
}
