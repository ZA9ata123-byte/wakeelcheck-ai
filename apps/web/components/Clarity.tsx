import Script from 'next/script';
import { clarityBootstrap, clarityId } from '@/lib/clarity';

/** Microsoft Clarity إن وُضع معرّفه في البيئة وصحّ، وإلا لا شيء. */
export default function Clarity() {
  const id = clarityId(process.env.NEXT_PUBLIC_CLARITY_ID);
  if (id === null) return null;
  return (
    <Script id="clarity-init" strategy="afterInteractive">
      {clarityBootstrap(id)}
    </Script>
  );
}
