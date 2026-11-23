'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { 
  Search, 
  User, 
  ChevronDown, 
  X,
  Download,
  MessageSquare,
  Building2,
  Menu,
  ArrowLeft,
  Heart,
  Home,
  LayoutGrid,
  Calculator,
  Stethoscope,
  MapPin,
  Users,
  Bot,
  Info,
  ChevronRight
} from 'lucide-react';

// =============================================================================
// ЕДИНЫЙ ИЗОЛИРОВАННЫЙ БЛОК БРЕНДОВОГО ЛОГОТИПА
// (Сердце с силуэтом семьи + пастельный слоган со строгими классами шрифтов)
// =============================================================================
export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <Link 
      href="/" 
      className={`flex items-center gap-3.5 group shrink-0 select-none ${className}`}
      title="Родныя — Главная"
    >
      {/* Точная векторная иконка: сердце с силуэтом семьи (чистый SVG) */}
      <div className="relative w-10 h-10 transition-transform group-hover:scale-105 shrink-0 flex items-center justify-center">
        <svg 
          viewBox="0 0 64 64" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg" 
          className="w-10 h-10 drop-shadow-2xs"
        >
          {/* Контур сердца */}
          <path 
            d="M32 58 C13 42, 3 29, 3 18 C3 7, 12 2, 21 2 C27 2, 30 6, 32 10 C34 6, 37 2, 43 2 C52 2, 61 7, 61 18 C61 29, 51 42, 32 58 Z" 
            stroke="#E58A7D" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            fill="none"
          />
          {/* Мама (слева) */}
          <circle cx="22" cy="20" r="5" stroke="#34785D" strokeWidth="3" fill="#FFFDF9" />
          <path d="M12 38 C12 29, 18 27, 22 27 C26 27, 32 29, 32 38" stroke="#34785D" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Папа (справа) */}
          <circle cx="42" cy="18" r="5" stroke="#245B49" strokeWidth="3" fill="#FFFDF9" />
          <path d="M32 38 C32 28, 38 26, 42 26 C46 26, 52 28, 52 38" stroke="#245B49" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Ребенок (по центру) */}
          <circle cx="32" cy="28" r="3.6" stroke="#E58A7D" strokeWidth="2.6" fill="#FFFDF9" />
          <path d="M25 44 C25 37, 28 35, 32 35 C36 35, 39 37, 39 44" stroke="#E58A7D" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      </div>

      {/* Название и пастельный слоган */}
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="text-xl sm:text-2xl font-bold tracking-tight text-[#283D38] font-sans">
          Родныя
        </span>
        <span className="hidden sm:inline-block h-5 w-px bg-[#D6C7B8]" />
        <span className="hidden sm:inline-block font-handwritten text-base sm:text-lg text-[#6B7C77] italic tracking-wide">
          Забота. Поддержка. Будущее.
        </span>
      </div>
    </Link>
  );
}

