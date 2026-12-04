/**
 * بطاقات الأدوات المجانية — بلا JavaScript. صفحة «الأدوات» تعرضها كلّها،
 * وأسفل كلّ أداة تعرض «أدوات أخرى» بلا الأداة الحالية.
 */

import { FREE_TOOLS, toolPath, toolsIndexPath, type ToolSlug } from '@/lib/tools';

type Lang = 'ar' | 'en';

export function ToolCards({ lang, except }: { lang: Lang; except?: ToolSlug }) {
  const tools = FREE_TOOLS.filter((t) => t.slug !== except);
  return (
    <ul className={`tool-cards count-${tools.length}`}>
      {tools.map((t) => (
        <li key={t.slug}>
          <a className="tool-card" href={toolPath(t.slug, lang)}>
            <span className="tool-card-time">{t[lang].time}</span>
            <h2>{t[lang].name}</h2>
            <p>{t[lang].question}</p>
            <span className="button secondary">{t[lang].cta}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const MORE = { ar: 'أدوات مجانية أخرى', en: 'More free tools' } as const;
const ALL = { ar: 'كلّ الأدوات', en: 'All tools' } as const;

export function MoreTools({ lang, current }: { lang: Lang; current: ToolSlug }) {
  return (
    <section className="more-tools" aria-labelledby="more-tools-title">
      <h2 id="more-tools-title">{MORE[lang]}</h2>
      <ToolCards lang={lang} except={current} />
      <a className="text-button" href={toolsIndexPath(lang)}>
        {ALL[lang]}
      </a>
    </section>
  );
}
