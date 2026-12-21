import Studio from '@/components/Studio';
import { jsonLd } from '@/lib/seo';
import { GUIDES, featuredGuideLinks, guidePath } from '@/lib/guides';

const guides = GUIDES.map((g) => ({ href: guidePath(g.slug, 'en'), title: g.en.title }));

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd('en')).replace(/</g, '\\u003c') }}
      />
      <Studio locale="en" guides={guides} featured={featuredGuideLinks('en')} />
    </>
  );
}
