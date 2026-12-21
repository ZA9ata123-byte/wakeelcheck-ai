import type { Metadata } from 'next';
import LlmsTool from '@/components/LlmsTool';
import { SiteFooter, SiteHeader } from '@/components/Chrome';
import { MoreTools } from '@/components/ToolCards';
import FeaturedGuides from '@/components/FeaturedGuides';
import { featuredGuideLinks } from '@/lib/guides';
import { SITE, alternatesFor } from '@/lib/seo';

const TITLE = 'llms.txt checker and generator — free, no signup';
const DESC = 'Check whether your site has a valid llms.txt following llmstxt.org, see what to fix, and generate one in a minute. Free, no signup.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: alternatesFor({ ar: '/tools/llms-txt', en: '/en/tools/llms-txt' }, 'en'),
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/en/tools/llms-txt`, images: [{ url: '/brand/og-en.png', width: 1200, height: 630 }] },
};

const LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: TITLE,
  url: `${SITE}/en/tools/llms-txt`,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Web',
  inLanguage: 'en',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: 'AITCHEK', url: SITE },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD).replace(/</g, '\\u003c') }} />
      <SiteHeader lang="en" other="/tools/llms-txt" />
      <main id="main" className="container legal-page guide-page">
        <span className="eyebrow">AITCHEK</span>
        <h1>llms.txt checker and generator</h1>
        <p>
          llms.txt is a Markdown file at the root of a site that introduces it to AI models: a title, a one-line summary, and lists of links to the pages that
          matter. Enter a domain to check yours against the llmstxt.org format, or build one below. Free, no signup.
        </p>
        <LlmsTool lang="en" />
        <h2>What llms.txt is — and what it is not</h2>
        <p>
          It is a proposal published at llmstxt.org, not a standard. No major engine has said it uses llms.txt to decide what to show, so having one will not by
          itself make ChatGPT or Google name you. What decides that is whether their search crawlers can read your pages and whether your content is the best
          answer.
        </p>
        <p>
          <a className="text-button" href="/en/tools/ai-crawlers">Check which AI crawlers can read your site</a>
        </p>
        <p>
          <a className="text-button" href="/en/guides/generative-engine-optimization">Read the guide: what is GEO, and how it differs from SEO, AEO and AI SEO</a>
        </p>
        <FeaturedGuides lang="en" items={featuredGuideLinks('en')} />
        <MoreTools lang="en" current="llms-txt" />
      </main>
      <SiteFooter lang="en" />
    </>
  );
}
