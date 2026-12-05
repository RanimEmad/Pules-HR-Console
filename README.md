# Pules HR Console — Front end

- `index.html` : صفحة تسجيل الدخول (تفتح الداشبورد بعد الدخول)
- `dashboard.html` : الداشبورد
- `css/login.css` : ستايل صفحة الدخول
- `css/dashboard.css` : **ملف مولَّد** من `src/css/` (لا تعدّلي عليه بإيدك)
- `js/login.js` : منطق صفحة الدخول
- `js/dashboard-1.js`, `dashboard-3..5.js` : سكربتات صغيرة
- `js/app/01..16-*.js` : منطق الداشبورد، مقسوم على نفس البلوكات الأصلية (الترتيب مهم، لا تغيّري ترتيبها بالـ HTML). `01-app-core.js` **ملف مولَّد** (لا تعدّلي عليه بإيدك): مصدره الملفات المرتبة بـ `src/app-core/` (navigation, projects, schedule, leave, performance, home..., employees, wizard...).
- `assets/` : كل الصور (الشعار الجديد موجود داخل الصور + favicon)

## الرفع على GitHub
1. فكّي الضغط، وافتحي مجلد `pules`.
2. بـ GitHub: New repository ← Add file ← Upload files، واسحبي **محتويات** المجلد (index.html و css و js و assets) ← Commit.
3. Settings ← Pages ← Branch: main / root ← Save.
4. الرابط بيكون: https://USERNAME.github.io/REPO/

ملاحظة: لازم يضل `index.html` بالمستوى الأول من الـ repo.

## الإشعارات (من الكونسول أو من الباك إند)
```js
window.pushNotification({ title: 'New leave request', message: 'Layla requested 2 days', cat: 'employee', empId: 'layla' });
```
أو `window.dispatchEvent(new CustomEvent('pules:notification', { detail: { title: '...', message: '...' } }))`
العدّاد (بالسايدبار وبالجرس) بيزيد لحاله.

## تعديل الكود
1. عدّلي الملف المناسب: JS بـ `src/app-core/` (كل صفحة/ميزة بملف)، أو CSS بـ `src/css/` (كل ملف فوقه فهرس بمحتوياته).
2. شغّلي: `python build.py` (بيولّد `js/app/01-app-core.js` و `css/dashboard.css`).
3. ارفعي `src/` و `js/` و `css/` على GitHub.

**مهم بالـ CSS:** ترتيب الملفات `01..19` هو ترتيب الـ cascade (الملفات الأخيرة بتعدّل على الأولى)، فلا تغيّري الترتيب ولا تحذفي ملف.

## الترحيب (Good Morning, ...)
الدخول بيطلب إيميل صحيح (name@company.com) وباسوورد 5 إلى 10 أحرف أو أرقام. الاسم بيظهر كل مرة حسب اللي بتدخليه، وبيتنقل لصفحة الداشبورد بالعنوان (`dashboard.html?u=...`) وبينحفظ وبيختفي من شريط العنوان. إذا ما في اسم بيظهر "Good Morning" لحاله.
بالعربي الاسم بيترجم: من قائمة أسماء شائعة بـ `js/app/17-greeting-name.js` (زيدي عليها متى بدك)، وإذا الاسم مش فيها بيتحول تلقائياً بتقريب. وفيك تحددي الاسم العربي بالضبط عبر `localStorage['pules.userNameAr']`.
