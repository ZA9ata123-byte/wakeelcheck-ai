import type { Metadata } from 'next';
import RobotsTool from '@/components/RobotsTool';
import { SiteFooter, SiteHeader } from '@/components/Chrome';
import { MoreTools } from '@/components/ToolCards';
import FeaturedGuides from '@/components/FeaturedGuides';
import { featuredGuideLinks } from '@/lib/guides';
import { SITE, alternatesFor } from '@/lib/seo';

const TITLE = 'AI robots.txt generator — allow ChatGPT search, decide on training';
const DESC = 'Free robots.txt generator for the AI era: keeps ChatGPT, Google, Bing, Perplexity and Claude search crawlers allowed, lets you block GPTBot, ClaudeBot and Google-Extended training, and protects private pages.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: alternatesFor({ ar: '/tools/robots-txt-generator', en: '/en/tools/robots-txt-generator' }, 'en'),
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/en/tools/robots-txt-generator`, images: [{ url: '/brand/og-en.png', width: 1200, height: 630 }] },
};

const LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: TITLE,
  url: `${SITE}/en/tools/robots-txt-generator`,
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
      <SiteHeader lang="en" other="/tools/robots-txt-generator" />
      <main id="main" className="container legal-page guide-page">
        <span className="eyebrow">AITCHEK</span>
        <h1>AI robots.txt generator</h1>
        <p>Build a robots.txt that keeps your store visible in AI answers: search crawlers stay allowed, training crawlers are your choice, and cart, checkout and account pages stay private. Free, no signup.</p>
        <RobotsTool lang="en" />
        <h2>Why search and training are separate</h2>
        <p>AI companies run different crawlers for different jobs. OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot and Bingbot read your site so it can appear in answers. GPTBot, ClaudeBot and Google-Extended are about training models. A common mistake is blocking all of them together, which hides a store from ChatGPT search when the owner only meant to opt out of training.</p>
        <p>
          <a className="text-button" href="/en/guides/ai-crawlers-search-vs-training">Read the guide: every AI crawler explained (OAI-SearchBot, GPTBot, ClaudeBot…)</a>
        </p>
        <FeaturedGuides lang="en" items={featuredGuideLinks('en')} />
        <MoreTools lang="en" current="robots-txt-generator" />
      </main>
      <SiteFooter lang="en" />
    </>
  );
}
