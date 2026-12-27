# CLASH — إعداد الذكاء الاصطناعي

## 1) إضافة مفتاح Groq بأمان إلى Cloudflare Worker
1. افتح Cloudflare Dashboard ثم Workers & Pages.
2. افتح الـ Worker الذي نشرت عليه ملف `worker.js`.
3. ادخل Settings ثم Variables and Secrets.
4. أضف Secret جديد:
   - الاسم: `GROQ_API_KEY`
   - القيمة: مفتاح Groq الخاص بك
5. احفظ الإعدادات ثم اعمل Deploy / Redeploy للـ Worker.

**مهم:** لا تضع مفتاح Groq داخل `index.html` أو أي ملف عام في GitHub. ملف `worker.js` يقرأ المفتاح من `env.GROQ_API_KEY` كـ Secret.

## 2) ربط واجهة CLASH بالـ Worker
1. بعد النشر، انسخ رابط الـ Worker العام من Cloudflare (مثل `https://اسم-الوركر.اسمك.workers.dev`).
2. افتح `index.html` في GitHub.
3. ابحث عن السطر:
   `const WORKER_URL="ADD_YOUR_WORKER_URL_HERE";`
4. استبدل النص التجريبي برابط الـ Worker، مع إبقاء الرابط داخل علامات الاقتباس.
5. احفظ التعديل (Commit changes) ثم انتظر تحديث GitHub Pages.

## 3) اختبار سريع
افتح موقع CLASH، اكتب رسالة واضغط Enter. إذا ظهر خطأ، راجع:
- رابط الـ Worker في `WORKER_URL`.
- وجود Secret باسم `GROQ_API_KEY` بالضبط.
- أن الـ Worker منشور وأن إعداد CORS يسمح بموقع GitHub Pages.
