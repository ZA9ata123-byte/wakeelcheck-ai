import { safeFetch } from '@wakeelcheck/fetcher';
import { handleLlmsCheck } from '@/lib/llms-check';
import { store } from '@/lib/scans';

/** فاحص llms.txt. المنطق في `lib/llms-check.ts` ويُختبر هناك. */
export function GET(req: Request): Promise<Response> {
  return handleLlmsCheck(req, {
    fetch: (url, opts) => safeFetch(url, opts),
    store,
    salt: process.env['IP_HASH_SALT'] ?? 'dev-salt',
  });
}
