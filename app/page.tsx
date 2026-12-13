'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Wallet,
  Heart,
  MapPin,
  Home,
  LayoutGrid,
  MessageSquare,
  Calculator,
  Stethoscope,
  ChevronRight,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
  FileText,
  Sun,
  Moon,
  Lightbulb,
  Smile,
  Star,
  SlidersHorizontal,
  UserPlus,
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';
import { Header } from '@/components/Header';
import { FamilyPriority } from '@/types';
import {
  DEFAULT_HOME_PROFILE,
  formatLocalISODate,
  getDailyMicroTip,
  getEffectivePregnancyInfo,
  getOrderedModuleIds,
  getPersonalizedCards,
  getStageLabel,
} from '@/lib/constants/onboarding';

type MoodOption = 'good' | 'great' | 'tired';

const MOOD_META: Record<
  MoodOption,
  { label: string; next: MoodOption; pillClass: string }
> = {
  good: {
    label: 'Хорошо ♡',
    next: 'great',
    pillClass: 'bg-[#E9F3EC] text-[#2D6A4F] border-[#D3E6D8]',
  },
  great: {
    label: 'Отлично ✨',
    next: 'tired',
    pillClass: 'bg-[#FFF3D9] text-[#A16818] border-[#F2DFB3]',
  },
  tired: {
    label: 'Устала 🤍',
    next: 'good',
    pillClass: 'bg-[#FDEEE9] text-[#C56557] border-[#F5D7CE]',
  },
};

