'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Calculator, 
  FileCheck, 
  Scale, 
  Stethoscope, 
  Calendar, 
  Syringe, 
  Heart, 
  Baby, 
  LifeBuoy, 
  Flower2, 
  UserCheck, 
  ToyBrick, 
  MapPin, 
  Gift, 
  ChevronRight, 
  Menu, 
  X, 
  Bell, 
  Home, 
  LayoutGrid, 
  MessageSquare, 
  User, 
  ShieldCheck, 
  ArrowLeft,
  Sparkles,
  Info,
  Users,
  FileText,
  Bot
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';
import { Header } from '@/components/Header';
import { Footer } from '@/components/layout/footer';

type CategoryFilter = 'all' | 'family' | 'health' | 'support';

interface ServiceButton {
  label: string;
  href: string;
  icon: React.ElementType;
  iconColor?: string;
  badge?: string;
}

interface ServiceCard {
  id: string;
  title: string;
  description: string;
  image: string;
  bgColor: string;
  cardBgHex: string;
  borderColor: string;
  titleColor: string;
  descColor: string;
  accentColor: string;
  categories: CategoryFilter[];
  buttons: ServiceButton[];
}

export default function ServicesPage() {
  const { user, unreadNotificationsCount } = useApp();
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Tabs definitions
  const filterTabs = [
    { id: 'all' as const, label: 'Все сервисы' },
    { id: 'family' as const, label: 'Для семьи' },
    { id: 'health' as const, label: 'Для здоровья' },
    { id: 'support' as const, label: 'Для поддержки' },
  ];

  // 4 Main Module Cards according to exact design specifications
  const serviceCards: ServiceCard[] = [
    {
      id: 'benefits',
      title: 'Навигатор льгот и субсидий',
      description: 'Ваши права и поддержка от государства',
      image: '/images/services/benefits.png',
      bgColor: 'bg-[#EDF3EC]',
      cardBgHex: '#EDF3EC',
      borderColor: 'border-[#DEE9DD]',
      titleColor: 'text-[#193226]',
      descColor: 'text-[#586E63]',
      accentColor: '#208253',
      categories: ['all', 'family', 'support'],
      buttons: [
        {
          label: 'Калькулятор пособий РБ',
          href: '/benefits?tab=calculator#calculator',
          icon: Calculator,
          iconColor: '#208253',
        },
        {
          label: 'Декрет без бюрократии',
          href: '/benefits?tab=birth#tracker',
          icon: FileCheck,
          iconColor: '#208253',
        },
        {
          label: 'Законы и документы',
          href: '/benefits?tab=laws#laws',
          icon: Scale,
          iconColor: '#208253',
        },
      ],
    },
    {
      id: 'health',
      title: 'Здоровое поколение',
      description: 'Здоровье мамы и малыша на каждом этапе',
      image: '/images/services/health.png',
      bgColor: 'bg-[#FCEAE6]',
      cardBgHex: '#FCEAE6',
      borderColor: 'border-[#F8D8D2]',
      titleColor: 'text-[#361E1A]',
      descColor: 'text-[#7D5B55]',
      accentColor: '#E26D5C',
      categories: ['all', 'health'],
      buttons: [
        {
          label: 'Врачи и запись',
          href: '/health?tab=doctors#doctors',
          icon: Stethoscope,
          iconColor: '#E26D5C',
        },
        {
          label: 'Календарь беременности',
          href: '/health?tab=pregnancy#pregnancy',
          icon: Calendar,
          iconColor: '#E26D5C',
        },
        {
          label: 'Прививки РБ',
          href: '/health?tab=vaccines#vaccines',
          icon: Syringe,
          iconColor: '#E26D5C',
        },
        {
          label: 'Подготовка к родам',
          href: '/health?tab=birth#birth',
          icon: Heart,
          iconColor: '#E26D5C',
        },
        {
          label: 'Дневник малыша',
          href: '/health?tab=pregnancy#pregnancy',
          icon: Baby,
          iconColor: '#E26D5C',
        },
      ],
    },
    {
      id: 'shield',
      title: 'Семейный щит',
      description: 'Психологическая поддержка и гармония в семье',
      image: '/images/services/shield.png',
      bgColor: 'bg-[#F9E7D2]',
      cardBgHex: '#F9E7D2',
      borderColor: 'border-[#F2D7BC]',
      titleColor: 'text-[#342416]',
      descColor: 'text-[#7A624E]',
      accentColor: '#A66B38',
      categories: ['all', 'family', 'support'],
      buttons: [
        {
          label: 'SOS — Экстренная помощь',
          href: '/psychology?tab=sos#sos',
          icon: LifeBuoy,
          iconColor: '#E54B4B',
          badge: 'SOS',
        },
        {
          label: 'Интерактивная медиация',
          href: '/psychology?tab=mediation#mediation',
          icon: Flower2,
          iconColor: '#A66B38',
        },
        {
          label: 'Консультации специалистов',
          href: '/psychology?tab=specialists#specialists',
          icon: UserCheck,
          iconColor: '#A66B38',
        },
      ],
    },
    {
      id: 'guide',
      title: 'Социальный гид',
      description: 'Всё необходимое рядом с вами',
      image: '/images/services/guide.png',
      bgColor: 'bg-[#EDE8F5]',
      cardBgHex: '#EDE8F5',
      borderColor: 'border-[#DFD5ED]',
      titleColor: 'text-[#261E34]',
      descColor: 'text-[#6C6080]',
      accentColor: '#7A5BA3',
      categories: ['all', 'family', 'support'],
      buttons: [
        {
          label: 'Детские сады',
          href: '/infrastructure?category=kindergarten#map',
          icon: ToyBrick,
          iconColor: '#7A5BA3',
        },
        {
          label: 'Карта доступной среды',
          href: '/infrastructure?category=accessible_space#map',
          icon: MapPin,
          iconColor: '#7A5BA3',
        },
        {
          label: 'Бонусные «Сердечки»',
          href: '/dashboard#bonuses',
          icon: Gift,
          iconColor: '#7A5BA3',
        },
      ],
    },
  ];

  // Filter cards based on selected tab
  const filteredCards = serviceCards.filter((card) =>
    activeFilter === 'all' ? true : card.categories.includes(activeFilter)
  );

  // Decorative Botanical Branches for Desktop background
  const BotanicalBranchLeft = () => (
    <div className="fixed top-24 left-0 w-36 lg:w-44 h-auto pointer-events-none opacity-25 select-none z-0 hidden md:block">
      <svg viewBox="0 0 160 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-[#A9937E]">
        <path d="M15 370 C25 290, 45 180, 135 25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M42 275 C25 250, 15 250, 18 225 C40 225, 48 250, 42 275 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M55 240 C75 230, 90 240, 85 260 C65 260, 55 245, 55 240 Z" fill="#EAE5DC" stroke="currentColor" strokeWidth="1.5" />
        <path d="M78 185 C65 160, 45 160, 50 140 C72 140, 85 160, 78 185 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M95 150 C115 140, 125 150, 120 170 C100 170, 95 155, 95 150 Z" fill="#EAE5DC" stroke="currentColor" strokeWidth="1.5" />
        <path d="M115 95 C110 70, 95 65, 102 45 C122 50, 125 75, 115 95 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M135 25 C132 10, 145 5, 152 18 C150 30, 138 35, 135 25 Z" fill="#D9D2C7" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );

  const BotanicalBranchRight = () => (
    <div className="fixed top-24 right-0 w-36 lg:w-44 h-auto pointer-events-none opacity-25 select-none z-0 hidden md:block scale-x-[-1]">
      <svg viewBox="0 0 160 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-[#A9937E]">
        <path d="M15 370 C25 290, 45 180, 135 25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M42 275 C25 250, 15 250, 18 225 C40 225, 48 250, 42 275 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M55 240 C75 230, 90 240, 85 260 C65 260, 55 245, 55 240 Z" fill="#EAE5DC" stroke="currentColor" strokeWidth="1.5" />
        <path d="M78 185 C65 160, 45 160, 50 140 C72 140, 85 160, 78 185 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M95 150 C115 140, 125 150, 120 170 C100 170, 95 155, 95 150 Z" fill="#EAE5DC" stroke="currentColor" strokeWidth="1.5" />
        <path d="M115 95 C110 70, 95 65, 102 45 C122 50, 125 75, 115 95 Z" fill="#E2DDD5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M135 25 C132 10, 145 5, 152 18 C150 30, 138 35, 135 25 Z" fill="#D9D2C7" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFF9F5] text-[#283D38] selection:bg-[#34785D] selection:text-white font-sans relative">
      <BotanicalBranchLeft />
      <BotanicalBranchRight />

      {/* =========================================================================
          1. МОБИЛЬНАЯ ВЕРСИЯ (block md:hidden) — строго по TelService.png
          ========================================================================= */}
      <div className="block md:hidden">
        <div className="max-w-md mx-auto min-h-screen flex flex-col relative px-4 pt-3 pb-28">
          
          {/* Единая мобильная шапка и Drawer */}
          <Header mode="mobile" title="Сервисы" backHref="/" />

          {/* Заголовок страницы: «Сервисы» + подзаголовок + декоративная линия-сердечко */}
          <div className="flex items-center justify-between pt-1 pb-2">
            <div>
              <h1 className="text-[28px] sm:text-3xl font-extrabold text-[#193226] tracking-tight leading-none">
                Сервисы
              </h1>
              <p className="text-xs sm:text-[13px] text-[#4E6257] font-medium mt-1">
                Забота о семье — в одном месте ♡
              </p>
            </div>

            {/* Декоративное аккуратное сердечко вместо петли */}
            <div className="shrink-0 flex items-center justify-center pr-1">
              <svg
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-8 h-8 text-[#E58A7D] drop-shadow-2xs"
              >
                <path
                  d="M18 31 C8 21, 2 15, 2 9 C2 4, 6.5 1.5 12 1.5 C15.5 1.5 17 3.5 18 5 C19 3.5 20.5 1.5 24 1.5 C29.5 1.5 34 4 34 9 C34 15, 28 21, 18 31 Z"
                  stroke="#E58A7D"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="#FEECEB"
                />
              </svg>
            </div>
          </div>

          {/* Горизонтальные фильтры-табы */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 -mx-1 px-1 mb-2">
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer active:scale-95 ${
                    isActive
                      ? 'bg-[#208253] text-white shadow-xs'
                      : 'bg-[#F5ECE3] text-[#55635C] hover:bg-[#EFE2D6] hover:text-[#283D38]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Сетка из 4 карточек-модулей в ОДНУ широкую колонку на телефоне (названия кнопок не обрезаются) */}
          <div className="grid grid-cols-1 gap-4 mb-4">
            {filteredCards.map((card) => (
              <div
                key={card.id}
                className={`rounded-[28px] ${card.bgColor} overflow-hidden flex flex-col shadow-2xs hover:shadow-md transition-all duration-300 border ${card.borderColor}`}
              >
                <div>
                  {/* Верхняя акварельная иллюстрация без рамок + градиент снизу в тон карточки */}
                  <div className={`relative w-full h-36 sm:h-40 overflow-hidden rounded-t-[28px] ${card.bgColor}`}>
                    <Image
                      src={card.image}
                      alt={card.title}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 768px) 100vw, 25vw"
                      priority
                    />
                    {/* Мягкий градиент снизу для плавного перехода в цвет карточки */}
                    <div 
                      className="absolute inset-x-0 bottom-0 h-14 pointer-events-none"
                      style={{
                        background: `linear-gradient(to top, ${card.cardBgHex} 0%, ${card.cardBgHex}E6 25%, ${card.cardBgHex}66 60%, transparent 100%)`
                      }}
                    />
                  </div>

                  {/* Заголовок и описание */}
                  <div className="px-4 pt-3 pb-1.5">
                    <h2 className={`font-bold text-base sm:text-lg leading-tight ${card.titleColor}`}>
                      {card.title}
                    </h2>
                    <p className={`text-xs sm:text-[13px] leading-normal mt-1 ${card.descColor}`}>
                      {card.description}
                    </p>
                  </div>
                </div>

                {/* Белые скругленные кнопки-ссылки (без truncate, с красивым переносом на вторую строку) */}
                <div className="p-3.5 pt-1 space-y-2">
                  {card.buttons.map((btn, idx) => (
                    <Link
                      key={idx}
                      href={btn.href}
                      className="w-full bg-white/90 hover:bg-white active:scale-[0.98] transition-all duration-150 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#283D38] flex items-center justify-between shadow-2xs group border border-white/70"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
                        {btn.badge ? (
                          <span className="w-5 h-5 rounded-full bg-[#E54B4B] text-white text-[9px] font-black flex items-center justify-center shrink-0 tracking-tighter shadow-2xs">
                            {btn.badge}
                          </span>
                        ) : (
                          <btn.icon
                            className="w-4 h-4 shrink-0 stroke-[2.2]"
                            style={{ color: btn.iconColor || card.accentColor }}
                          />
                        )}
                        <span className="leading-tight font-medium text-[#253932] break-words">
                          {btn.label}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#A2B1AA] shrink-0 group-hover:text-[#208253] group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Нижний пастельно-зеленый баннер */}
          <div className="bg-[#EAF1E8] rounded-2xl p-3.5 sm:p-4 flex items-center justify-between border border-[#DCF0DA]/60 shadow-2xs">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 flex items-center justify-center text-[#208253] shrink-0 shadow-2xs">
                <Heart className="w-5 h-5 text-[#208253] stroke-[2]" fill="none" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-[#1E332A] leading-tight">
                  Заботимся о самом важном
                </h3>
                <p className="text-[10.5px] sm:text-xs text-[#527063] mt-0.5 leading-snug">
                  Вместе с вами, сегодня и всегда ♡
                </p>
              </div>
            </div>
            <div className="relative w-14 h-12 shrink-0 opacity-80 pointer-events-none">
              <Image
                src="/images/botanical-branch.svg"
                alt="Цветочный акцент"
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* Фиксированное нижнее меню (Bottom Nav) с активной зеленой вкладкой «Сервисы» */}
          <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-[#F0E4D7] h-16 flex justify-around items-center z-50 px-2 shadow-lg rounded-b-[36px]">
            {/* Главная */}
            <Link
              href="/"
              className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
            >
              <Home className="w-5 h-5 stroke-[1.8]" />
              <span className="text-[10px] mt-1 font-medium">Главная</span>
            </Link>

            {/* Сервисы (АКТИВНАЯ, ЗЕЛЕНАЯ) */}
            <Link
              href="/services"
              className="flex flex-col items-center justify-center text-[#208253] font-bold relative"
            >
              <LayoutGrid className="w-5 h-5 stroke-[2.5]" />
              <span className="text-[10px] mt-1 font-bold text-[#208253]">Сервисы</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#208253] absolute -bottom-1" />
            </Link>

            {/* Сообщения (с красным бейджем '1') */}
            <Link
              href="/chats"
              className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] relative transition-colors"
            >
              <div className="relative">
                <MessageSquare className="w-5 h-5 stroke-[1.8]" />
                <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] bg-[#E58A7D] text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5">
                  1
                </span>
              </div>
              <span className="text-[10px] mt-1 font-medium">Сообщения</span>
            </Link>

            {/* Профиль */}
            <Link
              href="/dashboard"
              className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
            >
              <User className="w-5 h-5 stroke-[1.8]" />
              <span className="text-[10px] mt-1 font-medium">Профиль</span>
            </Link>
          </nav>

        </div>
      </div>


      {/* =========================================================================
          2. ДЕСКТОПНАЯ ВЕРСИЯ (hidden md:block) — все 4 карточки в один ряд!
          ========================================================================= */}
      <div className="hidden md:block">
        {/* Верхняя навигационная панель десктопа: Единый Header со ссылкой «Сервисы» */}
        <Header />

        {/* Заголовок десктопной страницы и фильтры */}
        <div className="max-w-7xl mx-auto px-6 pt-6 pb-6 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#EFE5DB] pb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF1E8] text-[#208253] text-xs font-bold mb-3 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-[#208253]" />
                <span>Единая государственная поддержка семьи • Беларусь</span>
              </div>
              <div className="flex items-center gap-4">
                <h1 className="text-4xl lg:text-5xl font-black text-[#193226] tracking-tight">
                  Сервисы
                </h1>
                {/* Декоративное аккуратное сердечко вместо петли */}
                <div className="flex items-center justify-center">
                  <svg
                    viewBox="0 0 36 36"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-10 h-10 text-[#E58A7D] drop-shadow-2xs"
                  >
                    <path
                      d="M18 31 C8 21, 2 15, 2 9 C2 4, 6.5 1.5 12 1.5 C15.5 1.5 17 3.5 18 5 C19 3.5 20.5 1.5 24 1.5 C29.5 1.5 34 4 34 9 C34 15, 28 21, 18 31 Z"
                      stroke="#E58A7D"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="#FEECEB"
                    />
                  </svg>
                </div>
              </div>
              <p className="text-lg text-[#4E6257] font-medium mt-1">
                Забота о семье — в одном месте ♡
              </p>
            </div>

            {/* Горизонтальные фильтры-табы */}
            <div className="flex items-center gap-2.5">
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer active:scale-95 ${
                      isActive
                        ? 'bg-[#208253] text-white shadow-sm ring-2 ring-[#208253]/20'
                        : 'bg-[#F5ECE3] text-[#55635C] hover:bg-[#EDE1D5] hover:text-[#283D38]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Сетка карточек-модулей: на ПК все 4 карточки стоят в один ряд (grid-cols-4 gap-6), без пустых дыр! */}
        <div className="max-w-7xl mx-auto px-6 py-6 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredCards.map((card) => (
              <div
                key={card.id}
                className={`rounded-[28px] ${card.bgColor} overflow-hidden flex flex-col shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 border ${card.borderColor} group`}
              >
                {/* Верхняя акварельная иллюстрация без рамок + градиент снизу в тон карточки */}
                <div className={`relative w-full h-44 overflow-hidden rounded-t-[28px] ${card.bgColor}`}>
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    sizes="25vw"
                    priority
                  />
                  {/* Мягкий градиент снизу у иллюстрации для плавного перехода в цвет карточки */}
                  <div 
                    className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
                    style={{
                      background: `linear-gradient(to top, ${card.cardBgHex} 0%, ${card.cardBgHex}E6 25%, ${card.cardBgHex}66 60%, transparent 100%)`
                    }}
                  />
                </div>

                {/* Заголовок и описание: строго фиксированная высота для одинакового начала кнопок во всех 4 карточках */}
                <div className="px-5 pt-4 pb-2 h-[96px] flex flex-col justify-start">
                  <h2 className={`font-bold text-lg leading-snug ${card.titleColor}`}>
                    {card.title}
                  </h2>
                  <p className={`text-xs leading-relaxed mt-1.5 ${card.descColor}`}>
                    {card.description}
                  </p>
                </div>

                {/* Белые кнопки-ссылки (прижаты к верхней текстовой части, без mt-auto и без justify-between) */}
                <div className="p-4 pt-1 space-y-2">
                  {card.buttons.map((btn, idx) => (
                    <Link
                      key={idx}
                      href={btn.href}
                      className="w-full bg-white/90 hover:bg-white active:scale-[0.98] transition-all duration-150 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#283D38] flex items-center justify-between shadow-2xs group/btn border border-white/70 hover:shadow-xs hover:border-white"
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-1">
                        {btn.badge ? (
                          <span className="w-5 h-5 rounded-full bg-[#E54B4B] text-white text-[9px] font-black flex items-center justify-center shrink-0 tracking-tighter shadow-2xs">
                            {btn.badge}
                          </span>
                        ) : (
                          <btn.icon
                            className="w-4 h-4 shrink-0 stroke-[2.2]"
                            style={{ color: btn.iconColor || card.accentColor }}
                          />
                        )}
                        <span className="truncate leading-tight font-medium text-[#253932]">
                          {btn.label}
                        </span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[#A2B1AA] shrink-0 group-hover/btn:text-[#208253] group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Нижний десктопный баннер */}
        <div className="max-w-7xl mx-auto px-6 my-10 relative z-10">
          <div className="bg-[#EAF1E8] rounded-2xl p-6 flex items-center justify-between border border-[#DCF0DA]/80 shadow-xs">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center text-[#208253] shrink-0 shadow-xs">
                <Heart className="w-6 h-6 text-[#208253] stroke-[2.2]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#1E332A] leading-tight">
                  Заботимся о самом важном
                </h3>
                <p className="text-sm text-[#455A50] mt-0.5">
                  Вместе с вами, сегодня и всегда ♡ • Цифровая экосистема «Родныя»
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="hidden lg:flex items-center gap-3 text-xs text-[#527063] font-medium bg-white/70 px-4 py-2.5 rounded-xl border border-white/60 shadow-2xs">
                <span>🌾 Государственные сервисы РБ</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#208253]" />
                <span>Круглосуточный доступ</span>
              </div>
              <div className="relative w-20 h-16 shrink-0 opacity-80 pointer-events-none">
                <Image
                  src="/images/botanical-branch.svg"
                  alt="Цветочный акцент"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Подвал десктопной версии */}
        <Footer />
      </div>

    </div>
  );
}