// =============================================================================
// ЕДИНЫЙ СПИСОК РАЗДЕЛОВ ЭКОСИСТЕМЫ (БЕЗ «МОИ ДОКУМЕНТЫ»)
// =============================================================================
export const ECOSYSTEM_SECTIONS = [
  {
    id: 'home',
    label: 'Главная',
    desc: 'Обзор экосистемы',
    href: '/',
    icon: Home,
    bgClass: 'bg-[#EAF5F0] text-[#208253]',
  },
  {
    id: 'services',
    label: 'Сервисы',
    desc: 'Все модули в одном окне',
    href: '/services',
    icon: LayoutGrid,
    bgClass: 'bg-[#EBF7F2] text-[#208253]',
  },
  {
    id: 'benefits',
    label: 'Навигатор льгот и субсидий',
    desc: 'Калькулятор пособий и чек-листы',
    href: '/benefits',
    icon: Calculator,
    bgClass: 'bg-[#FDF2EA] text-[#E07A5F]',
  },
  {
    id: 'health',
    label: 'Здоровое поколение',
    desc: 'Врачи, прививки и беременность',
    href: '/health',
    icon: Stethoscope,
    bgClass: 'bg-[#EAF2F8] text-[#3D82B8]',
  },
  {
    id: 'psychology',
    label: 'Семейный щит',
    desc: 'Круглосуточный SOS-чат и медиация',
    href: '/psychology',
    icon: Heart,
    bgClass: 'bg-[#EBF7F2] text-[#2D7A58]',
  },
  {
    id: 'infrastructure',
    label: 'Социальный гид',
    desc: 'Детсады, магазины, кружки',
    href: '/infrastructure',
    icon: MapPin,
    bgClass: 'bg-[#F3EBF9] text-[#7E52A0]',
  },
  {
    id: 'family',
    label: 'Моя семья и календарь',
    desc: 'Профили детей и события',
    href: '/family',
    icon: Users,
    bgClass: 'bg-[#EAF5F0] text-[#208253]',
  },
  {
    id: 'assistant',
    label: 'Умный ИИ-помощник',
    desc: 'Консультации по законам РБ',
    href: '/assistant',
    icon: Bot,
    bgClass: 'bg-[#EAF5F0] text-[#208253]',
  },
  {
    id: 'about',
    label: 'О проекте',
    desc: 'Миссия, возможности и команда',
    href: '/about',
    icon: Info,
    bgClass: 'bg-[#F0EDE8] text-[#6B7C77]',
  },
];

// Основные ссылки для десктопной капсулы
const DESKTOP_PRIMARY_LINKS = [
  { label: 'Главная', href: '/' },
  { label: 'Сервисы', href: '/services' },
  { label: 'Льготы', href: '/benefits' },
  { label: 'Здоровье', href: '/health' },
  { label: 'Психология', href: '/psychology' },
  { label: 'Социальный гид', href: '/infrastructure' },
  { label: 'О проекте', href: '/about' },
];

// Ссылки в выпадающем меню «Ещё»
const DESKTOP_MORE_LINKS = [
  { 
    label: 'Моя семья и календарь', 
    desc: 'Профили детей и события', 
    href: '/family', 
    icon: Users 
  },
  { 
    label: 'Умный ИИ-помощник', 
    desc: 'Консультации по законам РБ', 
    href: '/assistant', 
    icon: Bot 
  },
];

// Карта заголовков для мобильной шапки
const SUBPAGE_CONFIG: Record<string, { title: string; backHref: string }> = {
  '/services': { title: 'Сервисы', backHref: '/' },
  '/benefits': { title: 'Навигатор льгот и субсидий', backHref: '/services' },
  '/health': { title: 'Здоровое поколение', backHref: '/services' },
  '/psychology': { title: 'Семейный щит', backHref: '/services' },
  '/infrastructure': { title: 'Социальный гид', backHref: '/services' },
  '/family': { title: 'Моя семья и календарь', backHref: '/' },
  '/assistant': { title: 'Умный ИИ-помощник', backHref: '/' },
  '/about': { title: 'О проекте', backHref: '/' },
  '/chats': { title: 'Сообщения', backHref: '/' },
  '/dashboard': { title: 'Личный кабинет', backHref: '/' },
  '/profile': { title: 'Личный кабинет', backHref: '/' },
  '/notifications': { title: 'Уведомления', backHref: '/' },
  '/doctor': { title: 'Запись к врачу', backHref: '/health' },
};

// =============================================================================
// ЕДИНЫЙ ГЛОБАЛЬНЫЙ КОМПОНЕНТ ШАПКИ И НАВИГАЦИИ (ДЛЯ ВСЕХ СТРАНИЦ)
// =============================================================================
export interface HeaderProps {
  title?: string;
  backHref?: string;
  showBackOnMobile?: boolean;
  className?: string;
  mode?: 'all' | 'desktop' | 'mobile';
}

