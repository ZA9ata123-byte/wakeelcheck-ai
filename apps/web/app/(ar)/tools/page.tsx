import type { Metadata } from 'next';
import { ToolsIndex, TOOLS_COPY } from '@/components/ToolsIndex';
import { SITE, alternatesFor } from '@/lib/seo';

const { title: TITLE, desc: DESC } = TOOLS_COPY.ar;

export const metadata: Metadata = {
  title: `${TITLE} | AITCHEK`,
  description: DESC,
  alternates: alternatesFor({ ar: '/tools', en: '/en/tools' }, 'ar'),
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/tools`, images: [{ url: '/brand/og-ar.png', width: 1200, height: 630 }] },
};

export default function Page() {
  return <ToolsIndex lang="ar" />;
}
