# نشر Worker الذكاء الاصطناعي (Cloudflare)

يعمل بدل `netlify/functions/ai.js` بنفس الطلب والاستجابة والحدود (14/دقيقة و200/ساعة للغرفة، 40/دقيقة للـ IP، كاش 10 دقائق، حدّ 6000 بايت).

## الخطوات
1. حساب Cloudflare مجاني، ثم من مجلد `worker/`:
   ```
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put GROQ_API_KEY     # الصق المفتاح عند الطلب، لا يُكتب في أي ملف
   ```
   (بدلاً من الأمر الأخير: Workers & Pages ← ai-faz3ah ← Settings ← Variables and Secrets ← Add ← النوع Secret.)
2. انسخ رابط الـ Worker الذي يطبعه `deploy` (مثل `https://ai-faz3ah.ihavetobeali.workers.dev`) وضعه في `_redirects` مكان الرابط القديم (الحالي: `https://ai-faz3ah.ihavetobeali.workers.dev`)، ثم ادفع التغيير ليُنشر Netlify.
3. اختياري: `GROQ_MODEL` (الافتراضي `openai/gpt-oss-120b`، وعند 404 يجرّب `llama-3.3-70b-versatile` مرة واحدة) و`ALLOWED_ORIGIN` (مضبوط في `wrangler.toml` على `https://faz3ah.netlify.app`؛ غيّره إن استخدمت نطاقاً آخر).
4. اختبار: `https://faz3ah.netlify.app/api/ai` في المتصفح يجب أن يعطي `{"ok":false,"error":"method"}`. و`503 not_configured` يعني أن السر لم يُضبط في الـ Worker.

## هل يلزم تعديل؟
- **الواجهة (`index.html`): لا.** تستدعي `/api/ai` نفسه وما زال يعمل عبر إعادة التوجيه.
- **`netlify/functions/ai.js`: لا.** يصير غير مستخدم (قاعدة `_redirects` تسبقه) ويمكن تركه كاحتياط أو حذفه.
- حدود المعدل والكاش في الذاكرة لكل نسخة Worker، مثل الدالة السابقة. للحماية الأقوى استخدم Cloudflare Rate Limiting على الرابط.

## فحص التوصيل
```
node scripts/check-api.mjs                       # يفحص الموقع والعامل ويطبع الحالة الحقيقية ومن أجاب
```
بدون Node:
```
curl -i https://faz3ah.netlify.app/api/ai                                  # متوقع 405 مع ترويسة x-faz3ah-worker
curl -i -X POST https://faz3ah.netlify.app/api/ai -H "Content-Type: application/json" -d '{"mode":"scene","room":"chk1","ids":["tape","bulb","shoe"],"recent":[]}'
curl -i -X POST https://ai-faz3ah.ihavetobeali.workers.dev -H "Content-Type: application/json" -d '{"mode":"scene","room":"chk1","ids":["tape","bulb","shoe"],"recent":[]}'
```
PowerShell:
```
$b='{"mode":"scene","room":"chk1","ids":["tape","bulb","shoe"],"recent":[]}'
foreach($u in 'https://faz3ah.netlify.app/api/ai','https://ai-faz3ah.ihavetobeali.workers.dev'){
  try{$r=Invoke-WebRequest $u -Method POST -ContentType 'application/json' -Body $b -UseBasicParsing}catch{$r=$_.Exception.Response}
  "$u -> $([int]$r.StatusCode)  worker=$($r.Headers['x-faz3ah-worker'])"}
```
داخل اللعبة: افتح `https://faz3ah.netlify.app/?debug=1` وسيظهر سبب فشل الذكاء الاصطناعي (مثل HTTP 502) عند بدء الجولة.

