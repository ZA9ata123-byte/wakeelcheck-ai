'use client';

/**
 * صفحة aitchek داخل لوحة سلة.
 *
 * بلا ترويسة ولا قائمة (إرشادات سلة: اللوحة هي الإطار). التاجر يرى متجره،
 * ويضغط فيُفحص ظهوره في محرّكات الذكاء الاصطناعي، ويرى الخلاصة هنا والتقرير
 * الكامل في صفحةٍ جديدة.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { sallaBridge, type SallaBridge, type SallaTheme } from '@/lib/salla-bridge';

type Lang = 'ar' | 'en';

interface StoreView {
  name: string | null;
  url: string | null;
  scanUrl: string | null;
}

interface Summary {
  id: string;
  mentioned: number;
  total: number;
  rival: string | null;
}

type View =
  | { kind: 'connecting' }
  | { kind: 'outside' }
  | { kind: 'not_installed' }
  | { kind: 'error'; reason: string }
  | { kind: 'ready'; store: StoreView }
  | { kind: 'scanning'; store: StoreView; scanId: string }
  | { kind: 'done'; store: StoreView; summary: Summary };

const COPY = {
  ar: {
    title: 'ظهورك في الذكاء الاصطناعي',
    connecting: 'نتصل بمتجرك…',
    outsideTitle: 'افتح التطبيق من لوحة سلة',
    outside: 'هذه الصفحة تعمل داخل لوحة تحكّم متجرك في سلة: التطبيقات ← aitchek.',
    notInstalledTitle: 'التطبيق غير مثبّت على هذا المتجر',
    notInstalled: 'ثبّته من متجر تطبيقات سلة ثم افتحه من جديد. إن كان مثبّتاً، احذفه وثبّته مرّة أخرى.',
    errorTitle: 'تعذّر الاتصال الآن',
    error: 'أعد فتح الصفحة بعد قليل. إن تكرّر هذا فراسلنا من صفحة الدعم.',
    lead: 'هل تذكر محرّكات الذكاء الاصطناعي متجرك حين يسأل الزبون؟ نسأل ChatGPT وGoogle AI Mode أسئلة الشراء في مجالك ونريك من يُذكر.',
    yourStore: 'متجرك',
    domainLabel: 'دومين متجرك',
    domainHint: 'متجرك على رابط سلة المشترك، فاكتب دومينك الخاصّ إن كان لك دومين.',
    scan: 'افحص ظهور متجري',
    scanning: 'نسأل المحرّكات الآن… يأخذ هذا دقيقة إلى دقيقتين.',
    mentioned: (n: number, t: number) => `ذُكر متجرك في ${n} من ${t} إجابة`,
    rival: (name: string) => `أكثر من يُذكر مكانك: ${name}`,
    noRival: 'لم يُذكر منافسٌ واضح في هذه الإجابات.',
    open: 'افتح التقرير الكامل',
    again: 'فحص جديد',
    errors: {
      url_required: 'اكتب دومين متجرك أوّلاً.',
      invalid_url: 'هذا لا يبدو دوميناً صحيحاً.',
      own_domain_required: 'نحتاج دومين متجرك الخاصّ، لا رابط سلة المشترك.',
      rate_limited: 'استعملت فحوص اليوم لهذا المتجر. جرّب غداً.',
      budget_exceeded: 'الخدمة مزدحمة الآن. جرّب بعد قليل.',
      session_required: 'انتهت الجلسة. أعد فتح التطبيق من لوحة سلة.',
      failed: 'لم يكتمل الفحص. جرّب مرّة أخرى.',
      default: 'حدث خطأ. جرّب مرّة أخرى.',
    } as Record<string, string>,
  },
  en: {
    title: 'Your AI visibility',
    connecting: 'Connecting to your store…',
    outsideTitle: 'Open the app from your Salla dashboard',
    outside: 'This page runs inside your Salla store dashboard: Apps → aitchek.',
    notInstalledTitle: 'The app is not installed on this store',
    notInstalled: 'Install it from the Salla App Store and open it again. If it is installed, remove it and install it again.',
    errorTitle: 'We could not connect just now',
    error: 'Reopen the page in a moment. If it keeps happening, contact us from the support page.',
    lead: 'Do AI engines mention your store when a shopper asks? We ask ChatGPT and Google AI Mode the buying questions in your niche and show who gets named.',
    yourStore: 'Your store',
    domainLabel: 'Your store domain',
    domainHint: 'Your store is on the shared Salla link, so type your own domain if you have one.',
    scan: 'Check my store',
    scanning: 'Asking the engines now… this takes a minute or two.',
    mentioned: (n: number, t: number) => `Your store was named in ${n} of ${t} answers`,
    rival: (name: string) => `Named most in your place: ${name}`,
    noRival: 'No clear competitor was named in these answers.',
    open: 'Open the full report',
    again: 'New check',
    errors: {
      url_required: 'Type your store domain first.',
      invalid_url: 'That does not look like a valid domain.',
      own_domain_required: 'We need your own store domain, not the shared Salla link.',
      rate_limited: 'You have used today’s checks for this store. Try tomorrow.',
      budget_exceeded: 'The service is busy right now. Try again shortly.',
      session_required: 'Your session ended. Reopen the app from your Salla dashboard.',
      failed: 'The check did not finish. Try again.',
      default: 'Something went wrong. Try again.',
    } as Record<string, string>,
  },
} as const;

const POLL_MS = 3_000;
const POLL_LIMIT = 80;
const REFRESH_MARK = 'aitchek-salla-refreshed';

function applyTheme(theme: SallaTheme): void {
  document.documentElement.dataset['theme'] = theme;
}

/** طلب رمزٍ جديد من سلة مرّةً واحدة في الجلسة، فلا تدور الصفحة بلا نهاية. */
function refreshOnce(bridge: SallaBridge): boolean {
  try {
    if (sessionStorage.getItem(REFRESH_MARK) !== null) return false;
    sessionStorage.setItem(REFRESH_MARK, '1');
  } catch {
    return false;
  }
  bridge.refresh();
  return true;
}

