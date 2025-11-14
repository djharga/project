// Netlify Function لدعم عدة AI APIs
// يدعم: OpenAI, Anthropic Claude, Google Gemini

exports.handler = async (event, context) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const {
      provider = 'openai',
      apiKey,
      text,
      style = 'concise',
      format = 'text',
      length = 'medium',
    } = JSON.parse(event.body || '{}');

    // Validate input
    if (!text || text.trim().length < 6) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: 'النص قصير جداً. يجب أن يكون 6 أحرف على الأقل.',
        }),
      };
    }

    // Get API key (from request or environment variable)
    let selectedApiKey = apiKey;
    if (!selectedApiKey) {
      // Try to get from environment variables
      const envKeys = {
        openai: process.env.OPENAI_API_KEY,
        claude: process.env.ANTHROPIC_API_KEY,
        gemini: process.env.GEMINI_API_KEY,
      };
      selectedApiKey = envKeys[provider.toLowerCase()];
    }

    if (!selectedApiKey) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: `API key غير موجود. يرجى إضافة ${provider.toUpperCase()}_API_KEY في Environment Variables أو إدخال API key من الواجهة.`,
        }),
      };
    }

    // Determine tone and verbosity
    const toneMap = {
      creative: 'صياغة إبداعية ومقنعة',
      concise: 'نبرة مهنية ومباشرة',
      technical: 'شرح تقني مفصل',
    };
    const verbosityMap = {
      short: 'موجز',
      medium: 'متوسط الطول',
      long: 'مفصل',
    };

    const tone = toneMap[style] || toneMap.concise;
    const verbosity = verbosityMap[length] || verbosityMap.medium;

    // Build the system prompt
    const systemPrompt = `You are a senior web developer and prompt engineer. Task: Convert the following human request into a professional prompt for AI assistance. Output format: ${format}. Tone: ${tone}. Verbosity: ${verbosity}.

Requirements:
- Outline suggested fixes and implementation steps for frontend, backend, and deployment.
- Provide example commands, code snippets, and recommended libraries where relevant.
- Keep output ${verbosity}.
- Respond in ${format === 'json' ? 'JSON format' : format === 'md' ? 'Markdown format' : 'plain text'}.`;

    const userPrompt = `Human request:
${text}`;

    // Call the appropriate API
    let result;
    switch (provider.toLowerCase()) {
      case 'openai':
        result = await callOpenAI(selectedApiKey, systemPrompt, userPrompt, format, verbosity);
        break;
      case 'claude':
        result = await callClaude(selectedApiKey, systemPrompt, userPrompt, format, verbosity);
        break;
      case 'gemini':
        result = await callGemini(selectedApiKey, systemPrompt, userPrompt, format, verbosity);
        break;
      default:
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({
            error: `API provider غير مدعوم: ${provider}. المدعومة: openai, claude, gemini`,
          }),
        };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        provider,
        prompt: result,
        format,
      }),
    };
  } catch (error) {
    console.error('Error in generate-prompt:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'حدث خطأ أثناء توليد البرومبت',
        details: error.message,
      }),
    };
  }
};

// OpenAI API call
async function callOpenAI(apiKey, systemPrompt, userPrompt, format, verbosity) {
  const maxTokens = verbosity === 'long' ? 2000 : verbosity === 'short' ? 500 : 1000;
  
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `OpenAI API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// Anthropic Claude API call
async function callClaude(apiKey, systemPrompt, userPrompt, format, verbosity) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-haiku-20240307',
      max_tokens: verbosity === 'long' ? 2000 : verbosity === 'short' ? 500 : 1000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `Claude API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

// Google Gemini API call
async function callGemini(apiKey, systemPrompt, userPrompt, format, verbosity) {
  const prompt = `${systemPrompt}\n\n${userPrompt}`;
  
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: verbosity === 'long' ? 2000 : verbosity === 'short' ? 500 : 1000,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `Gemini API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}

