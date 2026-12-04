import { SiteFooter, SiteHeader } from '@/components/Chrome';
import { ToolCards } from '@/components/ToolCards';
import { FREE_TOOLS, toolPath } from '@/lib/tools';
import { SITE } from '@/lib/seo';

type Lang = 'ar' | 'en';

export const TOOLS_COPY = {
  ar: {
    title: 'أدوات مجانية لظهور متجرك في الذكاء الاصطناعي',
    desc: 'ثلاث أدوات مجانية بلا تسجيل: هل ChatGPT يقرأ متجرك، ومولّد robots.txt للذكاء الاصطناعي، وفاحص ومولّد llms.txt. بالعربية والإنجليزية.',
    lead: 'اختر سؤالك. كلّ أداة مجانية، بلا تسجيل، بالعربية والإنجليزية.',
    nextTitle: 'والسؤال الأكبر: ماذا يقول ChatGPT عن متجرك؟',
    nextText: 'الفحص الكامل يسأل ChatGPT وGoogle AI Mode أسئلة زبونك، من بلده وبلغته، ويعرض الجواب حرفياً ومن ذُكر بدلاً منك.',
    nextCta: 'افحص متجرك مجاناً',
  },
  en: {
    title: 'Free tools to get your store seen by AI',
    desc: 'Three free tools, no signup: can ChatGPT read your store, an AI robots.txt generator, and an llms.txt checker and generator. English and Arabic.',
    lead: 'Pick your question. Every tool is free, needs no signup, and works in English and Arabic.',
    nextTitle: 'And the bigger question: what does ChatGPT say about your store?',
    nextText: 'The full scan asks ChatGPT and Google AI Mode your customers’ questions, from their country and language, and shows the answer word for word, with who was named instead of you.',
    nextCta: 'Scan your store for free',
  },
} as const;

export function ToolsIndex({ lang }: { lang: Lang }) {
  const t = TOOLS_COPY[lang];
  const home = lang === 'ar' ? '/' : '/en';
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t.title,
    itemListElement: FREE_TOOLS.map((tool, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: tool[lang].name,
      url: `${SITE}${toolPath(tool.slug, lang)}`,
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <SiteHeader lang={lang} other={lang === 'ar' ? '/en/tools' : '/tools'} />
      <main id="main" className="container tools-index">
        <span className="eyebrow">AITCHEK</span>
        <h1>{t.title}</h1>
        <p className="tools-lead">{t.lead}</p>
        <ToolCards lang={lang} />
        <section className="tools-next">
          <div>
            <h2>{t.nextTitle}</h2>
            <p>{t.nextText}</p>
          </div>
          <a className="button primary" href={home}>
            {t.nextCta}
          </a>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