export default function HomePage() {
  const {
    user,
    isDemoUser,
    onboardingProfile,
    isOnboardingLoaded,
    setIsOnboardingOpen,
    resetOnboarding,
    heartsBalance,
    addHearts,
    unreadMessagesCount,
  } = useApp();

  // Выразительный заголовок виджета дня по локальному времени клиента
  const [dayTitle, setDayTitle] = useState<string>('Утренний виджет дня');
  const [isEveningOrNight, setIsEveningOrNight] = useState<boolean>(false);
  const [mood, setMood] = useState<MoodOption>('good');
  const [moodBonusEarned, setMoodBonusEarned] = useState<boolean>(false);
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [calcChildrenCount, setCalcChildrenCount] = useState<1 | 2 | 3>(1);

  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      setDayTitle('Утренний виджет дня');
      setIsEveningOrNight(false);
    } else if (hour >= 12 && hour < 17) {
      setDayTitle('Дневной виджет дня');
      setIsEveningOrNight(false);
    } else if (hour >= 17 && hour < 23) {
      setDayTitle('Вечерний виджет дня');
      setIsEveningOrNight(true);
    } else {
      setDayTitle('Ночной виджет дня');
      setIsEveningOrNight(true);
    }

    try {
      const todayKey = formatLocalISODate(new Date());
      const savedMood = localStorage.getItem(`rodnya_daily_mood_${todayKey}`);
      if (savedMood === 'good' || savedMood === 'great' || savedMood === 'tired') {
        setMood(savedMood);
      }
      if (localStorage.getItem(`rodnya_mood_reward_${todayKey}`) === 'true') {
        setMoodBonusEarned(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Автооткрытие «Умного старта» при первом заходе
  useEffect(() => {
    if (!isOnboardingLoaded || onboardingProfile) return;
    const timer = setTimeout(() => {
      setIsOnboardingOpen(true);
    }, 250);
    return () => clearTimeout(timer);
  }, [isOnboardingLoaded, onboardingProfile, setIsOnboardingOpen]);

  // Сброс карусели на первый (приоритетный) слайд при смене профиля онбординга
  useEffect(() => {
    setActiveSlide(0);
  }, [
    onboardingProfile?.stage,
    onboardingProfile?.priority,
    onboardingProfile?.city,
    onboardingProfile?.completedAt,
  ]);

  const handleCycleMood = (nextValue?: MoodOption) => {
    const nextMood = nextValue || MOOD_META[mood].next;
    setMood(nextMood);

    try {
      const todayKey = formatLocalISODate(new Date());
      localStorage.setItem(`rodnya_daily_mood_${todayKey}`, nextMood);
      const rewardKey = `rodnya_mood_reward_${todayKey}`;
      if (localStorage.getItem(rewardKey) !== 'true') {
        localStorage.setItem(rewardKey, 'true');
        addHearts(5);
        setMoodBonusEarned(true);
      }
    } catch {
      // ignore storage errors
    }
  };

  const isPersonalized = Boolean(onboardingProfile && !onboardingProfile.skipped);
  const effectiveProfile = isPersonalized && onboardingProfile
    ? onboardingProfile
    : DEFAULT_HOME_PROFILE;

  const carouselCards = getPersonalizedCards(effectiveProfile);
  const safeSlideIndex = Math.min(activeSlide, Math.max(0, carouselCards.length - 1));
  const activeCard = carouselCards[safeSlideIndex] || carouselCards[0];

  const orderedModuleIds = getOrderedModuleIds(onboardingProfile);
  const pregnancyInfo = getEffectivePregnancyInfo(onboardingProfile);
  const dailyTip = getDailyMicroTip(onboardingProfile);

  // =========================================================================
  // ОФИЦИАЛЬНЫЕ КОНСТАНТЫ МИНТРУДА РБ (период с 01.11.2026 по 31.01.2027)
  // =========================================================================
  const benefitData = {
    1: {
      title: 'Первый ребёнок',
      lumpSumBirth: '5 303,70 BYN',
      prenatalCheckup: '530,37 BYN',
      lumpSumTotal: '5 834,07 BYN',
      monthlyAllowance: '1 057,70 BYN / мес',
      familyCapital: '—',
      totalThreeYears: '~43 911 BYN',
      legalBasis: 'Статьи 9, 10, 13 Закона РБ № 7-З',
      specialBonus: 'Бесплатное питание детям до 2 лет при доходе ниже БПМ',
    },
    2: {
      title: 'Второй ребёнок',
      lumpSumBirth: '7 425,18 BYN',
      prenatalCheckup: '530,37 BYN',
      lumpSumTotal: '7 955,55 BYN',
      monthlyAllowance: '1 208,80 BYN / мес',
      familyCapital: '—',
      totalThreeYears: '~51 472 BYN',
      legalBasis: 'Статьи 10, 13 Закона РБ № 7-З',
      specialBonus: 'Льготная очередь в детский сад + скидка 30% на питание',
    },
    3: {
      title: 'Третий и последующие (Многодетная семья)',
      lumpSumBirth: '7 425,18 BYN',
      prenatalCheckup: '530,37 BYN',
      lumpSumTotal: '7 955,55 BYN',
      monthlyAllowance: '1 473,99 BYN / мес',
      familyCapital: '31 480 BYN',
      totalThreeYears: '~92 544 BYN + жильё',
      legalBasis: 'Указ Президента РБ № 572, Закон РБ № 7-З',
      specialBonus: 'Субсидия на жильё до 100% + Семейный капитал + скидка 50% на садик',
    },
  };

  const currentBenefit = benefitData[calcChildrenCount];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || carouselCards.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (Math.abs(delta) > 40) {
      if (delta > 0) {
        setActiveSlide((prev) => (prev + 1) % carouselCards.length);
      } else {
        setActiveSlide((prev) => (prev - 1 + carouselCards.length) % carouselCards.length);
      }
    }
    touchStartX.current = null;
  };

  // =========================================================================
  // 1. МОБИЛЬНАЯ ГЛАВНАЯ (ЛЁГКИЙ БОТАНИЧЕСКИЙ МАКЕТ)
  // =========================================================================
  const renderMobileInterface = () => (
    <div
      style={{ backgroundImage: "url('/images/home/bg-mobile.jpg')" }}
      className="w-full max-w-md mx-auto bg-[#FDF9F2] bg-cover bg-top bg-no-repeat min-h-screen flex flex-col relative pb-24 font-sans text-[#283D38]"
    >
      {/* 1. Полупрозрачная шапка */}
      <Header mode="mobile" />

      <div className="px-4 pt-2 space-y-3.5">
        {/* 2. Виджет дня (адаптирован в 2 аккуратных уровня) */}
        <section className="bg-white/92 backdrop-blur-sm rounded-[24px] border border-[#EDE3D8] shadow-soft overflow-hidden">
          <button
            type="button"
            onClick={resetOnboarding}
            className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAF5EE]/70 transition-colors cursor-pointer"
            title="Настроить этап семьи и город"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  isEveningOrNight
                    ? 'bg-[#EEF2F9] text-[#4E699A]'
                    : 'bg-[#FFF3D1] text-[#D99B26]'
                }`}
              >
                {isEveningOrNight ? (
                  <Moon className="w-3.5 h-3.5" />
                ) : (
                  <Sun className="w-3.5 h-3.5" />
                )}
              </div>
              <span className="text-[13px] font-extrabold text-[#1E3029] truncate">
                {dayTitle}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#8C9C96] shrink-0" />
            </div>

            {isPersonalized && onboardingProfile && (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAF4ED] text-[#34785D] shrink-0">
                {onboardingProfile.city.replace(/^г\.\s*/i, '')}
                {pregnancyInfo ? ` • ${pregnancyInfo.currentWeek} нед.` : ''}
              </span>
            )}
          </button>

          {/* Уровень 1: Микро-подсказка на всю ширину */}
          <div className="border-t border-[#F4ECE3] px-4 py-2 flex items-start gap-2 bg-[#FCF9F4]/60">
            <Lightbulb className="w-3.5 h-3.5 text-[#34785D] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#556862] leading-snug">
              <strong className="font-bold text-[#1E3029]">Микро-подсказка:</strong>{' '}
              {dailyTip}
            </p>
          </div>

          {/* Уровень 2: 2 просторные колонки (Настроение + Сердечки) */}
          <div className="grid grid-cols-2 divide-x divide-[#EFE5DB] border-t border-[#F4ECE3] px-2 py-2.5">
            <div className="flex flex-col items-center justify-center px-2 text-center">
              <div className="flex items-center gap-1 text-[11px] font-bold text-[#1E3029]">
                <Smile className="w-3.5 h-3.5 text-[#34785D] shrink-0" />
                <span>Как вы сегодня?</span>
              </div>
              <button
                type="button"
                onClick={() => handleCycleMood()}
                className={`mt-1.5 px-3 py-0.5 rounded-full border text-[11px] font-bold transition-colors cursor-pointer ${MOOD_META[mood].pillClass}`}
              >
                {MOOD_META[mood].label}
              </button>
            </div>

            <Link
              href="/dashboard"
              className="flex flex-col items-center justify-center px-2 text-center group"
            >
              <div className="flex items-center gap-1 text-[11px] font-bold text-[#1E3029]">
                <Heart className="w-3.5 h-3.5 text-[#D97268] shrink-0" />
                <span>Сердечек</span>
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1">
                <span className="px-3 py-0.5 rounded-full bg-[#FDEBE7] text-[#C56557] text-[11px] font-extrabold group-hover:bg-[#FADCD5] transition-colors">
                  {heartsBalance}
                </span>
                {moodBonusEarned && (
                  <Sparkles className="w-3 h-3 text-[#D97268]" />
                )}
              </div>
            </Link>
          </div>
        </section>

        {/* 3. Hero-карточка «Добрый день!» */}
        <section className="relative rounded-[28px] overflow-hidden border border-[#EDE3D8] shadow-soft bg-[#FAF3EB] min-h-[168px] flex items-center">
          <img
            src="/images/home/hero-mom-baby.jpg"
            alt="Мама с малышом"
            className="absolute inset-0 w-full h-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FDF9F2]/96 via-[#FDF9F2]/80 to-transparent" />

          <div className="relative z-10 p-5 max-w-[66%] space-y-2">
            <h1 className="text-[20px] font-black text-[#1E3029] leading-tight tracking-tight">
              {user?.full_name ? (
                <>
                  Добрый день,{' '}
                  <span className="whitespace-nowrap">
                    {user.full_name.split(' ')[0]}!{' '}
                    <span className="text-[#D97268] font-normal">♡</span>
                  </span>
                </>
              ) : (
                <span className="whitespace-nowrap">
                  Добрый день!{' '}
                  <span className="text-[#D97268] font-normal">♡</span>
                </span>
              )}
            </h1>

            <p className="text-xs text-[#52635D] leading-snug font-medium">
              Пусть каждый день приносит радость ♡
            </p>

            <div className="pt-1">
              <Link
                href="/services"
                className="whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#4A7C64] hover:bg-[#34785D] text-white text-[11.5px] font-bold shadow-sm transition-colors"
              >
                <span>Перейти к сервисам</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </section>

        {/* 4. Быстрые действия (4 квадратные пастельные плитки) */}
        <section className="space-y-2.5 pt-0.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-extrabold text-[#1E3029]">
              Быстрые действия
            </h2>
            <Link
              href="/services"
              className="text-xs font-bold text-[#34785D] hover:underline inline-flex items-center gap-0.5"
            >
              <span>Все сервисы</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <Link
              href="/benefits"
              className="rounded-[20px] bg-[#FDEEE9]/95 border border-[#F6DFD7] p-2.5 pt-3 flex flex-col items-center text-center gap-1.5 shadow-sm active:scale-95 transition-transform"
            >
              <FileText className="w-5 h-5 text-[#DC7A6E]" />
              <span className="text-[10.5px] font-semibold text-[#283D38] leading-tight">
                Льготы
                <br />и субсидии
              </span>
            </Link>

            <Link
              href={pregnancyInfo ? '/health?tab=pregnancy' : '/health'}
              className="rounded-[20px] bg-[#EEF5F0]/95 border border-[#DCEADF] p-2.5 pt-3 flex flex-col items-center text-center gap-1.5 shadow-sm active:scale-95 transition-transform"
            >
              <Stethoscope className="w-5 h-5 text-[#4A7C64]" />
              <span className="text-[10.5px] font-semibold text-[#283D38] leading-tight mt-0.5">
                Здоровье
              </span>
            </Link>

            <Link
              href="/infrastructure"
              className="rounded-[20px] bg-[#FDF1E6]/95 border border-[#F5E1CE] p-2.5 pt-3 flex flex-col items-center text-center gap-1.5 shadow-sm active:scale-95 transition-transform"
            >
              <Home className="w-5 h-5 text-[#D9825B]" />
              <span className="text-[10.5px] font-semibold text-[#283D38] leading-tight">
                Детский
                <br />
                сад
              </span>
            </Link>

            <Link
              href="/infrastructure"
              className="rounded-[20px] bg-[#EEF5EE]/95 border border-[#DCEADF] p-2.5 pt-3 flex flex-col items-center text-center gap-1.5 shadow-sm active:scale-95 transition-transform"
            >
              <MapPin className="w-5 h-5 text-[#4A7C64]" />
              <span className="text-[10.5px] font-semibold text-[#283D38] leading-tight">
                Карта
                <br />
                доступной
                <br />
                среды
              </span>
            </Link>
          </div>
        </section>

        {/* 5. Карусель «Главное для вас» с точками и свайпом */}
        <section className="space-y-2.5">
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative rounded-[28px] overflow-hidden border border-[#EDE3D8] shadow-soft bg-[#FFFDF9] min-h-[196px] p-4 flex flex-col justify-between select-none"
          >
            <img
              src={activeCard.imageSrc}
              alt={activeCard.title}
              className="absolute inset-0 w-full h-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF9]/95 via-[#FFFDF9]/82 to-transparent" />

            {/* Верхняя строка */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[#D99B26]" />
                <span className="text-xs font-extrabold text-[#1E3029]">
                  Главное для вас
                </span>
              </div>

              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDEEE9] text-[#C56557] border border-[#F6DDD5]">
                {safeSlideIndex === 0 ? 'Актуально сейчас' : activeCard.badgeText}
              </span>
            </div>

            {/* Текстовая часть слева */}
            <div className="relative z-10 max-w-[64%] space-y-1.5 mt-2">
              <h3 className="text-[15px] font-extrabold text-[#1E3029] leading-snug">
                {activeCard.title}
              </h3>
              <p className="text-[11px] text-[#556862] leading-snug">
                {activeCard.subtitle}
              </p>

              {effectiveProfile.stage === 'pregnant' &&
                activeCard.domain === 'health' &&
                pregnancyInfo && (
                  <p className="text-[10.5px] font-bold text-[#2F6D9E]">
                    Малыш: {pregnancyInfo.weekDetails.baby_size_fruit} • ~{pregnancyInfo.daysLeft} дн.
                  </p>
                )}
            </div>

            {/* Кнопка перехода */}
            <div className="relative z-10 pt-3">
              <Link
                href={activeCard.href}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3A654F] hover:bg-[#2E5240] text-white text-xs font-bold shadow-sm transition-colors"
              >
                <span>{activeCard.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Точки индикатора слайдов + кнопка перенастройки */}
          <div className="flex items-center justify-between px-1">
            <span className="w-20" aria-hidden="true" />
            <div className="flex items-center gap-1.5">
              {carouselCards.map((card, idx) => (
                <button
                  key={card.id}
                  type="button"
                  aria-label={`Слайд ${idx + 1}: ${card.title}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeSlideIndex
                      ? 'w-4 bg-[#3A654F]'
                      : 'w-2 bg-[#D8CFC5] hover:bg-[#BFB3A5]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={resetOnboarding}
              className="w-20 text-right text-[10.5px] font-bold text-[#34785D] hover:underline cursor-pointer"
            >
              Этап • {isPersonalized && onboardingProfile ? onboardingProfile.city.replace(/^г\.\s*/i, '') : 'Настроить'}
            </button>
          </div>
        </section>

        {/* 6. Компактная плашка «Семейный щит» */}
        <Link
          href="/psychology"
          className={`rounded-[24px] px-4 py-3.5 border flex items-center justify-between gap-3 shadow-sm active:scale-[0.99] transition-transform ${
            mood === 'tired'
              ? 'bg-[#E5F2EA] border-[#B8D9C3] ring-1 ring-[#34785D]/25'
              : 'bg-[#EDF4EF]/95 border-[#D8E7DC]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/80 border border-[#D5E6DA] text-[#34785D] flex items-center justify-center shrink-0 relative">
              <Shield className="w-5 h-5" />
              <Heart className="w-2.5 h-2.5 text-[#34785D] absolute" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-extrabold text-[#1E3029] block leading-tight">
                Семейный щит
              </span>
              <span className="text-[11px] text-[#556862] block truncate mt-0.5">
                {mood === 'tired'
                  ? 'Вы не одни — бережная опора 24/7'
                  : 'Поддержка, когда это нужно'}
              </span>
            </div>
          </div>

          <div className="w-8 h-8 rounded-full bg-white/90 border border-[#D8E7DC] text-[#34785D] flex items-center justify-center shrink-0">
            <ChevronRight className="w-4 h-4" />
          </div>
        </Link>

        {/* 7. Деликатная строка сохранения профиля для гостей */}
        {!user && (
          <div className="text-center pt-0.5">
            <Link
              href="/register?from=smart-start"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#34785D] hover:underline"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Создать личный аккаунт, чтобы сохранить настройки →</span>
            </Link>
          </div>
        )}
      </div>

      {/* 8. Нижнее мобильное меню (Bottom Navigation) */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-[#EFE5DB] h-16 flex justify-around items-center z-50 px-2 shadow-lg rounded-t-[24px]">
        <Link href="/" className="flex flex-col items-center justify-center text-[#208253] font-bold">
          <Home className="w-5 h-5 stroke-[2.3]" />
          <span className="text-[10px] mt-1">Главная</span>
        </Link>

        <Link href="/services" className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors">
          <LayoutGrid className="w-5 h-5 stroke-[1.8]" />
          <span className="text-[10px] mt-1 font-medium">Сервисы</span>
        </Link>

        <Link href="/chats" className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] relative transition-colors">
          <div className="relative">
            <MessageSquare className="w-5 h-5 stroke-[1.8]" />
            {unreadMessagesCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] bg-[#E58A7D] text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5">
                {unreadMessagesCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-1 font-medium">Сообщения</span>
        </Link>

        <Link href="/dashboard" className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors">
          <User className="w-5 h-5 stroke-[1.8]" />
          <span className="text-[10px] mt-1 font-medium">Профиль</span>
        </Link>
      </nav>
    </div>
  );

  // =========================================================================
  // 2. ДЕСКТОПНАЯ ВЕРСИЯ (ЛЁГКИЙ БОТАНИЧЕСКИЙ ПОРТАЛ БЕЗ ПЕРЕГРУЗА)
  // =========================================================================
  const desktopModulesMeta: Record<
    FamilyPriority,
    {
      href: string;
      cardClass: string;
      iconBg: string;
      arrowColor: string;
      icon: React.ReactNode;
      title: string;
      desc: string;
    }
  > = {
    benefits: {
      href: '/benefits',
      cardClass: 'bg-[#FCEEE9]/95 border-[#F6DDD5]',
      iconBg: 'bg-[#E58A7D]',
      arrowColor: 'text-[#C56557]',
      icon: <Wallet className="w-5 h-5 text-white" />,
      title: 'Льготы и субсидии',
      desc: 'Калькулятор пособий РБ, чек-листы и документы',
    },
    health: {
      href: pregnancyInfo ? '/health?tab=pregnancy' : '/health',
      cardClass: 'bg-[#EEF5F0]/95 border-[#DCEADF]',
      iconBg: 'bg-[#34785D]',
      arrowColor: 'text-[#34785D]',
      icon: <Stethoscope className="w-5 h-5 text-white" />,
      title: 'Здоровое поколение',
      desc: 'Календарь беременности, прививки и врачи',
    },
    infrastructure: {
      href: '/infrastructure',
      cardClass: 'bg-[#FDF1E6]/95 border-[#F5E1CE]',
      iconBg: 'bg-[#D9825B]',
      arrowColor: 'text-[#C86E47]',
      icon: <MapPin className="w-5 h-5 text-white" />,
      title: 'Социальный гид',
      desc: 'Ясли, детсады, кружки и карта доступной среды',
    },
    psychology: {
      href: '/psychology',
      cardClass: 'bg-[#EBF4EE]/95 border-[#DCECE1]',
      iconBg: 'bg-[#3A654F]',
      arrowColor: 'text-[#34785D]',
      icon: <Heart className="w-5 h-5 text-white" />,
      title: 'Семейный щит',
      desc: 'Психологическая опора, медиация и SOS 24/7',
    },
  };

  return (
    <div className="bg-[#FDF9F2] min-h-screen text-[#283D38] font-sans antialiased selection:bg-[#34785D] selection:text-white">
      {/* ДЕСКТОПНЫЙ ПОРТАЛ */}
      <div
        style={{ backgroundImage: "url('/images/home/bg-desktop.jpg')" }}
        className="hidden md:block bg-[#FDF9F2] bg-cover bg-top bg-fixed min-h-screen"
      >
        <Header mode="desktop" />

        <div className="max-w-7xl mx-auto px-6 py-4 space-y-6">
          {/* 1. Полоска «Утренний виджет дня» */}
          <section className="bg-white/90 backdrop-blur-sm rounded-3xl border border-[#EDE3D8] px-6 py-3.5 shadow-soft flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                  isEveningOrNight
                    ? 'bg-[#EEF2F9] text-[#4E699A]'
                    : 'bg-[#FFF3D1] text-[#D99B26]'
                }`}
              >
                {isEveningOrNight ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <span className="text-sm font-extrabold text-[#1E3029] block">
                  {dayTitle}
                </span>
                <span className="text-xs text-[#556862] flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[#34785D] shrink-0" />
                  <span>Микро-подсказка: {dailyTip}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Настроение */}
              <div className="flex items-center gap-1.5 bg-[#FAF5EE] px-3 py-1.5 rounded-full border border-[#EDE3D8] text-xs">
                <Smile className="w-4 h-4 text-[#34785D]" />
                <span className="font-semibold text-[#556862]">Как вы сегодня?</span>
                {(['good', 'great', 'tired'] as MoodOption[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleCycleMood(m)}
                    className={`px-2.5 py-0.5 rounded-full border font-bold text-[11px] transition-all cursor-pointer ${
                      mood === m
                        ? MOOD_META[m].pillClass
                        : 'bg-white/70 text-[#6B7C77] border-transparent hover:border-[#DFCFC0]'
                    }`}
                  >
                    {MOOD_META[m].label}
                  </button>
                ))}
              </div>

              {/* Баланс сердечек */}
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FDEBE7] hover:bg-[#FADCD5] text-[#C56557] text-xs font-extrabold transition-colors"
              >
                <Heart className="w-3.5 h-3.5 text-[#D97268]" />
                <span>{heartsBalance} Сердечек</span>
              </Link>

              {/* Умный старт */}
              <button
                type="button"
                onClick={resetOnboarding}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EAF4ED] hover:bg-[#DCEEE2] text-[#245B49] text-xs font-bold border border-[#D5E8D8] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#34785D]" />
                <span>
                  {isPersonalized && onboardingProfile
                    ? `${getStageLabel(onboardingProfile.stage)} • ${onboardingProfile.city}`
                    : 'Умный старт'}
                </span>
              </button>
            </div>
          </section>

          {/* 2. Воздушный Hero-баннер */}
          <section className="relative bg-[#FAF3EB] rounded-[36px] border border-[#EDE3D8] shadow-soft overflow-hidden grid grid-cols-12 min-h-[380px]">
            <div className="col-span-6 p-10 lg:p-12 flex flex-col justify-center space-y-5 relative z-10">
              <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-white/90 border border-[#EDE3D8] text-xs font-bold text-[#34785D]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Экосистема поддержки семьи в Беларуси</span>
              </div>

              <h1 className="text-4xl lg:text-[46px] font-black text-[#1E3029] tracking-tight leading-[1.12]">
                Добрый день{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}! ♡
              </h1>

              <p className="text-base text-[#52635D] leading-relaxed max-w-md">
                Вместе для счастливого детства: пособия, календарь недель, кружки рядом и бережная психологическая опора.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#4A7C64] hover:bg-[#34785D] text-white font-bold text-sm shadow-sm transition-colors"
                >
                  <span>Перейти к сервисам</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/benefits"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/90 hover:bg-white border border-[#E5D7C7] text-[#283D38] font-bold text-sm transition-colors"
                >
                  <span>Рассчитать выплаты</span>
                </Link>
                {!user && (
                  <Link
                    href="/register?from=smart-start"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#34785D] hover:underline px-2 py-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Создать аккаунт</span>
                  </Link>
                )}
              </div>
            </div>

            <div className="col-span-6 relative min-h-[380px]">
              <img
                src="/images/home/hero-mom-baby.jpg"
                alt="Счастливая мама с малышом"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#FAF3EB] to-transparent" />
              <div className="absolute top-6 right-7 text-right select-none pointer-events-none">
                <span className="font-handwritten text-2xl text-[#8E5B4B] font-bold block leading-tight">
                  Счастливые семьи — сильная Беларусь ♡
                </span>
              </div>
            </div>
          </section>

          {/* 3. Блок «Главное для вас» (1 крупный слайд + 4 переключателя) */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Star className="w-5 h-5 text-[#D99B26]" />
                <h2 className="text-xl lg:text-2xl font-extrabold text-[#1E3029]">
                  Главное для вас
                </h2>
                <span className="text-xs font-semibold text-[#6B7C77]">
                  • {getStageLabel(effectiveProfile.stage)}
                  {pregnancyInfo ? ` (${pregnancyInfo.currentWeek}-я нед.)` : ''}
                  {' • '}
                  {effectiveProfile.city}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={resetOnboarding}
                  className="text-xs font-bold text-[#34785D] hover:underline cursor-pointer"
                >
                  Изменить этап →
                </button>
                <Link
                  href="/services"
                  className="text-xs font-bold text-[#283D38] bg-white/90 px-3.5 py-1.5 rounded-full border border-[#EDE3D8] hover:bg-white transition-colors"
                >
                  Все сервисы →
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-5 items-stretch">
              {/* Активная карточка с иллюстрацией */}
              <div className="col-span-12 lg:col-span-7 relative rounded-[32px] overflow-hidden border border-[#EDE3D8] shadow-soft bg-[#FFFDF9] min-h-[260px] p-8 flex flex-col justify-between">
                <img
                  src={activeCard.imageSrc}
                  alt={activeCard.title}
                  className="absolute inset-0 w-full h-full object-cover object-right"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF9]/95 via-[#FFFDF9]/82 to-transparent" />

                <div className="relative z-10 flex items-center justify-between gap-2 max-w-[65%]">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FDEEE9] text-[#C56557] border border-[#F6DDD5]">
                    {safeSlideIndex === 0 ? 'Актуально сейчас' : activeCard.badgeText}
                  </span>
                </div>

                <div className="relative z-10 max-w-[62%] space-y-2 my-3">
                  <h3 className="text-2xl font-extrabold text-[#1E3029] leading-snug">
                    {activeCard.title}
                  </h3>
                  <p className="text-sm text-[#556862] leading-relaxed">
                    {activeCard.subtitle}
                  </p>

                  {effectiveProfile.stage === 'pregnant' &&
                    activeCard.domain === 'health' &&
                    pregnancyInfo && (
                      <div className="bg-white/90 rounded-2xl p-3 border border-[#DAE8F6] space-y-1.5 max-w-sm">
                        <div className="flex items-center justify-between text-xs font-bold text-[#1E3029]">
                          <span>Размер: {pregnancyInfo.weekDetails.baby_size_fruit}</span>
                          <span className="text-[#2F6D9E]">~{pregnancyInfo.daysLeft} дн. до родов</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#EBF3FB] overflow-hidden">
                          <div
                            className="h-full bg-[#2F6D9E] rounded-full"
                            style={{ width: `${pregnancyInfo.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    )}
                </div>

                <div className="relative z-10">
                  <Link
                    href={activeCard.href}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3A654F] hover:bg-[#2E5240] text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    <span>{activeCard.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Переключатель 4 персонализированных карточек */}
              <div className="col-span-12 lg:col-span-5 grid grid-cols-1 gap-2.5">
                {carouselCards.map((card, idx) => {
                  const isActive = idx === safeSlideIndex;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        isActive
                          ? 'bg-white border-[#34785D] ring-2 ring-[#34785D]/20 shadow-sm'
                          : 'bg-white/80 border-[#EDE3D8] hover:bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-[#34785D] uppercase tracking-wider block">
                          {idx === 0 ? '★ Ваш фокус' : card.badgeText}
                        </span>
                        <span className="text-sm font-bold text-[#1E3029] block truncate mt-0.5">
                          {card.title}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#556862] shrink-0">
                        {card.highlightValue}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4. 4 пастельные плитки модулей (все 4 остаются) */}
          <section className="grid grid-cols-4 gap-4">
            {orderedModuleIds.map((modId, idx) => {
              const mod = desktopModulesMeta[modId];
              const isTop = isPersonalized && idx === 0;
              return (
                <Link
                  key={modId}
                  href={mod.href}
                  className={`p-5 rounded-[26px] border shadow-sm hover:shadow-card transition-all flex flex-col justify-between gap-4 group ${mod.cardClass} ${
                    isTop ? 'ring-2 ring-[#34785D]/35' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm ${mod.iconBg}`}>
                        {mod.icon}
                      </div>
                      {isTop && (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#34785D] border border-[#D5E8D8]">
                          Приоритет
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#1E3029]">{mod.title}</h3>
                      <p className="text-xs text-[#556862] mt-1 leading-relaxed">
                        {mod.desc}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-bold group-hover:translate-x-1 transition-transform inline-block ${mod.arrowColor}`}>
                    Открыть →
                  </span>
                </Link>
              );
            })}
          </section>

          {/* 5. Компактная полоска «Семейный щит» */}
          <Link
            href="/psychology"
            className={`rounded-[28px] px-7 py-5 border flex items-center justify-between gap-4 shadow-soft transition-all hover:shadow-card ${
              mood === 'tired'
                ? 'bg-[#E5F2EA] border-[#B8D9C3] ring-1 ring-[#34785D]/25'
                : 'bg-[#EDF4EF]/95 border-[#D8E7DC]'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#D5E6DA] text-[#34785D] flex items-center justify-center shrink-0 relative">
                <Shield className="w-6 h-6" />
                <Heart className="w-3 h-3 text-[#34785D] absolute" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#1E3029]">
                  Семейный щит
                </h3>
                <p className="text-xs text-[#556862] mt-0.5">
                  {mood === 'tired'
                    ? 'Вы не одни — круглосуточный анонимный чат, тренажёр гармонии и бережные специалисты РБ'
                    : 'Поддержка, когда это нужно: SOS-линии 24/7, семейные психологи и медиаторы РБ'}
                </p>
              </div>
            </div>
            <span className="px-4 py-2 rounded-full bg-white border border-[#D8E7DC] text-xs font-bold text-[#34785D] shrink-0">
              Получить поддержку →
            </span>
          </Link>

          {/* 6. Экспресс-калькулятор детских пособий РБ */}
          <section className="bg-white/95 rounded-[32px] border border-[#EDE3D8] shadow-soft p-7 lg:p-8 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#F5ECE1] pb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF0EC] text-[#C56557] text-xs font-bold mb-2">
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Закон РБ № 7-З • 2026/2027</span>
                </div>
                <h2 className="text-2xl font-extrabold text-[#1E3029]">
                  Экспресс-калькулятор детских пособий РБ
                </h2>
              </div>

              <div className="flex items-center gap-1.5 bg-[#F5ECE1] p-1.5 rounded-2xl self-start md:self-center shrink-0">
                {[
                  { count: 1, label: '1 ребёнок' },
                  { count: 2, label: '2 ребёнка' },
                  { count: 3, label: '3+ (Многодетная)' },
                ].map((item) => (
                  <button
                    key={item.count}
                    type="button"
                    onClick={() => setCalcChildrenCount(item.count as 1 | 2 | 3)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      calcChildrenCount === item.count
                        ? 'bg-[#34785D] text-white shadow-sm'
                        : 'text-[#556862] hover:text-[#1E3029]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-3xl bg-[#FDF9F6] border border-[#F3E7DC] space-y-2.5">
                <span className="text-xs font-bold text-[#6B7C77] uppercase tracking-wider block">
                  Единовременно при рождении
                </span>
                <div className="text-2xl lg:text-3xl font-black text-[#283D38]">
                  {currentBenefit.lumpSumTotal}
                </div>
                <div className="text-xs text-[#556862] space-y-1 pt-1 border-t border-[#EFE5DB]">
                  <div className="flex justify-between">
                    <span>При рождении:</span>
                    <span className="font-semibold text-[#283D38]">{currentBenefit.lumpSumBirth}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Учёт до 12 недель:</span>
                    <span className="font-semibold text-[#283D38]">{currentBenefit.prenatalCheckup}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-[#F0F8F4] border border-[#D7EBDC] space-y-2.5">
                <span className="text-xs font-bold text-[#34785D] uppercase tracking-wider block">
                  Ежемесячно до 3 лет
                </span>
                <div className="text-2xl lg:text-3xl font-black text-[#34785D]">
                  {currentBenefit.monthlyAllowance}
                </div>
                <div className="text-xs text-[#556862] pt-1 border-t border-[#D7EBDC]">
                  {calcChildrenCount === 1
                    ? '35% СЗП (1 057,70 BYN)'
                    : calcChildrenCount === 2
                    ? '40% СЗП (1 208,80 BYN)'
                    : '40% СЗП + 50% БПМ на старшего'}
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-[#FFF5F2] border border-[#F9DFD8] space-y-2.5">
                <span className="text-xs font-bold text-[#C56557] uppercase tracking-wider block">
                  {calcChildrenCount === 3 ? 'Семейный капитал' : 'Поддержка за 3 года'}
                </span>
                <div className="text-2xl lg:text-3xl font-black text-[#8E5B4B]">
                  {calcChildrenCount === 3 ? currentBenefit.familyCapital : currentBenefit.totalThreeYears}
                </div>
                <div className="text-xs text-[#283D38] font-medium pt-1 border-t border-[#F9DFD8]">
                  {currentBenefit.specialBonus}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAF4ED] p-4 rounded-2xl border border-[#EDE0D2]">
              <div className="flex items-center gap-2 text-xs text-[#6B7C77]">
                <ShieldCheck className="w-4 h-4 text-[#34785D] shrink-0" />
                <span>
                  Правовая основа: <strong className="text-[#283D38]">{currentBenefit.legalBasis}</strong>
                </span>
              </div>
              <Link
                href="/benefits"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#34785D] hover:underline shrink-0"
              >
                <span>Полный Навигатор пособий и чек-лист</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

          {/* Подвал */}
          <footer className="pt-6 pb-10 border-t border-[#E9DACB] text-xs text-[#6B7C77] flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src="/images/rodnya-logo.png" alt="Родныя" className="w-8 h-8 object-contain" />
              <span className="font-bold text-[#283D38] text-base">Родныя</span>
              <span className="text-[#A49484]">|</span>
              <span>Единая экосистема поддержки семьи в Республике Беларусь</span>
            </div>

            <div className="flex items-center gap-6">
              <Link href="/about" className="hover:text-[#283D38] transition-colors">О проекте</Link>
              <Link href="/benefits" className="hover:text-[#283D38] transition-colors">Льготы</Link>
              <Link href="/health" className="hover:text-[#283D38] transition-colors">Здоровье</Link>
              <Link href="/psychology" className="hover:text-[#283D38] transition-colors">Семейный щит</Link>
            </div>
          </footer>
        </div>
      </div>

      {/* МОБИЛЬНЫЙ ВИД */}
      <div className="block md:hidden">{renderMobileInterface()}</div>
    </div>
  );
}
