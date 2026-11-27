'use client';

/**
 * شريط اقتراح اللغة: يظهر حين تختلف لغة المتصفّح عن لغة الصفحة، ويُغلق
 * ويُتذكّر. لا تحويل تلقائي — انظر lib/lang-hint.ts.
 */

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { counterpartPath, suggestLang, type Lang } from '@/lib/lang-hint';

const KEY = 'aitchek-lang';
const COPY = {
  ar: { text: 'هذه الصفحة متوفّرة بالعربية', go: 'اقرأ بالعربية', close: 'إغلاق' },
  en: { text: 'This page is available in English', go: 'Read in English', close: 'Close' },
} as const;

function remember(value: string) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // تخزينٌ معطّل: يعود الشريط في الزيارة القادمة، ولا ضرر.
  }
}

export default function LangHint({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? '/';
  const [want, setWant] = useState<Lang | null>(null);

  useEffect(() => {
    let chosen: string | null = null;
    try {
      chosen = localStorage.getItem(KEY);
    } catch {
      chosen = null;
    }
    setWant(suggestLang(lang, navigator.languages ?? [navigator.language], chosen));
  }, [lang]);

  if (!want) return null;
  const c = COPY[want];
  return (
    <div className="lang-hint" role="region" lang={want} dir={want === 'ar' ? 'rtl' : 'ltr'}>
      <span>{c.text}</span>
      <a href={counterpartPath(pathname, lang)} hrefLang={want} onClick={() => remember(want)}>
        {c.go}
      </a>
      <button
        type="button"
        aria-label={c.close}
        onClick={() => {
          remember('dismissed');
          setWant(null);
        }}
      >
        ×
      </button>
    </div>
  );
}
