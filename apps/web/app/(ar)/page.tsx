import Studio from '@/components/Studio';
import { jsonLd } from '@/lib/seo';
import { GUIDES, featuredGuideLinks, guidePath } from '@/lib/guides';

const guides = GUIDES.map((g) => ({ href: guidePath(g.slug, 'ar'), title: g.ar.title }));

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd('ar')).replace(/</g, '\\u003c') }}
      />
      <Studio locale="ar" guides={guides} featured={featuredGuideLinks('ar')} />
    </>
  );
}
