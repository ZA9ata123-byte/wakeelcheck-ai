'use client';

/**
 * نموذج الفحص في الصفحات الثابتة (سلة، زد) — بشكل نموذج الرئيسية وأصنافه.
 *
 * لا يفحص هنا: يسلّم النطاق إلى الرئيسية (lib/scan-handoff.ts)، وهناك Turnstile
 * وبوّابة البريد والتقرير. وبلا JavaScript يُرسل النموذج `?domain=` إلى الرئيسية
 * فيُملأ الحقل هناك، ولا يبدأ فحصٌ بلا ضغطة.
 */

import { useState } from 'react';
import { checkDomain } from '@/lib/domain-input';
import { stashScan } from '@/lib/scan-handoff';
import { track } from '@/lib/track';

export default function ScanHandoff({ cta, error, note, lang = 'ar' }: { cta: string; error: string; note: string; lang?: 'ar' | 'en' }) {
  const home = lang === 'ar' ? '/' : '/en';
  const [value, setValue] = useState('');
  const [bad, setBad] = useState(false);

  return (
    <form
      className="scan-form landing-form"
      action={home}
      method="get"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const checked = checkDomain(value);
        if (!checked.ok) {
          track('scan_invalid', { reason: checked.reason, lang });
          setBad(true);
          return;
        }
        const domain = checked.domain;
        let store: Storage | undefined;
        try {
          store = window.sessionStorage;
        } catch {
          store = undefined;
        }
        // تخزينٌ محجوب: النطاق في الرابط، فيُملأ الحقل في الرئيسية ويضغط الزائر مرّة.
        window.location.href = stashScan(store, domain) ? home : `${home}?domain=${encodeURIComponent(domain)}`;
      }}
    >
      <label htmlFor="landing-domain" className="sr-only">
        {lang === 'ar' ? 'رابط متجرك' : 'Your website'}
      </label>
      <div className="input-shell">
        <input
          id="landing-domain"
          name="domain"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={253}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (bad) setBad(false);
          }}
          placeholder={lang === 'ar' ? 'yourstore.com' : 'yoursite.com'}
          aria-describedby="landing-domain-error landing-note"
        />
        <button className="button primary" type="submit">
          {cta}
        </button>
      </div>
      <p className="form-error" id="landing-domain-error" role="alert">
        {bad ? error : ''}
      </p>
      <p className="micro" id="landing-note">
        {note}
      </p>
    </form>
  );
}
