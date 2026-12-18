import { handleSallaWebhook, tokenKey } from '@/lib/salla';
import { sallaStores } from '@/lib/scans';

/** إشعارات سلة: التثبيت والإزالة. المنطق في `lib/salla.ts` ويُختبر هناك. */
export function POST(req: Request): Promise<Response> {
  return handleSallaWebhook(req, {
    secret: process.env['SALLA_WEBHOOK_SECRET'],
    key: tokenKey(process.env['SALLA_TOKEN_KEY']),
    book: sallaStores,
    now: () => new Date(),
  });
}
