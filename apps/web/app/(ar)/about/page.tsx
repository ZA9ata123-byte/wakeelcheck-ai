import type { Metadata } from 'next';
import About from '@/components/About';
import { alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'من نحن — AITCHEK',
  description: 'AITCHEK (وكيل تشيك) منتجٌ مستقلّ بُني في المغرب ليُري التاجر ما يقوله ChatGPT وGoogle عن متجره.',
  alternates: alternatesFor({ ar: '/about', en: '/en/about' }, 'ar'),
};

export default function Page() {
  return <About lang="ar" />;
}
