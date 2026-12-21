/**
 * «ابدأ من هنا» — رابطان داخل نصّ الصفحة (لا في التذييل) إلى الدليلين الأقرب
 * إلى الصفحة الأولى في Google (lib/site-links). عرضٌ فقط: الروابط تُحسب في
 * الخادم، فلا تدخل نصوص الأدلة حزمةَ المتصفّح مع Studio.
 */
const TITLE = { ar: 'ابدأ من هنا', en: 'Start here' } as const;

export default function FeaturedGuides({ lang, items }: { lang: 'ar' | 'en'; items: readonly { href: string; title: string }[] }) {
  if (items.length === 0) return null;
  return (
    <nav className="featured-guides" aria-label={TITLE[lang]}>
      <h2>{TITLE[lang]}</h2>
      <ul>
        {items.map((g) => (
          <li key={g.href}>
            <a href={g.href}>{g.title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
