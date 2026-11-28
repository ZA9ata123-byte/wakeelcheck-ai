import { handleCreemCheckout } from '@/lib/creem';
import { SITE } from '@/lib/seo';

/** ينشئ جلسة دفع Creem ويُرجع رابطها. المنطق في `lib/creem.ts` ويُختبر هناك. */
export function GET(req: Request): Promise<Response> {
  return handleCreemCheckout(req, {
    apiKey: process.env['CREEM_API_KEY'],
    monthly: process.env['CREEM_PRODUCT_MONTHLY'],
    yearly: process.env['CREEM_PRODUCT_YEARLY'],
    site: SITE,
  });
}
