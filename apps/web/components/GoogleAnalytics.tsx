import Script from 'next/script';
import { GA_ID, gaBootstrap, gaId } from '@/lib/ga';

/** معرّف البيئة إن وُجد وصحّ، وإلا معرّف AITCHEK. */
export default function GoogleAnalytics() {
  const id = gaId(process.env.NEXT_PUBLIC_GA_ID) ?? gaId(GA_ID);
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
