# واجهة الفحص الداخلية | n8n

سؤال شراء واحد، على محرّك واحد، وجوابه الحرفي. لا ترسل رسائل، ولا تطلب بريد صاحب المتجر.
الكود: `apps/web/lib/internal-scan.ts` و`packages/pipeline/src/single.ts`.

## الإعداد (Vercel ← Environment Variables)

| المتغيّر | القيمة |
|---|---|
| `INTERNAL_API_KEY` | `openssl rand -hex 32`. لـn8n: يطلب الفحص ويقرأ النتيجة |
| `INTERNAL_REVIEW_KEY` | مفتاح **آخر** بالطريقة نفسها. للمراجع وحده |
| `INTERNAL_SCANS_PER_DAY` | اختياري. 20 افتراضياً، و`0` يوقف الواجهة |

في n8n: Credentials ← Header Auth، الاسم `Authorization` والقيمة `Bearer <المفتاح>`. ولا يُكتب المفتاح في الـworkflow نفسه ولا في محادثة.

## 1. طلب فحص

```bash
curl -X POST https://aitchek.online/api/internal/v1/scans \
  -H "Authorization: Bearer $INTERNAL_API_KEY" \
  -H "Idempotency-Key: batch-2026-12-23:maplearc" \
  -H "Content-Type: application/json" \
  -d '{"domain":"maplearc.example","market":"US","language":"en","engine":"ChatGPT","question":"Where can I order whole-bean decaf coffee in the US?"}'
```

الرد `202`:

```json
{ "id": "scan_0a1b2c3d4e5f60718293a4b5", "status": "queued" }
```

- `market`: ‏`US` `SA` `AE` `KW` `QA` `BH` `OM` `GB` `CA` `AU`
- `language`: ‏`en` أو `ar`
- `engine`: ‏`ChatGPT` أو `Google AI Mode`
- `question`: اختياري، من 8 إلى 300 حرف. عند غيابه يُولَّد سؤال من فئة المتجر. سؤال فيه اسم المتجر يُرفض. أمّا اسم منافس في السؤال فلا نكشفه: انتبهوا له في المراجعة.
- أي حقل آخر، ومنه `verified`، يُرفض بـ`422`.
- `Idempotency-Key` إلزامي، من 8 إلى 128 (حروف لاتينية وأرقام و`. _ : -`)، ويُحفظ 30 يوماً. المفتاح نفسه بالمحتوى نفسه يُرجع الفحص نفسه بلا كلفة، وبمحتوى آخر `409`.

## 2. قراءة النتيجة

```bash
curl https://aitchek.online/api/internal/v1/scans/scan_0a1b2c3d4e5f60718293a4b5 \
  -H "Authorization: Bearer $INTERNAL_API_KEY"
```

```json
{
  "id": "scan_0a1b2c3d4e5f60718293a4b5",
  "status": "completed",
  "review": { "status": "pending" },
  "scans": [
    {
      "id": "scan_0a1b2c3d4e5f60718293a4b5",
      "domain": "maplearc.example",
      "market": "US",
      "checked_on": "2026-12-23",
      "engine": "ChatGPT",
      "question": "Where can I order whole-bean decaf coffee in the US?",
      "answer": "Try Birch Roasters for whole-bean decaf.",
      "store_mentioned": false,
      "competitor": "Birch Roasters",
      "verified": false,
      "sources": ["https://example.org/a"]
    }
  ]
}
```

`queued` و`running` يرجعان المعرّف والحالة وحدهما. والفشل:

```json
{ "id": "scan_…", "status": "failed", "error": { "code": "engine_unavailable", "retryable": true } }
```

| `code` | المعنى | `retryable` |
|---|---|---|
| `engine_unavailable` | عطل المحرّك، أو رصيد أو مفتاح (عندها `false`) | حسب السبب |
| `no_answer` | المحرّك لم يُرجع جواباً | `true` |
| `quota_reserved` | ما بقي من بحوث Google هذا الشهر للمشتركين. استعملوا ChatGPT | `false` |
| `store_unreachable` | الموقع لم يُفتح ولا سؤال في الطلب | `true` |
| `question_unavailable` | تعذّر توليد سؤال | `true` |
| `question_names_store` | السؤال يسمّي المتجر | `false` |
| `timeout` · `internal_error` | لم يكتمل | `true` |

**إعادة فحص فاشل تحتاج `Idempotency-Key` جديداً**: المفتاح القديم يُرجع الفشل نفسه.

### `store_mentioned`

- `true`: الاسم أو النطاق في الجواب.
- `false`: عرفنا اسم المتجر ولم نجده بأي كتابة، في هذا الجواب وحده.
- `null`: لا جزم. موقعه لم يُقرأ فلا نعرف اسمه، أو كُتب بصورة تشبهه، أو اسمه من كلمات السؤال.

`competitor` أوّل متجر مذكور حرفياً في الجواب، ثم أوّل سوق (مثل أمازون)، وإلا `null`.

## 3. المراجعة

بمفتاح المراجع، لا بمفتاح n8n الأول:

```bash
curl -X POST https://aitchek.online/api/internal/v1/scans/scan_0a1b2c3d4e5f60718293a4b5/review \
  -H "Authorization: Bearer $INTERNAL_REVIEW_KEY" \
  -H "Content-Type: application/json" \
  -d '{"decision":"approved","store_mentioned":false,"competitor":"Birch Roasters"}'
```

- `decision`: ‏`approved` أو `rejected`.
- `store_mentioned` و`competitor` اختياريان، لتصحيح الكشف. المنافس يجب أن يرد في الجواب حرفياً.
- `store_mentioned` بقيمة `null` يُحسم قبل الاعتماد، وإلا `422`.
- السؤال والجواب لا يُعدَّلان.

الحالة في `review.status`: ‏`pending` أو `approved` أو `rejected`. و`verified: true` مع `approved` وحدها. فمرّروا إلى المسودّات ما كان `verified = true` فقط.

## 4. المدّة والحدود

- المهلة القصوى قرابة دقيقتين. في n8n: انتظار 60 ثانية، ثم قراءة كل 20 ثانية (`Retry-After`)، والتوقّف بعد 4 دقائق. بعد 3 دقائق بلا نتيجة تُرجع القراءة `timeout`.
- 20 فحصاً في اليوم (UTC). فوقها `429` ومعه `Retry-After`.
- الكلفة تدخل السقف الشهري المشترك (`MAX_MONTHLY_SPEND_USD`)، وبلوغه `503 budget_exceeded`.
- كل فحص بـGoogle AI Mode يأخذ بحثاً من رصيد SerpApi الشهري.
- السجل يُحفظ 30 يوماً.

## 5. ملاحظات

- نصّ السؤال يصل ChatGPT كما أُرسل، ومعه سطر ثابت يطلب الإيجاز ولغة السؤال وبلد السوق، كما في الفحص العام.
- النطاقات العامة وحدها. المنع على العناوين الداخلية يُعاد بعد كل إعادة توجيه (`safeFetch`).
- جواب واحد في يوم واحد. الإجابات تتبدّل، فلا يُكتب «لا يذكركم ChatGPT» بل «سألنا كذا يوم كذا، ولم يرد اسمكم في الجواب».
