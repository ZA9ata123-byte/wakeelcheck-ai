import { handleOnboarding } from '@/lib/onboarding';
import { mailer, onboarding, store } from '@/lib/scans';

/** استمارة البدء بعد دفع خدمة. المنطق في `lib/onboarding.ts` ويُختبر هناك. */
export function POST(req: Request): Promise<Response> {
  const book = onboarding;
  return handleOnboarding(req, {
    store,
    save: book === null ? null : (form) => book.add(form),
    mailer,
    alertTo: process.env['ALERT_EMAIL']?.trim() || null,
    env: (name) => process.env[name],
    now: () => new Date(),
  });
}
