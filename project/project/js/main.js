/* واجهة تحويل النص إلى برومبت وتحليل مشاكل */
const el = id => document.getElementById(id);

function validateInput(text){
  if(!text || typeof text !== 'string') return {valid: false, message: 'يرجى إدخال نص صحيح'};
  const trimmed = text.trim();
  if(trimmed.length < 6) return {valid: false, message: 'المدخل قصير جداً — ادخل تفاصيل أو مشاكل واضحة (6 أحرف على الأقل)'};
  if(trimmed.length > 5000) return {valid: false, message: 'المدخل طويل جداً — الحد الأقصى 5000 حرف'};
  return {valid: true, message: ''};
}

function setLoading(element, isLoading){
  if(isLoading){
    element.classList.add('loading');
    element.disabled = true;
  } else {
    element.classList.remove('loading');
    element.disabled = false;
  }
}

function showMessage(message, type = 'info'){
  const analysisEl = el('analysis');
  analysisEl.textContent = message;
  analysisEl.className = 'card placeholder';
  if(type === 'error') analysisEl.style.color = 'var(--accent)';
  else analysisEl.style.color = '';
}

document.addEventListener('DOMContentLoaded', () => {
  const analyzeBtn = el('analyzeBtn');
  const genBtn = el('generateBtn');
  const copyBtn = el('copyBtn');
  const input = el('humanInput');
  
  // تحليل المشكلة (محلي - يمكن تحديثه لاستخدام API)
  analyzeBtn.addEventListener('click', () => {
    try {
      const text = input.value;
      setLoading(analyzeBtn, true);
      
      // استخدام API client للتحليل المحلي
      setTimeout(() => {
        const res = apiClient.analyzeText(text);
        el('analysis').textContent = res.summary;
        el('analysis').className = 'card placeholder';
        if(res.issues && res.issues.length > 0) {
          el('preview').textContent = res.issues.join(' | ');
        }
        setLoading(analyzeBtn, false);
      }, 300);
    } catch(error) {
      console.error('خطأ في التحليل:', error);
      showMessage('حدث خطأ أثناء التحليل. يرجى المحاولة مرة أخرى.', 'error');
      setLoading(analyzeBtn, false);
    }
  });
  
  // توليد البرومبت باستخدام API
  genBtn.addEventListener('click', async () => {
    try {
      const text = input.value;
      const validation = validateInput(text);
      
      if(!validation.valid) {
        showMessage(validation.message, 'error');
        return;
      }
      
      setLoading(genBtn, true);
      
      // الحصول على إعدادات API
      const provider = el('apiProvider')?.value || 'openai';
      const apiKey = el('apiKey')?.value?.trim() || '';
      
      // تحديث API client settings
      if(apiKey) {
        apiClient.saveSettings(provider, apiKey);
      } else {
        // استخدام الإعدادات المحفوظة
        const settings = apiClient.getSettings();
        if(!settings.apiKey && !settings.provider) {
          showMessage('يرجى إدخال API key أو إضافتها في Netlify Environment Variables', 'error');
          setLoading(genBtn, false);
          return;
        }
      }
      
      const style = el('promptStyle').value;
      const format = el('outputFormat').value;
      const length = el('length').value;
      
      try {
        // استدعاء API الفعلي
        const result = await apiClient.generatePrompt({
          text,
          provider,
          apiKey: apiKey || undefined,
          style,
          format,
          length,
        });
        
        if(result.success) {
          el('result').textContent = result.prompt;
          el('result').className = 'card placeholder';
          
          // تحديث التحليل تلقائياً
          const res = apiClient.analyzeText(text);
          el('analysis').textContent = res.summary;
          
          // إظهار Provider المستخدم
          if(el('apiStatus')) {
            el('apiStatus').textContent = `✓ تم استخدام ${provider.toUpperCase()}`;
            el('apiStatus').style.color = 'var(--accent)';
          }
        } else {
          throw new Error(result.error || 'حدث خطأ غير معروف');
        }
      } catch(apiError) {
        console.error('API Error:', apiError);
        showMessage(apiError.error || apiError.message || 'حدث خطأ أثناء الاتصال بالـ API. تأكد من صحة API key.', 'error');
        
        // Fallback إلى المحاكاة المحلية عند الفشل
        console.warn('Falling back to local simulation...');
        const analysis = apiClient.analyzeText(text);
        const tone = style==='creative' ? 'صياغة إبداعية ومقنعة' : (style==='technical' ? 'شرح تقني مفصل' : 'نبرة مهنية ومباشرة');
        const verbosity = length==='short' ? 'موجز' : (length==='long' ? 'مفصل' : 'متوسط الطول');
        let prompt = `You are a senior web developer and prompt engineer. Task: Convert the following human request into a professional prompt for AI assistance. Output format: ${format}. Tone: ${tone}. Verbosity: ${verbosity}.

Human request:
${text}

Detected issues:
- ${analysis.issues.join('\n- ')}

Requirements:
- Outline suggested fixes and implementation steps for frontend, backend, and deployment.
- Provide example commands, code snippets, and recommended libraries where relevant.
- Keep output ${verbosity}.`;
        
        if(format==='json'){
          const obj = {request:text, issues:analysis.issues, tone:tone, verbosity:verbosity, prompt:prompt};
          prompt = JSON.stringify(obj, null, 2);
        } else if(format==='md'){
          prompt = `# Prompt (محوّل)

**Tone:** ${tone}

**Issues detected:**\n- ${analysis.issues.join('\n- ')}\n\n**Prompt:**\n\n${prompt}`;
        }
        
        el('result').textContent = prompt + '\n\n[Note: هذا مثال محلي لأن الاتصال بالـ API فشل]';
        el('result').className = 'card placeholder';
        el('analysis').textContent = analysis.summary;
      }
      
      setLoading(genBtn, false);
    } catch(error) {
      console.error('خطأ في توليد البرومبت:', error);
      showMessage('حدث خطأ أثناء توليد البرومبت. يرجى المحاولة مرة أخرى.', 'error');
      setLoading(genBtn, false);
    }
  });
  
  // نسخ البرومبت
  copyBtn.addEventListener('click', async () => {
    try {
      const txt = el('result').textContent.trim();
      if(!txt || txt === '') {
        showMessage('لا يوجد برومبت لنسخه. يرجى توليد برومبت أولاً.', 'error');
        return;
      }
      
      setLoading(copyBtn, true);
      
      if(navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(txt);
        showMessage('✓ تم النسخ لمخزن الحافظة بنجاح!');
      } else {
        // Fallback للمتصفحات القديمة
        const textarea = document.createElement('textarea');
        textarea.value = txt;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showMessage('✓ تم النسخ بنجاح!');
      }
      
      setTimeout(() => setLoading(copyBtn, false), 500);
    } catch(error) {
      console.error('خطأ في النسخ:', error);
      const txt = el('result').textContent;
      const fallback = prompt('انسخ يدوياً:', txt);
      if(fallback) showMessage('تم إظهار النص للنسخ اليدوي.');
      setLoading(copyBtn, false);
    }
  });

  // تخزين محلي
  input.value = localStorage.getItem('humanInput') || '';
  input.addEventListener('input', () => {
    try {
      localStorage.setItem('humanInput', input.value);
    } catch(error) {
      console.warn('لا يمكن حفظ البيانات محلياً:', error);
    }
  });

  // تبديل الوضع
  const toggleTheme = el('toggleTheme');
  const isLight = localStorage.getItem('theme') === 'light';
  if(isLight) document.body.classList.add('light');
  
  toggleTheme.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLightNow = document.body.classList.contains('light');
    try {
      localStorage.setItem('theme', isLightNow ? 'light' : 'dark');
      toggleTheme.textContent = isLightNow ? 'الوضع الداكن' : 'الوضع الفاتح';
    } catch(error) {
      console.warn('لا يمكن حفظ إعدادات الوضع:', error);
    }
  });
  
  // تحديث نص الزر حسب الوضع الحالي
  if(isLight) toggleTheme.textContent = 'الوضع الداكن';
  else toggleTheme.textContent = 'الوضع الفاتح';
  
  // Keyboard shortcuts
  input.addEventListener('keydown', (e) => {
    if((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      genBtn.click();
    }
  });
  
  // Auto-resize textarea
  input.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
  });
  
  // Initialize textarea height
  if(input.value) {
    input.style.height = 'auto';
    input.style.height = (input.scrollHeight) + 'px';
  }
});
