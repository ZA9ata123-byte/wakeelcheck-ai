import type { Metadata } from 'next';
import IntentLanding from '@/components/IntentLanding';
import { intentBySlug } from '@/lib/intents';
import { intentMetadata } from '@/lib/seo';

const P = intentBySlug('peec-otterly-alternative');

export const metadata: Metadata = intentMetadata(P);

export default function Page() {
  return <IntentLanding page={P} />;
}
