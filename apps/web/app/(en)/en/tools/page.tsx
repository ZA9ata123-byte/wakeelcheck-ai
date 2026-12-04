import type { Metadata } from 'next';
import { ToolsIndex, TOOLS_COPY } from '@/components/ToolsIndex';
import { SITE, alternatesFor } from '@/lib/seo';

const { title: TITLE, desc: DESC } = TOOLS_COPY.en;

export const metadata: Metadata = {
  title: `${TITLE} | AITCHEK`,
  description: DESC,
  alternates: alternatesFor({ ar: '/tools', en: '/en/tools' }, 'en'),
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/en/tools`, images: [{ url: '/brand/og-en.png', width: 1200, height: 630 }] },
};

export default function Page() {
  return <ToolsIndex lang="en" />;
}
