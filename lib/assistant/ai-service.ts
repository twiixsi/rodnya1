import { RODNYA_SYSTEM_PROMPT, detectRelatedAction, TopicActionRecommendation } from './system-prompt';
import { askAssistant, findRelevantKnowledge, AssistantResponse } from './knowledge';

export interface ChatMessageParam {
  role: 'user' | 'assistant';
  content: string;
}

export type SupportedProvider = 'gemini' | 'openai' | 'deepseek' | 'groq' | 'openrouter' | 'local-knowledge';

export interface AssistantApiResponse extends AssistantResponse {
  provider: SupportedProvider;
  isFallback: boolean;
  modelUsed?: string;
  isFromCache?: boolean;
}

// Внутренний кэш ответов для жесткой экономии токенов и квот (LRU-подобный кэш в памяти)
interface CacheEntry {
  data: AssistantApiResponse;
  timestamp: number;
}
const responseCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 часа жизни кэша

/**
 * Очистка и нормализация текста для ключа кэширования
 */
function normalizeQuery(text: string): string {
  return text.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?\s]+/g, ' ').trim();
}

/**
 * Полное удаление артефактов markdown-звездочек (**) из текста
 */
export function sanitizeTextAsterisks(text: string): string {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1') // Убираем парные **
    .replace(/\*\*/g, '')            // Убираем любые одиночные **
    .replace(/^\s*\*\s+/gm, '• ')    // Списки со звездочкой заменяем на красивый маркер •
    .trim();
}

/**
 * Автоматическое определение провайдера по формату ключа или явной настройке
 * Поддерживает старый (AIzaSy...) и новый (AQ....) формат Gemini API!
 */
export function detectProvider(apiKey: string, explicitProvider?: string): 'gemini' | 'openai' | 'deepseek' | 'groq' | 'openrouter' {
  if (explicitProvider && explicitProvider !== 'auto') {
    const p = explicitProvider.toLowerCase().trim();
    if (p === 'gemini') return 'gemini';
    if (p === 'deepseek') return 'deepseek';
    if (p === 'groq') return 'groq';
    if (p === 'openrouter') return 'openrouter';
    if (p === 'openai') return 'openai';
  }

  const key = apiKey.trim();
  // Новый и старый форматы ключей Google Gemini (Google AI Studio)
  if (key.startsWith('AIzaSy') || key.startsWith('AQ.') || key.startsWith('AQ')) {
    return 'gemini';
  }
  if (key.startsWith('gsk_')) {
    return 'groq';
  }
  if (key.startsWith('sk-or-')) {
    return 'openrouter';
  }
  if (
    process.env.DEEPSEEK_API_KEY ||
    (process.env.AI_BASE_URL && process.env.AI_BASE_URL.toLowerCase().includes('deepseek'))
  ) {
    return 'deepseek';
  }

  return 'openai';
}

/**
 * Вызов Google Gemini REST API (v1beta)
 * Поддерживает актуальные высокоскоростные модели Gemini 3.5 Flash с каскадным переключением
 */
