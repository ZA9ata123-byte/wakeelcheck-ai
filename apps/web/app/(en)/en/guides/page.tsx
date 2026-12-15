import type { Metadata } from 'next';
import { GuidesIndex } from '@/components/GuidePage';
import { GUIDES } from '@/lib/guides';
import { alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Guides to appearing in AI answers — AITCHEK',
  alternates: alternatesFor({ ar: '/guides', en: '/en/guides' }, 'en'),
};

export default function Page() {
  return <GuidesIndex lang="en" guides={GUIDES} />;
}
