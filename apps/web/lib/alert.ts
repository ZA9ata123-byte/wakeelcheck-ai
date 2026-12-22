/**
 * تنبيه الرئيس حين يحتاج مزوّدٌ تدخّلاً: رصيدٌ نفد، مفتاحٌ رُفض، سقفٌ بُلغ.
 *
 * مرّةً لكلّ محرّك ورمز في اليوم — لا رسالة مع كلّ فحص. يُكتب دائماً في
 * Logs، ويُرسل بالبريد إلى `ALERT_EMAIL` إن ضُبط Resend. لا مفتاح ولا بريد
 * زائر في الرسالة (القاعدة 01): المحرّك، والرمز، والمزوّد، والنطاق.
 */

import type { KeyValueStore } from '@wakeelcheck/limits';
import type { ProviderFailure } from './coverage';
import type { Mailer } from './mailer';

export interface AlertDeps {
  store: KeyValueStore;
  mailer: Mailer | null;
  to: string | null;
  site: string;
  now(): Date;
}

const HINT: Record<number, string> = {
  401: 'المفتاح مرفوض — راجع المفتاح في Vercel.',
  402: 'الرصيد نفد أو الاشتراك انتهى — اشحن عند المزوّد.',
  403: 'الوصول مرفوض — راجع المفتاح وصلاحياته.',
  429: 'السقف بُلغ — انتظر أو ارفع الخطة.',
  500: 'عطلٌ داخليّ عند المزوّد — غالباً مؤقّت. راجع صفحة حالته.',
  502: 'عطلٌ عند المزوّد — غالباً مؤقّت.',
  503: 'المزوّد متوقّف مؤقّتاً — غالباً يرجع خلال دقائق.',
  504: 'المزوّد بطيء أو متوقّف — غالباً مؤقّت.',
};

export async function alertOwner(
  failures: readonly ProviderFailure[],
  ctx: { domain: string; scanId: string },
  deps: AlertDeps
): Promise<number> {
  const day = deps.now().toISOString().slice(0, 10);
  const fresh: ProviderFailure[] = [];
  for (const f of failures) {
    // الاحتياطيّ يبقى حتى يتجدّد الشهر: مرّةً في الشهر تكفي.
    const key = f.reserved === true ? `alert:reserve:${day.slice(0, 7)}` : `alert:${f.engine}:${f.status ?? 'net'}:${day}`;
    if ((await deps.store.get(key)) !== null) continue;
    await deps.store.set(key, '1', (f.reserved === true ? 35 : 2) * 24 * 60 * 60);
    if (!fresh.some((x) => x.engine === f.engine && x.status === f.status)) fresh.push(f);
  }
  if (fresh.length === 0) return 0;

  const lines = fresh.map((f) =>
    f.reserved === true
      ? 'Google · SerpApi — بلغنا الاحتياطيّ: ما بقي من بحوث الشهر للمشتركين. الفحص المجاني يكمل بـChatGPT وحده حتى يتجدّد الشهر أو تُرفع الخطة.'
      : `${f.engine} · HTTP ${f.status ?? '—'}${f.provider === null ? '' : ` · ${f.provider}`} — ${HINT[f.status ?? 0] ?? ''}`
  );
  console.error(`[alert] provider needs attention: ${lines.join(' | ')} (scan ${ctx.scanId})`);

  if (deps.mailer !== null && deps.to !== null && deps.to !== '') {
    const report = `${deps.site.replace(/\/+$/, '')}/?r=${encodeURIComponent(ctx.scanId)}`;
    const text = [
      'مزوّدٌ يحتاج تدخّلاً — جزءٌ من الفحوص لا يُقاس حتى يُصلح.',
      '',
      ...lines,
      '',
      `آخر فحصٍ تأثّر: ${ctx.domain}`,
      report,
      '',
      'هذا التنبيه يصل مرّة في اليوم لكلّ عطل، ومرّة في الشهر للاحتياطيّ.',
    ].join('\n');
    await deps.mailer({
      to: deps.to,
      subject: `⚠️ AITCHEK: ${fresh.map((f) => (f.reserved === true ? 'بحوث Google بلغت الاحتياطيّ' : `${f.engine} HTTP ${f.status ?? '—'}`)).join('، ')}`,
      text,
      html: `<pre style="font-family:Tahoma,Arial,sans-serif;white-space:pre-wrap;direction:rtl">${text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')}</pre>`,
    });
  }
  return fresh.length;
}
