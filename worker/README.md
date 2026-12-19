# Worker الذكاء الاصطناعي (Cloudflare) — `ai-faz3ah`

`worker/ai-worker.mjs` هو **المصدر الوحيد** للـ AI backend (ملف واحد يُلصق في Quick Edit أو يُنشر بـ `deploy-worker.yml`).
العنوان: `https://ai-faz3ah.ihavetobeali.workers.dev/api/ai` (POST). حدود: 14/دقيقة و200/ساعة للغرفة، 40/دقيقة للـ IP، كاش 10 دقائق، حدّ 6000 بايت.

## الدور
- `mode:"plan"`: الذكاء **حَكَم فقط**: يرجع `{verdict, comment, understanding}`. المشهد ثلاثي الأبعاد والتايملاين والنتيجة تُبنى محلياً في المتصفح.
  `verdict` = `logical | patch | illogical | empty_plan` (الترقيع السعودي `patch` ليس خطأ؛ `illogical`/`empty_plan` تنزّل النتيجة إلى فشل).
- `mode:"scene"`: كارثة جديدة (اختياري؛ البنك المحلي 5,000 سيناريو هو الأساس).

## سلسلة المزوّدين (Fail-Fast: 4 ثوانٍ لكل مزوّد)
1. **Groq** — `GROQ_MODEL` (الافتراضي `qwen/qwen3.8-27b`، وعند 404 يجرّب `openai/gpt-oss-120b` ويتذكر أن الأول غير متاح).
2. **Gemini Flash** — فقط إن وُجد السر `GEMINI_API_KEY` (النموذج `GEMINI_MODEL`، الافتراضي `gemini-2.0-flash`).
3. **البنك المحلي** — الـ Worker يرد 502 (`providers_failed`) واللعبة تلعب بحَكَمها المحلي. `diag.chain` في الرد يوضح سبب كل انتقال وزمنه، ويظهر في اللعبة تحت `?debug=1`.

## الإعداد (مرة واحدة)
```
cd worker && npx wrangler deploy
npx wrangler secret put GROQ_API_KEY      # مطلوب
npx wrangler secret put GEMINI_API_KEY    # اختياري
```
أو من لوحة Cloudflare: Workers & Pages ← ai-faz3ah ← Settings ← Variables and Secrets. النشر التلقائي: `.github/workflows/deploy-worker.yml` (يشغّل الاختبارات أولاً).
`ALLOWED_ORIGIN` (اختياري) أصول إضافية مفصولة بفواصل؛ `https://aliiiahh.github.io` مسموح دائماً.

## فحص التوصيل
```
node scripts/check-api.mjs
curl -i -X POST https://ai-faz3ah.ihavetobeali.workers.dev/api/ai -H "Origin: https://aliiiahh.github.io" -H "Content-Type: application/json" -d '{"mode":"scene","room":"chk1","ids":["tape","bulb","shoe"],"recent":[]}'
```
داخل اللعبة: `https://aliiiahh.github.io/Faz3ah/?debug=1` يعرض المزوّد الذي أجاب (Groq/Gemini/محلي) وسبب كل انتقال.

## البنك السعودي والدعوات
- `worker/few-shot-bank.mjs` (مولَّد من `scripts/bank-src/*.txt` بـ `node scripts/build-bank.mjs`) ثم `node scripts/sync-bank.mjs` يدمج البنك ومكتبة QR داخل `ai-worker.mjs` (ملف واحد).
- كود المجموعة 6 خانات. `GET /join/CODE` صفحة معاينة `og:*` و`GET /join/CODE.png` صورة الباركود.
