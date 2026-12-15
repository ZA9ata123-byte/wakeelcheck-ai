import type { Metadata } from 'next';
import { GuidesIndex } from '@/components/GuidePage';
import { GUIDES } from '@/lib/guides';
import { alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'أدلة الظهور في إجابات الذكاء الاصطناعي — وكيل تشيك',
  alternates: alternatesFor({ ar: '/guides', en: '/en/guides' }, 'ar'),
};

export default function Page() {
  return <GuidesIndex lang="ar" guides={GUIDES} />;
}
