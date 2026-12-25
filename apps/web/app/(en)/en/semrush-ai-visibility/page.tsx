import type { Metadata } from 'next';
import IntentLanding from '@/components/IntentLanding';
import { intentEnBySlug } from '@/lib/intents-en';
import { intentMetadata } from '@/lib/seo';

const P = intentEnBySlug('semrush-ai-visibility');

export const metadata: Metadata = intentMetadata(P);

export default function Page() {
  return <IntentLanding page={P} />;
}
