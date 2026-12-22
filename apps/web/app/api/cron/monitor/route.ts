import { handleMonitorCron } from '@/lib/cron';
import { monitorOnce, monitors, notifyMeasured } from '@/lib/scans';

/** كلّ المستحقّين في تشغيلٍ واحد — يطابق `CRON_LIMIT_MS` في `lib/cron.ts`. */
export const maxDuration = 300;

/**
 * يستدعيه Vercel Cron (`vercel.json`) ويرسل `CRON_SECRET` من تلقاء نفسه.
 * المنطق في `lib/cron.ts` ويُختبر هناك.
 */
export function GET(req: Request): Promise<Response> {
  return handleMonitorCron(req, {
    secret: process.env['CRON_SECRET'],
    registry: monitors,
    runOne: monitorOnce,
    notify: notifyMeasured,
    now: () => new Date(),
  });
}
