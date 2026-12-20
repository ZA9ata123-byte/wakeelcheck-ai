import { handleCreemCheckout } from '@/lib/creem';
import { SITE } from '@/lib/seo';

/** ينشئ جلسة دفع Creem ويُرجع رابطها. المنطق في `lib/creem.ts` ويُختبر هناك. */
export async function GET(req: Request): Promise<Response> {
  const res = await handleCreemCheckout(req, {
    apiKey: process.env['CREEM_API_KEY'],
    monthly: process.env['CREEM_PRODUCT_MONTHLY'],
    yearly: process.env['CREEM_PRODUCT_YEARLY'],
    fix: process.env['CREEM_PRODUCT_FIX'],
    care: process.env['CREEM_PRODUCT_CARE'],
    care3: process.env['CREEM_PRODUCT_CARE3'],
    site: SITE,
  });
  // رابطٌ عاديّ (`go=1`) لا يعرض JSON لزائر: إن تعذّر الدفع يعود إلى الصفحة بتنبيه.
  if (new URL(req.url).searchParams.get('go') === '1' && res.status !== 303) {
    return Response.redirect(`${SITE}/fix?pay=unavailable`, 303);
  }
  return res;
}
