import type { Metadata } from 'next';
import Partners from '@/components/Partners';
import { alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'برنامج التسويق بالعمولة — 25٪ عمولة | AITCHEK',
  description: 'برنامج تسويق بالعمولة (أفلييت) لأدوات الظهور في ChatGPT وGoogle AI: اربح 25٪ من كلّ مبيعةٍ عبر رابطك. انضمام مجاني عبر Creem، ولوحة أرباح، وسحب بتحويل بنكي.',
  alternates: alternatesFor({ ar: '/partners', en: '/en/partners' }, 'ar'),
};

export default function Page() {
  return <Partners lang="ar" />;
}