## إذا ظهر `upstream_404` أو `upstream_403`
العامل الآن يرجع `detail` (رسالة Groq) و`model` في الخطأ. `upstream_404` = اسم النموذج غير موجود؛ العامل يجرّب تلقائياً `gemini-flash-latest` مرة واحدة، ويمكنك ضبط `GROQ_MODEL` في Variables بنموذج موجود فعلاً.
لمعرفة النماذج المتاحة لمفتاحك: `curl -H "x-goog-api-key: $KEY" https://generativelanguage.googleapis.com/v1beta/models` (لا تلصق المفتاح في أي ملف).

## بعد كل رفع: قائمة الخطوات اليدوية
**Cloudflare (ai-faz3ah):** (1) Settings ← Variables and Secrets: تأكد من السر `GROQ_API_KEY` (Production) وأن `GROQ_MODEL` غير مضبوط بقيمة قديمة (احذفه أو اجعله نموذجاً موجوداً). (2) أعد النشر: `npx wrangler deploy` من `worker/` (الملف الآن بدون استيرادات، ويمكن لصقه أيضاً في Quick edit). (3) تحقق: `curl -i https://ai-faz3ah.ihavetobeali.workers.dev` يعطي 405 مع `x-faz3ah-worker`.
**Netlify (faz3ah):** (1) تأكد أن Branch to deploy هو `claude/optimistic-albattani-qmzx3v` ثم Trigger deploy ← Clear cache and deploy site. (2) تحقق: `curl -i https://faz3ah.netlify.app/api/ai` يجب أن يحمل `x-faz3ah-worker` (وليس `x-faz3ah-source: netlify-function`)، وإلا فالنسخة القديمة ما زالت منشورة.
**المتصفح:** `https://faz3ah.netlify.app/?debug=1` بتحديث قوي؛ يظهر سبب الفشل بالشكل `scene HTTP 502 [worker] upstream_503 | detail (model)`، ويُكتب في الكونسول أيضاً. إن بقي 502 فخذ Status وResponse من Network.

## GitHub Pages (https://aliiiahh.github.io/A/)
اللعبة تستدعي العامل مباشرة: `https://ai-faz3ah.ihavetobeali.workers.dev/api/ai` (لا `_redirects` على GitHub Pages؛ الملف و`netlify.toml` صارا بلا أثر).
CORS: العامل يسمح بـ `https://aliiiahh.github.io` دائماً (ثابت في الكود)، ويضيف `ALLOWED_ORIGIN` (قائمة مفصولة بفواصل) أصولاً أخرى؛ يجيب على OPTIONS بـ 204 ويكشف ترويسات `X-Faz3ah-Worker`.
فحص يطابق المتصفح:
```
curl -i -X OPTIONS https://ai-faz3ah.ihavetobeali.workers.dev/api/ai -H "Origin: https://aliiiahh.github.io" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type"
curl -i -X POST https://ai-faz3ah.ihavetobeali.workers.dev/api/ai -H "Origin: https://aliiiahh.github.io" -H "Content-Type: application/json" -d '{"mode":"scene","room":"chk1","ids":["tape","bulb","shoe"],"recent":[]}'
```

## Groq (بدل Gemini)
المزوّد الآن Groq: `https://api.groq.com/openai/v1/chat/completions` بالترويسة `Authorization: Bearer <GROQ_API_KEY>`، النموذج `openai/gpt-oss-120b` (مع `reasoning_effort: low`) و`response_format: json_object`. لأن `json_object` لا يفرض مخططاً، يُكتب المخطط داخل الرسالة، ويرفض العامل أي رد ينقصه `timeline/props` (للتمثيل) أو `t/items` (للكارثة) برد 502 `bad_upstream` مع السبب.
السر الجديد: `GROQ_API_KEY` (Secret). يمكن حذف `GEMINI_API_KEY` و`GEMINI_MODEL` من Cloudflare.

