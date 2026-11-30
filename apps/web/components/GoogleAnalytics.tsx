import Script from 'next/script';
import { gaBootstrap, gaId } from '@/lib/ga';

/** لا شيء يُحمَّل بلا معرّف صحيح في البيئة. */
export default function GoogleAnalytics() {
  const id = gaId(process.env.NEXT_PUBLIC_GA_ID);
  if (id === null) return null;
  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">
        {gaBootstrap(id)}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
    </>
  );
}