function summaryFrom(id: string, scan: unknown): Summary | null {
  const sov = (scan as { shareOfVoice?: { store?: unknown; total?: unknown; top?: { name?: unknown } | null } })
    .shareOfVoice;
  if (sov === undefined || typeof sov.store !== 'number' || typeof sov.total !== 'number') return null;
  const rival = sov.top !== null && sov.top !== undefined && typeof sov.top.name === 'string' ? sov.top.name : null;
  return { id, mentioned: sov.store, total: sov.total, rival };
}

export default function SallaApp() {
  const [lang, setLang] = useState<Lang>('ar');
  const [view, setView] = useState<View>({ kind: 'connecting' });
  const [domain, setDomain] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const session = useRef<string | null>(null);
  const bridge = useRef<SallaBridge | null>(null);
  const t = COPY[lang];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialLang: Lang = params.get('lang') === 'en' ? 'en' : 'ar';
    setLang(initialLang);
    document.documentElement.lang = initialLang;
    document.documentElement.dir = initialLang === 'en' ? 'ltr' : 'rtl';
    applyTheme(params.get('theme') === 'dark' ? 'dark' : 'light');

    const b = sallaBridge();
    bridge.current = b;
    const token = params.get('token');
    if (!b.embedded || token === null || token === '') {
      setView({ kind: 'outside' });
      return;
    }

    const stopTheme = b.onTheme(applyTheme);
    let cancelled = false;

    (async () => {
      try {
        const layout = await b.init();
        applyTheme(layout.theme);
      } catch {
        // بلا سياقٍ من اللوحة نكمل بما في الرابط؛ الجلسة هي ما يهمّ.
      }

      let res: Response;
      try {
        res = await fetch('/api/salla/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
      } catch {
        if (!cancelled) setView({ kind: 'error', reason: 'network' });
        b.ready();
        return;
      }
      if (cancelled) return;

      if (res.status === 401 && refreshOnce(b)) return;
      const body = (await res.json().catch(() => ({}))) as {
        session?: string;
        store?: StoreView;
        error?: string;
      };

      if (res.ok && typeof body.session === 'string' && body.store !== undefined) {
        session.current = body.session;
        try {
          sessionStorage.removeItem(REFRESH_MARK);
        } catch {
          /* لا تخزين في الإطار: لا بأس. */
        }
        setView({ kind: 'ready', store: body.store });
      } else if (body.error === 'not_installed') {
        setView({ kind: 'not_installed' });
      } else {
        setView({ kind: 'error', reason: body.error ?? `http_${res.status}` });
      }
      b.setTitle(COPY[initialLang].title);
      b.ready();
    })();

    return () => {
      cancelled = true;
      stopTheme();
    };
  }, []);

  const poll = useCallback(
    async (store: StoreView, scanId: string) => {
      for (let i = 0; i < POLL_LIMIT; i++) {
        await new Promise((r) => setTimeout(r, POLL_MS));
        let res: Response;
        try {
          res = await fetch(`/api/scan/${encodeURIComponent(scanId)}`);
        } catch {
          continue;
        }
        if (!res.ok) continue;
        const scan = (await res.json().catch(() => null)) as { status?: string } | null;
        if (scan === null) continue;
        if (scan.status === 'done') {
          // تقريرٌ بلا حصّة ظهور يبقى تقريراً: يُفتح كاملاً ولو لم تُلخَّص.
          const summary = summaryFrom(scanId, scan) ?? { id: scanId, mentioned: 0, total: 0, rival: null };
          setView({ kind: 'done', store, summary });
          return;
        }
        if (scan.status === 'failed') break;
      }
      setFormError(COPY[lang].errors['failed'] ?? '');
      setView({ kind: 'ready', store });
    },
    [lang]
  );

  const startScan = async (store: StoreView): Promise<void> => {
    if (busy) return;
    setFormError('');
    if (store.scanUrl === null && domain.trim() === '') {
      setFormError(t.errors['url_required'] ?? '');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/salla/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.current ?? ''}` },
        body: JSON.stringify(store.scanUrl === null ? { url: domain.trim() } : {}),
      });
      const body = (await res.json().catch(() => ({}))) as { scanId?: string; error?: string };
      if (res.ok && typeof body.scanId === 'string') {
        setView({ kind: 'scanning', store, scanId: body.scanId });
        void poll(store, body.scanId);
      } else {
        setFormError(t.errors[body.error ?? ''] ?? t.errors['default'] ?? '');
      }
    } catch {
      setFormError(t.errors['default'] ?? '');
    } finally {
      setBusy(false);
    }
  };

  if (view.kind === 'connecting') {
    return (
      <main className="state-screen">
        <p>{t.connecting}</p>
      </main>
    );
  }

  if (view.kind === 'outside' || view.kind === 'not_installed' || view.kind === 'error') {
    const [title, text] =
      view.kind === 'outside'
        ? [t.outsideTitle, t.outside]
        : view.kind === 'not_installed'
          ? [t.notInstalledTitle, t.notInstalled]
          : [t.errorTitle, t.error];
    return (
      <main className="state-screen">
        <h2>{title}</h2>
        <p>{text}</p>
      </main>
    );
  }

  const { store } = view;
  return (
    <main className="scan-page" style={{ minHeight: 'auto' }}>
      <h1>{t.title}</h1>
      <p>{t.lead}</p>

      <div style={{ marginTop: 24 }}>
        <span className="domain-pill">
          <span>{t.yourStore}</span>
          <bdi>{store.name ?? store.scanUrl ?? store.url ?? '—'}</bdi>
        </span>
      </div>

      {view.kind === 'ready' && (
        <form
          className="scan-form"
          style={{ marginTop: 24 }}
          onSubmit={(e) => {
            e.preventDefault();
            void startScan(store);
          }}
        >
          {store.scanUrl === null && (
            <>
              <p className="micro" style={{ marginBottom: 8 }}>
                {t.domainHint}
              </p>
              <div className="input-shell">
                <input
                  aria-label={t.domainLabel}
                  placeholder="example.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  inputMode="url"
                  autoComplete="off"
                />
                <button className="button primary" type="submit" disabled={busy}>
                  {t.scan}
                </button>
              </div>
            </>
          )}
          {store.scanUrl !== null && (
            <button className="button primary" type="submit" disabled={busy}>
              {t.scan}
            </button>
          )}
          <p className="form-error" role="alert">
            {formError}
          </p>
        </form>
      )}

      {view.kind === 'scanning' && (
        <p className="status-bar" role="status" style={{ justifyContent: 'center' }}>
          {t.scanning}
        </p>
      )}

      {view.kind === 'done' && (
        <section className="aside-section" style={{ marginTop: 24, textAlign: 'start' }}>
          {view.summary.total > 0 && (
            <>
              <h2>{t.mentioned(view.summary.mentioned, view.summary.total)}</h2>
              <p>{view.summary.rival === null ? t.noRival : t.rival(view.summary.rival)}</p>
            </>
          )}
          <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
            <a
              className="button primary"
              href={`/?r=${encodeURIComponent(view.summary.id)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.open}
            </a>
            <button className="button secondary" type="button" onClick={() => setView({ kind: 'ready', store })}>
              {t.again}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
