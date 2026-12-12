import { after } from 'next/server';
import { handleScanPost } from '@/lib/scan-post';
import { leads, startScan, store } from '@/lib/scans';
import { verifierFromEnv } from '@/lib/turnstile';

/**
 * سقف المنصّة بالثواني. يجب أن يطابق `PLATFORM_LIMIT_MS` في `lib/launch.ts`.
 *
 * Next يقرؤه نصّاً ثابتاً عند البناء لا تعبيراً، فلا يمكن استيراده من هناك.
 * فالرقم مكرَّر مضطرّاً، واختبارٌ في `test/launch.test.ts` يحرس تطابقهما.
 */
export const maxDuration = 120;

/** `null` حين لا يكتمل زوج المفاتيح — فلا يُطالب الزائر برمزٍ لن يصل. */
const verifyHuman = verifierFromEnv((name) => process.env[name]);

/** `null` بلا قاعدة: يُطلب البريد ولا يُحفظ — فلا يُشغَّل الشرط قبل القاعدة. */
const book = leads;
type LeadInput = { email: string; domain: string; scanId: string; locale: string };

/**
 * المنطق كلّه في `lib/scan-post.ts` ويُختبر هناك. هذا محوّلٌ يحقن العالم:
 * المخزن، والبيئة، والساعة، و`after()` — وهو ما يضمن أن الفحص الذي يكمل
 * خلف الردّ يكمل فعلاً، لا أن يُترك لحظّ المنصّة.
 */
export function POST(req: Request): Promise<Response> {
  return handleScanPost(req, {
    store,
    start: startScan,
    schedule: (task) => after(task),
    env: (name) => process.env[name],
    now: () => new Date(),
    verifyHuman,
    ...(book === null
      ? {}
      : { saveLead: (lead: LeadInput) => book.add({ ...lead, createdAt: new Date() }) }),
  });
}
