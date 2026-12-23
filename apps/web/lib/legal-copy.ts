/**
 * الصفحات القانونية — الشروط، والخصوصية، والاسترجاع.
 *
 * كلّ جملةٍ هنا تصف ما يفعله الكود فعلاً: ما يُجمع، وأين يُحفظ، وكم يبقى.
 * إن تغيّر الكود تغيّرت هذه معه — وعدٌ في صفحةٍ قانونية لا يفي به الكود
 * أسوأ من غيابه.
 */

export type LegalKind = 'terms' | 'privacy' | 'refund';

export interface LegalSection {
  h: string;
  p: readonly string[];
}

export interface LegalDoc {
  title: string;
  updated: string;
  sections: readonly LegalSection[];
}

export const SUPPORT_EMAIL = 'support@aitchek.online';

export const legalNav = {
  ar: { terms: 'الشروط', privacy: 'الخصوصية', refund: 'الاسترجاع', manage: 'إدارة الاشتراك أو إلغاؤه', contact: 'تواصل معنا', back: 'العودة إلى الرئيسية' },
  en: { terms: 'Terms', privacy: 'Privacy', refund: 'Refunds', manage: 'Manage or cancel subscription', contact: 'Contact', back: 'Back to home' },
} as const;

const AR_UPDATED = 'آخر تحديث: 22 ديسمبر 2026';
const AR_PRIVACY_UPDATED = 'آخر تحديث: 23 ديسمبر 2026';
const EN_UPDATED = 'Last updated: December 22, 2026';
const EN_PRIVACY_UPDATED = 'Last updated: December 23, 2026';

