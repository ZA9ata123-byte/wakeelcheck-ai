import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import LangHint from '@/components/LangHint';
import { LANG_BOOT } from '@/lib/lang-hint';
import AffiliateCapture from '@/components/AffiliateCapture';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import Clarity from '@/components/Clarity';
import '../globals.css';
import { PAGES, SEO_DESCRIPTION, SITE, alternatesFor } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'وكيل تشيك: أداة تفحص ظهور متجرك في ChatGPT وGoogle AI Mode',
  description: SEO_DESCRIPTION.ar,
  alternates: alternatesFor(PAGES[0]!, 'ar'),
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/brand/mark.svg', type: 'image/svg+xml' }],
    apple: '/apple-touch-icon.png',
  },
  // نوع البطاقة وحده: العنوان والصورة من openGraph كل صفحة (seo.test).
  twitter: { card: 'summary_large_image' },
  // رموز التحقّق عامّةٌ بطبيعتها: تُقرأ من رأس الصفحة.
  verification: {
    google: 'NuWMaixoCXbIJwpkLKobKgaghjzxfX99VkrlRMwj1cI',
    // Bing Webmaster Tools — وعبره Copilot، وما يستند إليه بحث ChatGPT.
    other: { 'msvalidate.01': '659E9AC7BB6FFE9AA8F741A0315B2A28' },
  },
  openGraph: {
    type: 'website',
    siteName: 'AITCHEK',
    locale: 'ar_AR',
    title: 'وكيل تشيك — كُن أنت الجواب',
    description: SEO_DESCRIPTION.ar,
    url: alternatesFor(PAGES[0]!, 'ar').canonical,
    images: [{ url: '/brand/og-ar.png', width: 1200, height: 630, alt: 'وكيل تشيك — كُن أنت الجواب. ChatGPT · Google AI Mode' }],
  },
};

/**
 * تخطيط جذري مستقل للعربية.
 *
 * لغة الصفحة واتجاهها يُكتبان على وسم html نفسه، وNext لا يمرّر معلومات
 * المسار إلى تخطيط جذري واحد. لذلك مجموعتا مسارات، لكل واحدة جذرها —
 * وهو النمط الموثّق لتعدّد اللغات.
 */
export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#070b13" />
        {/* لغةٌ اختارها الزائر من قبل: يدخلها مباشرةً قبل الرسم — lib/lang-hint.ts. */}
        <script dangerouslySetInnerHTML={{ __html: LANG_BOOT }} />
        {/* الوضع والحركة المحفوظان قبل الرسم — بلا وميض. الداكن افتراضيّ كما في الحزمة. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var d=document.documentElement;d.dataset.theme=localStorage.getItem('aitchek-theme')==='light'?'light':'dark';if(localStorage.getItem('aitchek-motion')==='reduce')d.classList.add('reduce-motion')}catch(e){}",
          }}
        />
      </head>
      <body>
        {children}
        {/* زيارات بلا ملفات تعريف — لا موافقة مطلوبة ولا بيانات شخصية. */}
        <LangHint lang="ar" />
        <AffiliateCapture />
        <Analytics />
        <GoogleAnalytics />
        <Clarity />
      </body>
    </html>
  );
}
