'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Send,
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Mic,
  MicOff,
  Square,
  Volume2,
  VolumeX,
  AlertCircle,
  X,
} from 'lucide-react';
import { askAssistant, AssistantResponse } from '@/lib/assistant/knowledge';
import { useVoiceInput, useVoiceOutput } from '@/lib/hooks/use-voice-input';
import { FormattedMessage } from '@/components/assistant/formatted-message';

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
  timestamp: string;
}

const INITIAL_MESSAGE: MessageItem = {
  id: 'init-1',
  sender: 'assistant',
  text: 'Здравствуйте! 👋\nЯ — цифровой помощник экосистемы **«Родныя»**.\n\nЗадайте мне любой вопрос текстом или голосом (нажмите на микрофон) о детских пособиях, заявлениях в «Одно окно», беременности, садиках и кружках в Беларуси.',
  source: 'Цифровая экосистема «Родныя» (Законодательство РБ)',
  sourceUrl: 'https://mintrud.gov.by',
  suggestedFollowUps: [
    'Какие выплаты положены при рождении второго ребёнка?',
    'Как сформировать заявление в «Одно окно»?',
    'Садики и кружки в Гомеле (Сельмаш)',
    'Работа на полставки или ИП в декрете — сколько платят?',
    'Как оформить семейный капитал 31 480 BYN?',
    'Календарь обязательных прививок в Беларуси (Постановление № 42)',
  ],
  timestamp: 'Сейчас',
};

const QUICK_PROMPTS = [
  {
    label: '📄 Заявление в «Одно окно»',
    query: 'Как сформировать заявление в «Одно окно» и какие справки нужны?',
  },
  {
    label: '👶 Пособия на 1-го и 2-го ребёнка',
    query: 'Какие выплаты положены при рождении второго ребёнка?',
  },
  {
    label: '📍 Гомель (Сельмаш): сады и кружки',
    query: 'Садики, поликлиники и кружки в Гомеле в районе Сельмаш',
  },
  {
    label: '💼 Полставки или ИП в декрете',
    query: 'Сколько платят до 3 лет при работе на полставки или ИП в декрете?',
  },
  {
    label: '🇧🇾 Семейный капитал 31 480 BYN',
    query: 'Кто имеет право на семейный капитал и как его досрочно использовать?',
  },
  {
    label: '💰 Декретный больничный (126 дней)',
    query: 'Как рассчитывается пособие по беременности и родам (больничный лист)?',
  },
  {
    label: '💉 Прививки (Постановление № 42)',
    query: 'Какие прививки входят в Национальный календарь прививок Беларуси?',
  },
  {
    label: '🛍️ Магазины для мам и питание',
    query: 'Где купить одежду для беременных, коляски и детское питание?',
  },
];

