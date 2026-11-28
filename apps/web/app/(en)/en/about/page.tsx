import type { Metadata } from 'next';
import About from '@/components/About';
import { alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'About — AITCHEK',
  description: 'AITCHEK is an independent product built in Morocco to show merchants what ChatGPT and Google say about their store.',
  alternates: alternatesFor({ ar: '/about', en: '/en/about' }, 'en'),
};

export default function Page() {
  return <About lang="en" />;
}
