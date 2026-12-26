/**
 * إعدادات Firebase لمشروع ملاذ | حجوزات الهاوس كيب
 *
 * كيف تحصل على هذه القيم؟
 * 1. افتح https://console.firebase.google.com/ وأنشئ مشروعاً جديداً (أو افتح مشروعك).
 * 2. فعّل Authentication -> Sign-in method -> Email/Password وأضف مستخدماً (الإيميل + الباسورد).
 * 3. فعّل Firestore Database (في وضع Production أو Test).
 * 4. من Project Settings -> Your apps -> أضف تطبيق Web (</>) وانسخ قيم firebaseConfig هنا.
 * 5. انسخ قواعد الأمان من ملف firestore.rules إلى تبويب Rules في Firestore.
 *
 * ملاحظة: قيم firebaseConfig خاصة بالواجهة الأمامية (Client Config) وآمنة للوضع على GitHub،
 * والحماية الفعلية تكون عبر قواعد Firestore + تسجيل الدخول بالبريد وكلمة المرور.
 */
window.MALAZ_FIREBASE_CONFIG = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};

// اسم المجموعة (Collection) في Firestore — نفس الاسم المستخدم في الملف الأصلي للحفاظ على بياناتك
window.MALAZ_FIREBASE_COLLECTION = "malaz_housekeeping";
