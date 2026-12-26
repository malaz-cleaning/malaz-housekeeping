# ملاذ | حجوزات الهاوس كيب (Malaz Housekeeping App)

تم تحويل ملف الـ HTML إلى **تطبيق ويب متكامل (PWA)** قابل للتثبيت على الموبايل والكمبيوتر، مع **مزامنة فورية لقاعدة بيانات Firebase (Firestore + Auth)** واستضافة جاهزة على **GitHub Pages**.

## هيكل المشروع
- `index.html` — واجهة التطبيق الرئيسية (تعمل كتطبيق PWA).
- `styles.css` — التصميم والأنماط.
- `app.js` — منطق التطبيق (الحجوزات، البروكرات، الملاحظات، المحذوف مؤخراً، التقويم، إنشاء ملفات PDF).
- `modules/clients.html` — قسم العملاء وإرسال رسائل واتساب وتصدير Excel.
- `modules/workers.html` — قسم العمال والحضور والسلف والمرتبات.
- `firebase-config.js` — ملف إعدادات Firebase (تضع فيه قيم مشروعك فقط).
- `firebase-sync.js` — محرك المزامنة السحابية الفورية مع دعم الأوفلاين وشارة الحالة.
- `firestore.rules` — قواعد أمان Firestore جاهزة للنسخ.
- `manifest.json` و `sw.js` — ملفات التطبيق (PWA) والعمل بدون إنترنت.
- `.github/workflows/deploy.yml` — رفع تلقائي على GitHub Pages مع كل `push`.

## أولاً: إعداد قاعدة بيانات Firebase
1. افتح [Firebase Console](https://console.firebase.google.com/) وأنشئ مشروعاً جديداً (أو افتح مشروعك الحالي).
2. من القائمة الجانبية: **Build → Authentication → Get started**:
   - فعّل **Email/Password**.
   - من تبويب **Users** اضغط **Add user** وأضف الإيميل والباسورد الخاصين بك (ويمكنك إضافة أكثر من حساب لنفس الفريق).
3. من القائمة الجانبية: **Build → Firestore Database → Create database**:
   - اختر أقرب موقع (مثل `eur3` أو `me-central1` إن وجد).
   - بعد الإنشاء افتح تبويب **Rules** والصق محتوى ملف `firestore.rules` ثم اضغط **Publish**.
4. من **Project Settings (علامة الترس)** → قسم **Your apps**:
   - اضغط أيقونة الويب `</>` وأضف تطبيقاً باسم `malaz-housekeeping`.
   - انسخ القيم التالية وضعها داخل ملف `firebase-config.js`:
     - `apiKey`
     - `authDomain`
     - `projectId`
     - `storageBucket`
     - `messagingSenderId`
     - `appId`

> **ملاحظة:** لو استخدمت نفس مشروع Firebase السابق الذي كانت به بياناتك، سيجد التطبيق نفس المجموعة `malaz_housekeeping` ونفس المفاتيح تلقائياً بدون أي تغيير.

## ثانياً: الاستضافة على GitHub Pages
1. أنشئ مستودع (Repository) على GitHub وارفع ملفات هذا المجلد على فرع `main`.
2. من إعدادات المستودع: **Settings → Pages**.
3. تحت **Build and deployment** اختر **Source: GitHub Actions** (أو `Deploy from a branch` → `main` / `/ (root)`).
4. بعد دقيقة سيظهر لك رابط التطبيق بصيغة:
   `https://<username>.github.io/<repo-name>/`

## ثالثاً: تثبيت التطبيق على الموبايل
- **أندرويد (Chrome):** افتح رابط التطبيق → اضغط القائمة `⋮` → **تثبيت التطبيق / Add to Home screen** (أو زر "تثبيت التطبيق على الجهاز" من القائمة الجانبية).
- **آيفون (Safari):** افتح رابط التطبيق → اضغط زر المشاركة → **Add to Home Screen**.

## الأمان والنسخ الاحتياطي
- يوجد في القائمة الجانبية خيار **نسخة احتياطية كاملة** و**استعادة نسخة احتياطية** لحفظ كل البيانات في ملف JSON واحد.
- جميع التعديلات تُحفظ فوراً على الجهاز أولاً ثم تُرفع لـ Firebase، ولو الإنترنت انقطع تُحفظ في قائمة انتظار وتُرفع تلقائياً عند عودة الاتصال.
