import type { Metadata } from 'next';
import IntentLanding from '@/components/IntentLanding';
import { intentBySlug } from '@/lib/intents';
import { SITE, alternatesFor } from '@/lib/seo';

const P = intentBySlug('peec-otterly-alternative');

export const metadata: Metadata = {
  title: { absolute: P.title },
  description: P.description,
  alternates: alternatesFor({ ar: P.path, en: null }, 'ar'),
  openGraph: {
    type: 'website',
    siteName: 'AITCHEK',
    locale: 'ar_AR',
    title: P.title,
    description: P.description,
    url: `${SITE}${P.path}`,
    images: [{ url: '/brand/og-ar.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', title: P.title, description: P.description, images: ['/brand/og-ar.png'] },
};

export default function Page() {
  return <IntentLanding page={P} />;
}
