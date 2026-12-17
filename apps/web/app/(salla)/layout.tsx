import type { Metadata } from 'next';
import '../globals.css';

export const metadata: Metadata = {
  title: 'aitchek',
  // صفحةٌ داخل لوحة سلة، لا تُفهرس ولا تُتابع روابطها.
  robots: { index: false, follow: false },
};

/**
 * جذرٌ مستقلّ لصفحات سلة.
 *
 * لا تحليلات ولا تلميح لغة ولا التقاط إحالة: الصفحة داخل لوحة تاجرٍ، والإطار
 * لسلة. اللغة والوضع يُضبطان في المتصفّح من رابط سلة (`lang`، `theme`) ومن
 * سياق اللوحة — والجذر لا يرى الرابط.
 */
export default function SallaLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-theme="light" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
