import type { Metadata } from 'next';
import Onboarding from '@/components/Onboarding';

// صفحةٌ بعد الدفع: لا تُفهرس ولا تُتبع روابطها.
export const metadata: Metadata = { title: 'وكيل تشيك — لنبدأ', robots: { index: false, follow: false } };

export default function Page() {
  return <Onboarding lang="ar" />;
}
