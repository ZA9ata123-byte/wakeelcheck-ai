import type { Metadata } from 'next';
import Partners from '@/components/Partners';
import { alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'برنامج الشركاء — AITCHEK',
  description: 'اربح عمولة من كلّ مبيعةٍ تأتي عبر رابطك. برنامج شركاء AITCHEK عبر Creem، مجاناً.',
  alternates: alternatesFor({ ar: '/partners', en: '/en/partners' }, 'ar'),
};

export default function Page() {
  return <Partners lang="ar" />;
}
