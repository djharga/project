# مولّد برومبتات لتطوير المواقع — ICODE

مشروع ويب بسيط لتحويل الوصف البشري إلى برومبتات احترافية لمساعدة الذكاء الاصطناعي في تطوير المواقع.

## المميزات

- ✨ واجهة عربية كاملة مع دعم RTL
- 🎨 تصميم داكن محسّن مع تأثيرات بصرية متقدمة
- 🌐 خلفية تفاعلية مع Neural Network و Particle System
- 🤖 دعم عدة AI APIs: OpenAI, Anthropic Claude, Google Gemini
- 🔍 تحليل تلقائي للمشاكل من النص المدخل
- 📝 توليد برومبتات بثلاثة أنماط: إبداعي، مباشر، تقني
- 📄 دعم صيغ متعددة: نص، JSON، Markdown
- 🔒 حماية API keys باستخدام Netlify Functions
- 💾 حفظ تلقائي للمدخلات والإعدادات
- 📱 تصميم متجاوب للشاشات المختلفة

## التشغيل السريع

### الطريقة 1: باستخدام npm

```bash
# تثبيت التبعيات (اختياري - فقط للـ dev server)
npm install

# تشغيل المشروع
npm start
```

سيتم فتح المتصفح تلقائياً على `http://localhost:8080`

### الطريقة 2: فتح مباشر

ببساطة افتح ملف `project/index.html` في المتصفح.

### الطريقة 3: باستخدام Python

```bash
cd project
python -m http.server 8080
```

ثم افتح `http://localhost:8080` في المتصفح.

## الاستخدام

1. **اختر API Provider**: اختر نوع API (OpenAI, Claude, أو Gemini)
2. **أدخل API Key** (اختياري): إذا لم تضيف Environment Variables، أدخل API key من الواجهة
3. **اكتب الوصف**: أدخل وصفاً للموقع أو المشكلة في حقل النص
4. **حلّل المشكلة**: اضغط على "حلّل المشكلة" للحصول على تشخيص سريع
5. **أنشئ البرومبت**: اختر نمط البرومبت وصيغة الإخراج ثم اضغط "أنشئ برومبت احترافي"
6. **انسخ النتيجة**: استخدم زر "نسخ البرومبت" لنسخ النتيجة للحافظة

### ملاحظات مهمة

- **API Keys**: يمكن إدخالها من الواجهة (سيتم حفظها محلياً في المتصفح) أو إضافتها في Netlify Environment Variables (أكثر أماناً)
- **Fallback**: إذا فشل الاتصال بالـ API، سيستخدم التطبيق المحاكاة المحلية
- **التكاليف**: استخدام APIs قد يتطلب رسوم. تحقق من أسعار كل API قبل الاستخدام المكثف

### اختصارات لوحة المفاتيح

- `Ctrl + Enter`: توليد البرومبت مباشرة

## البنية

```
project/
├── index.html          # الصفحة الرئيسية
├── css/
│   └── main.css        # الأنماط والتصميم الداكن
├── js/
│   ├── main.js         # الوظائف البرمجية الرئيسية
│   ├── api.js          # API client للاتصال مع Netlify Functions
│   └── background.js   # الخلفية التفاعلية (Canvas)
├── assets/
│   ├── logo.svg        # الشعار
│   └── hero.svg        # صورة Hero
└── _redirects          # Netlify redirects

netlify/
└── functions/
    └── generate-prompt.js  # Netlify Function لدعم APIs متعددة

netlify.toml            # إعدادات Netlify
```

## التقنيات المستخدمة

- HTML5
- CSS3 (CSS Variables, Flexbox, Grid, Glassmorphism)
- JavaScript (Vanilla JS, Canvas API)
- Netlify Functions (Serverless)
- Google Fonts (Cairo)

## المتطلبات

- متصفح حديث يدعم ES6+
- لا حاجة لـ Node.js إلا إذا أردت استخدام dev server

## النشر على Netlify

### الطريقة 1: النشر عبر Git (موصى بها)

