import { NextResponse } from 'next/server';
import { archive, leads, mailer, monitors, storeKind, subscriptions } from '@/lib/scans';
import { checkoutTarget } from '@/lib/billing';
import { verifierFromEnv } from '@/lib/turnstile';
import { isDemo, llmKeys } from '@/lib/llm-env';
import { aiModeProvider } from '@wakeelcheck/engines';

/**
 * ما يحتاج الرئيس أن يراه بعد ضبط المتغيّرات في Vercel:
 *
 * - `demo: false` ← مفتاح النموذج يعمل، والموقع ليس تجريبياً.
 * - `store: "redis"` ← الحدود والكاش والنتائج مشتركة بين النسخ.
 * - `human: true` ← Turnstile مُفعَّل بمفتاحيه معاً.
 * - `archive: true` ← التقارير تبقى دائماً، وروابطها لا تنتهي.
 * - `monitoring: true` ← القاعدة و`CRON_SECRET` معاً: المتابعة الأسبوعية تعمل.
 * - `billing: true` ← رابط الدفع وسرّ الإشعار والقاعدة معاً: الاشتراك يفتح المتابعة.
 * - `creem: true` ← مفتاح Creem وسرّ إشعاره والمنتج الشهري والقاعدة: الاشتراك عبر Creem يعمل.
 * - `mail: true` ← مفتاح Resend وعنوان المرسِل: النشرة الأسبوعية تُرسل.
 * - `emailGate: true` ← الفحص الثاني يطلب بريداً (`EMAIL_GATE` ليس `off`).
 * - `leads: true` ← البريد يُحفظ في جدول `leads` بالقاعدة.
 * - `aiMode: "serpapi"` ← من يجيب عن Google AI Mode فعلاً (أو `dataforseo`، أو `null`).
 *
 * لا قيمة متغيّر هنا ولا جزءٌ منها — القاعدة 01. اسم المخزن فقط.
 */
export function GET() {
  return NextResponse.json({
    ok: true,
    service: 'wakeelcheck',
    demo: isDemo(llmKeys((name) => process.env[name])),
    store: storeKind,
    human: verifierFromEnv((name) => process.env[name]) !== null,
    archive: archive !== null,
    monitoring: monitors !== null && (process.env['CRON_SECRET'] ?? '') !== '',
    billing:
      subscriptions !== null &&
      (process.env['LEMONSQUEEZY_WEBHOOK_SECRET'] ?? '') !== '' &&
      checkoutTarget(process.env['LEMONSQUEEZY_CHECKOUT_URL'], 'example.com', 'ar') !== null,
    creem:
      subscriptions !== null &&
      (process.env['CREEM_API_KEY'] ?? '') !== '' &&
      (process.env['CREEM_WEBHOOK_SECRET'] ?? '') !== '' &&
      (process.env['CREEM_PRODUCT_MONTHLY'] ?? '') !== '',
    mail: mailer !== null,
    emailGate: (process.env['EMAIL_GATE'] ?? '').trim().toLowerCase() !== 'off',
    leads: leads !== null,
    aiMode: aiModeProvider({
      openaiApiKey: null,
      dataforseoLogin: process.env['DATAFORSEO_LOGIN'] ?? null,
      dataforseoPassword: process.env['DATAFORSEO_PASSWORD'] ?? null,
      perplexityApiKey: null,
      serpApiKey: process.env['SERPAPI_KEY']?.trim() || null,
      aiModeSource: process.env['AI_MODE_SOURCE']?.trim().toLowerCase() || null,
    }),
  });
}
