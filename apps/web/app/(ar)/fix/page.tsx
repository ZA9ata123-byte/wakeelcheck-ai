import type { Metadata } from 'next';
import FixPlanPage from '@/components/FixPlanPage';
import { FIX_PATH, FIX_PLAN } from '@/lib/fix-plan';
import { SITE, alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  title: { absolute: FIX_PLAN.title },
  description: FIX_PLAN.description,
  alternates: alternatesFor({ ar: FIX_PATH, en: null }, 'ar'),
  openGraph: {
    type: 'website',
    siteName: 'AITCHEK',
    locale: 'ar_AR',
    title: FIX_PLAN.title,
    description: FIX_PLAN.description,
    url: `${SITE}${FIX_PATH}`,
    images: [{ url: '/brand/og-ar.png', width: 1200, height: 630 }],
  },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ pay?: string }> }) {
  const { pay } = await searchParams;
  return <FixPlanPage unavailable={pay === 'unavailable'} />;
}