async function callGeminiApi(
  apiKey: string,
  userMessage: string,
  recentHistory: ChatMessageParam[],
  modelName: string = 'gemini-3.5-flash',
  ragSnippet?: string | null
): Promise<{ text: string; modelUsed: string }> {
  // Список актуальных моделей в порядке приоритета
  const modelsToTry = [
    modelName,
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash',
    'gemini-flash-latest',
    'gemini-2.5-flash-lite'
  ];
  // Убираем возможные дубли
  const uniqueModels = Array.from(new Set(modelsToTry));

  let lastError: Error | null = null;

  for (const currentModel of uniqueModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${currentModel}:generateContent?key=${apiKey}`;

      const contents = [
        ...recentHistory.map(msg => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        })),
        {
          role: 'user',
          parts: [
            {
              text: ragSnippet
                ? `${userMessage}\n\n[АКТУАЛЬНЫЕ ФАКТЫ ИЗ БАЗЫ ЗНАНИЙ «РОДНЫЯ» ДЛЯ ОТВЕТА]:\n${ragSnippet}`
                : userMessage
            }
          ]
        }
      ];

      const body = {
        contents,
        systemInstruction: {
          parts: [{ text: RODNYA_SYSTEM_PROMPT }]
        },
        generationConfig: {
          temperature: 0.2, // Максимальная точность и отсутствие фантазий
          maxOutputTokens: 650, // Экономия токенов
          topP: 0.85
        }
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorText = await response.text();
        // Если 404 (модель устарела) или 503 (временный пик нагрузки), пробуем следующую по списку
        if ((response.status === 404 || response.status === 503) && currentModel !== uniqueModels[uniqueModels.length - 1]) {
          console.warn(`[Gemini API] Модель ${currentModel} вернула статус ${response.status}, переключаемся на следующую...`);
          continue;
        }
        throw new Error(`Gemini API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error('Пустой ответ от Gemini API');
      }

      // Полная очистка от артефактов звездочек (**)
      const cleanText = sanitizeTextAsterisks(rawText);
      return { text: cleanText, modelUsed: currentModel };
    } catch (err: any) {
      lastError = err;
      if ((err.message?.includes('404') || err.message?.includes('503')) && currentModel !== uniqueModels[uniqueModels.length - 1]) {
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error('Не удалось получить ответ от Gemini API');
}

/**
 * Универсальный вызов OpenAI-совместимого REST API
 * (OpenAI, Groq, DeepSeek, OpenRouter)
 */
async function callOpenAiCompatibleApi(
  apiKey: string,
  endpoint: string,
  modelName: string,
  userMessage: string,
  recentHistory: ChatMessageParam[],
  ragSnippet?: string | null,
  extraHeaders: Record<string, string> = {}
): Promise<{ text: string; modelUsed: string }> {
  let systemContent = RODNYA_SYSTEM_PROMPT;
  if (ragSnippet) {
    systemContent += `\n\n[СПРАВОЧНЫЕ ДАННЫЕ ИЗ БАЗЫ «РОДНЫЯ»]:\n${ragSnippet}`;
  }

  const messages = [
    { role: 'system', content: systemContent },
    ...recentHistory.map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage }
  ];

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      ...extraHeaders
    },
    body: JSON.stringify({
      model: modelName,
      messages,
      temperature: 0.2,
      max_tokens: 650 // Ограничение на длину для экономии квот
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error('Пустой ответ от AI модели');
  }

  const cleanText = sanitizeTextAsterisks(rawText);
  return { text: cleanText, modelUsed: modelName };
}

/**
 * Проверка ключа без расхода токенов на длинный диалог (тестовый пинг)
 */
export async function testApiKey(apiKey: string, explicitProvider?: string): Promise<{ ok: boolean; provider: string; model: string; error?: string }> {
  const provider = detectProvider(apiKey, explicitProvider);
  try {
    if (provider === 'gemini') {
      const model = process.env.AI_MODEL || 'gemini-3.5-flash';
      const res = await callGeminiApi(apiKey, 'Тест. Ответь одним словом: Готово.', [], model, null);
      return { ok: true, provider: 'Google Gemini', model: res.modelUsed };
    } else if (provider === 'groq') {
      const model = 'llama-3.1-8b-instant';
      const res = await callOpenAiCompatibleApi(apiKey, 'https://api.groq.com/openai/v1/chat/completions', model, 'Привет', []);
      return { ok: true, provider: 'Groq', model: res.modelUsed };
    } else if (provider === 'deepseek') {
      const model = 'deepseek-chat';
      const res = await callOpenAiCompatibleApi(apiKey, 'https://api.deepseek.com/chat/completions', model, 'Привет', []);
      return { ok: true, provider: 'DeepSeek', model: res.modelUsed };
    } else if (provider === 'openrouter') {
      const model = 'openai/gpt-4o-mini';
      const res = await callOpenAiCompatibleApi(apiKey, 'https://openrouter.ai/api/v1/chat/completions', model, 'Привет', [], null, {
        'HTTP-Referer': 'https://rodnya.by',
        'X-Title': 'Rodnya Ecosystem'
      });
      return { ok: true, provider: 'OpenRouter', model: res.modelUsed };
    } else {
      const model = 'gpt-4o-mini';
      const endpoint = process.env.AI_BASE_URL || 'https://api.openai.com/v1/chat/completions';
      const res = await callOpenAiCompatibleApi(apiKey, endpoint, model, 'Привет', []);
      return { ok: true, provider: 'OpenAI', model: res.modelUsed };
    }
  } catch (err: any) {
    return { ok: false, provider, model: 'unknown', error: err?.message || String(err) };
  }
}

/**
 * Главный метод генерации ответа ассистента
 */
