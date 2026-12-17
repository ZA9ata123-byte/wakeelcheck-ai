/**
 * جسر الإطار مع لوحة سلة — بلا حزمة.
 *
 * بروتوكول `@salla.sa/embedded-sdk@0.2.7` كما هو في شيفرتها: رسائل
 * `postMessage` بأسماء `embedded::…`. نكتبه هنا بدل تحميل الحزمة من CDN لأن
 * نسختها للمتصفّح تقرأ `process.env` داخل مستقبِل الرسائل، فتسقط حين لا يوجد
 * `process` — ولأن سكربتاً من طرفٍ ثالث في صفحةٍ تحمل جلسة تاجرٍ بابٌ لا حاجة
 * إليه. ستّ رسائل لا أكثر: جاهزية الإطار، السياق، الجاهزية، العنوان، الوضع،
 * طلب رمزٍ جديد.
 *
 * لا يُقبل سياقٌ إلا من أصول سلة نفسها (القائمة نفسها في الحزمة).
 */

const PREFIX = 'embedded::';
export const BRIDGE_EVENTS = {
  iframeReady: `${PREFIX}iframe.ready`,
  provide: `${PREFIX}context.provide`,
  ready: `${PREFIX}ready`,
  destroy: `${PREFIX}destroy`,
  refresh: `${PREFIX}auth.refresh`,
  setTitle: `${PREFIX}page.setTitle`,
  themeChange: `${PREFIX}theme.change`,
} as const;

const PROTOCOL_VERSION = '0.2.7';
const INIT_TIMEOUT_MS = 10_000;

export type SallaTheme = 'light' | 'dark';

export interface SallaLayout {
  theme: SallaTheme;
  locale: string;
}

/** أصلٌ من لوحة سلة أو متاجرها التجريبية. */
export function isSallaOrigin(origin: string): boolean {
  let host: string;
  try {
    const u = new URL(origin);
    if (u.protocol !== 'https:') return false;
    host = u.hostname.toLowerCase();
  } catch {
    return false;
  }
  return host === 's.salla.sa' || host.endsWith('.salla.sa') || host.endsWith('.salla.group');
}

interface BridgeMessage {
  event: string;
  payload: Record<string, unknown>;
}

function readMessage(e: MessageEvent): BridgeMessage | null {
  if (!isSallaOrigin(e.origin)) return null;
  const data = e.data as { event?: unknown; payload?: unknown } | null;
  if (data === null || typeof data !== 'object' || typeof data.event !== 'string') return null;
  const payload = typeof data.payload === 'object' && data.payload !== null ? (data.payload as Record<string, unknown>) : {};
  return { event: data.event, payload };
}

export interface SallaBridge {
  /** يسلّم الإطار ويستلم السياق. يرفض بعد 10 ثوانٍ بلا ردّ. */
  init(): Promise<SallaLayout>;
  ready(): void;
  setTitle(title: string): void;
  refresh(): void;
  destroy(): void;
  onTheme(cb: (theme: SallaTheme) => void): () => void;
  /** داخل إطارٍ أصلاً؟ خارجه لا لوحة تجيب. */
  embedded: boolean;
}

export function sallaBridge(win: Window = window): SallaBridge {
  const parent = win.parent !== win ? win.parent : null;

  const send = (event: string, payload: Record<string, unknown> = {}): void => {
    // لا نعرف أصل اللوحة قبل أن تكلّمنا، والحزمة نفسها ترسل إلى '*'. لا
    // نرسل فيها شيئاً سرّياً: أسماء أحداثٍ وعنوان صفحة.
    parent?.postMessage(
      { event, payload, timestamp: Date.now(), source: 'embedded-app', metadata: { version: PROTOCOL_VERSION } },
      '*'
    );
  };

  const listeners = new Set<(e: MessageEvent) => void>();
  const listen = (fn: (msg: BridgeMessage) => void): (() => void) => {
    const handler = (e: MessageEvent): void => {
      const msg = readMessage(e);
      if (msg !== null) fn(msg);
    };
    win.addEventListener('message', handler);
    listeners.add(handler);
    return () => {
      win.removeEventListener('message', handler);
      listeners.delete(handler);
    };
  };

  return {
    embedded: parent !== null,
    init() {
      return new Promise<SallaLayout>((resolve, reject) => {
        const stop = listen((msg) => {
          if (msg.event !== BRIDGE_EVENTS.provide) return;
          stop();
          clearTimeout(timer);
          const layout = (msg.payload['layout'] ?? {}) as { theme?: unknown; locale?: unknown };
          resolve({
            theme: layout.theme === 'dark' ? 'dark' : 'light',
            locale: typeof layout.locale === 'string' ? layout.locale : 'ar',
          });
        });
        const timer = setTimeout(() => {
          stop();
          reject(new Error('salla_init_timeout'));
        }, INIT_TIMEOUT_MS);
        send(BRIDGE_EVENTS.iframeReady, { height: win.document.documentElement.scrollHeight });
      });
    },
    ready: () => send(BRIDGE_EVENTS.ready),
    setTitle: (title) => send(BRIDGE_EVENTS.setTitle, { title }),
    refresh: () => send(BRIDGE_EVENTS.refresh),
    destroy() {
      send(BRIDGE_EVENTS.destroy);
      listeners.forEach((h) => win.removeEventListener('message', h));
      listeners.clear();
    },
    onTheme: (cb) =>
      listen((msg) => {
        if (msg.event !== BRIDGE_EVENTS.themeChange) return;
        cb(msg.payload['theme'] === 'dark' ? 'dark' : 'light');
      }),
  };
}
