import type { Metadata } from 'next';
import RobotsTool from '@/components/RobotsTool';
import { SiteFooter, SiteHeader } from '@/components/Chrome';
import { MoreTools } from '@/components/ToolCards';
import FeaturedGuides from '@/components/FeaturedGuides';
import { featuredGuideLinks } from '@/lib/guides';
import { SITE, alternatesFor } from '@/lib/seo';

const TITLE = 'مولّد robots.txt لعصر الذكاء الاصطناعي — اسمح لبحث ChatGPT وقرّر في التدريب';
const DESC = 'مولّد robots.txt مجاني: يُبقي زواحف بحث ChatGPT وGoogle وBing وPerplexity وClaude مسموحة، ويتيح لك منع زواحف التدريب GPTBot وClaudeBot وGoogle-Extended، ويحمي الصفحات الخاصّة.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: alternatesFor({ ar: '/tools/robots-txt-generator', en: '/en/tools/robots-txt-generator' }, 'ar'),
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/tools/robots-txt-generator`, images: [{ url: '/brand/og-ar.png', width: 1200, height: 630 }] },
};

const LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: TITLE,
  url: `${SITE}/tools/robots-txt-generator`,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Web',
  inLanguage: 'ar',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: 'AITCHEK', url: SITE },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD).replace(/</g, '\\u003c') }} />
      <SiteHeader lang="ar" other="/en/tools/robots-txt-generator" />
      <main id="main" className="container legal-page guide-page">
        <span className="eyebrow">AITCHEK</span>
        <h1>مولّد robots.txt للذكاء الاصطناعي</h1>
        <p>أنشئ ملف robots.txt يُبقي متجرك ظاهراً في إجابات الذكاء الاصطناعي: زواحف البحث مسموحة، وزواحف التدريب بقرارك، وصفحات السلّة والدفع والحساب محميّة. مجاناً وبلا تسجيل.</p>
        <RobotsTool lang="ar" />
        <h2>لماذا البحث شيء والتدريب شيء آخر</h2>
        <p>لشركات الذكاء الاصطناعي زواحف مختلفة لأغراض مختلفة. OAI-SearchBot وClaude-SearchBot وPerplexityBot وGooglebot وBingbot تقرأ موقعك ليظهر في الإجابات. وGPTBot وClaudeBot وGoogle-Extended للتدريب. والخطأ الشائع حظرها كلّها معاً، فيختفي المتجر من بحث ChatGPT وصاحبه لم يرد إلا منع التدريب.</p>
        <p>
          <a className="text-button" href="/guides/ai-crawlers-search-vs-training">اقرأ دليل زواحف الذكاء الاصطناعي كامل: OAI-SearchBot وGPTBot وClaudeBot…</a>
        </p>
        <FeaturedGuides lang="ar" items={featuredGuideLinks('ar')} />
        <MoreTools lang="ar" current="robots-txt-generator" />
      </main>
      <SiteFooter lang="ar" />
    </>
  );
}
