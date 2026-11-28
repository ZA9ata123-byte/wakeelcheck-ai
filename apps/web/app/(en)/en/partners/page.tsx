import type { Metadata } from 'next';
import Partners from '@/components/Partners';
import { alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Partner program — AITCHEK',
  description: 'Earn a commission on every sale that comes through your link. The AITCHEK partner program, through Creem, free to join.',
  alternates: alternatesFor({ ar: '/partners', en: '/en/partners' }, 'en'),
};

export default function Page() {
  return <Partners lang="en" />;
}
