'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  MessageSquare, 
  Send, 
  Paperclip, 
  CheckCheck, 
  User, 
  Phone, 
  Video,
  Clock,
  Building2,
  ShieldCheck,
  ArrowLeft,
  Search,
  Bell,
  Home,
  LayoutGrid,
  ChevronRight,
  Stethoscope,
  Heart,
  Baby,
  Smile,
  Info,
  Lock,
  LogIn,
  UserPlus
} from 'lucide-react';
import { Header, BrandLogo } from '@/components/Header';
import { Footer } from '@/components/layout/footer';
import { useApp } from '@/lib/context/app-context';

// =============================================================================
// ТИПЫ ДЛЯ ДИАЛОГОВ И СООБЩЕНИЙ
// =============================================================================
interface ChatItem {
  id: string;
  specialist_id: string;
  specialist_name: string;
  specialist_role: string;
  specialist_org: string;
  specialist_avatar: string;
  category: 'health' | 'psychology' | 'kindergarten' | 'admin';
  last_message: string;
  last_message_at: string;
  unread_count: number;
  is_online: boolean;
}

interface MessageItem {
  id: string;
  conversation_id: string;
  sender_name: string;
  is_from_user: boolean;
  content: string;
  created_at: string;
}

// =============================================================================
// НАЧАЛЬНЫЕ ДАННЫЕ ДИАЛОГОВ (ГОСУДАРСТВЕННЫЕ СПЕЦИАЛИСТЫ И УЧРЕЖДЕНИЯ РБ)
// =============================================================================
const INITIAL_CHATS: ChatItem[] = [
  {
    id: 'conv-01',
    specialist_id: 'spec-01',
    specialist_name: 'Елена Ковалёва',
    specialist_role: 'Перинатальный психолог',
    specialist_org: 'Республиканский центр психологической помощи',
    specialist_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    category: 'psychology',
    last_message: 'Здравствуйте, Анна! Отличные новости. Вы проделали большую работу над режимом сна.',
    last_message_at: '14:20',
    unread_count: 1,
    is_online: true
  },
  {
    id: 'conv-02',
    specialist_id: 'spec-02',
    specialist_name: 'Д-р Андрей Василевский',
    specialist_role: 'Врач-педиатр первой категории',
    specialist_org: 'Городская детская поликлиника №19 • Минск',
    specialist_avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    category: 'health',
    last_message: 'Ждем вас на плановый осмотр в четверг. До встречи!',
    last_message_at: '10:15',
    unread_count: 0,
    is_online: true
  },
  {
    id: 'conv-03',
    specialist_id: 'spec-03',
    specialist_name: 'Ольга Николаевна Смирнова',
    specialist_role: 'Заведующая детским садом №14',
    specialist_org: 'ГУО «Детский ясли-сад №14 г. Минска»',
    specialist_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    category: 'kindergarten',
    last_message: 'Документы на очередь в детский сад приняты. Ждём вас в комиссии.',
    last_message_at: 'Вчера',
    unread_count: 0,
    is_online: true
  },
  {
    id: 'conv-04',
    specialist_id: 'spec-04',
    specialist_name: 'Марина Викторовна Жук',
    specialist_role: 'Специалист службы «Одно Окно»',
    specialist_org: 'Администрация Центрального района г. Минска',
    specialist_avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    category: 'admin',
    last_message: 'Ваше заявление на пособие по уходу за ребенком до 3 лет зарегистрировано.',
    last_message_at: '28 окт',
    unread_count: 0,
    is_online: true
  }
];

const INITIAL_MESSAGES: MessageItem[] = [
  // Диалог 1: Елена Ковалёва
  {
    id: 'm-01',
    conversation_id: 'conv-01',
    sender_name: 'Анна',
    is_from_user: true,
    content: 'Елена Михайловна, добрый день! Стали применять вечерние расслабляющие сказки, Анечка стала засыпать намного спокойнее.',
    created_at: '13:45'
  },
  {
    id: 'm-02',
    conversation_id: 'conv-01',
    sender_name: 'Елена Ковалёва',
    is_from_user: false,
    content: 'Здравствуйте, Анна! Отличные новости. Вы проделали большую работу над режимом сна. Закрепите этот ритуал еще на неделю, затем созвонимся.',
    created_at: '14:20'
  },

  // Диалог 2: Д-р Андрей Василевский
  {
    id: 'm-03',
    conversation_id: 'conv-02',
    sender_name: 'Анна',
    is_from_user: true,
    content: 'Андрей Викторович, здравствуйте! Подскажите, когда нам лучше подойти на плановую вакцинацию по национальному календарю?',
    created_at: '09:50'
  },
  {
    id: 'm-04',
    conversation_id: 'conv-02',
    sender_name: 'Д-р Андрей Василевский',
    is_from_user: false,
    content: 'Здравствуйте, Анна! Анализы в норме. Ждем вас на плановый осмотр и прививку в четверг к 10:15 в кабинете 214. До встречи!',
    created_at: '10:15'
  },

  // Диалог 3: Ольга Николаевна (Заведующая детсадом №14)
  {
    id: 'm-05',
    conversation_id: 'conv-03',
    sender_name: 'Анна',
    is_from_user: true,
    content: 'Добрый день, Ольга Николаевна! Подали электронную заявку в ясельную группу сада №14. Скажите, пожалуйста, требуются ли оригиналы справок прямо сейчас?',
    created_at: 'Вчера 16:30'
  },
  {
    id: 'm-06',
    conversation_id: 'conv-03',
    sender_name: 'Ольга Николаевна Смирнова',
    is_from_user: false,
    content: 'Здравствуйте, Анна! Документы на очередь в детский сад приняты через систему. Ждём вас в комиссии во вторник с 14:00 со свидетельством о рождении для сверки.',
    created_at: 'Вчера 17:10'
  },

  // Диалог 4: Марина Викторовна (Одно Окно)
  {
    id: 'm-07',
    conversation_id: 'conv-04',
    sender_name: 'Анна',
    is_from_user: true,
    content: 'Здравствуйте! Отправили сканы заявления на назначение пособия на ребенка до 3 лет.',
    created_at: '28 окт 11:20'
  },
  {
    id: 'm-08',
    conversation_id: 'conv-04',
    sender_name: 'Марина Викторовна Жук',
    is_from_user: false,
    content: 'Добрый день! Ваше заявление на пособие по уходу за ребенком до 3 лет зарегистрировано в базе. Решение будет готово в течение 3 рабочих дней.',
    created_at: '28 окт 12:05'
  }
];

