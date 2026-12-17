import type { Metadata } from 'next';
import PlatformLanding from '@/components/PlatformLanding';
import { landingByPlatform } from '@/lib/landings';
import { SITE, alternatesFor } from '@/lib/seo';

const L = landingByPlatform('salla');

export const metadata: Metadata = {
  title: { absolute: L.title },
  description: L.description,
  alternates: alternatesFor({ ar: L.path, en: null }, 'ar'),
  openGraph: {
    type: 'website',
    siteName: 'AITCHEK',
    locale: 'ar_AR',
    title: L.title,
    description: L.description,
    url: `${SITE}${L.path}`,
    images: [{ url: '/brand/og-ar.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', title: L.title, description: L.description, images: ['/brand/og-ar.png'] },
};

export default function Page() {
  return <PlatformLanding landing={L} />;
}
