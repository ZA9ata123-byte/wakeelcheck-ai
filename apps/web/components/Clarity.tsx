import Script from 'next/script';
import { CLARITY_ID, clarityBootstrap, clarityId } from '@/lib/clarity';

export default function Clarity() {
  const id = clarityId(CLARITY_ID);
  if (id === null) return null;
  return (
    <Script id="clarity-init" strategy="afterInteractive">
      {clarityBootstrap(id)}
    </Script>
  );
}
