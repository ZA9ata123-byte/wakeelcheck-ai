import { handleIndexNowCron } from '@/lib/indexnow';

/** يستدعيه Vercel Cron يومياً. المنطق في `lib/indexnow.ts` ويُختبر هناك. */
export function GET(req: Request): Promise<Response> {
  return handleIndexNowCron(req, { secret: process.env['CRON_SECRET'], now: () => new Date() });
}
