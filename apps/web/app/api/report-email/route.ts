import { after } from 'next/server';
import { handleReportEmail } from '@/lib/report-email';
import { getScan, leads, mailer, store } from '@/lib/scans';

/** المنطق في `lib/report-email.ts` ويُختبر هناك. هنا يُحقن العالم فقط. */
export function POST(req: Request): Promise<Response> {
  const book = leads;
  return handleReportEmail(req, {
    store,
    getScan,
    mailer,
    site: process.env['SITE_URL']?.trim() || 'https://aitchek.online',
    env: (name) => process.env[name],
    schedule: (task) => after(task),
    now: () => new Date(),
    ...(book === null ? {} : { saveLead: (lead) => book.add({ ...lead, createdAt: new Date() }) }),
  });
}
