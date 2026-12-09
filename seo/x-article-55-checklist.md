# ردّ على قائمة @shannholmberg (55 بند AEO/SEO 2027)

الزاوية: القائمة ممتازة لفريق من 10. صاحب المتجر وحده عنده ساعتان يوم الأحد.
هذه الـ7 التي تهمّه هذا الأسبوع، وما يؤجّله. صوت مؤسس، جمل قصيرة، بلا حشو.

---

## 🇬🇧 X Article

**Title:** 55 AEO tasks is a plan for a team of 10. If you run a store alone, do these 7 this week.

Shann's list is good. I'd sign most of it.

But look at who it's written for. Sales calls. Support tickets. G2 pages. Code samples. Someone who "owns the reruns."

The stores that run through my scanner don't have any of that. One owner, a Shopify or Salla store, and maybe two hours on a Sunday.

So here's the short version. Same list, cut down to what moves the needle for a store, in the order I'd do it.

**1. Unblock the search bots. Keep blocking training if you want. (#25)**

This is the one that hurts most and nobody notices.

OpenAI has two bots. GPTBot collects training data. OAI-SearchBot is what ChatGPT search reads. A lot of stores copied a robots.txt that blocks "all AI bots" to protect their content, and blocked both.

Result: invisible in ChatGPT search. No error, no warning.

```
User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Disallow: /
```

**2. Price and description in the HTML. (#26, #29)**

Open a product page, right click, View Source. Search for your price.

Not there? It loads with JavaScript, and a lot of crawlers will see an empty page.

**3. The price in your schema matches the price on the page. (#20)**

Sale ended, schema still says the old price. The page says one thing, the data says another. Easy to miss, and it's the kind of thing that makes an answer engine trust you less.

**4. Ask your buyer's question, in their language, from their country. (#1, #5, #12)**

"Best abaya store in Riyadh" asked in Arabic from Saudi Arabia is a different answer from the same question in English from the US.

We learned this the hard way. Our own scanner once profiled an Italian store as a Saudi one and asked the wrong questions in the wrong country. Fixed it. But the lesson stuck: the question only counts if it's the one your customer actually types, where they actually are.

**5. Write down who got named instead of you. (#13, #14)**

This is your real competitor list.

It's often not the store you're watching. It's Amazon. Or Noon. Or a blog listicle. You can't fix a gap you haven't named.

**6. First paragraph of every product and category page = the answer. (#35, #40)**

What it is, who it's for, the price, when it arrives. Then the story.

Models quote paragraphs, not pages. Give them one worth quoting.

**7. Get mentioned once outside your own site. (#47)**

One review site. One directory. One real answer in a forum or a Reddit thread in your niche.

Your site saying you're great is a claim. Someone else saying it is a signal.

**What I'd skip for now**

- Comparing API answers with the apps (#11). Interesting, not urgent for a store.
- llms.txt and extra schema (#33). Shann is right, treat them as experiments. I built an llms.txt tool and I'll still tell you that.
- Docs and code samples for agents (#49 to #52). That's for SaaS, not shops.
- Share of voice across 55 prompts (#15). Start with 3 questions you'd bet your rent on.

**Then rerun the same questions every week (#44)**

Answers change week to week. One check tells you almost nothing. The same 3 questions every Monday tells you whether your fixes worked.

One number from our own site, because I don't like advice without data: in early December, visitors who came from AI assistants stayed about 45 seconds on average. Visitors from social stayed close to 0. Small sample, but it's why I care about this channel.

---

Disclosure: I built AITCHEK to do #1, #4, #5 and #25 for you, ChatGPT and Google AI Mode, your country, your language, the answer word for word. First scan is free.

But you can do all 7 by hand this weekend. That's the point of the list.

### Quote post (to share the article)
> 55 AEO tasks is a great plan for a team of 10.
> if you run a store alone, these are the 7 i'd do this week, and what i'd skip 👇

---

## 🇸🇦 مقال X بالعربية

**العنوان:** قائمة 55 بند لتحسين الظهور في الذكاء الاصطناعي؟ هذي خطة لفريق من 10. إذا عندك متجر لحالك، سوّ هالسبعة بس.

انتشرت قائمة إنجليزية فيها 55 خطوة للظهور في ChatGPT وGoogle AI. القائمة ممتازة، وأوافق على أغلبها.

بس شوف لمين مكتوبة: مكالمات مبيعات، تذاكر دعم، صفحات تقييم، أكواد، وموظف مسؤول عن المتابعة.

أغلب المتاجر اللي تمر على أداتنا ما عندها شي من هذا. صاحب واحد، متجر على سلة أو زد، وساعتين يوم الجمعة إذا الله يسّر.

فهذي النسخة المختصرة. نفس القائمة، بس اللي يفرق مع المتجر، وبالترتيب اللي أبدأ فيه.

**١. افتح الباب لبوت البحث، واحظر التدريب إذا تبي**

هذي أكثر وحدة تضر، ومحد ينتبه لها.

OpenAI عندها بوتين: GPTBot يجمع بيانات التدريب، وOAI-SearchBot هو اللي يقرأ فيه ChatGPT المواقع عشان يجاوب. متاجر كثيرة نسخت ملف robots.txt يحظر "كل بوتات الذكاء الاصطناعي" عشان تحمي محتواها، فحظرت الاثنين.

النتيجة: متجرك مخفي عن بحث ChatGPT. بدون رسالة خطأ، بدون تنبيه.

```
User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Disallow: /
```

**٢. السعر والوصف في كود الصفحة نفسه**

افتح صفحة منتج، كليك يمين، "عرض مصدر الصفحة"، وابحث عن السعر.

ما لقيته؟ معناها يطلع بالجافاسكربت، وبوتات كثيرة بتشوف صفحة فاضية.

**٣. السعر في البيانات المنظّمة نفس السعر في الصفحة**

خلص التخفيض، والبيانات للحين فيها السعر القديم. الصفحة تقول شي والبيانات تقول شي ثاني. سهل ما تنتبه له، وهذا النوع من التناقض يخلي محركات الإجابة تثق فيك أقل.

**٤. اسأل سؤال عميلك، بلغته، ومن بلده**

"أفضل متجر عبايات في الرياض" بالعربي من السعودية، جوابه غير نفس السؤال بالإنجليزي من أمريكا.

تعلمناها بالطريقة الصعبة: أداتنا مرة حسبت متجر إيطالي إنه سعودي، وسألت أسئلة غلط في بلد غلط. صلحناها، بس الدرس بقى: السؤال ما يحسب إلا إذا كان نفس اللي يكتبه عميلك، من المكان اللي هو فيه.

**٥. اكتب مين انذكر بدالك**

هذي قائمة منافسينك الحقيقية.

غالباً مو المتجر اللي تراقبه. يطلع لك نون، أو أمازون، أو مقال "أفضل 10 متاجر". ما تقدر تسد فجوة ما سمّيتها.

**٦. أول فقرة في كل صفحة منتج = الجواب**

وش المنتج، لمين، بكم، ومتى يوصل. بعدها احكِ القصة.

الذكاء الاصطناعي يقتبس فقرات، مو صفحات. عطه فقرة تستاهل الاقتباس.

**٧. خلّ أحد غيرك يذكرك ولو مرة**

موقع تقييمات واحد. دليل واحد. جواب حقيقي في منتدى أو ثريد في مجالك.

إذا موقعك قال إنك الأفضل، هذا ادعاء. إذا قالها غيرك، هذي إشارة.

**وش أأجّل حالياً**

- مقارنة أجوبة الـAPI بالتطبيقات: مثيرة، بس مو مستعجلة للمتجر.
- llms.txt والبيانات الإضافية: صاحب القائمة نفسه يقول جرّبها كتجربة. وأنا عندي أداة llms.txt، وأقولك نفس الشي.
- التوثيق والأكواد للوكلاء: هذي للشركات التقنية، مو للمتاجر.
- قياس حصتك في 55 سؤال: ابدأ بـ3 أسئلة تراهن عليها بإيجار المحل.

**وبعدها أعد نفس الأسئلة كل أسبوع**

الأجوبة تتغير من أسبوع لأسبوع. فحص واحد ما يقولك شي. نفس الـ3 أسئلة كل اثنين تقولك إذا تصليحاتك اشتغلت أو لا.

ورقم واحد من موقعنا، لأني ما أحب النصيحة بدون بيانات: بداية ديسمبر، الزوار اللي جونا من مساعدات الذكاء الاصطناعي قعدوا تقريباً 45 ثانية، وزوار السوشيال قريب من صفر. عيّنة صغيرة، بس هذا سبب اهتمامي بهالقناة.

---

للأمانة: أنا سويت AITCHEK عشان يسوي البنود ١ و٤ و٥ عنك: ChatGPT وGoogle AI Mode، من بلدك وبلغتك، والجواب حرفياً. الفحص الأول مجاني.

بس تقدر تسوي السبعة بيدك هالويكند. وهذا المقصود من القائمة.

### منشور الاقتباس
> انتشرت قائمة فيها 55 بند للظهور في ChatGPT.
> ممتازة لفريق من 10.
> إذا عندك متجر لحالك، هذي الـ7 اللي أسويها هالأسبوع، واللي أأجّله 👇