export async function getAssistantAnswer(
  userMessage: string,
  history: ChatMessageParam[] = [],
  customApiKey?: string
): Promise<AssistantApiResponse> {
  const trimmedMessage = userMessage.trim();

  // 1. Ищем ключ
  const apiKey = (
    customApiKey ||
    process.env.AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.DEEPSEEK_API_KEY ||
    process.env.GROQ_API_KEY ||
    ''
  ).trim();

  const isKeyConfigured = apiKey.length > 5 && !apiKey.includes('ВАШ_КЛЮЧ') && !apiKey.includes('your-key');

  // Если ключ не задан — мгновенный ответ из локальной базы знаний
  if (!isKeyConfigured) {
    const local = askAssistant(trimmedMessage);
    return {
      ...local,
      answer: sanitizeTextAsterisks(local.answer),
      provider: 'local-knowledge',
      isFallback: true,
      modelUsed: 'Локальная база знаний «Родныя» (РБ)'
    };
  }

  // 2. Проверяем кэш ответов (для сохранения лимитов и квот при одинаковых запросах)
  const explicitProvider = process.env.AI_PROVIDER;
  const provider = detectProvider(apiKey, explicitProvider);
  const cacheKey = `${provider}:${normalizeQuery(trimmedMessage)}`;
  const cached = responseCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return {
      ...cached.data,
      isFromCache: true
    };
  }

  // 3. Жесткая оптимизация истории: последние 4 сообщения
  const optimizedHistory = history.slice(-4);

  // 4. RAG-извлечение проверенного факта
  const ragSnippet = findRelevantKnowledge(trimmedMessage);

  const customModel = process.env.AI_MODEL?.trim();

  try {
    let answerText = '';
    let modelUsed = '';

    if (provider === 'gemini') {
      const defaultModel = customModel || 'gemini-3.5-flash';
      const res = await callGeminiApi(apiKey, trimmedMessage, optimizedHistory, defaultModel, ragSnippet);
      answerText = res.text;
      modelUsed = res.modelUsed;
    } else if (provider === 'groq') {
      const defaultModel = customModel || 'llama-3.1-8b-instant';
      const endpoint = 'https://api.groq.com/openai/v1/chat/completions';
      const res = await callOpenAiCompatibleApi(apiKey, endpoint, defaultModel, trimmedMessage, optimizedHistory, ragSnippet);
      answerText = res.text;
      modelUsed = res.modelUsed;
    } else if (provider === 'deepseek') {
      const defaultModel = customModel || 'deepseek-chat';
      const endpoint = 'https://api.deepseek.com/chat/completions';
      const res = await callOpenAiCompatibleApi(apiKey, endpoint, defaultModel, trimmedMessage, optimizedHistory, ragSnippet);
      answerText = res.text;
      modelUsed = res.modelUsed;
    } else if (provider === 'openrouter') {
      const defaultModel = customModel || 'openai/gpt-4o-mini';
      const endpoint = 'https://openrouter.ai/api/v1/chat/completions';
      const res = await callOpenAiCompatibleApi(
        apiKey,
        endpoint,
        defaultModel,
        trimmedMessage,
        optimizedHistory,
        ragSnippet,
        {
          'HTTP-Referer': 'https://rodnya.by',
          'X-Title': 'Rodnya Ecosystem'
        }
      );
      answerText = res.text;
      modelUsed = res.modelUsed;
    } else {
      // OpenAI
      const defaultModel = customModel || 'gpt-4o-mini';
      const endpoint = process.env.AI_BASE_URL || 'https://api.openai.com/v1/chat/completions';
      const res = await callOpenAiCompatibleApi(apiKey, endpoint, defaultModel, trimmedMessage, optimizedHistory, ragSnippet);
      answerText = res.text;
      modelUsed = res.modelUsed;
    }

    // Дополнительная проверка на чистоту текста от любых звездочек
    answerText = sanitizeTextAsterisks(answerText);

    // Автоматически определяем подходящее целевое действие в приложении
    const relatedAction = detectRelatedAction(trimmedMessage + ' ' + answerText);

    const result: AssistantApiResponse = {
      answer: answerText,
      source: 'Цифровая экосистема «Родныя» (Законодательство Республики Беларусь)',
      sourceUrl: 'https://mintrud.gov.by',
      relatedAction,
      suggestedFollowUps: [
        'Какие выплаты положены при рождении второго ребёнка?',
        'Как рассчитывается декретный больничный (126 дней)?',
        'Как записаться к педиатру через платформу?'
      ],
      provider,
      isFallback: false,
      modelUsed
    };

    // Сохраняем в кэш для экономии токенов при повторных вопросах
    responseCache.set(cacheKey, { data: result, timestamp: Date.now() });

    return result;
  } catch (error: any) {
    console.warn('[AI Assistant] Плавный переход в резервный режим базы знаний:', error?.message || error);

    const local = askAssistant(trimmedMessage);
    return {
      ...local,
      answer: sanitizeTextAsterisks(local.answer),
      provider: 'local-knowledge',
      isFallback: true,
      modelUsed: 'Резервная база знаний «Родныя»'
    };
  }
}
