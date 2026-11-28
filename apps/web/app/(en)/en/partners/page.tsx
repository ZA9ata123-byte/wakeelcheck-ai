import type { Metadata } from 'next';
import Partners from '@/components/Partners';
import { alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'AI SEO affiliate program — earn 25% | AITCHEK',
  description: 'Join the AITCHEK affiliate program: earn 25% on every sale of our AI SEO and AI visibility tools for online stores. Free to join through Creem, with a live dashboard and bank payouts.',
  alternates: alternatesFor({ ar: '/partners', en: '/en/partners' }, 'en'),
};

export default function Page() {
  return <Partners lang="en" />;
}
