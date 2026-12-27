# CLASH — نشر التطبيق وربط الذكاء الاصطناعي على Cloudflare

## 1) إضافة مفتاح Groq بأمان
1. افتح Cloudflare Dashboard ثم Workers & Pages.
2. افتح Worker باسم `clash`.
3. ادخل Settings ثم Variables and Secrets.
4. أضف Secret جديدًا:
   - الاسم: `GROQ_API_KEY`
   - القيمة: مفتاح Groq الخاص بك
5. احفظ الإعدادات.

**مهم:** لا تضع مفتاح Groq داخل `index.html` أو أي ملف عام على GitHub. الـ Worker يقرأ المفتاح من `env.GROQ_API_KEY` كـ Secret.

## 2) نشر CLASH
1. افتح ملف `worker.js` من هذا المستودع في Cloudflare Worker.
2. حدّث الكود إلى آخر نسخة من فرع `main`، أو أعد مزامنة النشر من GitHub إذا كان الربط تلقائيًا.
3. اضغط Deploy.
4. افتح رابط Worker العام نفسه. الصفحة الرئيسية `/` تعرض واجهة CLASH، ومسار `/chat` يستقبل رسائل الذكاء الاصطناعي.

**لا تحتاج إلى GitHub Pages أو رابطًا منفصلًا للواجهة.** الواجهة وواجهة المحادثة تعملان من نفس رابط Worker.

## 3) اختبار التطبيق
افتح رابط Worker العام، واكتب رسالة واضغط Enter. إذا ظهر خطأ:
- `Missing GROQ_API_KEY`: راجع اسم الـ Secret واحفظه.
- خطأ من Groq: تأكد أن المفتاح صحيح ونشط.
- إذا ظهر الكود القديم: تأكد أنك ضغطت Deploy على آخر نسخة من `worker.js`.
