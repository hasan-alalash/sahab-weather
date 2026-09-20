# سحاب | Sahab Weather

لوحة طقس حديثة ومتجاوبة مبنية باستخدام React وMaterial UI. تتيح للمستخدم البحث عن المدن، معرفة الطقس الحالي، متابعة التوقعات الساعية واليومية، استخدام الموقع الحالي، وحفظ المدن المفضلة.

واجهة التطبيق متوفرة بالعربية والإنجليزية، وتدعم RTL/LTR والوضعين الداكن والفاتح.

## المزايا

### الطقس والتوقعات

- عرض درجة الحرارة الحالية والحالة الجوية.
- توقعات ساعية لـ 24 ساعة.
- توقعات يومية لمدة 5 أيام.
- عرض الحرارة المحسوسة، الرطوبة، سرعة الرياح والضغط الجوي.
- عرض التوقيت المحلي للمدينة والمنطقة الزمنية.
- عرض الشروق والغروب وحالة النهار أو الليل.
- تحويل درجات الحرارة بين Celsius وFahrenheit.
- تحديث يدوي للطقس وتحديث تلقائي كل 10 دقائق.
- عرض وقت آخر تحديث.

### البحث والموقع

- بحث مؤجل Debounced عن المدن.
- إلغاء طلبات البحث السابقة باستخدام `AbortController`.
- اختيار نتائج البحث باستخدام لوحة المفاتيح.
- زر لمسح البحث.
- رسالة واضحة عند عدم العثور على مدينة.
- تحديد الموقع الحالي عبر Browser Geolocation.
- تحويل الإحداثيات إلى اسم مدينة باستخدام Reverse Geocoding.

### التخصيص وتجربة الاستخدام

- مدن مفضلة متعددة مع إمكانية التبديل والحذف.
- حفظ الإعدادات والمدينة الأخيرة عبر `localStorage`.
- دعم العربية والإنجليزية مع تحديث لغة واتجاه مستند HTML فعليًا.
- Dark Mode وLight Mode.
- تصميم Mobile-first متجاوب.
- أيقونات طقس ملونة ومتناسقة باستخدام Material UI.
- Skeleton loading أثناء تحميل البيانات.
- حركات ظهور عند التمرير وتفاعلات للبطاقات.
- دعم `prefers-reduced-motion`.
- حالات فارغة ورسائل أخطاء واضحة.

## التقنيات

- React 19
- Vite
- JavaScript (ES Modules)
- Material UI (MUI)
- Emotion
- Open-Meteo API
- Nominatim / OpenStreetMap
- Browser Geolocation API
- Fetch API
- LocalStorage
- Vitest
- React Testing Library
- Oxlint

## متطلبات التشغيل

- Node.js 20 أو أحدث.
- npm.
- متصفح حديث يدعم JavaScript وGeolocation API.

## التشغيل محليًا

```bash
git clone <repository-url>
cd w-api
npm install
npm run dev
```

بعد تشغيل Vite، افتح الرابط الظاهر في الطرفية، غالبًا:

```text
http://localhost:5173
```

## أوامر المشروع

| الأمر             | الاستخدام                       |
| ----------------- | ------------------------------- |
| `npm run dev`     | تشغيل خادم التطوير              |
| `npm test`        | تشغيل جميع الاختبارات مرة واحدة |
| `npm run lint`    | فحص جودة JavaScript وReact      |
| `npm run build`   | إنشاء نسخة الإنتاج داخل `dist/` |
| `npm run preview` | معاينة نسخة الإنتاج محليًا      |

## بنية المشروع

```text
w-api/
├── public/
├── src/
│   ├── components/
│   │   ├── CitySearch.jsx
│   │   ├── CurrentWeather.jsx
│   │   ├── FavoriteCities.jsx
│   │   ├── Forecast.jsx
│   │   ├── HourlyForecast.jsx
│   │   ├── ScrollReveal.jsx
│   │   ├── WeatherDetails.jsx
│   │   ├── WeatherIcon.jsx
│   │   └── WeatherSkeleton.jsx
│   ├── i18n/
│   │   └── translations.js
│   ├── services/
│   │   ├── locationService.js
│   │   ├── serviceError.js
│   │   └── weatherService.js
│   ├── utils/
│   │   └── weatherUtils.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── CitySearch.test.jsx
│   ├── locationService.test.js
│   ├── setup.js
│   ├── weatherService.test.js
│   └── weatherUtils.test.js
├── index.html
├── package.json
├── vite.config.js
└── vitest.config.js
```

