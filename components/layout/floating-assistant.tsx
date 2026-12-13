'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  ArrowRight,
  Maximize2,
  Sparkles,
  Mic,
  MicOff,
  Square,
  Volume2,
  VolumeX,
  AlertCircle,
} from 'lucide-react';
import { askAssistant, AssistantResponse } from '@/lib/assistant/knowledge';
import { useVoiceInput, useVoiceOutput } from '@/lib/hooks/use-voice-input';
import { FormattedMessage } from '@/components/assistant/formatted-message';

interface ChatItem {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  relatedAction?: {
    label: string;
    href: string;
  };
}

const QUICK_QUESTIONS = [
  'Какие выплаты на 2-го ребёнка?',
  'Заявление в «Одно окно»',
  'Семейный капитал 31 480 BYN',
  'Садики и кружки (Гомель, Сельмаш)',
];

export function FloatingAssistant() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Здравствуйте! Я — Умный гид **«Родныя»**.\nНажмите на микрофон и задайте вопрос голосом (или напишите текстом) о пособиях РБ, «Одном окне», садиках и врачах.',
      relatedAction: {
        label: 'Калькулятор пособий РБ',
        href: '/benefits',
      },
    },
  ]);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isSpeechSupported, speakingId, toggleSpeak, stopSpeaking } =
    useVoiceOutput();

  const submitQuery = useCallback(
    (queryText: string) => {
      const query = queryText.trim();
      if (!query) return;

      stopSpeaking();
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, sender: 'user', text: query },
      ]);
      setInput('');
      setIsTyping(true);

      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
      }

      replyTimerRef.current = setTimeout(() => {
        const res: AssistantResponse = askAssistant(query);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: 'assistant',
            text: res.answer,
            relatedAction: res.relatedAction,
          },
        ]);
        setIsTyping(false);
        replyTimerRef.current = null;
      }, 420);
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
    onTranscriptChange: (text) => setInput(text),
    onFinalResult: (finalText) => {
      submitQuery(finalText);
    },
  });

  const handleSend = (text?: string) => {
    const query = (text ?? input).trim();
    if (!query) return;
    if (isListening) {
      cancelListening();
    }
    submitQuery(query);
  };

  const closeWidget = useCallback(() => {
    cancelListening();
    stopSpeaking();
    clearError();
    setIsOpen(false);
  }, [cancelListening, stopSpeaking, clearError]);

  useEffect(() => {
    if (isOpen && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen, isListening]);

  // Останавливаем запись/озвучку при смене страницы
  useEffect(() => {
    cancelListening();
    stopSpeaking();
    setIsOpen(false);
  }, [pathname, cancelListening, stopSpeaking]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  // Не дублируем плавающий виджет на полноэкранной странице гида и в офлайне
  if (pathname === '/assistant' || pathname === '/offline') {
    return null;
  }

  return (
    <>
      {/* Выровненное окно чата строго над кнопкой маскота */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-36 right-3 sm:bottom-28 sm:right-6 z-50 w-[calc(100vw-1.5rem)] max-w-[380px] sm:w-[380px] max-h-[calc(100dvh-11rem)] sm:max-h-[520px] bg-[#FFFDF9] rounded-3xl border border-[#E9DACB] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Шапка чата */}
            <div className="bg-gradient-to-r from-[#EAF5F0] to-[#FDF0EC] px-4 py-3 border-b border-[#EFE5DB] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-white border border-[#DCECE1] p-0.5 flex items-center justify-center shrink-0 shadow-sm">
                  <img
                    src="/images/mascot-bot.png"
                    alt="Умный гид Родныя"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-sm text-[#1E3029] truncate">
                      Умный гид «Родныя»
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#208253] shrink-0" />
                  </div>
                  <span className="text-[11px] text-[#556862] block truncate">
                    Голосовой и текстовый гид • РБ
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Link
                  href="/assistant"
                  onClick={closeWidget}
                  className="p-1.5 rounded-full hover:bg-white/80 text-[#556862] transition-colors"
                  title="Открыть на весь экран"
                >
                  <Maximize2 className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={closeWidget}
                  className="p-1.5 rounded-full hover:bg-white/80 text-[#556862] transition-colors cursor-pointer"
                  title="Свернуть"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Сообщения */}
            <div
              ref={chatScrollRef}
              className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FFF9F5]"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                      m.sender === 'user'
                        ? 'bg-[#34785D] text-white rounded-br-sm'
                        : 'bg-white text-[#283D38] border border-[#EFE5DB] rounded-bl-sm'
                    }`}
                  >
                    <FormattedMessage text={m.text} />

                    {m.relatedAction && (
                      <Link
                        href={m.relatedAction.href}
                        onClick={closeWidget}
                        className="mt-2 pt-2 border-t border-[#F2ECE3] flex items-center justify-between gap-2 text-[#208253] font-bold hover:underline"
                      >
                        <span>{m.relatedAction.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    )}

                    {m.sender === 'assistant' && isSpeechSupported && (
                      <div className="mt-2 pt-1.5 border-t border-[#F6F0E8] flex justify-end">
                        <button
                          type="button"
                          onClick={() => toggleSpeak(m.id, m.text)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
                            speakingId === m.id
                              ? 'bg-[#EAF5F0] text-[#208253]'
                              : 'text-[#6B7C77] hover:bg-[#F8F1E8] hover:text-[#283D38]'
                          }`}
                          title={
                            speakingId === m.id
                              ? 'Остановить озвучку'
                              : 'Озвучить ответ вслух'
                          }
                        >
                          {speakingId === m.id ? (
                            <>
                              <VolumeX className="w-3 h-3" />
                              <span>Стоп</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3" />
                              <span>Озвучить</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-1.5 text-xs text-[#6B7C77] px-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#34785D] animate-pulse" />
                  <span>Печатает...</span>
                </div>
              )}
            </div>

            {/* Быстрые вопросы */}
            <div className="px-3 py-2 bg-[#FFFDF9] border-t border-[#F2ECE3] flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="px-2.5 py-1 rounded-full bg-[#F8F1E8] hover:bg-[#EFE4D6] text-[#283D38] text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Живой статус голосового ввода */}
            {isListening && (
              <div className="bg-[#FDF0EC] border-t border-[#F4CFC7] px-3 py-2 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="flex items-center gap-[2px] h-4 shrink-0"
                    aria-hidden="true"
                  >
                    {[0.45, 0.75, 1.0, 0.8, 0.55].map((factor, idx) => {
                      const barHeight = Math.max(
                        4,
                        Math.min(16, Math.round(4 + (audioLevel / 100) * 12 * factor))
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
                    <span className="text-[11px] font-medium text-[#7A352B] line-clamp-2 block">
                      {interimTranscript || 'Слушаю... продиктуйте вопрос'}
                    </span>
                    {!interimTranscript && activeMicLabel && (
                      <span className="text-[10px] text-[#9A4C40] truncate block">
                        Микрофон: {activeMicLabel}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={stopListening}
                    className="px-2 py-1 rounded-lg bg-[#D95D4E] hover:bg-[#C24D3F] text-white text-[10px] font-bold transition-colors cursor-pointer"
                  >
                    Готово
                  </button>
                  <button
                    type="button"
                    onClick={cancelListening}
                    className="p-1 rounded-lg text-[#8E4A3E] hover:bg-[#F8DFD8] transition-colors cursor-pointer"
                    title="Отменить запись"
                    aria-label="Отменить запись"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Уведомление об ошибке / поддержке микрофона */}
            {voiceError && !isListening && (
              <div className="bg-[#FFF4EC] border-t border-[#F2D5C2] px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] text-[#8E4A3E] shrink-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#C56557]" />
                  <span className="leading-snug">{voiceError}</span>
                </div>
                <button
                  type="button"
                  onClick={clearError}
                  className="p-1 rounded-md hover:bg-[#F5E2D3] shrink-0 cursor-pointer"
                  aria-label="Скрыть уведомление"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Поле ввода с микрофоном */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-2.5 bg-white border-t border-[#EFE5DB] flex items-center gap-1.5 sm:gap-2 shrink-0"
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
                    ? 'Остановить и отправить'
                    : isSupported
                    ? 'Надиктуйте вопрос голосом'
                    : 'Голосовой ввод'
                }
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                  isListening
                    ? 'bg-[#D95D4E] text-white ring-4 ring-[#E58A7D]/30 animate-pulse'
                    : isSupported
                    ? 'bg-[#EAF5F0] hover:bg-[#D9ECE2] text-[#34785D] border border-[#CFE4D8]'
                    : 'bg-[#F5EFE8] text-[#8C9C96] border border-[#E9DACB]'
                }`}
              >
                {isListening ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : isSupported ? (
                  <Mic className="w-4 h-4" />
                ) : (
                  <MicOff className="w-4 h-4" />
                )}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isListening
                    ? 'Слушаю ваш голос...'
                    : 'Спросите или нажмите микрофон...'
                }
                className="min-w-0 flex-1 bg-[#FFF9F5] border border-[#E9DACB] rounded-xl px-3 py-2 text-xs text-[#283D38] placeholder:text-[#8C9C96] focus:outline-none focus:border-[#34785D]"
              />

              <button
                type="submit"
                disabled={!input.trim()}
                className="w-9 h-9 rounded-xl bg-[#34785D] hover:bg-[#245B49] disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                title="Отправить"
                aria-label="Отправить"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Плавающая кнопка маскота на прозрачном фоне */}
      <motion.button
        type="button"
        onClick={() => {
          if (isOpen) {
            closeWidget();
          } else {
            setIsOpen(true);
          }
        }}
        animate={isOpen ? { y: 0, scale: 1 } : { y: [0, -7, 0] }}
        transition={
          isOpen
            ? { duration: 0.2 }
            : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
        }
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-20 right-3 sm:bottom-6 sm:right-6 z-50 w-16 h-16 sm:w-20 sm:h-20 bg-transparent border-0 p-0 flex items-center justify-center cursor-pointer focus:outline-none"
        title={isOpen ? 'Закрыть помощника' : 'Открыть Умный гид «Родныя»'}
      >
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full bg-[#34785D]/25 blur-xl animate-pulse pointer-events-none"
        />
        <img
          src="/images/mascot-bot.png"
          alt="Помощник Родныя"
          className="relative w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(52,120,93,0.35)]"
        />
        <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-[#208253] border-2 border-white shadow-sm" />
      </motion.button>
    </>
  );
}