export default function AssistantPage() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<MessageItem[]>([INITIAL_MESSAGE]);
  const [isTyping, setIsTyping] = useState(false);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isSpeechSupported, speakingId, toggleSpeak, stopSpeaking } =
    useVoiceOutput();

  const submitQuery = useCallback(
    (queryText: string) => {
      const q = queryText.trim();
      if (!q) return;

      stopSpeaking();

      const nowTime = new Date().toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const userMsg: MessageItem = {
        id: `u-${Date.now()}`,
        sender: 'user',
        text: q,
        timestamp: nowTime,
      };

      setMessages((prev) => [...prev, userMsg]);
      setInputText('');
      setIsTyping(true);

      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
      }

      replyTimerRef.current = setTimeout(() => {
        const response: AssistantResponse = askAssistant(q);
        const assistantMsg: MessageItem = {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: response.answer,
          source: response.source,
          sourceUrl: response.sourceUrl,
          relatedAction: response.relatedAction,
          suggestedFollowUps: response.suggestedFollowUps,
          timestamp: new Date().toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        setMessages((prev) => [...prev, assistantMsg]);
        setIsTyping(false);
        replyTimerRef.current = null;
      }, 480);
    },
    [stopSpeaking]
  );

  const {
    isSupported,
    isListening,
    interimTranscript,
    error: voiceError,
    audioLevel,
    activeMicLabel,
    stopListening,
    cancelListening,
    toggleListening,
    clearError,
  } = useVoiceInput({
    lang: 'ru-RU',
    onTranscriptChange: (text) => setInputText(text),
    onFinalResult: (finalText) => {
      submitQuery(finalText);
    },
  });

  useEffect(() => {
    if ((messages.length > 1 || isTyping || isListening) && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isListening]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const handleSendMessage = (textToSend?: string) => {
    const q = (textToSend ?? inputText).trim();
    if (!q) return;
    if (isListening) {
      cancelListening();
    }
    submitQuery(q);
  };

  const handleReset = () => {
    cancelListening();
    stopSpeaking();
    clearError();
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setIsTyping(false);
    setInputText('');
    setMessages([
      {
        id: 'reset-1',
        sender: 'assistant',
        text: 'Диалог обновлён. Задайте вопрос голосом или текстом — чем помочь вам сейчас?',
        timestamp: new Date().toLocaleTimeString('ru-RU', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        suggestedFollowUps: [
          'Какие выплаты положены при рождении второго ребёнка?',
          'Как сформировать заявление в «Одно окно»?',
          'Садики и кружки в Гомеле (Сельмаш)',
        ],
      },
    ]);
  };

  return (
    <div className="space-y-3.5 sm:space-y-4 pt-3 sm:pt-4 pb-10 sm:pb-12 max-w-4xl mx-auto sm:px-6">
      {/* Header Banner */}
      <div className="bg-[#FFFDF9] rounded-3xl p-4 sm:p-5 lg:p-6 border border-[#F0E4D7] shadow-soft flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#EAF5F0] border border-[#DCECE1] p-1 flex items-center justify-center shadow-sm shrink-0">
            <img
              src="/images/mascot-bot.png"
              alt="Умный гид Родныя"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h1 className="text-base sm:text-lg font-bold text-[#283D38] truncate">
                Умный гид «Родныя»
              </h1>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shrink-0" />
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF5F0] text-[#34785D] text-[10px] font-semibold shrink-0">
                <Mic className="w-3 h-3" />
                Голосовой ввод
              </span>
            </div>
            <p className="text-xs text-[#6B7C77] truncate">
              Консультант по законам, пособиям и сервисам РБ
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="p-2 sm:px-3 sm:py-2 rounded-xl bg-[#F8F1E8] hover:bg-[#F0E4D7] text-[#6B7C77] text-xs font-medium transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
          title="Сбросить диалог"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="hidden sm:inline">Новый диалог</span>
        </button>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-[#FFFDF9] rounded-3xl sm:rounded-4xl border border-[#F0E4D7] shadow-card flex flex-col h-[calc(100dvh-230px)] min-h-[400px] sm:h-[580px] overflow-hidden">
        {/* Messages Scroll Area */}
        <div
          ref={chatScrollRef}
          className="flex-1 overflow-y-auto p-3.5 sm:p-4 lg:p-6 space-y-4"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${
                m.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[78%] rounded-3xl p-3.5 sm:p-5 text-xs leading-relaxed space-y-2 shadow-sm ${
                  m.sender === 'user'
                    ? 'bg-[#34785D] text-white rounded-br-sm'
                    : 'bg-[#F8F1E8] text-[#283D38] rounded-bl-sm border border-[#E9DACB]'
                }`}
              >
                <FormattedMessage text={m.text} />

                {/* Related Action Link Button */}
                {m.relatedAction && (
                  <div className="pt-1.5">
                    <Link
                      href={m.relatedAction.href}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF9] text-[#34785D] font-bold shadow-sm hover:bg-[#F0E4D7] transition-colors"
                    >
                      <span>{m.relatedAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </div>
                )}

                {/* Official Source Footnote */}
                {m.source && (
                  <div className="pt-2 border-t border-[#E2D2C0] flex items-center justify-between gap-2 text-[10px] text-[#6B7C77]">
                    <span className="leading-snug">Источник: {m.source}</span>
                    {m.sourceUrl && (
                      <a
                        href={m.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline flex items-center gap-0.5 text-[#34785D] font-semibold shrink-0"
                        title="Открыть источник"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  {m.sender === 'assistant' && isSpeechSupported ? (
                    <button
                      type="button"
                      onClick={() => toggleSpeak(m.id, m.text)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
                        speakingId === m.id
                          ? 'bg-[#34785D] text-white'
                          : 'bg-[#FFFDF9] text-[#556862] border border-[#E2D2C0] hover:text-[#283D38]'
                      }`}
                    >
                      {speakingId === m.id ? (
                        <>
                          <VolumeX className="w-3 h-3" />
                          <span>Остановить</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>Озвучить</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span />
                  )}

                  <span
                    className={`text-[10px] ${
                      m.sender === 'user' ? 'text-white/75' : 'text-[#8C9C96]'
                    }`}
                  >
                    {m.timestamp}
                  </span>
                </div>
              </div>

              {/* Suggested Follow-up Questions Pills */}
              {m.suggestedFollowUps && m.suggestedFollowUps.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[92%] sm:max-w-[85%]">
                  {m.suggestedFollowUps.map((q, qIdx) => (
                    <button
                      key={qIdx}
                      type="button"
                      onClick={() => handleSendMessage(q)}
                      className="px-3 py-1.5 rounded-full bg-[#E5EFE3] hover:bg-[#D5E5D2] text-[#34785D] text-[11px] font-semibold transition-colors text-left cursor-pointer"
                    >
                      {q} →
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] w-fit">
              <span className="w-2 h-2 rounded-full bg-[#34785D] animate-ping" />
              <span className="text-xs text-[#6B7C77]">Печатает...</span>
            </div>
          )}
        </div>

        {/* Chat Input Area */}
        <div className="p-3 lg:p-4 bg-[#FFFDF9] border-t border-[#F0E4D7] space-y-2.5 shrink-0">
          {/* Quick Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]">
            {QUICK_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(p.query)}
                className="px-3 py-1.5 rounded-full bg-[#F8F1E8] hover:bg-[#E5EFE3] hover:text-[#34785D] text-[#556862] border border-[#E9DACB] transition-colors whitespace-nowrap shrink-0 font-medium cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Живая панель прослушивания */}
          {isListening && (
            <div className="rounded-2xl bg-[#FDF0EC] border border-[#F4CFC7] px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="flex items-center gap-[2px] h-5 shrink-0"
                  aria-hidden="true"
                >
                  {[0.45, 0.75, 1.0, 0.8, 0.55].map((factor, idx) => {
                    const barHeight = Math.max(
                      4,
                      Math.min(18, Math.round(4 + (audioLevel / 100) * 14 * factor))
                    );
                    return (
                      <span
                        key={idx}
                        style={{ height: `${barHeight}px` }}
                        className="w-[3px] rounded-full bg-[#D95D4E] transition-all duration-100"
                      />
                    );
                  })}
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-medium text-[#7A352B] line-clamp-2 block">
                    {interimTranscript || 'Слушаю... произнесите ваш вопрос'}
                  </span>
                  {!interimTranscript && activeMicLabel && (
                    <span className="text-[10px] text-[#9A4C40] truncate block">
                      Микрофон: {activeMicLabel}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={stopListening}
                  className="px-2.5 py-1 rounded-xl bg-[#D95D4E] hover:bg-[#C24D3F] text-white text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Отправить
                </button>
                <button
                  type="button"
                  onClick={cancelListening}
                  className="px-2 py-1 rounded-xl bg-white/80 hover:bg-white text-[#8E4A3E] text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  Отмена
                </button>
              </div>
            </div>
          )}

          {/* Панель подсказки или ошибки микрофона */}
          {voiceError && !isListening && (
            <div className="rounded-2xl bg-[#FFF4EC] border border-[#F2D5C2] px-3 py-2 flex items-center justify-between gap-2 text-xs text-[#8E4A3E]">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#C56557]" />
                <span className="leading-snug">{voiceError}</span>
              </div>
              <button
                type="button"
                onClick={clearError}
                className="p-1 rounded-lg hover:bg-[#F5E2D3] shrink-0 cursor-pointer"
                aria-label="Скрыть уведомление"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                toggleListening();
              }}
              aria-label={
                isListening
                  ? 'Остановить запись и отправить'
                  : 'Задать вопрос голосом'
              }
              title={
                isListening
                  ? 'Нажмите, чтобы завершить и отправить'
                  : isSupported
                  ? 'Голосовой ввод'
                  : 'Голосовой ввод'
              }
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                isListening
                  ? 'bg-[#D95D4E] text-white ring-4 ring-[#E58A7D]/30 animate-pulse'
                  : isSupported
                  ? 'bg-[#EAF5F0] hover:bg-[#D9ECE2] text-[#34785D] border border-[#CFE4D8]'
                  : 'bg-[#F8F1E8] text-[#8C9C96] border border-[#E9DACB]'
              }`}
            >
              {isListening ? (
                <Square className="w-4 h-4 fill-current" />
              ) : isSupported ? (
                <Mic className="w-4 h-4" />
              ) : (
                <MicOff className="w-4 h-4" />
              )}
            </button>

            <input
              type="text"
              placeholder={
                isListening
                  ? 'Слушаю ваш голос...'
                  : 'Задайте вопрос или нажмите на микрофон...'
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="min-w-0 flex-1 px-3.5 sm:px-4 py-3 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] text-xs text-[#283D38] placeholder-[#8C9C96] focus:outline-none focus:border-[#34785D]"
            />

            <button
              type="submit"
              disabled={!inputText.trim()}
              aria-label="Отправить сообщение"
              className="w-11 h-11 rounded-2xl bg-[#34785D] hover:bg-[#245B49] text-white disabled:opacity-50 flex items-center justify-center shrink-0 transition-colors shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {!isListening && !voiceError && (
            <p className="text-[11px] text-[#7A8A85] px-1">
              Нажмите на микрофон и продиктуйте вопрос вслух — удобно, когда руки заняты малышом.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