## مصادر البيانات

### Open-Meteo

يستخدم التطبيق Open-Meteo من أجل:

- بيانات الطقس الحالية.
- البيانات الساعية.
- التوقعات اليومية.
- درجات الحرارة والرطوبة والرياح والضغط.
- الشروق والغروب.
- البحث عن المدن عبر Geocoding API.

لا يحتاج Open-Meteo إلى API key لهذا الاستخدام.

### Nominatim / OpenStreetMap

يستخدم Nominatim لتحويل إحداثيات الموقع الحالي إلى اسم مدينة وبلد. يتعامل التطبيق مع أخطاء الشبكة، البيانات غير الصالحة، وحالات `403` و`429` الخاصة بحدود الاستخدام.

يرجى الالتزام بسياسة استخدام Nominatim عند نشر التطبيق، ويفضل استخدام Backend Proxy أو خدمة Reverse Geocoding مخصصة في التطبيقات ذات الاستخدام المرتفع.

### Browser Geolocation API

يطلب التطبيق إذن المستخدم للوصول إلى الموقع. يعمل تحديد الموقع على `localhost` أو عبر HTTPS فقط في معظم المتصفحات.

## إدارة الحالة والتخزين

يستخدم التطبيق React Hooks لإدارة الحالة، ويتم حفظ بعض الإعدادات في `localStorage`:

| المفتاح          | المحتوى                |
| ---------------- | ---------------------- |
| `themeMode`      | الوضع الداكن أو الفاتح |
| `language`       | لغة الواجهة الحالية    |
| `lastCity`       | آخر مدينة تم تحميلها   |
| `favoriteCities` | قائمة المدن المفضلة    |

## الاختبارات

يستخدم المشروع Vitest وReact Testing Library. تغطي الاختبارات الحالية:

- تحويل درجات الحرارة.
- ترجمة أكواد Open-Meteo.
- البحث عن المدن واللغة المستخدمة في الطلب.
- حالة عدم العثور على نتائج.
- التحقق من الإحداثيات.
- أخطاء صلاحية الموقع.
- استجابات الطقس غير المكتملة.
- حالة البحث الفارغة في واجهة المستخدم.

لتشغيل الاختبارات:

```bash
npm test
```

## معالجة الأخطاء

تستخدم الخدمات `ServiceError` موحدة مع أكواد واضحة مثل:

- `INVALID_COORDINATES`
- `INVALID_RESPONSE`
- `RATE_LIMIT`
- `NETWORK_ERROR`
- `CITY_NOT_FOUND`

كما يتم إلغاء الطلبات القديمة باستخدام `AbortController` لمنع عرض بيانات غير صحيحة أو قديمة.

## ملاحظات النشر

قبل النشر تأكد من:

1. تشغيل `npm run build` بنجاح.
2. نشر مجلد `dist/` على خدمة استضافة ثابتة.
3. تفعيل HTTPS حتى يعمل تحديد الموقع.
4. مراجعة سياسات Open-Meteo وNominatim.
5. توفير بديل أو رسالة مناسبة عند رفض إذن الموقع.
6. اختبار الواجهة على الهاتف وسطح المكتب.

## خارطة الطريق الاختيارية

- إضافة PWA ودعم العمل دون اتصال.
- إضافة اختبارات E2E باستخدام Playwright.
- إضافة رسوم بيانية للحرارة والأمطار.
- إضافة اختيار مدة التحديث التلقائي.
- إضافة Backend Proxy لخدمات Geocoding.
- إضافة مراقبة أخطاء وتحليلات استخدام.

## المؤلف

Hasan Alalash  
Software Engineering Student
