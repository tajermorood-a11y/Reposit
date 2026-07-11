# توقعاتي — تعليمات التشغيل

## الإعداد الأولي

```bash
npm install
```

## ربط Supabase
افتح `src/api/supabaseClient.js` وضع:
```js
const SUPABASE_URL  = "https://xxxxx.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5...";
```

## تشغيل محلي
```bash
npx expo start
```

## بناء APK للتجربة
```bash
eas login
eas build --platform android --profile preview
```

## بناء AAB للنشر على Google Play
```bash
eas build --platform android --profile production
```

## هيكل المشروع
```
src/
├── theme/colors.js         ← كل الألوان والخطوط والمسافات
├── api/                    ← دوال قاعدة البيانات فقط
├── services/authService.js ← منطق الجلسة
├── components/             ← مكونات تأخذ props فقط
└── screens/                ← شاشات تملك state وتستدعي API
```
