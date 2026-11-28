'use client';

/** يحفظ رمز creem_ref عند الهبوط من رابط شريك — انظر lib/affiliate.ts. */

import { useEffect } from 'react';
import { REF_KEY, refFromSearch } from '@/lib/affiliate';

export default function AffiliateCapture() {
  useEffect(() => {
    const ref = refFromSearch(window.location.search);
    if (ref === null) return;
    try {
      localStorage.setItem(REF_KEY, ref);
    } catch {
      // تخزينٌ معطّل: يبقى كوكي Creem على نطاقه.
    }
  }, []);
  return null;
}
