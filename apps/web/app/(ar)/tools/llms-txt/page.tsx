import type { Metadata } from 'next';
import LlmsTool from '@/components/LlmsTool';
import { SiteFooter, SiteHeader } from '@/components/Chrome';
import { MoreTools } from '@/components/ToolCards';
import FeaturedGuides from '@/components/FeaturedGuides';
import { featuredGuideLinks } from '@/lib/guides';
import { SITE, alternatesFor } from '@/lib/seo';

const TITLE = 'فاحص ومولّد llms.txt — مجاناً وبلا تسجيل';
const DESC = 'افحص هل في موقعك ملف llms.txt سليم وفق llmstxt.org، واعرف ما يُصلح، وأنشئ واحداً في دقيقة. مجاناً وبلا تسجيل.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: alternatesFor({ ar: '/tools/llms-txt', en: '/en/tools/llms-txt' }, 'ar'),
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/tools/llms-txt`, images: [{ url: '/brand/og-ar.png', width: 1200, height: 630 }] },
};

const LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: TITLE,
  url: `${SITE}/tools/llms-txt`,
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
      <SiteHeader lang="ar" other="/en/tools/llms-txt" />
      <main id="main" className="container legal-page guide-page">
        <span className="eyebrow">AITCHEK</span>
        <h1>فاحص ومولّد llms.txt</h1>
        <p>
          llms.txt ملفّ Markdown في جذر الموقع يعرّف نماذج الذكاء الاصطناعي به: عنوان، وملخّص في سطر، وقوائم روابط إلى الصفحات المهمّة. اكتب نطاقك لنفحصه
          وفق صيغة llmstxt.org، أو أنشئ واحداً أسفل الصفحة. مجاناً وبلا تسجيل.
        </p>
        <LlmsTool lang="ar" />
        <h2>ما هو llms.txt — وما ليس هو</h2>
        <p>
          مقترحٌ منشور في llmstxt.org، لا معيار. لم يُعلن محرّكٌ كبير أنه يعتمد llms.txt في تقرير ما يعرضه، فوجوده وحده لا يجعل ChatGPT أو Google يذكرانك. ما
          يقرّر ذلك أن تقرأ زواحفُ بحثهما صفحاتِك، وأن يكون محتواك أفضل جواب.
        </p>
        <p>
          <a className="text-button" href="/tools/ai-crawlers">افحص أيّ زواحف الذكاء الاصطناعي تقرأ موقعك</a>
        </p>
        <p>
          <a className="text-button" href="/guides/generative-engine-optimization">اقرأ الدليل: ما هو GEO؟ والفرق بينه وبين SEO وAEO وAI SEO</a>
        </p>
        <FeaturedGuides lang="ar" items={featuredGuideLinks('ar')} />
        <MoreTools lang="ar" current="llms-txt" />
      </main>
      <SiteFooter lang="ar" />
    </>
  );
}
