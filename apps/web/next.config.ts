import type { NextConfig } from 'next';
import { guideRedirects } from './lib/guide-redirects';

const config: NextConfig = {
  // الحزم مصادر TypeScript مباشرةً — لا خطوة بناء وسيطة.
  transpilePackages: [
    '@wakeelcheck/core',
    '@wakeelcheck/db',
    '@wakeelcheck/engines',
    '@wakeelcheck/fetcher',
    '@wakeelcheck/limits',
    '@wakeelcheck/llm',
    '@wakeelcheck/pipeline',
    '@wakeelcheck/readiness',
    '@wakeelcheck/security',
    '@wakeelcheck/visibility',
  ],
  // العنوان وcanonical وhreflang في <head> لكل زائر. بدونه يبثّ Next 15 الوصفَ
  // في <body> للصفحات الديناميكية (مثل /fix)، حتى لـGooglebot.
  htmlLimitedBots: /.*/,
  // أدلّةٌ دُمجت في أخواتها: كلّ رابطٍ قديم إلى بيته الجديد بـ301.
  async redirects() {
    return guideRedirects();
  },
  // صفحة سلة تُفتح داخل إطارٍ في لوحة التاجر، ولا يؤطّرها أحدٌ غير سلة.
  async headers() {
    return [
      {
        source: '/salla/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: 'frame-ancestors https://s.salla.sa https://*.salla.sa https://*.salla.group',
          },
        ],
      },
    ];
  },
};

export default config;