export const legal: Record<'ar' | 'en', Record<LegalKind, LegalDoc>> = {
  ar: {
    terms: {
      title: 'شروط الاستخدام',
      updated: AR_UPDATED,
      sections: [
        {
          h: 'الخدمة',
          p: [
            'وكيل تشيك (aitchek.online) أداةٌ للمتاجر الإلكترونية: تسأل محرّكات الذكاء الاصطناعي — مثل ChatGPT وGoogle AI Mode — أسئلةً يطرحها المشترون، وتعرض الإجابة كما ظهرت حرفياً، ومن ذُكر فيها، وقواعد تقنية فُحصت على صفحات المتجر العامة مع إصلاحاتها.',
            'باستخدامك الموقع أو اشتراكك فيه توافق على هذه الشروط.',
          ],
        },
        {
          h: 'ما لا نَعِد به',
          p: [
            'إجابات محرّكات الذكاء الاصطناعي تتغيّر من يومٍ لآخر ومن مستخدمٍ لآخر. نعرض ما قيس وقت الفحص، ولا نضمن ظهور متجرك في أيّ إجابة، ولا ترتيباً، ولا مبيعات.',
            'الإصلاحات المقترحة إرشادية؛ تطبيقها على متجرك مسؤوليتك، وننصح بمراجعتها قبل النشر.',
          ],
        },
        {
          h: 'الاستخدام المقبول',
          p: [
            'لا تستعمل الخدمة لإرهاق مواقع الآخرين، ولا لتجاوز حدود الاستخدام المجانية بطرقٍ آلية، ولا لأيّ غرضٍ مخالفٍ للقانون. نفحص الصفحات العامة فقط، ولا ندخل إلى أيّ حسابٍ أو منطقةٍ محمية.',
            'يحقّ لنا تقييد الوصول أو إيقافه عند إساءة الاستخدام.',
          ],
        },
        {
          h: 'الاشتراك والدفع',
          p: [
            'الاشتراك في المتابعة (قياسٌ كلّ 3 أيام) بـ39 دولاراً شهرياً أو 390 دولاراً سنوياً. وتبدأ بتجربة 14 يوماً بدولار واحد للشهري و10 دولارات للسنوي. تتولّى مزوّدة الدفع عملية الدفع بصفتها البائع المسجّل (Merchant of Record)، وتحتسب الضرائب المستحقّة وتصدر الإيصالات. يظهر اسمها في صفحة الدفع وفي الإيصال.',
            'يتجدّد الاشتراك تلقائياً في نهاية كلّ فترة (شهر أو سنة)، ويمكنك إلغاؤه في أيّ وقت من رابط إدارة الاشتراك في إيصال الدفع؛ وتبقى الخدمة متاحةً حتى نهاية الفترة المدفوعة.',
          ],
        },
        {
          h: 'الملكية',
          p: ['تقاريرك لك، ولك أن تشاركها. والأداة وتصميمها وكودها ملكٌ لوكيل تشيك.'],
        },
        {
          h: 'المسؤولية',
          p: [
            'تُقدَّم الخدمة «كما هي». لا نتحمّل خسائر غير مباشرة ناتجة عن استعمالها، وأقصى مسؤوليتنا ما دفعته لنا خلال الأشهر الثلاثة السابقة للمطالبة.',
          ],
        },
        {
          h: 'التعديلات والتواصل',
          p: [
            'قد نعدّل هذه الشروط، ونذكر تاريخ آخر تحديثٍ أعلى الصفحة. وتخضع هذه الشروط لقوانين المملكة المغربية.',
            `لأيّ سؤال: ${SUPPORT_EMAIL}`,
          ],
        },
      ],
    },
    privacy: {
      title: 'سياسة الخصوصية',
      updated: AR_PRIVACY_UPDATED,
      sections: [
        {
          h: 'ما نجمعه',
          p: [
            'نطاق المتجر الذي تفحصه، وما نقرؤه من صفحاته العامة، ونتيجة الفحص: الأسئلة، وإجابات المحرّكات، والقواعد التقنية.',
            'عنوان IP الخاص بك لا يُحفظ كما هو: نحفظ بصمةً مشفّرةً منه (SHA-256 مع مِلح سرّي) لتطبيق حدّ الفحوصات المجانية فقط.',
            'إن طلبت التقرير بالبريد، أو عند فحصك الثاني: بريدك الإلكتروني، مع نطاق المتجر الذي فحصته ولغة الصفحة، لنرسل إليك التقرير ونتواصل معك بخصوص متجرك فقط. لا نشاركه مع أحد، ولا نستعمله للإعلانات. ولحذفه راسلنا.',
            'عند الاشتراك: بريدك الإلكتروني ولغة الاشتراك، كما ترسلها مزوّدة الدفع، لنرسل إليك نشرة المتابعة. لا نحفظ اسماً ولا عنواناً ولا بيانات بطاقة — بيانات الدفع كلّها عند مزوّدة الدفع.',
            'عند شراء خدمة (خطة الإصلاح أو المتابعة): ما تكتبه في استمارة البدء — اسمك وبريدك وهاتفك إن كتبته، ورابط متجرك ومنصّته، وما تخبرنا به عن نشاطك — لننفّذ الخدمة ونتواصل معك. لا نطلب كلمة سرّ متجرك أبداً: نعمل بصفة موظّف تضيفه أنت وتحذفه متى شئت.',
          ],
        },
        {
          h: 'كم نحتفظ بها',
          p: [
            'نتيجة الفحص في الذاكرة المؤقتة يومين، ثم في أرشيفنا ليبقى رابط تقريرك صالحاً. وبيانات الاشتراك ما دام الاشتراك قائماً.',
            `لحذف تقاريرك أو بياناتك راسلنا على ${SUPPORT_EMAIL}.`,
          ],
        },
        {
          h: 'من يعالجها معنا',
          p: [
            'OpenAI (أسئلة ChatGPT)، وSerpApi وDataForSEO (إجابات Google)، وVercel (الاستضافة والإحصاءات)، وGoogle Analytics وMicrosoft Clarity (الإحصاءات)، وUpstash (الذاكرة المؤقتة)، وNeon (قاعدة البيانات)، وCloudflare Turnstile (التحقّق من أنك لست برنامجاً)، وResend (إرسال البريد)، ومزوّدة الدفع: Lemon Squeezy أو Creem (الدفع).',
            'نرسل إلى محرّكات الذكاء الاصطناعي أسئلةً عن متجرك وفئته وبلده، لا بياناتك الشخصية.',
          ],
        },
        {
          h: 'الإحصاءات وملفّات الارتباط',
          p: [
            'نستعمل Vercel Analytics، وهي لا تستعمل ملفّات ارتباط ولا تتبّعك بين المواقع.',
            'ونستعمل Google Analytics لنعرف أيّ الصفحات تُقرأ ومن أين يأتي الزوّار. لا نستعمله للإعلانات، ولا نرسل إليه اسمك ولا بريدك. في الاتحاد الأوروبي وبريطانيا وسويسرا لا يضع ملفّات ارتباط، ويرسل إشارات مجهولة فقط. وفي غيرها يضع ملفّات ارتباط للإحصاء، ويمكنك حظرها من متصفّحك أو بإضافة Google الرسمية لإيقاف Analytics.',
            'ونستعمل Microsoft Clarity لنفهم كيف يُستعمل الموقع: النقرات والتمرير والتنقّل، وتسجيلٌ لشكل الصفحة أثناء الزيارة. ما تكتبه في الحقول مخفيّ فيه، ولا نستعمله للإعلانات. ولا نشغّله في أوروبا. وتعالج Microsoft هذه البيانات وفق بيان الخصوصية الخاص بها: https://privacy.microsoft.com/privacystatement',
            'ونحفظ في متصفّحك اختيارك للوضع الداكن أو الفاتح وتقليل الحركة، ورمز الشريك إن جئت عن طريقه.',
          ],
        },
        {
          h: 'حقوقك',
          p: [`يحقّ لك الاطلاع على بياناتك وتصحيحها وحذفها. راسلنا على ${SUPPORT_EMAIL} ونردّ خلال 30 يوماً.`],
        },
      ],
    },
    refund: {
      title: 'سياسة الاسترجاع',
      updated: AR_UPDATED,
      sections: [
        {
          h: 'التجربة: 14 يوماً بسعر تعريفي',
          p: ['أول 14 يوماً تجربة: بدولار واحد للشهري و10 دولارات للسنوي، تُدفع عند الاشتراك ولا تُسترجع. ألغِ قبل نهايتها ولن يُخصم منك السعر الكامل.'],
        },
        {
          h: 'استرجاع أوّل دفعة',
          p: [
            `إن دُفع اشتراكك ولم تجد فيه ما توقّعت، راسلنا على ${SUPPORT_EMAIL} خلال 14 يوماً من أوّل خصمٍ بالسعر الكامل بعد التجربة، ونعيد المبلغ كاملاً بلا أسئلة.`,
          ],
        },
        {
          h: 'خطة الإصلاح',
          p: [
            `خطة الإصلاح دفعةٌ واحدة بلا تجربة. نعيد المبلغ كاملاً إن طلبته على ${SUPPORT_EMAIL} قبل أن نبدأ العمل على موقعك. وبعد البدء لا يُسترجع، إلا إن لم ننفّذ ما هو مكتوب في الخطة.`,
          ],
        },
        {
          h: 'التجديدات',
          p: [
            'يمكنك إلغاء الاشتراك في أيّ وقت، وتبقى المتابعة حتى نهاية الشهر المدفوع. لا نعيد جزءاً من شهرٍ بدأ، إلا إن تعطّلت الخدمة من جهتنا ولم تصلك نشرة ذلك الشهر.',
          ],
        },
        {
          h: 'كيف يتمّ الاسترجاع',
          p: ['تتمّ المبالغ المسترجعة عبر مزوّدة الدفع إلى وسيلة الدفع نفسها، وقد تستغرق أياماً حسب البنك.'],
        },
      ],
    },
  },
  en: {
    terms: {
      title: 'Terms of Service',
      updated: EN_UPDATED,
      sections: [
        {
          h: 'The service',
          p: [
            'AITCHEK (aitchek.online) is a tool for online stores. It asks AI assistants — such as ChatGPT and Google AI Mode — the questions shoppers ask, shows the answer exactly as it appeared, who was named in it, and technical checks run on the store’s public pages, with their fixes.',
            'By using or subscribing to the site, you agree to these terms.',
          ],
        },
        {
          h: 'What we do not promise',
          p: [
            'AI answers change from day to day and from user to user. We show what was measured at scan time. We do not guarantee that your store will appear in any answer, any ranking, or any sales.',
            'Suggested fixes are guidance; applying them to your store is your responsibility, and we recommend reviewing them before publishing.',
          ],
        },
        {
          h: 'Acceptable use',
          p: [
            'Do not use the service to overload other websites, to bypass the free usage limits by automated means, or for any unlawful purpose. We read public pages only and never log in to any account or protected area.',
            'We may restrict or suspend access in case of abuse.',
          ],
        },
        {
          h: 'Subscription and payment',
          p: [
            'Monitoring (one measurement every 3 days) costs $39 per month or $390 per year. It starts with a 14-day trial for $1 (monthly) or $10 (yearly). Payments are handled by our payment provider as Merchant of Record, which calculates applicable taxes and issues receipts. Its name appears on the checkout page and on your receipt.',
            'The subscription renews at the end of each period (month or year). You can cancel at any time from the subscription management link in your payment receipt; the service stays active until the end of the paid period.',
          ],
        },
        {
          h: 'Ownership',
          p: ['Your reports are yours to share. The tool, its design and its code belong to AITCHEK.'],
        },
        {
          h: 'Liability',
          p: [
            'The service is provided “as is”. We are not liable for indirect losses arising from its use, and our total liability is limited to what you paid us in the three months before the claim.',
          ],
        },
        {
          h: 'Changes and contact',
          p: [
            'We may update these terms and will show the date of the last update at the top of this page. These terms are governed by the laws of the Kingdom of Morocco.',
            `Questions: ${SUPPORT_EMAIL}`,
          ],
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      updated: EN_PRIVACY_UPDATED,
      sections: [
        {
          h: 'What we collect',
          p: [
            'The store domain you scan, what we read from its public pages, and the scan result: questions, engine answers, and technical checks.',
            'Your IP address is not stored as is: we keep a one-way hash of it (SHA-256 with a secret salt), only to apply the free scan limit.',
            'If you ask for the report by email, or on your second scan: your email, with the store domain you scanned and the page language, so we can send you the report and contact you about your store only. We never share it or use it for ads. Email us to delete it.',
            'When you subscribe: your email and subscription language, as sent by our payment provider, so we can send you the monitoring digest. We store no name, address or card details — all payment data stays with our payment provider.',
            'When you buy a service (Fix Plan or Monthly Care): what you write in the start form — your name, email, phone if given, your store URL and platform, and what you tell us about your business — so we can deliver it and reach you. We never ask for your store password: we work as a staff member you add and remove.',
          ],
        },
        {
          h: 'How long we keep it',
          p: [
            'Scan results stay in a short-term cache for two days, then in our archive so your report link keeps working. Subscription data is kept while the subscription is active.',
            `To delete your reports or data, email ${SUPPORT_EMAIL}.`,
          ],
        },
        {
          h: 'Who processes it with us',
          p: [
            'OpenAI (ChatGPT questions), SerpApi and DataForSEO (Google answers), Vercel (hosting and analytics), Google Analytics and Microsoft Clarity (analytics), Upstash (cache), Neon (database), Cloudflare Turnstile (bot check), Resend (email delivery), and our payment provider, Lemon Squeezy or Creem (payments).',
            'We send AI engines questions about your store, its category and its country — not your personal data.',
          ],
        },
        {
          h: 'Analytics and cookies',
          p: [
            'We use Vercel Analytics, which uses no cookies and does not track you across sites.',
            'We also use Google Analytics to learn which pages are read and where visitors come from. We do not use it for advertising and never send it your name or email. In the EU, UK and Switzerland it sets no cookies and sends only anonymous signals. Elsewhere it sets analytics cookies, which you can block in your browser or with Google’s official Analytics opt-out add-on.',
            'We also use Microsoft Clarity to understand how the site is used: clicks, scrolling, navigation, and a recording of how the page looked during the visit. What you type in fields is masked in it, and we do not use it for advertising. We do not run it in Europe. Microsoft processes this data under its privacy statement: https://privacy.microsoft.com/privacystatement',
            'Your browser also stores your dark/light and reduced-motion preferences, and the partner code if a partner referred you.',
          ],
        },
        {
          h: 'Your rights',
          p: [`You can access, correct or delete your data. Email ${SUPPORT_EMAIL} and we will reply within 30 days.`],
        },
      ],
    },
    refund: {
      title: 'Refund Policy',
      updated: EN_UPDATED,
      sections: [
        {
          h: '14-day trial at an intro price',
          p: ['Your first 14 days are a trial: $1 for the monthly plan and $10 for the yearly plan, paid when you subscribe and not refundable. Cancel before they end and you will not be charged the full price.'],
        },
        {
          h: 'Refund of your first payment',
          p: [
            `If you were charged and the service is not what you expected, email ${SUPPORT_EMAIL} within 14 days of your first full-price charge after the trial and we will refund it in full, no questions asked.`,
          ],
        },
        {
          h: 'Fix Plan',
          p: [
            `The Fix Plan is a single payment with no trial. We refund it in full if you ask at ${SUPPORT_EMAIL} before we start work on your site. Once work has started it is not refundable, unless we fail to deliver what the plan lists.`,
          ],
        },
        {
          h: 'Renewals',
          p: [
            'You can cancel at any time and monitoring continues until the end of the paid month. We do not refund part of a month already started, unless the service failed on our side and you received no digest that month.',
          ],
        },
        {
          h: 'How refunds are made',
          p: ['Refunds are issued through our payment provider to the original payment method and may take a few days depending on your bank.'],
        },
      ],
    },
  },
};
