// API Client للاتصال مع Netlify Functions
// يدعم عدة AI providers: OpenAI, Claude, Gemini

const API_ENDPOINT = '/.netlify/functions/generate-prompt';

class APIClient {
  constructor() {
    this.defaultProvider = localStorage.getItem('apiProvider') || 'openai';
    this.apiKey = localStorage.getItem('apiKey') || '';
  }

  /**
   * توليد برومبت باستخدام API
   * @param {Object} params - معاملات الطلب
   * @param {string} params.text - النص المدخل
   * @param {string} params.provider - نوع API (openai, claude, gemini)
   * @param {string} params.apiKey - API key (اختياري)
   * @param {string} params.style - نمط البرومبت (creative, concise, technical)
   * @param {string} params.format - صيغة الإخراج (text, json, md)
   * @param {string} params.length - طول الاستجابة (short, medium, long)
   * @returns {Promise<Object>} - النتيجة
   */
  async generatePrompt({
    text,
    provider = this.defaultProvider,
    apiKey = this.apiKey,
    style = 'concise',
    format = 'text',
    length = 'medium',
  }) {
    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider,
          apiKey: apiKey || undefined, // لا ترسل إذا كان فارغاً
          text,
          style,
          format,
          length,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return {
        success: true,
        prompt: data.prompt,
        provider: data.provider,
        format: data.format,
      };
    } catch (error) {
      console.error('API Error:', error);
      throw {
        success: false,
        error: error.message || 'حدث خطأ أثناء الاتصال بالـ API',
        details: error,
      };
    }
  }

  /**
   * تحليل النص (محاكاة محلية - يمكن تحديثها لاستخدام API)
   * @param {string} text - النص المدخل
   * @returns {Object} - نتيجة التحليل
   */
  analyzeText(text) {
    // التحليل المحلي الحالي (يمكن استبداله بـ API في المستقبل)
    if (!text || typeof text !== 'string' || text.trim().length < 6) {
      return { issues: [], summary: 'النص قصير جداً' };
    }

    const lower = text.toLowerCase();
    const issues = [];

    // أداء وسرعة
    if (/بطيئ|بطئ|بطء|slow|timeout|performance|أداء|سرعة/.test(lower)) {
      issues.push('أداء بطيء (frontend/queries/optimization)');
    }

    // استجابة للشاشات
    if (/mobile|responsive|هاتف|موبايل|شاشة|screen|tablet|صغير/.test(lower)) {
      issues.push('مشكلات استجابة على الشاشات الصغيرة (responsive design)');
    }

    // SEO
    if (/seo|سيو|index|meta|search|محرك|بحث/.test(lower)) {
      issues.push('تحسين SEO/meta tags مفقود');
    }

    // أخطاء برمجية
    if (/error|خطأ|bug|exception|crash|تعطل|مشكلة|issue/.test(lower)) {
      issues.push('أخطاء برمجية غير معالجة (تحقق من console/stacktrace)');
    }

    // قاعدة البيانات
    if (/db|database|قاعدة|sql|mongo|mysql|postgres|query|استعلام/.test(lower)) {
      issues.push('مشكلات في التصميم أو استعلامات قاعدة البيانات');
    }

    // أمان
    if (/security|أمان|auth|login|password|كلمة|مرور|مصادقة/.test(lower)) {
      issues.push('مشكلات أمان أو مصادقة');
    }

    // API
    if (/api|endpoint|request|response|fetch|axios|http/.test(lower)) {
      issues.push('مشكلات في API أو الاتصالات');
    }

    // واجهة المستخدم
    if (/ui|ux|واجهة|design|تصميم|button|زر|form|نموذج/.test(lower)) {
      issues.push('تحسينات في واجهة المستخدم');
    }

    // التخزين
    if (/storage|localStorage|session|تخزين|حفظ/.test(lower)) {
      issues.push('مشكلات في التخزين المحلي أو الجلسات');
    }

    if (issues.length === 0) {
      issues.push('لا توجد مشاكل ظاهرة من النص — قد تحتاج لتفاصيل أكثر');
    }

    return {
      issues,
      summary: 'تشخيص سريع: ' + issues.join(' • '),
    };
  }

  /**
   * حفظ إعدادات API
   * @param {string} provider - نوع API
   * @param {string} apiKey - API key
   */
  saveSettings(provider, apiKey) {
    this.defaultProvider = provider;
    this.apiKey = apiKey;
    localStorage.setItem('apiProvider', provider);
    localStorage.setItem('apiKey', apiKey);
  }

  /**
   * الحصول على إعدادات API المحفوظة
   * @returns {Object} - الإعدادات
   */
  getSettings() {
    return {
      provider: this.defaultProvider,
      apiKey: this.apiKey,
    };
  }
}

// إنشاء instance عام
const apiClient = new APIClient();

