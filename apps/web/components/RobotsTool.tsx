'use client';

/**
 * مولّد robots.txt — الواجهة. المنطق في `lib/robots-gen.ts`: زواحف البحث
 * مسموحةٌ دائماً، والتدريب بقرار التاجر.
 */

import { useMemo, useState } from 'react';
import { GEN_CRAWLERS, buildRobotsTxt } from '@/lib/robots-gen';

const T = {
  ar: {
    searchTitle: 'زواحف البحث — مسموحةٌ دائماً',
    searchNote: 'هذه تقرّر ظهورك في إجابات ChatGPT وGoogle وBing وPerplexity وClaude. لا يكتب المولّد ملفّاً يحظرها.',
    trainTitle: 'زواحف التدريب — قرارك',
    trainNote: 'منعها يمنع استعمال محتواك في تدريب النماذج، ولا يُخفيك من الإجابات.',
    block: 'امنع',
    paths: 'صفحات خاصّة تُحظر على الجميع (سطرٌ لكلّ مسار)',
    sitemap: 'رابط خريطة الموقع (اختياري)',
    copy: 'انسخ الملف',
    copied: 'نُسخ',
    place: 'ضع الملف في جذر موقعك باسم robots.txt، ثم تأكّد منه بفاحص الزواحف.',
    check: 'افحص robots.txt المنشور',
  },
  en: {
    searchTitle: 'Search crawlers — always allowed',
    searchNote: 'These decide whether you appear in ChatGPT, Google, Bing, Perplexity and Claude answers. The generator never writes a file that blocks them.',
    trainTitle: 'Training crawlers — your call',
    trainNote: 'Blocking them stops your content being used to train models, and does not hide you from answers.',
    block: 'Block',
    paths: 'Private pages blocked for everyone (one path per line)',
    sitemap: 'Sitemap URL (optional)',
    copy: 'Copy file',
    copied: 'Copied',
    place: 'Place the file at your site root as robots.txt, then confirm it with the crawler checker.',
    check: 'Check your published robots.txt',
  },
} as const;

export default function RobotsTool({ lang }: { lang: 'ar' | 'en' }) {
  const t = T[lang];
  const [blocked, setBlocked] = useState<string[]>([]);
  const [paths, setPaths] = useState('/cart\n/checkout\n/account');
  const [sitemap, setSitemap] = useState('');
  const [copied, setCopied] = useState(false);
  const text = useMemo(
    () => buildRobotsTxt({ blockTraining: blocked, privatePaths: paths.split('\n'), sitemap }),
    [blocked, paths, sitemap]
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // الحافظة محظورة: النصّ ظاهرٌ ويُحدَّد يدوياً.
    }
  }

  return (
    <div className="tool robots-gen">
      <h2>{t.searchTitle}</h2>
      <p className="micro">{t.searchNote}</p>
      <ul className="robots-list">
        {GEN_CRAWLERS.filter((c) => c.purpose === 'search').map((c) => (
          <li key={c.agent}>
            <span className="presence yes">✓</span> <bdi>{c.agent}</bdi>
          </li>
        ))}
      </ul>
      <h2>{t.trainTitle}</h2>
      <p className="micro">{t.trainNote}</p>
      <ul className="robots-list">
        {GEN_CRAWLERS.filter((c) => c.purpose === 'training').map((c) => (
          <li key={c.agent}>
            <label>
              <input
                type="checkbox"
                checked={blocked.includes(c.agent)}
                onChange={(e) => setBlocked((b) => (e.target.checked ? [...b, c.agent] : b.filter((x) => x !== c.agent)))}
              />{' '}
              {t.block} <bdi>{c.agent}</bdi>
            </label>
          </li>
        ))}
      </ul>
      <div className="store-field">
        <label htmlFor="robots-paths">{t.paths}</label>
        <textarea id="robots-paths" dir="ltr" rows={3} value={paths} onChange={(e) => setPaths(e.target.value)} />
      </div>
      <div className="store-field">
        <label htmlFor="robots-sitemap">{t.sitemap}</label>
        <input id="robots-sitemap" dir="ltr" placeholder="https://yourstore.com/sitemap.xml" value={sitemap} onChange={(e) => setSitemap(e.target.value)} />
      </div>
      <pre className="llms-preview" dir="ltr">
        {text}
      </pre>
      <button type="button" className="button secondary" onClick={() => void copy()}>
        {copied ? t.copied : t.copy}
      </button>
      <p className="tool-next">
        {t.place}{' '}
        <a className="button primary" href={lang === 'ar' ? '/tools/ai-crawlers' : '/en/tools/ai-crawlers'}>
          {t.check}
        </a>
      </p>
    </div>
  );
}
