# نشر Worker الذكاء الاصطناعي (Cloudflare)

يعمل بدل `netlify/functions/ai.js` بنفس الطلب والاستجابة والحدود (14/دقيقة و200/ساعة للغرفة، 40/دقيقة للـ IP، كاش 10 دقائق، حدّ 6000 بايت).

## الخطوات
1. حساب Cloudflare مجاني، ثم من مجلد `worker/`:
   ```
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put GEMINI_API_KEY     # الصق المفتاح عند الطلب، لا يُكتب في أي ملف
   ```
   (بدلاً من الأمر الأخير: Workers & Pages ← ai-faz3ah ← Settings ← Variables and Secrets ← Add ← النوع Secret.)
2. انسخ رابط الـ Worker الذي يطبعه `deploy` (مثل `https://ai-faz3ah.ihavetobeali.workers.dev`) وضعه في `_redirects` مكان الرابط القديم (الحالي: `https://ai-faz3ah.ihavetobeali.workers.dev`)، ثم ادفع التغيير ليُنشر Netlify.
3. اختياري: `GEMINI_MODEL` (الافتراضي `gemini-2.5-flash`) و`ALLOWED_ORIGIN` (مضبوط في `wrangler.toml` على `https://faz3ah.netlify.app`؛ غيّره إن استخدمت نطاقاً آخر).
4. اختبار: `https://faz3ah.netlify.app/api/ai` في المتصفح يجب أن يعطي `{"ok":false,"error":"method"}`. و`503 not_configured` يعني أن السر لم يُضبط في الـ Worker.

## هل يلزم تعديل؟
- **الواجهة (`index.html`): لا.** تستدعي `/api/ai` نفسه وما زال يعمل عبر إعادة التوجيه.
- **`netlify/functions/ai.js`: لا.** يصير غير مستخدم (قاعدة `_redirects` تسبقه) ويمكن تركه كاحتياط أو حذفه.
- حدود المعدل والكاش في الذاكرة لكل نسخة Worker، مثل الدالة السابقة. للحماية الأقوى استخدم Cloudflare Rate Limiting على الرابط.
