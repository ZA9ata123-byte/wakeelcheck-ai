import { handleCreemWebhook } from '@/lib/creem';
import { monitors, subscriptions } from '@/lib/scans';

/** إشعارات Creem. المنطق في `lib/creem.ts` ويُختبر هناك. */
export function POST(req: Request): Promise<Response> {
  return handleCreemWebhook(req, {
    secret: process.env['CREEM_WEBHOOK_SECRET'],
    ledger: subscriptions,
    registry: monitors,
  });
}
