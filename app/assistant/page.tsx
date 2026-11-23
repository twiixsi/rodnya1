'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Bot, 
  Send, 
  Sparkles, 
  ArrowRight, 
  ExternalLink, 
  RotateCcw,
  Key,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  EyeOff,
  Cpu,
  Zap,
  Database,
  Copy,
  Check
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';
import { AssistantApiResponse, SupportedProvider, sanitizeTextAsterisks } from '@/lib/assistant/ai-service';

interface MessageItem {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  source?: string;
  sourceUrl?: string;
  relatedAction?: {
    label: string;
    href: string;
  };
  suggestedFollowUps?: string[];
  provider?: SupportedProvider;
  modelUsed?: string;
  isFallback?: boolean;
  isFromCache?: boolean;
  timestamp: string;
}

interface ApiStatusInfo {
  hasKey: boolean;
  hasServerKey: boolean;
  isClientKey: boolean;
  provider: string;
  keyMasked: string | null;
}

export default function AssistantPage() {
  const { isMobileLayout } = useApp();
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [customKey, setCustomKey] = useState<string>('');
  const [apiStatus, setApiStatus] = useState<ApiStatusInfo | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [keyInputVal, setKeyInputVal] = useState('');
  const [showKeyText, setShowKeyText] = useState(false);
  const [testResult, setTestResult] = useState<{ ok?: boolean; message?: string } | null>(null);
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [isCopiedPath, setIsCopiedPath] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: `Здравствуйте! 👋\nЯ — умный виртуальный консультант экосистемы «Родныя» (rodnya.by).\n\nЯ обучен отвечать строго по законодательству Республики Беларусь и сервисам нашей платформы:\n• Детские пособия и выплаты (при рождении, до 3 лет, семейный капитал 31 426 BYN, больничный 126 дней);\n• Детские сады и электронная очередь через службу «Одно окно»;\n• Медицина и здоровье (Национальный календарь прививок № 42, скрининги, запись к врачам);\n• Инфраструктура для мам («Буслик», бесплатное питание «Беллакт», кружки, бассейны);\n• Жилищные субсидии (Указ Президента № 240) и психологическая помощь («Семейный щит»).`,
      source: 'Цифровая экосистема «Родныя» (Законодательство РБ)',
      sourceUrl: 'https://mintrud.gov.by',
      provider: 'local-knowledge',
      modelUsed: 'База знаний «Родныя»',
      suggestedFollowUps: [
        'Какие выплаты положены при рождении второго ребёнка?',
        'Как рассчитывается декретный больничный (126 дней)?',
        'Как встать на электронную очередь в детский сад?',
        'Где купить товары для беременных и кормящих мам («Буслик», «Беллакт»)?',
        'Как оформить семейный капитал 31 426 BYN?',
        'Календарь обязательных прививок в Беларуси (Постановление № 42)'
      ],
      timestamp: '10:00'
    }
  ]);

  const QUICK_PROMPTS = [
    { label: '🛍️ Магазины для мам («Буслик», «Беллакт»)', query: 'Где купить одежду для беременных, коляски и смеси в Минске?' },
    { label: '🎨 Кружки и развитие детей', query: 'Какие центры раннего развития, плавание и кружки есть в Минске?' },
    { label: '🏫 Очередь в детский сад («Одно окно»)', query: 'Как встать на электронную очередь в детский сад в Беларуси?' },
    { label: '🩺 Запись к педиатру онлайн', query: 'Как записаться на прием к детскому врачу или педиатру?' },
    { label: '💉 Прививки детям (Постановление № 42)', query: 'Какие прививки входят в Национальный календарь прививок Беларуси?' },
    { label: '💰 Декретные (больничный 126 дней)', query: 'Как рассчитывается пособие по беременности и родам (больничный лист)?' },
    { label: '🇧🇾 Семейный капитал 31 426 BYN', query: 'Кто имеет право на семейный капитал и как его досрочно использовать?' },
    { label: '🏠 Субсидии на жильё (Указ № 240)', query: 'Какие жилищные льготы и субсидии положены семьям по Указу № 240?' }
  ];

  // Загрузка ключа из localStorage и проверка статуса API
  useEffect(() => {
    const savedKey = typeof window !== 'undefined' ? localStorage.getItem('rodnya_ai_api_key') || '' : '';
    setCustomKey(savedKey);
    setKeyInputVal(savedKey);
    fetchApiStatus(savedKey);
  }, []);

  const fetchApiStatus = async (keyOverride?: string) => {
    try {
      const activeKey = keyOverride !== undefined ? keyOverride : customKey;
      const headers: Record<string, string> = {};
      if (activeKey) {
        headers['x-ai-key'] = activeKey;
      }
      const res = await fetch('/api/assistant', { headers });
      if (res.ok) {
        const data: ApiStatusInfo = await res.json();
        setApiStatus(data);
      }
    } catch (e) {
      console.warn('Не удалось проверить статус API:', e);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const q = textToSend || inputText;
    if (!q.trim() || isTyping) return;

    const userMsg: MessageItem = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: q.trim(),
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    try {
      // Передаем историю для контекста
      const historyPayload = messages.slice(-4).map(m => ({
        role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: m.text
      }));

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (customKey) {
        headers['x-ai-key'] = customKey;
      }

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: q.trim(),
          history: historyPayload
        })
      });

      if (!res.ok) {
        throw new Error(`Ошибка сервера: ${res.status}`);
      }

      const data: AssistantApiResponse = await res.json();

      const assistantMsg: MessageItem = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: sanitizeTextAsterisks(data.answer),
        source: data.source,
        sourceUrl: data.sourceUrl,
        relatedAction: data.relatedAction,
        suggestedFollowUps: data.suggestedFollowUps,
        provider: data.provider,
        modelUsed: data.modelUsed,
        isFallback: data.isFallback,
        isFromCache: data.isFromCache,
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error('Ошибка отправки сообщения:', err);
      const fallbackMsg: MessageItem = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: `Произошла задержка связи с сервером. Пожалуйста, повторите запрос через несколько секунд или перейдите в профильные разделы:\n• Калькулятор выплат: /benefits\n• Здоровье и запись к врачу: /health\n• Инфраструктура и садики: /infrastructure`,
        source: 'Система «Родныя»',
        provider: 'local-knowledge',
        isFallback: true,
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Тестирование ключа в модальном окне
  const handleTestKey = async () => {
    if (!keyInputVal.trim()) {
      setTestResult({ ok: false, message: 'Введите ключ для проверки' });
      return;
    }
    setIsTestingKey(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testOnly: true,
          apiKey: keyInputVal.trim()
        })
      });

      const data = await res.json();
      if (res.ok && data.ok) {
        setTestResult({
          ok: true,
          message: `Успешно! Провайдер: ${data.provider}, Модель: ${data.model}. Ключ активен и готов к работе!`
        });
      } else {
        setTestResult({
          ok: false,
          message: data.error || 'Ключ не принят сервисом провайдера. Проверьте правильность или квоту.'
        });
      }
    } catch (e: any) {
      setTestResult({
        ok: false,
        message: e?.message || 'Ошибка связи с сервером при проверке ключа'
      });
    } finally {
      setIsTestingKey(false);
    }
  };

  // Сохранение ключа в localStorage
  const handleSaveKey = () => {
    const trimmed = keyInputVal.trim();
    if (typeof window !== 'undefined') {
      if (trimmed) {
        localStorage.setItem('rodnya_ai_api_key', trimmed);
        setCustomKey(trimmed);
      } else {
        localStorage.removeItem('rodnya_ai_api_key');
        setCustomKey('');
      }
    }
    fetchApiStatus(trimmed);
    setIsSettingsOpen(false);
  };

  // Удаление ключа
  const handleRemoveKey = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('rodnya_ai_api_key');
    }
    setCustomKey('');
    setKeyInputVal('');
    setTestResult(null);
    fetchApiStatus('');
    setIsSettingsOpen(false);
  };

  const copyEnvPath = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('AI_API_KEY=');
      setIsCopiedPath(true);
      setTimeout(() => setIsCopiedPath(false), 2000);
    }
  };

  const getProviderLabel = (provider?: string) => {
    switch (provider) {
      case 'gemini':
        return 'Google Gemini';
      case 'openai':
        return 'OpenAI (GPT-4o mini)';
      case 'groq':
        return 'Groq (Llama-3.1)';
      case 'deepseek':
        return 'DeepSeek Chat';
      case 'openrouter':
        return 'OpenRouter';
      default:
        return 'База знаний РБ';
    }
  };

  return (
    <div className="space-y-4 pt-4 pb-12 max-w-4xl mx-auto">
      {/* Header Banner with Real-time AI Status */}
      <div className="bg-[#FFFDF9] rounded-3xl p-4 sm:p-5 lg:p-6 border border-[#F0E4D7] shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-13 h-13 rounded-2xl bg-[#EAF5F0] border border-[#CDE5D9] flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
            <img
              src="/assistant-avatar.png"
              alt="Маскот Родныя"
              className="w-11 h-11 object-contain drop-shadow-sm"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-[#283D38]">Умный ИИ-помощник «Родныя»</h1>
              {apiStatus?.hasKey ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  ИИ активен: {getProviderLabel(apiStatus.provider)}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Локальный режим (База знаний)
                </span>
              )}
            </div>
            <p className="text-xs text-[#6B7C77] mt-0.5">
              Консультации строго по законодательству Беларуси • Защита от оффтопа • Экономия лимитов
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="px-3 py-2 rounded-xl bg-[#F8F1E8] hover:bg-[#F0E4D7] text-[#34785D] text-xs font-semibold transition-colors flex items-center gap-1.5 border border-[#E9DACB]"
            title="Настройка API-ключа"
          >
            <Key className="w-3.5 h-3.5" />
            <span>{apiStatus?.hasKey ? 'Настройки API' : 'Подключить API-ключ'}</span>
          </button>

          <button
            onClick={() => {
              setMessages([
                {
                  id: 'reset-1',
                  sender: 'assistant',
                  text: 'Диалог обновлен. Чем я могу помочь вам сейчас?',
                  timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
                  suggestedFollowUps: [
                    'Какие выплаты положены при рождении второго ребёнка?',
                    'Как оформить семейный капитал 31 426 BYN?',
                    'Как встать на электронную очередь в детский сад?'
                  ]
                }
              ]);
            }}
            className="p-2 rounded-xl bg-[#F8F1E8] hover:bg-[#F0E4D7] text-[#6B7C77] text-xs transition-colors flex items-center gap-1"
            title="Сбросить диалог"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Новый диалог</span>
          </button>
        </div>
      </div>

      {/* Information strip about economy & guardrails */}
      <div className="bg-[#EAF5F0] border border-[#CDE5D9] rounded-2xl px-4 py-2.5 text-xs text-[#283D38] flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#34785D] shrink-0" />
          <span>
            <strong>Контроль расходов:</strong> включено автокэширование (0 токенов на повторные вопросы) и сжатие контекста.
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-[#34785D] font-medium">
          <Database className="w-3.5 h-3.5" />
          <span>Юрисдикция: Республика Беларусь</span>
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-[#FFFDF9] rounded-4xl border border-[#F0E4D7] shadow-card flex flex-col h-[580px] overflow-hidden">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[80%] rounded-3xl p-4 sm:p-5 text-xs leading-relaxed space-y-2 shadow-xs ${
                  m.sender === 'user'
                    ? 'bg-[#34785D] text-white rounded-br-xs'
                    : 'bg-[#F8F1E8] text-[#283D38] rounded-bl-xs border border-[#E9DACB]'
                }`}
              >
                {/* Provider & Model badge for assistant message */}
                {m.sender === 'assistant' && (
                  <div className="flex items-center justify-between pb-1 mb-1 border-b border-[#E2D2C0]/60 text-[10px] text-[#6B7C77]">
                    <div className="flex items-center gap-1">
                      {m.provider && m.provider !== 'local-knowledge' ? (
                        <span className="inline-flex items-center gap-1 text-[#245B49] font-bold">
                          <Cpu className="w-3 h-3 text-[#34785D]" />
                          {getProviderLabel(m.provider)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#6B7C77] font-semibold">
                          <Database className="w-3 h-3 text-[#6B7C77]" />
                          База знаний «Родныя» (РБ)
                        </span>
                      )}
                      {m.isFromCache && (
                        <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                          ⚡ из кэша
                        </span>
                      )}
                    </div>
                    {m.modelUsed && (
                      <span className="opacity-75 hidden sm:inline">{m.modelUsed}</span>
                    )}
                  </div>
                )}

                {/* Message Text with clean formatting (zero asterisks) */}
                <div className="whitespace-pre-line space-y-1.5 font-normal">
                  {sanitizeTextAsterisks(m.text).split('\n\n').map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {/* Related Action Link Button */}
                {m.relatedAction && (
                  <div className="pt-2">
                    <Link
                      href={m.relatedAction.href}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF9] text-[#34785D] font-bold shadow-xs hover:bg-[#F0E4D7] transition-colors border border-[#E2D2C0]"
                    >
                      <span>{m.relatedAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}

                {/* Official Source Footnote */}
                {m.source && (
                  <div className="pt-2 border-t border-[#E2D2C0] flex items-center justify-between text-[10px] text-[#6B7C77]">
                    <span>Источник: {m.source}</span>
                    {m.sourceUrl && (
                      <a
                        href={m.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline flex items-center gap-0.5 text-[#34785D] font-semibold"
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                )}

                <div className={`text-[9px] text-right ${m.sender === 'user' ? 'text-white/70' : 'text-[#8C9C96]'}`}>
                  {m.timestamp}
                </div>
              </div>

              {/* Suggested Follow-up Questions Pills */}
              {m.suggestedFollowUps && m.suggestedFollowUps.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[85%]">
                  {m.suggestedFollowUps.map((q, qIdx) => (
                    <button
                      key={qIdx}
                      onClick={() => handleSendMessage(q)}
                      className="px-3 py-1.5 rounded-full bg-[#E5EFE3] hover:bg-[#D5E5D2] text-[#34785D] text-[11px] font-semibold transition-colors text-left"
                    >
                      {sanitizeTextAsterisks(q)} →
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] w-28">
              <span className="w-2 h-2 rounded-full bg-[#34785D] animate-ping" />
              <span className="text-xs text-[#6B7C77] font-medium">Отвечаю...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="p-3 lg:p-4 bg-[#FFFDF9] border-t border-[#F0E4D7] space-y-2.5">
          {/* Quick Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]">
            {QUICK_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(p.query)}
                className="px-3 py-1.5 rounded-full bg-[#F8F1E8] hover:bg-[#E5EFE3] hover:text-[#34785D] text-[#556862] border border-[#E9DACB] transition-colors whitespace-nowrap shrink-0 font-medium"
              >
                {p.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Задайте вопрос о пособиях, садиках, декретных или врачах..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isTyping}
              className="flex-1 px-4 py-3 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] text-xs text-[#283D38] placeholder-[#8C9C96] outline-hidden focus:border-[#34785D] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              className="p-3 rounded-2xl bg-[#34785D] hover:bg-[#245B49] text-white disabled:opacity-50 transition-colors shadow-xs shrink-0"
              title="Отправить вопрос"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: ПОДКЛЮЧЕНИЕ И ПРОВЕРКА API-КЛЮЧА */}
      {/* ========================================================================= */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] rounded-3xl max-w-lg w-full p-6 border border-[#F0E4D7] shadow-xl space-y-5">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#F0E4D7]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EAF5F0] text-[#34785D] flex items-center justify-center">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#283D38] text-base">Подключение API-ключа нейросети</h3>
                  <p className="text-xs text-[#6B7C77]">Интеграция ИИ с проектом «Родныя»</p>
                </div>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#F8F1E8] text-[#6B7C77] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Status Badge */}
            <div className="p-3.5 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] text-xs space-y-1">
              <div className="font-semibold text-[#283D38] flex items-center justify-between">
                <span>Текущий статус:</span>
                {apiStatus?.hasKey ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Ключ активен ({apiStatus.keyMasked})
                  </span>
                ) : (
                  <span className="text-amber-700 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Работает локальная база знаний
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#6B7C77]">
                Провайдер: <strong>{getProviderLabel(apiStatus?.provider)}</strong> {apiStatus?.isClientKey ? '(в браузере)' : apiStatus?.hasServerKey ? '(из .env.local)' : ''}
              </p>
            </div>

            {/* Way 1: In-browser Quick Connect */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#283D38]">
                  Быстрое подключение прямо здесь (в браузере):
                </label>
                <span className="text-[10px] text-[#34785D] bg-[#EAF5F0] px-2 py-0.5 rounded-full font-semibold">
                  Без перезапуска сервера
                </span>
              </div>

              <div className="relative">
                <input
                  type={showKeyText ? 'text' : 'password'}
                  placeholder="Вставьте ключ (напр. AQ... или AIzaSy... для Gemini)"
                  value={keyInputVal}
                  onChange={(e) => {
                    setKeyInputVal(e.target.value);
                    setTestResult(null);
                  }}
                  className="w-full pl-3.5 pr-20 py-2.5 rounded-xl bg-white border border-[#E9DACB] text-xs text-[#283D38] focus:border-[#34785D] outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowKeyText(!showKeyText)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7C77] hover:text-[#283D38] p-1"
                  title={showKeyText ? 'Скрыть ключ' : 'Показать ключ'}
                >
                  {showKeyText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Detected Provider Tag */}
              {keyInputVal.trim().length > 4 && (
                <div className="text-[11px] text-[#6B7C77] flex items-center gap-1.5">
                  <span>Определен формат ключа:</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#EAF5F0] text-[#34785D] font-bold">
                    {keyInputVal.startsWith('AIzaSy') || keyInputVal.startsWith('AQ')
                      ? 'Google Gemini (Google AI Studio)'
                      : keyInputVal.startsWith('gsk_')
                      ? 'Groq (Сверхбыстрый)'
                      : keyInputVal.startsWith('sk-or-')
                      ? 'OpenRouter'
                      : 'OpenAI / DeepSeek'}
                  </span>
                </div>
              )}

              {/* Test Result Message */}
              {testResult && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                    testResult.ok
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleTestKey}
                  disabled={isTestingKey || !keyInputVal.trim()}
                  className="px-3 py-2 rounded-xl bg-[#F8F1E8] hover:bg-[#F0E4D7] text-[#283D38] text-xs font-semibold disabled:opacity-50 transition-colors flex items-center gap-1 border border-[#E9DACB]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#34785D]" />
                  <span>{isTestingKey ? 'Проверяю...' : 'Проверить ключ'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveKey}
                  className="flex-1 px-4 py-2 rounded-xl bg-[#34785D] hover:bg-[#245B49] text-white text-xs font-bold transition-colors shadow-xs flex items-center justify-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Сохранить и активировать</span>
                </button>

                {customKey && (
                  <button
                    type="button"
                    onClick={handleRemoveKey}
                    className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors"
                    title="Сбросить браузерный ключ"
                  >
                    Сбросить
                  </button>
                )}
              </div>
            </div>

            {/* Way 2: Server-side file configuration */}
            <div className="pt-3 border-t border-[#F0E4D7] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#283D38]">
                  Способ для сервера (.env.local):
                </span>
                <button
                  onClick={copyEnvPath}
                  className="text-[11px] text-[#34785D] hover:underline flex items-center gap-1"
                >
                  {isCopiedPath ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>Скопировать имя</span>
                </button>
              </div>
              <p className="text-[11px] text-[#6B7C77] leading-relaxed">
                Откройте файл <code className="bg-[#F0EDE8] px-1 py-0.5 rounded text-[#283D38] font-mono">.env.local</code> в корне проекта и вставьте:
              </p>
              <pre className="bg-[#283D38] text-emerald-300 p-2.5 rounded-xl text-[11px] font-mono overflow-x-auto select-all">
AI_API_KEY=ваш_ключ_сюда
              </pre>
              <p className="text-[10px] text-[#8C9C96]">
                После сохранения в .env.local перезапустите сервер терминалом: <code className="text-[#34785D]">npm run dev</code>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