1. **انشئ مستودع Git** و ادفع الكود:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <repository-url>
   git push -u origin main
   ```

2. **في Netlify Dashboard**:
   - اذهب إلى [Netlify](https://app.netlify.com)
   - اضغط "New site from Git"
   - اختر مستودعك
   - إعدادات Build:
     - **Base directory**: `project` (أو اتركه فارغاً)
     - **Publish directory**: `project`
     - **Build command**: (اتركه فارغاً - لا يوجد build)

3. **إضافة Environment Variables**:
   - اذهب إلى Site settings → Environment variables
   - أضف المتغيرات التالية (اختياري - يمكن إدخالها من الواجهة أيضاً):

   ```
   OPENAI_API_KEY=sk-...
   ANTHROPIC_API_KEY=sk-ant-...
   GEMINI_API_KEY=...
   DEFAULT_API_PROVIDER=openai
   ```

4. **نشر الموقع**:
   - Netlify سينشر الموقع تلقائياً عند push جديد
   - ستحصل على رابط مثل: `https://your-site.netlify.app`

### الطريقة 2: النشر عبر Netlify CLI

```bash
# تثبيت Netlify CLI
npm install -g netlify-cli

# تسجيل الدخول
netlify login

# نشر المشروع
cd project
netlify deploy --prod

# أو نشر مباشرة من root
netlify deploy --prod --dir=project
```

### الطريقة 3: Drag & Drop

1. اذهب إلى [Netlify Drop](https://app.netlify.com/drop)
2. اسحب مجلد `project` إلى الصفحة
3. سيتم النشر تلقائياً

### إعداد Environment Variables

بعد النشر على Netlify:

1. اذهب إلى **Site settings** → **Environment variables**
2. أضف مفاتيح API التي تريد استخدامها:
   - `OPENAI_API_KEY`: مفتاح OpenAI API
   - `ANTHROPIC_API_KEY`: مفتاح Anthropic Claude API
   - `GEMINI_API_KEY`: مفتاح Google Gemini API
   - `DEFAULT_API_PROVIDER`: Provider افتراضي (`openai`, `claude`, أو `gemini`)

**ملاحظة**: يمكن للمستخدمين أيضاً إدخال API keys من الواجهة مباشرة (سيتم حفظها محلياً في المتصفح فقط)

### الحصول على API Keys

#### OpenAI
1. اذهب إلى [OpenAI Platform](https://platform.openai.com/)
2. سجل الدخول أو أنشئ حساب
3. اذهب إلى [API Keys](https://platform.openai.com/api-keys)
4. اضغط "Create new secret key"
5. انسخ المفتاح وأضفه في Netlify Environment Variables

#### Anthropic Claude
1. اذهب إلى [Anthropic Console](https://console.anthropic.com/)
2. سجل الدخول أو أنشئ حساب
3. اذهب إلى API Keys
4. اضغط "Create Key"
5. انسخ المفتاح وأضفه في Netlify Environment Variables

#### Google Gemini
1. اذهب إلى [Google AI Studio](https://makersuite.google.com/app/apikey)
2. سجل الدخول بحساب Google
3. اضغط "Create API Key"
4. انسخ المفتاح وأضفه في Netlify Environment Variables

### اختبار النشر

بعد النشر، تأكد من:
1. ✅ الموقع يعمل بشكل صحيح
2. ✅ Netlify Functions تعمل (افتح Developer Tools → Network → ابحث عن `.netlify/functions`)
3. ✅ API calls تعمل (اختبر توليد برومبت)
4. ✅ Environment Variables محددة بشكل صحيح

## التطوير

المشروع بسيط ولا يحتاج إلى build process. يمكنك التعديل مباشرة على الملفات.

### إضافة ميزات جديدة

- تحسين دالة `analyzeText()` في `js/api.js` لإضافة patterns جديدة
- إضافة API providers جديدة في `netlify/functions/generate-prompt.js`
- تعديل التصميم في `css/main.css`
- تحسين الخلفية التفاعلية في `js/background.js`

### التطوير المحلي مع Netlify Functions

```bash
# تثبيت Netlify CLI
npm install -g netlify-cli

# تشغيل Netlify Dev (يدعم Functions محلياً)
netlify dev

# أو استخدام npm script
npm run dev
```

## الترخيص

MIT License

## المساهمة

نرحب بالمساهمات! يرجى فتح issue أو pull request.

---

صُنع بـ ❤️ بواسطة ICODE

