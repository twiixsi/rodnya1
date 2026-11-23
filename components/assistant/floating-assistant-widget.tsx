'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Send, 
  X, 
  Maximize2, 
  ChevronDown, 
  Sparkles, 
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { AssistantApiResponse, sanitizeTextAsterisks } from '@/lib/assistant/ai-service';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  relatedAction?: {
    label: string;
    href: string;
  };
  source?: string;
  sourceUrl?: string;
}

export function FloatingAssistantWidget() {
  const pathname = usePathname();
  const router = useRouter();

  // Не показываем плавающий виджет на самой странице ассистента
  const isAssistantPage = pathname === '/assistant';

  const [isOpen, setIsOpen] = useState(false);
  const [showPromptBubble, setShowPromptBubble] = useState(false);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: 'Здравствуйте! 👋 Я виртуальный консультант «Родныя». Могу рассчитать детские пособия в Беларуси, подсказать по очереди в детский сад или скринингам беременности. Чем могу помочь?',
      relatedAction: {
        label: 'Калькулятор пособий и выплат РБ',
        href: '/benefits'
      }
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Периодическое всплывание подсказки (через 5 секунд после входа, затем каждые 70 секунд если закрыта)
  useEffect(() => {
    if (isAssistantPage) return;

    const initialTimer = setTimeout(() => {
      if (!isOpen && !promptDismissed) {
        setShowPromptBubble(true);
      }
    }, 5000);

    const interval = setInterval(() => {
      if (!isOpen && !promptDismissed) {
        setShowPromptBubble(true);
      }
    }, 70000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [isOpen, promptDismissed, isAssistantPage]);

  // Скролл вниз при новых сообщениях
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const q = textToSend || inputText;
    if (!q.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: q.trim()
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);
    setShowPromptBubble(false);

    try {
      const savedKey = typeof window !== 'undefined' ? localStorage.getItem('rodnya_ai_api_key') || '' : '';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (savedKey) headers['x-ai-key'] = savedKey;

      const historyPayload = messages.slice(-4).map(m => ({
        role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: m.text
      }));

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: q.trim(),
          history: historyPayload
        })
      });

      if (!res.ok) throw new Error('Ошибка сервера');
      const data: AssistantApiResponse = await res.json();

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: sanitizeTextAsterisks(data.answer),
        relatedAction: data.relatedAction,
        source: data.source,
        sourceUrl: data.sourceUrl
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (e) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: 'К сожалению, произошла задержка связи. Вы можете перейти в полный раздел «Умный ИИ-помощник» или открыть нужный калькулятор:',
          relatedAction: {
            label: 'Открыть полный чат помощника',
            href: '/assistant'
          }
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAskFromBubble = (text: string) => {
    setIsOpen(true);
    setShowPromptBubble(false);
    handleSendMessage(text);
  };

  if (isAssistantPage) {
    return null;
  }

  return (
    <>
      {/* ===================================================================== */}
      {/* 1. ПЕРИОДИЧЕСКИ ВСПЛЫВАЮЩАЯ ПОДСКАЗКА («Нужна ли помощь? Напишите сюда») */}
      {/* ===================================================================== */}
      {showPromptBubble && !isOpen && (
        <div className="fixed z-40 bottom-24 right-4 sm:bottom-24 sm:right-6 max-w-xs sm:max-w-sm bg-[#FFFDF9] rounded-3xl p-4 border border-[#E9DACB] shadow-2xl transition-all animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#EAF5F0] flex items-center justify-center shrink-0 border border-[#CDE5D9] shadow-xs overflow-hidden">
                <img
                  src="/assistant-avatar.png"
                  alt="ИИ-помощник"
                  width={36}
                  height={36}
                  style={{ width: '36px', height: '36px', objectFit: 'contain' }}
                  className="w-9 h-9 object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-[#283D38]">ИИ-помощник «Родныя»</p>
                <p className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Онлайн консультант РБ
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setShowPromptBubble(false);
                setPromptDismissed(true);
              }}
              className="p-1 rounded-lg text-[#8C9C96] hover:text-[#283D38] hover:bg-[#F8F1E8] transition-colors"
              title="Закрыть подсказку"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-[#556862] mt-2.5 leading-relaxed">
            Нужна ли вам помощь? Задайте любой вопрос о детских пособиях, садиках или декретных выплатах! 👋
          </p>

          <div className="mt-3 flex flex-col gap-1.5">
            <button
              onClick={() => handleQuickAskFromBubble('Какие выплаты положены при рождении ребёнка?')}
              className="text-left px-2.5 py-1.5 rounded-xl bg-[#F8F1E8] hover:bg-[#EAF5F0] text-[#34785D] text-[11px] font-semibold transition-colors flex items-center justify-between"
            >
              <span>Какие выплаты положены при рождении?</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </button>
            <button
              onClick={() => handleQuickAskFromBubble('Как встать на очередь в детский сад?')}
              className="text-left px-2.5 py-1.5 rounded-xl bg-[#F8F1E8] hover:bg-[#EAF5F0] text-[#34785D] text-[11px] font-semibold transition-colors flex items-center justify-between"
            >
              <span>Как встать на очередь в детский сад?</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </button>
          </div>

          <button
            onClick={() => {
              setIsOpen(true);
              setShowPromptBubble(false);
            }}
            className="w-full mt-2.5 py-2 px-3 rounded-xl bg-[#34785D] hover:bg-[#245B49] text-white text-xs font-bold transition-colors shadow-xs flex items-center justify-center gap-1.5"
          >
            <span>Написать свой вопрос сюда</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. АККУРАТНЫЙ ПАРЯЩИЙ МАСКОТ В ПРАВОМ НИЖНЕМ УГЛУ                     */}
      {/* (Увеличенный размер по просьбе пользователя с сохранением адаптивности) */}
      {/* ===================================================================== */}
      {!isOpen && (
        <div 
          className="fixed z-40 bottom-20 right-3 sm:bottom-6 sm:right-6 flex flex-col items-center select-none"
        >
          <button
            type="button"
            onClick={() => {
              setIsOpen(true);
              setShowPromptBubble(false);
            }}
            className="group relative cursor-pointer outline-hidden focus:outline-hidden transition-transform hover:scale-105 active:scale-95 flex flex-col items-center"
            title="Задать вопрос ИИ-помощнику «Родныя»"
          >
            {/* Парящий в воздухе персонаж: 94px на десктопе, 76px на мобильном */}
            <div className="animate-mascot-float relative flex items-center justify-center w-[76px] h-[76px] sm:w-[94px] sm:h-[94px]">
              <img
                src="/assistant-avatar.png"
                alt="ИИ-помощник Родныя"
                width={94}
                height={94}
                style={{
                  objectFit: 'contain'
                }}
                className="w-[76px] h-[76px] sm:w-[94px] sm:h-[94px] max-w-[94px] max-h-[94px] object-contain drop-shadow-[0_12px_22px_rgba(36,91,73,0.4)] filter transition-all duration-300 group-hover:brightness-105"
              />
              {/* Пульсирующий индикатор онлайн на маскоте */}
              <span className="absolute bottom-1 right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white shadow-xs" />
              </span>
            </div>

            {/* Мягкая парящая тень под персонажем */}
            <div 
              className="w-13 sm:w-16 h-2 bg-[#283D38]/25 rounded-full blur-[1.5px] mx-auto mt-1 animate-mascot-shadow" 
            />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 3. ВСПЛЫВАЮЩИЙ ЭКРАН ЧАТА (Адаптивный для ПК и телефонов) */}
      {/* ===================================================================== */}
      {isOpen && (
        <div className="fixed z-50 inset-0 sm:inset-auto sm:bottom-6 sm:right-6 sm:w-[410px] sm:h-[580px] flex flex-col bg-black/40 sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none animate-in fade-in duration-200">
          {/* Backdrop для мобильных */}
          <div 
            className="sm:hidden absolute inset-0"
            onClick={() => setIsOpen(false)}
          />

          {/* Контейнер модального чата */}
          <div className="relative mt-auto sm:mt-0 w-full h-[85vh] sm:h-full bg-[#FFFDF9] rounded-t-4xl sm:rounded-4xl border border-[#F0E4D7] shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 bg-[#FFFDF9] border-b border-[#F0E4D7] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#EAF5F0] border border-[#CDE5D9] flex items-center justify-center shadow-xs overflow-hidden shrink-0">
                  <img
                    src="/assistant-avatar.png"
                    alt="Помощник Родныя"
                    width={38}
                    height={38}
                    style={{ width: '38px', height: '38px', objectFit: 'contain' }}
                    className="object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-[#283D38] text-sm leading-tight">Консультант «Родныя»</h3>
                  <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Законодательство РБ
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Кнопка перехода на полный экран */}
                <button
                  onClick={() => {
                    setIsOpen(false);
                    router.push('/assistant');
                  }}
                  className="p-1.5 rounded-xl hover:bg-[#F8F1E8] text-[#6B7C77] transition-colors"
                  title="Открыть в полный экран"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>

                {/* Кнопка закрытия / сворачивания */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-[#F8F1E8] text-[#6B7C77] transition-colors"
                  title="Свернуть окно"
                >
                  <ChevronDown className="w-5 h-5 hidden sm:block" />
                  <X className="w-5 h-5 sm:hidden" />
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#FFFDF9]/60">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed space-y-1.5 shadow-xs ${
                      m.sender === 'user'
                        ? 'bg-[#34785D] text-white rounded-br-xs'
                        : 'bg-[#F8F1E8] text-[#283D38] rounded-bl-xs border border-[#E9DACB]'
                    }`}
                  >
                    <div className="whitespace-pre-line space-y-1">
                      {sanitizeTextAsterisks(m.text).split('\n\n').map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>

                    {/* Целевая кнопка-ссылка */}
                    {m.relatedAction && (
                      <div className="pt-1.5">
                        <Link
                          href={m.relatedAction.href}
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-[#34785D] text-[11px] font-bold shadow-xs hover:bg-[#EAF5F0] transition-colors border border-[#E2D2C0]"
                        >
                          <span>{m.relatedAction.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    )}

                    {/* Источник */}
                    {m.source && (
                      <div className="pt-1.5 border-t border-[#E2D2C0]/70 text-[9px] text-[#6B7C77] flex items-center justify-between">
                        <span className="truncate">{m.source}</span>
                        {m.sourceUrl && (
                          <a
                            href={m.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#34785D] hover:underline shrink-0 ml-1"
                          >
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-1.5 p-3 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] w-24">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#34785D] animate-ping" />
                  <span className="text-[11px] text-[#6B7C77]">Пишет...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions Chips */}
            <div className="px-3 py-1.5 bg-[#FFFDF9] border-t border-[#F0E4D7] flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
              <button
                type="button"
                onClick={() => handleSendMessage('Какие выплаты положены на второго ребенка?')}
                className="px-2.5 py-1 rounded-full bg-[#F8F1E8] hover:bg-[#EAF5F0] text-[#556862] hover:text-[#34785D] border border-[#E9DACB] whitespace-nowrap shrink-0 transition-colors"
              >
                👶 Выплаты на 2-го ребенка
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('Как стать на очередь в детский сад?')}
                className="px-2.5 py-1 rounded-full bg-[#F8F1E8] hover:bg-[#EAF5F0] text-[#556862] hover:text-[#34785D] border border-[#E9DACB] whitespace-nowrap shrink-0 transition-colors"
              >
                🏫 Очередь в сад
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('Какой размер семейного капитала?')}
                className="px-2.5 py-1 rounded-full bg-[#F8F1E8] hover:bg-[#EAF5F0] text-[#556862] hover:text-[#34785D] border border-[#E9DACB] whitespace-nowrap shrink-0 transition-colors"
              >
                🇧🇾 Капитал 31 426 BYN
              </button>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 bg-[#FFFDF9] border-t border-[#F0E4D7] flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                placeholder="Напишите вопрос о детях или выплатах..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={isTyping}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-xs text-[#283D38] placeholder-[#8C9C96] outline-hidden focus:border-[#34785D] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isTyping}
                className="p-2.5 rounded-xl bg-[#34785D] hover:bg-[#245B49] text-white disabled:opacity-50 transition-colors shadow-xs shrink-0"
                title="Отправить"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
