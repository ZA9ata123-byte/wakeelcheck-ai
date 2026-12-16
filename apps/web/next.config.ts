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
  // أدلّةٌ دُمجت في أخواتها: كلّ رابطٍ قديم إلى بيته الجديد بـ301.
  async redirects() {
    return guideRedirects();
  },
};

export default config;
