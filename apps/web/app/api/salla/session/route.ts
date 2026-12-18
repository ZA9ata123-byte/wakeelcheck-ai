import { tokenKey } from '@/lib/salla';
import { handleSallaSession } from '@/lib/salla-embed';
import { sallaStores } from '@/lib/scans';

/** رمز الإطار من سلة ← جلسةٌ لنا. المنطق في `lib/salla-embed.ts`. */
export function POST(req: Request): Promise<Response> {
  return handleSallaSession(req, {
    appId: process.env['SALLA_APP_ID'],
    key: tokenKey(process.env['SALLA_TOKEN_KEY']),
    book: sallaStores,
    now: () => new Date(),
  });
}
