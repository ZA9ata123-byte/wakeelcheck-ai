/**
 * صفحة الشركاء — برنامج الأفلييت عبر Creem. بلا JavaScript.
 * لا نعد بما لم نضبطه: النسبة ومدّة التتبّع من lib/affiliate.ts وتطابق Creem.
 */

import { AFFILIATE } from '@/lib/affiliate';
import { SiteFooter, SiteHeader } from '@/components/Chrome';

const C = {
  ar: {
    title: 'برنامج التسويق بالعمولة من AITCHEK — 25٪ من كلّ مبيعة',
    lead: `اربح ${AFFILIATE.commission}٪ من كلّ مبيعةٍ تأتي عبر رابطك. لصانعي المحتوى والوكالات ومستشاري التجارة الإلكترونية الذين يعرّفون التجّار بأدواتٍ تنفعهم.`,
    whatH: 'ما هو التسويق بالعمولة؟',
    whatP: 'التسويق بالعمولة (الأفلييت) أن تعرّف جمهورك بمنتجٍ برابطٍ خاصّ بك، فتربح نسبةً من كلّ مبيعةٍ تأتي عبره. لا تشتري شيئاً ولا تخزّن شيئاً ولا تخدم الزبون: المنتج والدفع والدعم علينا، والتعريف عليك.',
    earnH: 'كم تربح',
    earnP: `${AFFILIATE.commission}٪ من كلّ مبيعة: اشتراكٌ شهري بـ39$ يعطيك 9.75$، واشتراكٌ سنوي بـ390$ يعطيك 97.50$. تُحسب العمولة وتُصرف حسب شروط Creem للشركاء.`,
    how: 'كيف يعمل',
    steps: [
      'انضمّ إلى البرنامج — مجاناً، عبر Creem، منصّة الدفع التي نبيع بها.',
      'تحصل على رابطك الخاص. شاركه في فيديو أو مقال أو مع عملائك.',
      `من يضغط رابطك ويشترك خلال ${AFFILIATE.cookieDays} يوماً تُحسب لك عمولته.`,
      'تتابع النقرات والمبيعات والأرباح في لوحتك عند Creem، وتسحبها بتحويل بنكي.',
    ],
    who: 'لمن هذا البرنامج',
    whoP: 'لمن يتحدّث إلى أصحاب المتاجر: قنوات التجارة الإلكترونية والسيو، ووكالات Shopify وسلة وزد، ومستشاري التسويق. ما تعرضه على جمهورك أداةٌ مجانية أوّلاً — فحص الزواحف وllms.txt وrobots.txt — ثم فحصٌ يريه ما يقوله ChatGPT عن متجره.',
    rules: 'قواعد بسيطة',
    rulesList: [
      'لا إعلانات مدفوعة على اسم AITCHEK، ولا رسائل جماعية غير مطلوبة.',
      'لا وعود بالظهور في ChatGPT أو Google: نحن نقيس، ولا نضمن.',
      'تُصرف العمولات حسب شروط Creem للشركاء.',
    ],
    cta: 'انضمّ إلى البرنامج',
  },
  en: {
    title: 'AITCHEK affiliate program — earn 25% on AI SEO sales',
    lead: `Earn ${AFFILIATE.commission}% of every sale that comes through your link. For creators, agencies and e-commerce consultants who introduce merchants to tools that help them.`,
    whatH: 'What is an affiliate program?',
    whatP: 'You introduce your audience to a product with a link that is yours, and earn a share of every sale that comes through it. You buy nothing, stock nothing and support no one: the product, payments and support are on us; the introduction is on you.',
    earnH: 'How much you earn',
    earnP: `${AFFILIATE.commission}% of every sale: a $39 monthly subscription earns you $9.75, and a $390 yearly subscription earns you $97.50. Commissions are tracked and paid under Creem’s partner terms.`,
    how: 'How it works',
    steps: [
      'Join the program — free, through Creem, the payment platform we sell with.',
      'Get your own link. Share it in a video, an article, or with your clients.',
      `Anyone who clicks your link and subscribes within ${AFFILIATE.cookieDays} days counts as your referral.`,
      'Track clicks, sales and earnings in your Creem dashboard, and withdraw by bank transfer.',
    ],
    who: 'Who it is for',
    whoP: 'Anyone who talks to store owners: e-commerce and SEO channels, Shopify, Salla and Zid agencies, marketing consultants. What you show your audience is a free tool first — the crawler, llms.txt and robots.txt tools — then a scan that shows what ChatGPT says about their store.',
    rules: 'Simple rules',
    rulesList: [
      'No paid ads on the AITCHEK name, and no unsolicited bulk messages.',
      'No promises of appearing in ChatGPT or Google: we measure, we do not guarantee.',
      'Commissions are paid under Creem’s partner terms.',
    ],
    cta: 'Join the program',
  },
} as const;

export default function Partners({ lang }: { lang: 'ar' | 'en' }) {
  const c = C[lang];
  return (
    <>
      <SiteHeader lang={lang} other={lang === 'ar' ? '/en/partners' : '/partners'} />
      <main id="main" className="container legal-page">
        <span className="eyebrow">AITCHEK</span>
        <h1>{c.title}</h1>
        <p>{c.lead}</p>
        <h2>{c.whatH}</h2>
        <p>{c.whatP}</p>
        <h2>{c.earnH}</h2>
        <p>{c.earnP}</p>
        <h2>{c.how}</h2>
        <ol>
          {c.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p>
          <a className="button primary" href={AFFILIATE.joinUrl} rel="noopener">
            {c.cta}
          </a>
        </p>
        <h2>{c.who}</h2>
        <p>{c.whoP}</p>
        <h2>{c.rules}</h2>
        <ul>
          {c.rulesList.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