## جودة المحتوى (برومبت سعودي + تحقق صارم)
- `SYSTEM` في النواة المشتركة يفرض عربية سعودية موقفية ويمنع الترجمة الحرفية والإنجليزية والإيموجي، مع مثال few-shot لكل وضع (`scene` و`plan`).
- قبل إرجاع 200 يفحص العامل: أطوال النصوص، نسبة الحروف العربية، رفض الأشكال المقطّعة/المعكوسة (`U+FB50–FDFF` و`U+FE70–FEFF`) والحروف المفككة، وجود الأغراض المختارة في `props`، وأن كل غرض يدخل المشهد. عند الرفض يعيد المحاولة مرة واحدة مع سبب الرفض ضمن مهلة الـ8.5ث، وإلا يرجع 502 `bad_upstream` وسببه في `detail`، فتستخدم اللعبة المحتوى المحلي.
- الفحص لغوي شكلي: لا يكتشف جملة سليمة نحوياً لكنها بلا معنى؛ هذا يعتمد على البرومبت.

## بنك الأمثلة السعودية + بوابة الجودة (v3)

- `worker/few-shot-bank.mjs` (مولَّد): ٢٠٠ مثال أصلي = ١٠٠ `scene` + ١٠٠ `plan` موزعة على ٨ أماكن (مجلس، شارع، مكتب، حفلة، مول، ورشة، كشتة، مطبخ). `pickFewShot({mode,room,ids,count})` يختار أقرب الأمثلة للمكان والعناصر بشكل حتمي (نفس المدخلات = نفس الأمثلة) ويحقنها في الرسالة، وباقي الأمثلة تُستخدم في الاختبارات وكـ fallback محلي للمشاهد إذا Groq طاح.
- المصدر: `scripts/bank-src/*.txt`. التعديل: `node scripts/build-bank.mjs && node scripts/sync-bank.mjs` (الثاني يدمج البنك داخل `ai-worker.mjs` و`netlify/functions/ai.js` حتى يبقى الـ Worker ملف واحد للصق في Quick Edit). `node scripts/sync-bank.mjs --check` يفشل لو في فرق.
- الموديل الافتراضي `openai/gpt-oss-120b` ثابت في الكود (`GROQ_MODEL` اختياري)، والحرارة 0.4 (حد أقصى 0.45).
- البوابة قبل أي 200: ترفض الأسهم `→ -> =>`، «الطلب جاهز»، «يرقص فوق»، «فطائر»، «خيمة» خارج الكشتة، تكرار الكلمات، النهايات المبتورة، عنوان مشهد خارج 3–7 كلمات، وفي الخطة: عنصر مختار لا يُستخدم أو لا يُذكر في الملخص/التعليقات. عند الرفض: محاولة ثانية واحدة مع `reject_reason: …`، وإن فشلت → `502 bad_upstream` مع `detail` يظهر في `?debug=1` فتعرض اللعبة سيناريو محلياً نظيفاً.
- الحقل في الخطة اسمه `summary_ar` (هو نفسه «ok» في صياغة الطلب) حتى لا ينكسر العميل.
- **مهم:** بعد هذا التحديث الصق `worker/ai-worker.mjs` كاملاً في Cloudflare Quick Edit ثم Deploy.

## v4: خطة فارغة + دعوات المجموعة
- `empty_plan:true` (أو نص أقصر من 3 حروف): ممنوع اختراع أغراض/أحداث، الـ props = الأغراض المختارة فقط، و`summary_ar` لازم يحتوي «خطة» واسم غرض. في الخطة المكتوبة أي غرض إضافي لازم يكون مذكوراً في نص اللاعب.
- كود المجموعة 6 خانات (A-Z و2-9 بدون 0/O/1/I). `GET /join/CODE` على الـ Worker يرجع صفحة معاينة بوسوم `og:*` وتحوّل للعبة، و`GET /join/CODE.png` صورة الباركود (`og:image`). المسار يعمل على أي مضيف للـ Worker، والمتغير الاختياري `PAGES_URL` يغيّر وجهة التحويل.
- بعد التحديث الصق `worker/ai-worker.mjs` كاملاً في Quick Edit (فيه مكتبة QR مدمجة، ~100KB).
