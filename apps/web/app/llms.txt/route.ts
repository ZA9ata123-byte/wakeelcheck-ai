import { llmsTxt } from '@/lib/llms';

/** /llms.txt — المنطق في `lib/llms.ts` ويُختبر هناك. */
export const dynamic = 'force-static';

export function GET(): Response {
  return new Response(llmsTxt(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