export function Header({ title, backHref, className = '', mode = 'all' }: HeaderProps) {
  const pathname = usePathname();
  const { user, setIsDownloadModalOpen, setIsWelcomeAuthModalOpen } = useApp();
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const isHomePage = pathname === '/';
  const isMoreActive = pathname.startsWith('/family') || pathname.startsWith('/assistant');

  const isLinkActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const currentConfig = SUBPAGE_CONFIG[pathname];
  const pageTitle = title || currentConfig?.title || 'Родныя';
  const effectiveBackHref = backHref || currentConfig?.backHref || '/';

  const showMobile = mode === 'all' || mode === 'mobile';
  const showDesktop = mode === 'all' || mode === 'desktop';

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. МОБИЛЬНАЯ ШАПКА (block md:hidden)                                       */}
      {/* ========================================================================= */}
      {showMobile && (
        <header className={`${mode === 'all' ? 'block md:hidden' : 'block'} sticky top-0 z-40 bg-[#FFF9F5]/95 backdrop-blur-md border-b border-[#F0E4D7]/80`}>
        <div className="max-w-md mx-auto px-4 py-2.5 flex items-center justify-between">
          {/* Слева: либо логотип на Главной, либо стрелка возврата + заголовок раздела */}
          {isHomePage ? (
            <Link href="/" className="flex items-center gap-2 select-none group">
              <div className="relative w-8 h-8 shrink-0 flex items-center justify-center">
                <svg 
                  viewBox="0 0 64 64" 
                  fill="none" 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="w-8 h-8 drop-shadow-2xs"
                >
                  <path 
                    d="M32 58 C13 42, 3 29, 3 18 C3 7, 12 2, 21 2 C27 2, 30 6, 32 10 C34 6, 37 2, 43 2 C52 2, 61 7, 61 18 C61 29, 51 42, 32 58 Z" 
                    stroke="#E58A7D" 
                    strokeWidth="3.5" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    fill="none"
                  />
                  <circle cx="22" cy="20" r="5" stroke="#34785D" strokeWidth="3" fill="#FFFDF9" />
                  <path d="M12 38 C12 29, 18 27, 22 27 C26 27, 32 29, 32 38" stroke="#34785D" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <circle cx="42" cy="18" r="5" stroke="#245B49" strokeWidth="3" fill="#FFFDF9" />
                  <path d="M32 38 C32 28, 38 26, 42 26 C46 26, 52 28, 52 38" stroke="#245B49" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <circle cx="32" cy="28" r="3.6" stroke="#E58A7D" strokeWidth="2.6" fill="#FFFDF9" />
                  <path d="M25 44 C25 37, 28 35, 32 35 C36 35, 39 37, 39 44" stroke="#E58A7D" strokeWidth="2.6" strokeLinecap="round" fill="none" />
                </svg>
              </div>
              <div>
                <span className="text-base font-bold text-[#1E3029] tracking-tight block leading-tight">Родныя</span>
                <span className="text-[10px] text-[#8C9C96] block leading-tight">Экосистема заботы</span>
              </div>
            </Link>
          ) : (
            <Link 
              href={effectiveBackHref}
              className="inline-flex items-center gap-2 text-base font-bold text-[#1E3029] hover:text-[#208253] transition-colors max-w-[62%] truncate py-1"
            >
              <ArrowLeft className="w-5 h-5 text-[#1E3029] shrink-0" />
              <span className="truncate">{pageTitle}</span>
            </Link>
          )}

          {/* Справа: Поиск + Сердечко/Профиль + Бургер-меню (три полоски) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-8 h-8 rounded-full bg-[#F5ECE1] flex items-center justify-center text-[#1E3029] hover:bg-[#EADDCF] transition-colors cursor-pointer"
              title="Поиск"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href="/dashboard"
              className="w-8 h-8 rounded-full bg-[#EAF5F0] flex items-center justify-center text-[#208253] hover:bg-[#d8ece2] transition-colors"
              title="Личный кабинет и баланс"
            >
              <Heart className="w-4 h-4" />
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="w-8 h-8 rounded-full bg-[#F5ECE1] hover:bg-[#EADDCF] text-[#1E3029] flex items-center justify-center transition-colors cursor-pointer"
              title="Меню разделов экосистемы"
            >
              <Menu className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>
        </div>
      </header>
      )}

      {/* ========================================================================= */}
      {/* 2. ВЫДВИЖНАЯ БОКОВАЯ ШТОРКА (Slide-over Drawer)                            */}
      {/* ========================================================================= */}
      {showMobile && isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end animate-in fade-in duration-200"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div 
            className="w-[88%] max-w-sm bg-[#FFFDF9] h-full shadow-2xl flex flex-col p-5 pb-20 overflow-y-auto animate-in slide-in-from-right duration-200 text-[#283D38]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Сверху шторки: логотип-сердце с семьей, название и кнопка закрытия X */}
            <div className="flex items-center justify-between pb-3.5 border-b border-[#F0E4D7]">
              <div className="flex items-center gap-2.5">
                <div className="relative w-8 h-8 shrink-0 flex items-center justify-center">
                  <svg 
                    viewBox="0 0 64 64" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="w-8 h-8 drop-shadow-2xs"
                  >
                    <path 
                      d="M32 58 C13 42, 3 29, 3 18 C3 7, 12 2, 21 2 C27 2, 30 6, 32 10 C34 6, 37 2, 43 2 C52 2, 61 7, 61 18 C61 29, 51 42, 32 58 Z" 
                      stroke="#E58A7D" 
                      strokeWidth="3.5" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      fill="none"
                    />
                    <circle cx="22" cy="20" r="5" stroke="#34785D" strokeWidth="3" fill="#FFFDF9" />
                    <path d="M12 38 C12 29, 18 27, 22 27 C26 27, 32 29, 32 38" stroke="#34785D" strokeWidth="3" strokeLinecap="round" fill="none" />
                    <circle cx="42" cy="18" r="5" stroke="#245B49" strokeWidth="3" fill="#FFFDF9" />
                    <path d="M32 38 C32 28, 38 26, 42 26 C46 26, 52 28, 52 38" stroke="#245B49" strokeWidth="3" strokeLinecap="round" fill="none" />
                    <circle cx="32" cy="28" r="3.6" stroke="#E58A7D" strokeWidth="2.6" fill="#FFFDF9" />
                    <path d="M25 44 C25 37, 28 35, 32 35 C36 35, 39 37, 39 44" stroke="#E58A7D" strokeWidth="2.6" strokeLinecap="round" fill="none" />
                  </svg>
                </div>
                <span className="font-bold text-lg text-[#1E3029] tracking-tight">Родныя</span>
              </div>

              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F5ECE1] hover:bg-[#EADDCF] text-[#1E3029] flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                title="Закрыть меню"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Под логотипом: плашка профиля с круглым аватаром */}
            <div
              onClick={() => {
                setIsMobileMenuOpen(false);
                if (!user) {
                  setIsWelcomeAuthModalOpen(true);
                }
              }}
              className="py-3.5 border-b border-[#F0E4D7] flex items-center gap-3 group hover:bg-[#FDF8F3] -mx-2 px-2 rounded-2xl transition-colors cursor-pointer"
            >
              {user ? (
                <Link href="/dashboard" className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#208253] shrink-0 bg-[#EAF5F0] flex items-center justify-center">
                    <img
                      src={user?.avatar_url || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80"}
                      alt="Аватар профиля"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-[#1E3029] truncate group-hover:text-[#208253] transition-colors">
                      {user.full_name}
                    </h3>
                    <p className="text-xs text-[#8C9C96] truncate">
                      {user.region || 'г. Минск • Личный кабинет'}
                    </p>
                  </div>
                </Link>
              ) : (
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#34785D] shrink-0 bg-[#EAF5F0] flex items-center justify-center">
                    <User className="w-6 h-6 text-[#208253]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-[#1E3029] truncate group-hover:text-[#208253] transition-colors">
                      Гость платформы
                    </h3>
                    <p className="text-xs text-[#34785D] font-medium truncate">
                      Нажмите для входа или демо-режима
                    </p>
                  </div>
                </div>
              )}
              <ChevronRight className="w-4 h-4 text-[#C4B2A0] group-hover:text-[#208253] transition-colors shrink-0" />
            </div>

            {/* По центру: прокручиваемый вертикальный список указанных разделов */}
            <div className="py-4 space-y-1.5 flex-1 overflow-y-auto pr-1">
              <span className="text-[11px] font-bold text-[#8C9C96] uppercase tracking-wider block px-1 mb-2">
                РАЗДЕЛЫ ЭКОСИСТЕМЫ
              </span>
              {ECOSYSTEM_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const isActive = sec.href === '/' ? pathname === '/' : pathname.startsWith(sec.href);
                return (
                  <Link
                    key={sec.href}
                    href={sec.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-2.5 rounded-2xl transition-all group ${
                      isActive ? 'bg-[#F2ECE3]' : 'hover:bg-[#F8F1E8]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs ${sec.bgClass}`}>
                        <Icon className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div className="min-w-0">
                        <span className={`font-bold text-sm text-[#1E3029] block truncate group-hover:text-[#208253] transition-colors ${isActive ? 'text-[#208253]' : ''}`}>
                          {sec.label}
                        </span>
                        <span className="text-xs text-[#8C9C96] block truncate">
                          {sec.desc}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-[#C4B2A0] group-hover:text-[#208253] group-hover:translate-x-0.5 transition-all shrink-0 ${isActive ? 'text-[#208253]' : ''}`} />
                  </Link>
                );
              })}
            </div>

            {/* Внизу шторки: контрастная яркая кнопка «Установить приложение» */}
            <div className="pt-3 border-t border-[#F0E4D7] mt-auto">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsDownloadModalOpen(true);
                }}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#208253] hover:bg-[#186842] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-98"
              >
                <Download className="w-4 h-4 stroke-[2.5]" />
                <span>Установить приложение</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. ДЕСКТОПНАЯ ШАПКА (hidden md:block)                                      */}
      {/* ========================================================================= */}
      {showDesktop && (
        <div className={`${mode === 'all' ? 'hidden md:block' : 'block'} max-w-7xl mx-auto px-6 pt-6 pb-2 relative z-20 space-y-4 ${className}`}>
          {/* Верхний микробар: Логотип + Статус РБ + Кнопка «Установить приложение» + Профиль */}
          <header className="flex items-center justify-between pb-1">
          {/* Слева: Логотип-сердце с семьей и слоганом */}
          <BrandLogo />

          {/* По центру: Статус «Республика Беларусь» с флагом */}
          <div className="flex items-center gap-2 font-medium text-xs text-[#556862] bg-[#F5EFE9]/80 px-3.5 py-1.5 rounded-full border border-[#E8DDD1] shadow-2xs">
            <Building2 className="w-3.5 h-3.5 text-[#208253]" />
            <span>Республика Беларусь</span>
            <svg className="w-5 h-3.5 rounded-xs shadow-2xs shrink-0" viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="12" y="4" width="32" height="16" fill="#C8232A" rx="1"/>
              <rect x="12" y="20" width="32" height="8" fill="#438C5B" rx="1"/>
              <rect x="4" y="4" width="8" height="24" fill="#FFFFFF" rx="1"/>
              <path d="M8 8 L10 10 L8 12 L6 10 Z" fill="#C8232A"/>
              <path d="M8 14 L10 16 L8 18 L6 16 Z" fill="#C8232A"/>
              <path d="M8 20 L10 22 L8 24 L6 22 Z" fill="#C8232A"/>
              <rect x="4" y="4" width="40" height="24" stroke="#D8C8B8" strokeWidth="1" rx="1" fill="none"/>
            </svg>
          </div>

          {/* Справа: Кнопка «Установить приложение» + Войти / Анна */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setIsDownloadModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E5EFE3] hover:bg-[#d5e7d2] text-[#245B49] font-bold text-xs transition-colors shadow-2xs cursor-pointer"
              title="Установить приложение экосистемы «Родныя» (APK / PWA)"
            >
              <Download className="w-3.5 h-3.5 text-[#34785D]" />
              <span>Установить приложение</span>
            </button>

            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full border border-[#D5C6B7] bg-white hover:bg-[#F8F1E8] text-[#283D38] font-semibold text-xs transition-colors shadow-2xs"
              >
                <span>{user.full_name.split(' ')[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#6B7C77]" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setIsWelcomeAuthModalOpen(true)}
                className="px-4 py-1.5 rounded-full border border-[#34785D] bg-[#EAF5F0] hover:bg-[#D5E8DD] text-[#208253] font-bold text-xs transition-colors shadow-2xs cursor-pointer"
              >
                Регистрация / Вход
              </button>
            )}
          </div>
        </header>

        {/* Белая капсула меню: основные разделы + выпадающее меню «Ещё» + Поиск + Сообщения + Профиль */}
        <div className="bg-white rounded-full border border-[#EFE5DB] shadow-xs px-4 sm:px-6 py-2 flex items-center justify-between gap-3 lg:gap-5 overflow-hidden">
          <nav className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4 xl:space-x-5 text-xs lg:text-sm overflow-x-auto no-scrollbar shrink min-w-0">
            {DESKTOP_PRIMARY_LINKS.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-2 sm:px-3 py-1.5 transition-colors whitespace-nowrap shrink-0 inline-block rounded-xl ${
                    active
                      ? 'font-bold text-[#1E3029] bg-[#F5ECE1]/60 relative after:absolute after:bottom-1 after:left-3 after:right-3 after:h-[2px] after:bg-[#1E3029]'
                      : 'text-[#556862] hover:text-[#1E3029] hover:bg-[#FAF5EF] font-medium'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Выпадающее меню «Ещё» (для «Моя семья и календарь» и «Умный ИИ-помощник») */}
            <div 
              className="relative"
              onMouseEnter={() => setIsMoreOpen(true)}
              onMouseLeave={() => setIsMoreOpen(false)}
            >
              <button
                onClick={() => setIsMoreOpen(!isMoreOpen)}
                className={`flex items-center gap-1 py-1 font-medium text-xs sm:text-sm transition-colors cursor-pointer ${
                  isMoreActive
                    ? 'font-bold text-[#1E3029] relative pb-0.5 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#1E3029]'
                    : 'text-[#556862] hover:text-[#1E3029]'
                }`}
              >
                <span>Ещё</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMoreOpen ? 'rotate-180 text-[#1E3029]' : 'text-[#8C9C96]'}`} />
              </button>

              {isMoreOpen && (
                <div className="absolute left-0 mt-1 w-64 bg-white rounded-2xl shadow-xl border border-[#F0E4D7] py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  {DESKTOP_MORE_LINKS.map((item) => {
                    const Icon = item.icon;
                    const isItemActive = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMoreOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 hover:bg-[#F8F1E8] transition-colors ${
                          isItemActive ? 'bg-[#F2ECE3] font-bold text-[#208253]' : 'text-[#283D38]'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-[#EAF5F0] text-[#208253] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold block">{item.label}</span>
                          <span className="text-[10px] text-[#8C9C96] block">{item.desc}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Правая часть капсулы: Поиск, Сообщения с красным бейджем '1' и Личный кабинет */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button 
              onClick={() => setIsSearchOpen(true)}
              className="text-[#6B7C77] hover:text-[#283D38] p-1.5 transition-colors cursor-pointer" 
              title="Поиск по экосистеме"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Иконка / ссылка «Сообщения» с красным индикатором «1» */}
            <Link
              href="/chats"
              className={`relative p-1.5 transition-colors rounded-full hover:bg-[#FAF5EF] ${
                pathname === '/chats' ? 'text-[#208253] bg-[#EAF1E8]' : 'text-[#6B7C77] hover:text-[#208253]'
              }`}
              title="Сообщения и обращения"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] bg-[#E54B4B] text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5 shadow-2xs">
                1
              </span>
            </Link>

            {user ? (
              <Link
                href="/dashboard"
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E0D4C8] bg-white hover:bg-[#F8F1E8] text-xs font-semibold text-[#283D38] shadow-2xs transition-colors whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5 text-[#6B7C77]" />
                <span>Личный кабинет</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setIsWelcomeAuthModalOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E0D4C8] bg-white hover:bg-[#F8F1E8] text-xs font-semibold text-[#283D38] shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[#6B7C77]" />
                <span>Личный кабинет</span>
              </button>
            )}
          </div>
        </div>
      </div>
      )}

      {/* ========================================================================= */}
      {/* 4. МОДАЛЬНОЕ ОКНО БЫСТРОГО ПОИСКА                                         */}
      {/* ========================================================================= */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl border border-orange-100/50 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0E4D7]">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1E3029]">
                <Search className="w-4 h-4 text-[#208253]" />
                <span>Поиск по экосистеме «Родныя»</span>
              </div>
              <button 
                onClick={() => setIsSearchOpen(false)}
                className="w-7 h-7 rounded-full bg-[#FAF3EC] text-[#556862] hover:bg-[#F0E4D7] flex items-center justify-center text-xs font-bold transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Введите запрос: например, пособие до 3 лет, прививки, педиатр, детский сад..."
                autoFocus
                className="w-full px-4 py-3 rounded-2xl bg-[#FAF5EF] border border-[#E9DACB] text-sm text-[#283D38] focus:outline-none focus:ring-2 focus:ring-[#208253]/30"
              />
            </div>

            <div className="pt-2 text-xs text-[#6B7C77] space-y-2">
              <span className="font-semibold block text-[#1E3029]">Популярные разделы:</span>
              <div className="flex flex-wrap gap-2">
                <Link 
                  href="/benefits" 
                  onClick={() => setIsSearchOpen(false)}
                  className="px-3 py-1.5 rounded-full bg-[#FAF5EF] hover:bg-[#EAE0D5] text-[#283D38] transition-colors"
                >
                  Калькулятор пособий РБ
                </Link>
                <Link 
                  href="/health" 
                  onClick={() => setIsSearchOpen(false)}
                  className="px-3 py-1.5 rounded-full bg-[#FAF5EF] hover:bg-[#EAE0D5] text-[#283D38] transition-colors"
                >
                  Здоровое поколение
                </Link>
                <Link 
                  href="/infrastructure" 
                  onClick={() => setIsSearchOpen(false)}
                  className="px-3 py-1.5 rounded-full bg-[#FAF5EF] hover:bg-[#EAE0D5] text-[#283D38] transition-colors"
                >
                  Детские сады («Одно окно»)
                </Link>
                <Link 
                  href="/psychology" 
                  onClick={() => setIsSearchOpen(false)}
                  className="px-3 py-1.5 rounded-full bg-[#FAF5EF] hover:bg-[#EAE0D5] text-[#283D38] transition-colors"
                >
                  Семейный щит (SOS 24/7)
                </Link>
                <Link 
                  href="/family" 
                  onClick={() => setIsSearchOpen(false)}
                  className="px-3 py-1.5 rounded-full bg-[#FAF5EF] hover:bg-[#EAE0D5] text-[#283D38] transition-colors"
                >
                  Календарь семьи
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Header;