function ChatsContent() {
  const searchParams = useSearchParams();
  const { user, isDemoUser, switchUserRole, unreadNotificationsCount } = useApp();

  const [chats, setChats] = useState<ChatItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  // selectedChatId: null на мобильных (экран списка), на ПК открыт первый доступный диалог
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [desktopActiveChatId, setDesktopActiveChatId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndMobileRef = useRef<HTMLDivElement>(null);
  const messagesEndDesktopRef = useRef<HTMLDivElement>(null);

  const saveUserChats = (nextChats: ChatItem[], nextMessages: MessageItem[]) => {
    if (!user || isDemoUser) return;
    try {
      localStorage.setItem(`rodnya_chats_v1_${user.id}`, JSON.stringify(nextChats));
      localStorage.setItem(`rodnya_chat_msgs_v1_${user.id}`, JSON.stringify(nextMessages));
    } catch {
      // Игнорируем ошибки localStorage
    }
  };

  // Загружаем переписки строго для авторизованного пользователя (демо или личный профиль)
  useEffect(() => {
    if (!user) {
      setChats([]);
      setMessages([]);
      setSelectedChatId(null);
      setDesktopActiveChatId('');
      return;
    }

    if (isDemoUser) {
      setChats(INITIAL_CHATS);
      setMessages(INITIAL_MESSAGES);
      setDesktopActiveChatId(INITIAL_CHATS[0]?.id || '');
      return;
    }

    try {
      const savedChatsRaw = localStorage.getItem(`rodnya_chats_v1_${user.id}`);
      const savedMsgsRaw = localStorage.getItem(`rodnya_chat_msgs_v1_${user.id}`);
      const parsedChats = savedChatsRaw ? (JSON.parse(savedChatsRaw) as ChatItem[]) : [];
      const parsedMsgs = savedMsgsRaw ? (JSON.parse(savedMsgsRaw) as MessageItem[]) : [];
      setChats(parsedChats);
      setMessages(parsedMsgs);
      setDesktopActiveChatId(parsedChats[0]?.id || '');
    } catch {
      setChats([]);
      setMessages([]);
      setDesktopActiveChatId('');
    }
  }, [user, isDemoUser]);

  // Обработка внешних параметров (например, переход из карты «Связаться с администратором»)
  useEffect(() => {
    if (!user) return;
    const adminName = searchParams.get('adminName');
    const institutionId = searchParams.get('institutionId');
    const org = searchParams.get('org');

    if (adminName) {
      const existing = chats.find(c =>
        c.specialist_name.toLowerCase().includes(adminName.toLowerCase()) ||
        c.id === institutionId
      );
      if (existing) {
        setSelectedChatId(existing.id);
        setDesktopActiveChatId(existing.id);
      } else {
        const newId = `conv-${Date.now()}`;
        const firstName = user.full_name?.split(' ')[0] || 'Здравствуйте';
        const greeting = user.full_name?.split(' ')[0]
          ? `Здравствуйте, ${firstName}!`
          : 'Здравствуйте!';
        const newChat: ChatItem = {
          id: newId,
          specialist_id: institutionId || `admin-${Date.now()}`,
          specialist_name: adminName,
          specialist_role: 'Администратор учреждения',
          specialist_org: org || 'Учреждение Республики Беларусь',
          specialist_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
          category: 'admin',
          last_message: 'Здравствуйте! Задайте ваш вопрос по приёму или документам.',
          last_message_at: 'Сейчас',
          unread_count: 0,
          is_online: true
        };
        const welcomeMsg: MessageItem = {
          id: `msg-${Date.now()}`,
          conversation_id: newId,
          sender_name: adminName,
          is_from_user: false,
          content: `${greeting} Вы обратились к представителю «${org || 'учреждения'}» (${adminName}). Чем мы можем помочь вашей семье?`,
          created_at: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        };
        const nextChats = [newChat, ...chats];
        const nextMessages = [...messages, welcomeMsg];
        setChats(nextChats);
        setMessages(nextMessages);
        saveUserChats(nextChats, nextMessages);
        setSelectedChatId(newId);
        setDesktopActiveChatId(newId);
      }
    }
  }, [searchParams, user, isDemoUser]);

  // Скролл вниз при добавлении сообщений
  useEffect(() => {
    messagesEndMobileRef.current?.scrollIntoView({ behavior: 'smooth' });
    messagesEndDesktopRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedChatId, desktopActiveChatId]);

  // Фильтрация чатов по строке поиска
  const filteredChats = chats.filter(c => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return c.specialist_name.toLowerCase().includes(q) ||
           c.specialist_role.toLowerCase().includes(q) ||
           c.last_message.toLowerCase().includes(q);
  });

  const activeMobileChat = chats.find(c => c.id === selectedChatId);
  const activeDesktopChat = chats.find(c => c.id === desktopActiveChatId) || chats[0];

  const mobileMessages = messages.filter(m => m.conversation_id === selectedChatId);
  const desktopMessages = messages.filter(m => m.conversation_id === desktopActiveChatId);

  // Сброс бейджа непрочитанных при открытии диалога
  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    setDesktopActiveChatId(chatId);
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, unread_count: 0 } : c));
  };

  // Отправка сообщения в реальном времени
  const handleSendMessage = (e: React.FormEvent, targetChatId: string) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const currentChat = chats.find(c => c.id === targetChatId);
    const sentText = inputMessage.trim();
    const timeStr = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    const newUserMsg: MessageItem = {
      id: `msg-${Date.now()}`,
      conversation_id: targetChatId,
      sender_name: user?.full_name?.split(' ')[0] || 'Вы',
      is_from_user: true,
      content: sentText,
      created_at: timeStr
    };

    const nextMessagesWithUser = [...messages, newUserMsg];
    const nextChatsWithUser = chats.map(c =>
      c.id === targetChatId
        ? { ...c, last_message: sentText, last_message_at: timeStr }
        : c
    );

    setMessages(nextMessagesWithUser);
    setChats(nextChatsWithUser);
    saveUserChats(nextChatsWithUser, nextMessagesWithUser);
    setInputMessage('');

    // Имитация ответа государственного специалиста через 1.4 секунды
    setIsTyping(true);
    setTimeout(() => {
      let replyContent = 'Спасибо за уточнение! Информация принята в работу. Мы проверим данные по вашей семье и предоставим официальный ответ.';
      if (currentChat?.category === 'health') {
        replyContent = 'Принято. В электронную карту внесена соответствующая отметка. Ждём вас в поликлинике, возьмите с собой прививочный сертификат.';
      } else if (currentChat?.category === 'psychology') {
        replyContent = 'Вы очень чутко реагируете на состояние ребёнка, это замечательно. Продолжайте фиксировать динамику в дневнике.';
      } else if (currentChat?.category === 'kindergarten') {
        replyContent = 'Зафиксировано. Ваша электронная очередь актуализирована. Дополнительных документов на текущем этапе не требуется.';
      }

      const specialistReply: MessageItem = {
        id: `reply-${Date.now()}`,
        conversation_id: targetChatId,
        sender_name: currentChat?.specialist_name || 'Специалист',
        is_from_user: false,
        content: replyContent,
        created_at: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => {
        const updatedMsgs = [...prev, specialistReply];
        setChats(prevChats => {
          const updatedChats = prevChats.map(c =>
            c.id === targetChatId
              ? { ...c, last_message: replyContent, last_message_at: specialistReply.created_at }
              : c
          );
          saveUserChats(updatedChats, updatedMsgs);
          return updatedChats;
        });
        return updatedMsgs;
      });
      setIsTyping(false);
    }, 1400);
  };

  // Декоративные веточки для фона на ПК
  const BotanicalBranchLeft = () => (
    <div className="fixed top-24 left-0 w-36 lg:w-44 h-auto pointer-events-none opacity-20 select-none z-0 hidden md:block">
      <svg viewBox="0 0 160 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-[#A9937E]">
        <path d="M15 370 C25 290, 45 180, 135 25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M42 275 C25 250, 15 250, 18 225 C40 225, 48 250, 42 275 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M55 240 C75 230, 90 240, 85 260 C65 260, 55 245, 55 240 Z" fill="#EAE5DC" stroke="currentColor" strokeWidth="1.5" />
        <path d="M78 185 C65 160, 45 160, 50 140 C72 140, 85 160, 78 185 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M95 150 C115 140, 125 150, 120 170 C100 170, 95 155, 95 150 Z" fill="#EAE5DC" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );

  const BotanicalBranchRight = () => (
    <div className="fixed top-24 right-0 w-36 lg:w-44 h-auto pointer-events-none opacity-20 select-none z-0 hidden md:block scale-x-[-1]">
      <svg viewBox="0 0 160 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-[#A9937E]">
        <path d="M15 370 C25 290, 45 180, 135 25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M42 275 C25 250, 15 250, 18 225 C40 225, 48 250, 42 275 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M55 240 C75 230, 90 240, 85 260 C65 260, 55 245, 55 240 Z" fill="#EAE5DC" stroke="currentColor" strokeWidth="1.5" />
        <path d="M78 185 C65 160, 45 160, 50 140 C72 140, 85 160, 78 185 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FFF9F5] text-[#283D38] selection:bg-[#208253] selection:text-white font-sans relative">
        <BotanicalBranchLeft />
        <BotanicalBranchRight />

        {/* Мобильный экран входа */}
        <div className="block md:hidden">
          <div className="max-w-md mx-auto min-h-screen flex flex-col px-4 pt-3 pb-24">
            <Header mode="mobile" title="Сообщения" backHref="/" />

            <div className="my-auto bg-white rounded-[28px] p-6 border border-[#EFE5DB] shadow-sm text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-[#EAF1E8] text-[#208253] flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-[#1E3029]">
                  Чаты доступны после входа
                </h1>
                <p className="text-xs text-[#556862] leading-relaxed">
                  Войдите в свой аккаунт или зарегистрируйтесь, чтобы переписываться с врачами, психологами и учреждениями. Для ознакомления можно включить демо-профиль.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <Link
                  href="/login"
                  className="w-full py-3 px-4 rounded-2xl bg-[#208253] hover:bg-[#196b44] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Войти в аккаунт</span>
                </Link>

                <Link
                  href="/register"
                  className="w-full py-3 px-4 rounded-2xl bg-[#FAF5EF] hover:bg-[#F0E4D7] text-[#283D38] font-bold text-xs flex items-center justify-center gap-2 border border-[#E9DACB] transition-colors"
                >
                  <UserPlus className="w-4 h-4 text-[#208253]" />
                  <span>Создать аккаунт семьи</span>
                </Link>

                <button
                  type="button"
                  onClick={() => switchUserRole('user')}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-[#556862] hover:text-[#208253] transition-colors cursor-pointer"
                >
                  Открыть демо-профиль Анны
                </button>
              </div>
            </div>

            <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-[#F0E4D7] h-16 flex justify-around items-center z-50 px-2 shadow-lg rounded-b-[36px]">
              <Link href="/" className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38]">
                <Home className="w-5 h-5 stroke-[1.8]" />
                <span className="text-[10px] mt-1 font-medium">Главная</span>
              </Link>
              <Link href="/services" className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38]">
                <LayoutGrid className="w-5 h-5 stroke-[1.8]" />
                <span className="text-[10px] mt-1 font-medium">Сервисы</span>
              </Link>
              <Link href="/chats" className="flex flex-col items-center justify-center text-[#208253] font-bold relative">
                <MessageSquare className="w-5 h-5 stroke-[2.5]" />
                <span className="text-[10px] mt-1 font-bold text-[#208253]">Сообщения</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#208253] absolute -bottom-1" />
              </Link>
              <Link href="/dashboard" className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38]">
                <User className="w-5 h-5 stroke-[1.8]" />
                <span className="text-[10px] mt-1 font-medium">Профиль</span>
              </Link>
            </nav>
          </div>
        </div>

        {/* Десктопный экран входа */}
        <div className="hidden md:block">
          <Header />
          <div className="max-w-lg mx-auto px-6 py-16 relative z-10">
            <div className="bg-white rounded-[32px] p-8 border border-[#EFE5DB] shadow-sm text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#EAF1E8] text-[#208253] flex items-center justify-center mx-auto">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-black text-[#193226]">
                  Личные диалоги и обращения
                </h1>
                <p className="text-sm text-[#556862] leading-relaxed">
                  Переписка со специалистами, врачами и администрацией учреждений доступна только в вашем аккаунте.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <Link
                  href="/login"
                  className="flex-1 py-3 px-4 rounded-2xl bg-[#208253] hover:bg-[#196b44] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Войти</span>
                </Link>
                <Link
                  href="/register"
                  className="flex-1 py-3 px-4 rounded-2xl bg-[#FAF5EF] hover:bg-[#F0E4D7] text-[#283D38] font-bold text-xs flex items-center justify-center gap-2 border border-[#E9DACB] transition-colors"
                >
                  <UserPlus className="w-4 h-4 text-[#208253]" />
                  <span>Регистрация</span>
                </Link>
              </div>
              <button
                type="button"
                onClick={() => switchUserRole('user')}
                className="text-xs font-semibold text-[#556862] hover:text-[#208253] transition-colors cursor-pointer"
              >
                Посмотреть на примере демо-профиля Анны →
              </button>
            </div>
          </div>
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9F5] text-[#283D38] selection:bg-[#208253] selection:text-white font-sans relative">
      <BotanicalBranchLeft />
      <BotanicalBranchRight />

      {/* =========================================================================
          1. МОБИЛЬНАЯ ВЕРСИЯ (block md:hidden) — ДВА НЕЗАВИСИМЫХ ЭКРАНА
          ========================================================================= */}
      <div className="block md:hidden">
        {selectedChatId === null ? (
          /* =====================================================================
             ЭКРАН 1: СПИСОК ДИАЛОГОВ (когда selectedChatId === null)
             ===================================================================== */
          <div className="max-w-md mx-auto min-h-screen flex flex-col relative px-4 pt-3 pb-24">
            
            {/* Единая мобильная шапка и Drawer */}
            <Header mode="mobile" title="Сообщения" backHref="/" />

            {/* Заголовок страницы: «Диалоги и обращения» */}
            <div className="pt-1 pb-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EAF1E8] text-[#208253] text-[10px] font-bold mb-1.5 shadow-sm">
                <ShieldCheck className="w-3 h-3 text-[#208253]" />
                <span>Защищенный государственный канал</span>
              </div>
              <h1 className="text-2xl font-black text-[#193226] tracking-tight">
                Диалоги и обращения
              </h1>
              <p className="text-xs text-[#556862] font-medium mt-0.5">
                Онлайн-связь с врачами, психологами и учреждениями
              </p>
            </div>

            {/* Поисковая строка по чатам */}
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-[#8C9C96] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по специалистам и учреждениям..."
                className="w-full bg-white border border-[#EBE0D5] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-[#283D38] placeholder:text-[#8C9C96] focus:outline-none focus:border-[#208253] shadow-sm"
              />
            </div>

            {/* Вертикальный список карточек диалогов */}
            <div className="space-y-2.5">
              {filteredChats.map((c) => (
                <div
                  key={c.id}
                  onClick={() => handleSelectChat(c.id)}
                  className="bg-white rounded-2xl p-3 border border-[#EFE5DB] shadow-sm hover:shadow-sm active:scale-[0.99] transition-all cursor-pointer flex items-center gap-3 relative group"
                >
                  {/* Аватар с зеленой точкой онлайн-статуса */}
                  <div className="relative w-12 h-12 rounded-2xl overflow-hidden border border-[#E8DDD1] shrink-0 bg-[#EFE6DC]">
                    <img 
                      src={c.specialist_avatar} 
                      alt={c.specialist_name} 
                      className="w-full h-full object-cover" 
                    />
                    {c.is_online && (
                      <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-[#208253] ring-2 ring-white" />
                    )}
                  </div>

                  {/* ФИО, Специализация и последнее сообщение */}
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-center justify-between mb-0.5">
                      <h3 className="font-bold text-xs sm:text-[13px] text-[#1E3029] truncate">
                        {c.specialist_name}
                      </h3>
                      <span className="text-[10px] text-[#8C9C96] font-medium shrink-0 ml-1">
                        {c.last_message_at}
                      </span>
                    </div>

                    <span className="text-[11px] text-[#208253] font-semibold block truncate">
                      {c.specialist_role}
                    </span>

                    <p className="text-[11px] text-[#556862] truncate mt-0.5">
                      {c.last_message}
                    </p>
                  </div>

                  {/* Бейдж непрочитанных сообщений */}
                  {c.unread_count > 0 && (
                    <span className="px-1.5 py-0.5 min-w-[18px] text-center rounded-full bg-[#E54B4B] text-white text-[10px] font-bold shadow-sm shrink-0">
                      {c.unread_count}
                    </span>
                  )}

                  <ChevronRight className="w-4 h-4 text-[#C4D0CA] shrink-0 group-hover:text-[#208253] transition-colors" />
                </div>
              ))}

              {filteredChats.length === 0 && (
                <div className="p-6 text-center bg-white rounded-3xl border border-[#EFE5DB] space-y-3">
                  <p className="text-xs text-[#6B7C77]">
                    {chats.length === 0
                      ? 'У вас пока нет диалогов. Выберите специалиста или учреждение на карте, чтобы начать переписку.'
                      : 'Диалоги по данному запросу не найдены'}
                  </p>
                  {chats.length === 0 && (
                    <div className="flex flex-col gap-2">
                      <Link
                        href="/infrastructure"
                        className="py-2.5 px-4 rounded-xl bg-[#208253] text-white text-xs font-bold"
                      >
                        Найти учреждение на карте
                      </Link>
                      <Link
                        href="/health"
                        className="py-2.5 px-4 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] text-xs font-bold"
                      >
                        Врачи и консультации
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Фиксированное нижнее меню (Bottom Nav) */}
            <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-[#F0E4D7] h-16 flex justify-around items-center z-50 px-2 shadow-lg rounded-b-[36px]">
              <Link
                href="/"
                className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
              >
                <Home className="w-5 h-5 stroke-[1.8]" />
                <span className="text-[10px] mt-1 font-medium">Главная</span>
              </Link>

              <Link
                href="/services"
                className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
              >
                <LayoutGrid className="w-5 h-5 stroke-[1.8]" />
                <span className="text-[10px] mt-1 font-medium">Сервисы</span>
              </Link>

              {/* Сообщения (АКТИВНАЯ, ЗЕЛЕНАЯ) */}
              <Link
                href="/chats"
                className="flex flex-col items-center justify-center text-[#208253] font-bold relative"
              >
                <MessageSquare className="w-5 h-5 stroke-[2.5]" />
                <span className="text-[10px] mt-1 font-bold text-[#208253]">Сообщения</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#208253] absolute -bottom-1" />
              </Link>

              <Link
                href="/dashboard"
                className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
              >
                <User className="w-5 h-5 stroke-[1.8]" />
                <span className="text-[10px] mt-1 font-medium">Профиль</span>
              </Link>
            </nav>

          </div>
        ) : (
          /* =====================================================================
             ЭКРАН 2: ОКНО ПЕРЕПИСКИ (когда selectedChatId !== null)
             Список всех диалогов ПОЛНОСТЬЮ СКРЫТ!
             ===================================================================== */
          <div className="max-w-md mx-auto min-h-screen flex flex-col bg-[#FFF9F5] relative pb-32">
            
            {/* Верхняя фиксированная шапка активного чата */}
            <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#F0E4D7] px-3 py-2.5 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {/* Стрелка «Назад» к списку чатов */}
                <button
                  onClick={() => setSelectedChatId(null)}
                  className="p-1.5 -ml-1 text-[#283D38] hover:bg-[#F5ECE3] active:scale-95 rounded-xl transition-all cursor-pointer shrink-0"
                  aria-label="Назад к списку чатов"
                >
                  <ArrowLeft className="w-5 h-5 stroke-[2.4]" />
                </button>

                {/* Аватар специалиста */}
                <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-[#E8DDD1] shrink-0 bg-[#EFE6DC]">
                  <img
                    src={activeMobileChat?.specialist_avatar}
                    alt={activeMobileChat?.specialist_name}
                    className="w-full h-full object-cover"
                  />
                  {activeMobileChat?.is_online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#208253] ring-2 ring-white" />
                  )}
                </div>

                {/* ФИО и статус «Онлайн» */}
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-xs sm:text-sm text-[#1E3029] truncate leading-tight">
                    {activeMobileChat?.specialist_name}
                  </h2>
                  <span className="text-[10.5px] text-[#208253] font-semibold flex items-center gap-1 leading-tight">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#208253] shrink-0" />
                    <span>Онлайн</span>
                  </span>
                </div>
              </div>

              {/* Две компактные иконки справа: видеозвонок и аудиозвонок */}
              <div className="flex items-center gap-1 shrink-0 text-[#4E6257]">
                <button
                  type="button"
                  onClick={() => alert(`Видеоконсультация с врачом/специалистом (${activeMobileChat?.specialist_name}) доступна по подтвержденной записи.`)}
                  className="p-2 rounded-xl hover:bg-[#F2E7DC] active:scale-95 transition-colors cursor-pointer"
                  title="Видеозвонок"
                >
                  <Video className="w-4 h-4 stroke-[2]" />
                </button>
                <button
                  type="button"
                  onClick={() => alert(`Защищенный аудиозвонок (${activeMobileChat?.specialist_name}). Канал связи защищен.`)}
                  className="p-2 rounded-xl hover:bg-[#F2E7DC] active:scale-95 transition-colors cursor-pointer"
                  title="Аудиозвонок"
                >
                  <Phone className="w-4 h-4 stroke-[2]" />
                </button>
              </div>
            </div>

            {/* Информационная плашка безопасности учреждения */}
            <div className="px-4 py-2 bg-[#EAF1E8]/70 border-b border-[#DCF0DA]/80 text-[10.5px] text-[#208253] flex items-center gap-2 justify-center font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#208253] shrink-0" />
              <span className="truncate">{activeMobileChat?.specialist_org}</span>
            </div>

            {/* Лента сообщений (По центру) */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {/* Дата/разделитель */}
              <div className="flex justify-center my-1">
                <span className="px-3 py-1 rounded-full bg-[#F5ECE3] text-[#6B7C77] text-[10px] font-semibold">
                  Сегодня
                </span>
              </div>

              {mobileMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.is_from_user ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[84%] rounded-2xl p-3 text-xs leading-relaxed space-y-1 shadow-sm ${
                      msg.is_from_user
                        ? 'bg-[#208253] text-white rounded-br-xs'
                        : 'bg-white text-[#1E3029] border border-[#E9DACB] rounded-bl-xs'
                    }`}
                  >
                    <p className="break-words font-normal">{msg.content}</p>
                    <div
                      className={`text-[9.5px] text-right flex items-center justify-end gap-1 ${
                        msg.is_from_user ? 'text-white/80' : 'text-[#8C9C96]'
                      }`}
                    >
                      <span>{msg.created_at}</span>
                      {msg.is_from_user && <CheckCheck className="w-3.5 h-3.5 stroke-[2.2]" />}
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 bg-white border border-[#E9DACB] px-3.5 py-2 rounded-2xl rounded-bl-xs w-fit text-[11px] text-[#6B7C77] shadow-sm">
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#208253] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#208253] animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#208253] animate-bounce [animation-delay:0.4s]" />
                  </div>
                  <span>Специалист печатает ответ...</span>
                </div>
              )}

              <div ref={messagesEndMobileRef} />
            </div>

            {/* Снизу (над нижним меню Bottom Nav, с отступом bottom-16): полноценная строка ввода */}
            <div className="fixed bottom-16 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-[#F0E4D7] p-2.5 z-40">
              <form 
                onSubmit={(e) => handleSendMessage(e, selectedChatId)} 
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => alert('Прикрепление документов или заявлений (PDF, JPG, PNG)')}
                  className="p-2 text-[#6B7C77] hover:text-[#283D38] hover:bg-[#F5ECE3] rounded-xl transition-colors cursor-pointer shrink-0"
                  title="Прикрепить файл"
                >
                  <Paperclip className="w-5 h-5 stroke-[2]" />
                </button>
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Написать сообщение..."
                  className="flex-1 bg-[#F8F1E8] border border-[#E9DACB] rounded-xl px-3.5 py-2.5 text-xs text-[#283D38] placeholder:text-[#8C9C96] focus:outline-none focus:border-[#208253] focus:bg-white transition-all"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="p-2.5 rounded-xl bg-[#208253] hover:bg-[#196b44] disabled:opacity-40 text-white transition-all shadow-sm cursor-pointer shrink-0 active:scale-95"
                  title="Отправить сообщение"
                >
                  <Send className="w-4 h-4 stroke-[2.2]" />
                </button>
              </form>
            </div>

            {/* Нижнее меню навигации */}
            <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-[#F0E4D7] h-16 flex justify-around items-center z-50 px-2 shadow-lg rounded-b-[36px]">
              <Link
                href="/"
                className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
              >
                <Home className="w-5 h-5 stroke-[1.8]" />
                <span className="text-[10px] mt-1 font-medium">Главная</span>
              </Link>
              <Link
                href="/services"
                className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
              >
                <LayoutGrid className="w-5 h-5 stroke-[1.8]" />
                <span className="text-[10px] mt-1 font-medium">Сервисы</span>
              </Link>
              <Link
                href="/chats"
                className="flex flex-col items-center justify-center text-[#208253] font-bold relative"
              >
                <MessageSquare className="w-5 h-5 stroke-[2.5]" />
                <span className="text-[10px] mt-1 font-bold text-[#208253]">Сообщения</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#208253] absolute -bottom-1" />
              </Link>
              <Link
                href="/dashboard"
                className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
              >
                <User className="w-5 h-5 stroke-[1.8]" />
                <span className="text-[10px] mt-1 font-medium">Профиль</span>
              </Link>
            </nav>

          </div>
        )}
      </div>


      {/* =========================================================================
          2. ВЕРСИЯ ДЛЯ ПК (hidden md:block) — ДВУХКОЛОНОЧНЫЙ ВЕБ-ПОРТАЛ
          ========================================================================= */}
      <div className="hidden md:block">
        {/* Верхняя навигационная панель десктопа: Единый Header со ссылкой «Сервисы» и иконкой «Сообщения» */}
        <Header />

        {/* Заголовок десктопной страницы */}
        <div className="max-w-7xl mx-auto px-6 pt-6 pb-4 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EFE5DB] pb-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF1E8] text-[#208253] text-xs font-bold mb-2.5 shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5 text-[#208253]" />
                <span>Единая государственная система обращений и телеконсультаций • Беларусь</span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-black text-[#193226] tracking-tight">
                Диалоги и обращения
              </h1>
              <p className="text-sm text-[#4E6257] font-medium mt-1">
                Защищенная связь с профильными врачами, психологами и администрацией учреждений
              </p>
            </div>

            {/* Информационный бейдж о шифровании */}
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-[#E8DDD1] text-xs text-[#527063] font-medium shadow-sm">
              <Building2 className="w-4 h-4 text-[#208253]" />
              <span>Все диалоги хранятся в защищенном контуре Республики Беларусь</span>
            </div>
          </div>
        </div>

        {/* Основная классическая двухколоночная сетка (4 из 12 и 8 из 12) */}
        <div className="max-w-7xl mx-auto px-6 py-4 relative z-10">
          <div className="grid grid-cols-12 h-[75vh] min-h-[580px] max-h-[760px] bg-white rounded-[32px] shadow-sm border border-orange-100/50 overflow-hidden">
            
            {/* ===================================================================
                ЛЕВАЯ КОЛОНКА (4 из 12): поиск по чатам и список всех диалогов
                =================================================================== */}
            <div className="col-span-4 border-r border-[#F0E4D7] flex flex-col h-full bg-[#FAF5EF]/40">
              
              {/* Верхняя часть левой колонки: Заголовок + Поиск */}
              <div className="p-4 border-b border-[#F0E4D7] space-y-3 bg-white/70">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#208253]" />
                    <h2 className="font-bold text-sm text-[#1E3029]">Все диалоги</h2>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#EAF1E8] text-[#208253] text-xs font-bold">
                    {chats.length}
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#8C9C96] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Поиск специалиста или учреждения..."
                    className="w-full bg-[#FAF5EF] border border-[#E9DACB] rounded-xl pl-9 pr-3 py-2 text-xs text-[#283D38] placeholder:text-[#8C9C96] focus:outline-none focus:border-[#208253] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* Прокручиваемый список диалогов */}
              <div className="flex-1 overflow-y-auto divide-y divide-[#F2E7DC]/60 no-scrollbar">
                {filteredChats.map((c) => {
                  const isSelected = c.id === desktopActiveChatId;

                  return (
                    <div
                      key={c.id}
                      onClick={() => handleSelectChat(c.id)}
                      className={`p-3.5 transition-all cursor-pointer flex items-start gap-3 relative ${
                        isSelected 
                          ? 'bg-[#EAF1E8] border-l-4 border-l-[#208253]' 
                          : 'hover:bg-[#F5ECE3]/70'
                      }`}
                    >
                      {/* Аватар с онлайн точкой */}
                      <div className="relative w-11 h-11 rounded-2xl overflow-hidden border border-[#E8DDD1] shrink-0 bg-[#EFE6DC]">
                        <img 
                          src={c.specialist_avatar} 
                          alt={c.specialist_name} 
                          className="w-full h-full object-cover" 
                        />
                        {c.is_online && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#208253] ring-2 ring-white" />
                        )}
                      </div>

                      {/* Текстовая информация */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <h3 className={`font-bold text-xs truncate ${isSelected ? 'text-[#193226]' : 'text-[#283D38]'}`}>
                            {c.specialist_name}
                          </h3>
                          <span className="text-[10px] text-[#8C9C96] shrink-0 ml-1">
                            {c.last_message_at}
                          </span>
                        </div>

                        <span className="text-[10.5px] text-[#208253] font-semibold block truncate">
                          {c.specialist_role}
                        </span>

                        <p className="text-[11px] text-[#6B7C77] truncate mt-0.5 leading-snug">
                          {c.last_message}
                        </p>
                      </div>

                      {/* Бейдж непрочитанных */}
                      {c.unread_count > 0 && (
                        <span className="px-1.5 py-0.5 min-w-[18px] text-center rounded-full bg-[#E54B4B] text-white text-[10px] font-bold shadow-sm shrink-0 self-center">
                          {c.unread_count}
                        </span>
                      )}
                    </div>
                  );
                })}

                {filteredChats.length === 0 && (
                  <div className="p-8 text-center text-xs text-[#6B7C77]">
                    Специалисты не найдены
                  </div>
                )}
              </div>
            </div>


            {/* ===================================================================
                ПРАВАЯ КОЛОНКА (8 из 12): активное окно переписки
                =================================================================== */}
            <div className="col-span-8 flex flex-col h-full bg-[#FFFDF9]">
              {!activeDesktopChat ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#EAF1E8] text-[#208253] flex items-center justify-center">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <h2 className="font-bold text-base text-[#1E3029]">
                      У вас пока нет активных диалогов
                    </h2>
                    <p className="text-xs text-[#6B7C77] leading-relaxed">
                      Вы можете написать врачу, семейному психологу или администратору детского сада прямо из разделов экосистемы.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Link
                      href="/infrastructure"
                      className="px-4 py-2.5 rounded-xl bg-[#208253] hover:bg-[#196b44] text-white text-xs font-bold transition-colors"
                    >
                      Карта учреждений
                    </Link>
                    <Link
                      href="/health"
                      className="px-4 py-2.5 rounded-xl bg-[#FAF5EF] hover:bg-[#F0E4D7] border border-[#E9DACB] text-[#283D38] text-xs font-bold transition-colors"
                    >
                      Здоровье и врачи
                    </Link>
                  </div>
                </div>
              ) : (
              <>
              {/* Шапка активного диалога */}
              <div className="px-6 py-3.5 border-b border-[#F0E4D7] bg-white flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-11 h-11 rounded-2xl overflow-hidden border border-[#E8DDD1] shrink-0 bg-[#EFE6DC]">
                    <img
                      src={activeDesktopChat.specialist_avatar}
                      alt={activeDesktopChat.specialist_name}
                      className="w-full h-full object-cover"
                    />
                    {activeDesktopChat.is_online && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#208253] ring-2 ring-white" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h2 className="font-bold text-sm text-[#193226] truncate">
                      {activeDesktopChat.specialist_name}
                    </h2>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#208253] font-semibold truncate">
                        {activeDesktopChat.specialist_role}
                      </span>
                      <span className="text-[#A2B1AA]">•</span>
                      <span className="text-[#4E6257] truncate text-[11px]">
                        {activeDesktopChat.specialist_org}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Кнопки видеосвязи и звонка */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => alert(`Запрос на защищенную видеоконсультацию (${activeDesktopChat.specialist_name}) отправлен в систему.`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D5E8D8] bg-[#EAF1E8] hover:bg-[#dbe9d9] text-[#208253] font-semibold text-xs transition-colors cursor-pointer"
                    title="Видеосвязь"
                  >
                    <Video className="w-3.5 h-3.5 stroke-[2.2]" />
                    <span>Видеосвязь</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => alert(`Телефонная линия (${activeDesktopChat.specialist_name}) свободна. Соединение по защищенному протоколу.`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8DDD1] bg-white hover:bg-[#F8F1E8] text-[#283D38] font-semibold text-xs transition-colors cursor-pointer"
                    title="Звонок"
                  >
                    <Phone className="w-3.5 h-3.5 stroke-[2.2]" />
                    <span>Звонок</span>
                  </button>
                </div>
              </div>

              {/* Лента сообщений со скроллом */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAF6F0]/30">
                {/* Карточка-приветствие организации */}
                <div className="max-w-md mx-auto p-3.5 rounded-2xl bg-white border border-[#EBE0D5] text-center space-y-1 shadow-sm">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#208253]">
                    <ShieldCheck className="w-4 h-4 text-[#208253]" />
                    <span>Официальный представитель учреждения</span>
                  </div>
                  <p className="text-xs text-[#556862]">
                    {activeDesktopChat.specialist_name} • {activeDesktopChat.specialist_org}
                  </p>
                  <p className="text-[10.5px] text-[#8C9C96]">
                    Обращения обрабатываются в соответствии с законодательством Республики Беларусь
                  </p>
                </div>

                {/* Сообщения переписки */}
                {desktopMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.is_from_user ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-3 text-xs leading-relaxed space-y-1.5 shadow-sm ${
                        msg.is_from_user
                          ? 'bg-[#208253] text-white rounded-br-xs'
                          : 'bg-white text-[#1E3029] border border-[#E9DACB] rounded-bl-xs'
                      }`}
                    >
                      <p className="break-words text-sm font-normal">{msg.content}</p>
                      <div
                        className={`text-[10px] text-right flex items-center justify-end gap-1 ${
                          msg.is_from_user ? 'text-white/80' : 'text-[#8C9C96]'
                        }`}
                      >
                        <span>{msg.created_at}</span>
                        {msg.is_from_user && <CheckCheck className="w-3.5 h-3.5 stroke-[2.2]" />}
                      </div>
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-2 bg-white border border-[#E9DACB] px-4 py-2.5 rounded-2xl rounded-bl-xs w-fit text-xs text-[#6B7C77] shadow-sm">
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#208253] animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#208253] animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#208253] animate-bounce [animation-delay:0.4s]" />
                    </div>
                    <span>Специалист печатает ответ...</span>
                  </div>
                )}

                <div ref={messagesEndDesktopRef} />
              </div>

              {/* Рабочая строка ввода сообщения внизу */}
              <div className="p-4 bg-white border-t border-[#F0E4D7]">
                <form 
                  onSubmit={(e) => handleSendMessage(e, desktopActiveChatId)} 
                  className="flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => alert('Прикрепление документов (заявления, свидетельства, выписки PDF/JPG)')}
                    className="p-2.5 rounded-xl hover:bg-[#F8F1E8] text-[#6B7C77] hover:text-[#283D38] transition-colors cursor-pointer"
                    title="Прикрепить файл"
                  >
                    <Paperclip className="w-5 h-5 stroke-[2]" />
                  </button>

                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Написать сообщение специалисту или администратору учреждения..."
                    className="flex-1 bg-[#FAF5EF] border border-[#E9DACB] rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#283D38] placeholder:text-[#8C9C96] focus:outline-none focus:border-[#208253] focus:bg-white transition-all shadow-sm"
                  />

                  <button
                    type="submit"
                    disabled={!inputMessage.trim()}
                    className="px-5 py-3 rounded-2xl bg-[#208253] hover:bg-[#196b44] disabled:opacity-40 text-white font-semibold text-xs flex items-center gap-2 transition-all shadow-sm cursor-pointer active:scale-95 shrink-0"
                  >
                    <span>Отправить</span>
                    <Send className="w-4 h-4 stroke-[2.2]" />
                  </button>
                </form>
              </div>
              </>
              )}

            </div>

          </div>
        </div>

        {/* Подвал десктопной версии */}
        <Footer />
      </div>

    </div>
  );
}

export default function ChatsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FFF9F5] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#208253] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <ChatsContent />
    </Suspense>
  );
}
