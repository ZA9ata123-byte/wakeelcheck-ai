# مقال X: الأسئلة الطويلة في Search Console (regex)

⚠️ النص تحت الخطوط مكتوب بلا نجوم ولا تنسيق: انسخه كما هو.
الفكرة الأصلية لـ @launch_llama (Tom Otto). نذكره في المقال.

====================================================================
🇸🇦 العربية (لحساب الرئيس)
====================================================================

العنوان:
سطر واحد في Search Console يكشف لك الأسئلة اللي يسألها عملاؤك للذكاء الاصطناعي

النص:

فيه سطر صغير انتشر هالأسبوع عند أهل السيو، وأشوفه من أذكى الحيل لأصحاب المتاجر.

الفكرة من حساب @launch_llama، وأنا أضفت عليها اللي يخص المتاجر العربية.

السطر هذا:

^(\S+\s){4,}\S+$

وش يسوي؟
يعرض لك كل عملية بحث فيها 5 كلمات أو أكثر.

ليش هذا مهم؟
لأن العميل لما يكتب كلمتين مثل "عطور رجالية"، هذا يتصفح.
لكن لما يكتب "وش أفضل عطر رجالي يثبت طول اليوم في الصيف"، هذا يبي يشتري.

وهذي نفس الأسئلة اللي صار يسألها لـ ChatGPT وGoogle AI.
يعني إذا عندك صفحة تجاوب عليها بالضبط، عندك فرصة يقتبسك الذكاء الاصطناعي.

📌 كيف تطبقها خطوة بخطوة:

1. افتح Google Search Console
2. ادخل على "الأداء" (Performance)
3. اضغط "إضافة فلتر" ← "طلب البحث" (Query)
4. اختر "تعبير عادي مخصص" (Custom regex)
5. الصق السطر واضغط تطبيق

📌 حيلتين إضافيتين ما شفت أحد يذكرها:

الأسئلة العربية بس:
^(كيف|هل|ما|ماهو|وش|أفضل|ليش|متى) .*

الأسئلة الإنجليزية بس:
^(how|what|why|which|best|is|can|does) .*

ملاحظة تقنية لأهل البرمجة: لا تستخدم \b مع الكلمات العربية، ما تشتغل مع الحروف العربية. حطيت مسافة بدالها.

📌 وش تسوي بالنتائج:

لكل سؤال طويل يطلع لك، اسأل نفسك 3 أسئلة:

١. هل عندي صفحة تجاوب على هالسؤال بالضبط، في أول فقرة؟
لو لا: سوّ صفحة جديدة، أو أضف فقرة في صفحة المنتج.

٢. هل الصفحة تطلع للسؤال بس ما أحد يضغط عليها؟
غيّر العنوان عشان يبدأ بكلمات السؤال نفسها.

٣. هل نفس السؤال لو سألته ChatGPT يذكرني؟
هذا الجزء Search Console ما يقوله لك. لازم تسأل بنفسك، من بلد عميلك وبلغته.

📌 مثال:

لو طلع لك سؤال مثل:
"وش أفضل متجر عبايات في الرياض توصيل سريع"

يعني فيه عميل يدور على:
مكان + سرعة توصيل + نوع منتج.

لو صفحتك ما تذكر الرياض ولا مدة التوصيل في أول فقرة، الذكاء الاصطناعي بيروح لمتجر ثاني يذكرها.

الخلاصة:
الكلمتين تجيب لك زوار.
الخمس كلمات تجيب لك مشترين.
والذكاء الاصطناعي يحب الصفحة اللي تجاوب السؤال الطويل بالحرف.

احفظ المقال، وجرب السطر اليوم 👇

--------------------------------------------------------------------
أوّل ردّ:
وإذا تبي تعرف هل ChatGPT يذكر متجرك في هالأسئلة، أو يذكر منافسك، الفحص الأول مجاني 👇
aitchek.online

====================================================================
🇬🇧 English (for the brand accounts)
====================================================================

Title:
One line in Search Console shows you the questions your buyers ask AI

Body:

A small regex went around SEO Twitter this week, and for store owners it's one of the smartest tricks I've seen.

Credit to @launch_llama for the original. I added what matters for online stores.

The line:

^(\S+\s){4,}\S+$

What it does:
It shows every search with 5 or more words.

Why it matters:
Someone typing "men's perfume" is browsing.
Someone typing "best men's perfume that lasts all day in summer" is ready to buy.

Those long searches are the same questions people now ask ChatGPT and Google AI.
If you have a page that answers one exactly, you have a shot at being quoted.

📌 How to use it:

1. Open Google Search Console
2. Go to Performance
3. Add filter → Query
4. Choose Custom (regex)
5. Paste the line and apply

📌 Two extra filters I haven't seen anyone share:

Question searches only:
^(how|what|why|which|best|is|can|does) .*

Arabic questions only:
^(كيف|هل|ما|ماهو|وش|أفضل|ليش|متى) .*

Dev note: don't use \b with Arabic words, it doesn't work with Arabic letters. Use a space instead.

📌 What to do with the results:

For every long query, ask 3 things:

1. Do I have a page that answers this exact question in its first paragraph?
If not, write one, or add a paragraph to the product page.

2. Does my page show up for it but nobody clicks?
Rewrite the title to start with the words of the question.

3. If I ask ChatGPT the same question, does it name me?
Search Console can't tell you that. You have to ask, from your customer's country and in their language.

📌 Example:

"best abaya store in riyadh with fast delivery"

That's a buyer telling you exactly what they want: a city, delivery speed, a product.
If your page doesn't mention the city or delivery time in its first paragraph, the AI will name a store that does.

Bottom line:
Two-word searches bring visitors.
Five-word searches bring buyers.
And AI loves the page that answers the long question word for word.

Save this and try the line today 👇

--------------------------------------------------------------------
First reply:
and if you want to know whether ChatGPT names your store for these questions, or your competitor, first check is free 👇
aitchek.online/en
