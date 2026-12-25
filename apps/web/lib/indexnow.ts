/**
 * IndexNow — نبلغ Bing (ومنه Copilot) وYandex وغيرهما بما تغيّر، فيزحفون إليه
 * في ساعات بدل أيام. Google لا يعتمده: له الخريطة بتواريخها الحقيقية.
 *
 * المفتاح عامٌّ بطبيعته — يُنشر في جذر الموقع ليثبت أن الإبلاغ منّا — فليس
 * سرّاً، ويُكتب هنا. ما يُحرس هو المسار: لا يستدعيه إلا Vercel Cron بـCRON_SECRET.
 * ونبلغ ما تغيّر فقط: إبلاغ الكلّ كلّ يوم يُعدّ إغراقاً.
 */

import { authorized } from './cron';
import { PAGES, SITE } from './seo';

export const INDEXNOW_KEY = '75d6bf5877acd12852a25d162e7b8bfb';
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

const abs = (path: string): string => `${SITE}${path === '/' ? '' : path}` || SITE;

/** روابط الصفحات التي تغيّرت خلال `days` يوماً قبل `now`، بلغتيها. */
export function changedUrls(now: Date, days: number): string[] {
  const since = now.getTime() - days * 86_400_000;
  return PAGES.filter((p) => {
    const t = Date.parse(`${p.updated}T00:00:00Z`);
    return t >= since && t <= now.getTime();
  }).flatMap((p) => [p.ar, p.en].filter((x): x is string => x !== null).map(abs));
}

export interface IndexNowDeps {
  secret: string | undefined;
  fetch?: typeof fetch;
  now: () => Date;
}

export async function handleIndexNowCron(req: Request, deps: IndexNowDeps): Promise<Response> {
  if (deps.secret === undefined || deps.secret === '') return Response.json({ error: 'disabled' }, { status: 503 });
  if (!authorized(req, deps.secret)) return Response.json({ error: 'unauthorized' }, { status: 401 });

  const urlList = changedUrls(deps.now(), 2);
  if (urlList.length === 0) return Response.json({ submitted: 0 });

  try {
    const res = await (deps.fetch ?? fetch)(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList }),
    });
    return Response.json({ submitted: urlList.length, status: res.status }, { status: res.ok ? 200 : 502 });
  } catch {
    return Response.json({ submitted: 0, error: 'unreachable' }, { status: 502 });
  }
}
