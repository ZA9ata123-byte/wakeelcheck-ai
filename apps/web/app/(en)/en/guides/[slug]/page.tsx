import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GuidePage from '@/components/GuidePage';
import { GUIDES, guideBySlug, guideImage, guidePath } from '@/lib/guides';
import { SITE, alternatesFor } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const guide = guideBySlug((await params).slug);
  if (guide === undefined) return {};
  const body = guide.en;
  return {
    title: body.title,
    description: body.description,
    alternates: alternatesFor({ ar: guidePath(guide.slug, 'ar'), en: guidePath(guide.slug, 'en') }, 'en'),
    openGraph: {
      type: 'article',
      title: body.title,
      description: body.description,
      url: `${SITE}${guidePath(guide.slug, 'en')}`,
      images: [{ url: guideImage(guide, 'en'), width: 1200, height: 630 }],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const guide = guideBySlug((await params).slug);
  if (guide === undefined) notFound();
  return <GuidePage guide={guide} lang="en" />;
}
