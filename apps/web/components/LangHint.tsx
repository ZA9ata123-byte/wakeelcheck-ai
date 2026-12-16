'use client';

/**
 * سؤال اللغة: يظهر مرّةً للزائر الذي لم يختر بعد، بالّلغتين. اختياره يُحفظ،
 * ومن بعدُ يدخل مباشرةً بلغته (`LANG_BOOT` في <head>) — انظر lib/lang-hint.ts.
 */

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LANG_KEY, counterpartPath, langAction, type Lang } from '@/lib/lang-hint';

function remember(value: Lang | 'dismissed') {
  try {
    localStorage.setItem(LANG_KEY, value);
  } catch {
    // تخزينٌ معطّل: يعود السؤال في الزيارة القادمة، ولا ضرر.
  }
}

export default function LangHint({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? '/';
  const [suggest, setSuggest] = useState<Lang | null>(null);

  useEffect(() => {
    let chosen: string | null = null;
    try {
      chosen = localStorage.getItem(LANG_KEY);
    } catch {
      chosen = null;
    }
    const action = langAction(lang, navigator.languages ?? [navigator.language], chosen);
    setSuggest(action.kind === 'ask' ? action.suggest : null);
  }, [lang]);

  if (!suggest) return null;
  const other: Lang = lang === 'ar' ? 'en' : 'ar';
  const label = { ar: 'العربية', en: 'English' } as const;
  const stay = (
    <button key={lang} type="button" lang={lang} className={suggest === lang ? 'pick' : ''} onClick={() => { remember(lang); setSuggest(null); }}>
      {label[lang]}
    </button>
  );
  const go = (
    <a key={other} href={counterpartPath(pathname, lang)} hrefLang={other} lang={other} className={suggest === other ? 'pick' : ''} onClick={() => remember(other)}>
      {label[other]}
    </a>
  );
  return (
    <div className="lang-hint" role="region" aria-label="Language · اللغة">
      <span>
        <bdi lang="ar">اختر لغتك</bdi> · <bdi lang="en">Choose your language</bdi>
      </span>
      <span className="lang-choices">{lang === 'ar' ? [stay, go] : [go, stay]}</span>
      <button
        type="button"
        className="lang-close"
        aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
        onClick={() => {
          remember('dismissed');
          setSuggest(null);
        }}
      >
        ×
      </button>
    </div>
  );
}
