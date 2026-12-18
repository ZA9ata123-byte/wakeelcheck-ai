import type { Metadata } from 'next';
import Onboarding from '@/components/Onboarding';

// A post-payment page: never indexed.
export const metadata: Metadata = { title: 'AITCHEK — Let’s start', robots: { index: false, follow: false } };

export default function Page() {
  return <Onboarding lang="en" />;
}
