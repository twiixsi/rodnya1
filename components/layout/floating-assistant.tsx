'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, ArrowRight, Maximize2, Sparkles } from 'lucide-react';
import { askAssistant, AssistantResponse } from '@/lib/assistant/knowledge';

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
  'Семейный капитал 31 480 BYN',
  'Как встать в очередь в сад?',
  'Магазины для мам и детей',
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
      text: 'Здравствуйте! Я — Умный гид «Родныя». Помогу рассчитать пособия, подскажу по очереди в сад и законам Беларуси.',
      relatedAction: {
        label: 'Калькулятор пособий РБ',
        href: '/benefits',
      },
    },
  ]);

  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  // Не дублируем плавающий виджет на полноэкранной странице гида и в офлайне
  if (pathname === '/assistant' || pathname === '/offline') {
    return null;
  }

  const handleSend = (text?: string) => {
    const query = (text ?? input).trim();
    if (!query) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: query },
    ]);
    if (!text) setInput('');
    setIsTyping(true);

    setTimeout(() => {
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
    }, 450);
  };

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
            className="fixed bottom-36 right-4 sm:bottom-24 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[370px] max-h-[68vh] sm:max-h-[500px] bg-[#FFFDF9] rounded-3xl border border-[#E9DACB] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Шапка чата */}
            <div className="bg-gradient-to-r from-[#EAF5F0] to-[#FDF0EC] px-4 py-3 border-b border-[#EFE5DB] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-white border border-[#DCECE1] p-0.5 flex items-center justify-center shrink-0 shadow-2xs">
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
                    Законы и сервисы РБ
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Link
                  href="/assistant"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/80 text-[#556862] transition-colors"
                  title="Открыть на весь экран"
                >
                  <Maximize2 className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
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
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line shadow-2xs ${
                      m.sender === 'user'
                        ? 'bg-[#34785D] text-white rounded-br-xs'
                        : 'bg-white text-[#283D38] border border-[#EFE5DB] rounded-bl-xs'
                    }`}
                  >
                    {m.text}
                    {m.relatedAction && (
                      <Link
                        href={m.relatedAction.href}
                        onClick={() => setIsOpen(false)}
                        className="mt-2 pt-2 border-t border-[#F2ECE3] flex items-center justify-between gap-2 text-[#208253] font-bold hover:underline"
                      >
                        <span>{m.relatedAction.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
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
            <div className="px-3 py-2 bg-[#FFFDF9] border-t border-[#F2ECE3] flex gap-1.5 overflow-x-auto shrink-0">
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

            {/* Поле ввода */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-2.5 bg-white border-t border-[#EFE5DB] flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Задайте вопрос о пособиях или садах..."
                className="flex-1 bg-[#FFF9F5] border border-[#E9DACB] rounded-xl px-3 py-2 text-xs text-[#283D38] placeholder:text-[#8C9C96] focus:outline-none focus:border-[#34785D]"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="w-9 h-9 rounded-xl bg-[#34785D] hover:bg-[#245B49] disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                title="Отправить"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Плавающая кнопка маскота на прозрачном фоне (прыгает и мягко светится) */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        animate={
          isOpen
            ? { y: 0, scale: 1 }
            : { y: [0, -7, 0] }
        }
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
        {/* Мягкое свечение позади маскота */}
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full bg-[#34785D]/25 blur-xl animate-pulse pointer-events-none"
        />
        <img
          src="/images/mascot-bot.png"
          alt="Помощник Родныя"
          className="relative w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(52,120,93,0.35)]"
        />
        <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-[#208253] border-2 border-white shadow-xs" />
      </motion.button>
    </>
  );
}
