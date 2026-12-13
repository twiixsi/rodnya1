'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Baby,
  Heart,
  Wallet,
  Stethoscope,
  MapPin,
  CheckCircle2,
  Calendar,
  UserPlus,
  ShieldCheck,
  Minus,
  Plus,
  Users,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';
import {
  FamilyPriority,
  FamilyStage,
  OnboardingProfile,
  PregnancyInputMode,
} from '@/types';
import {
  STAGE_OPTIONS,
  PRIORITY_OPTIONS,
  CITY_OPTIONS,
  lmpDateFromWeek,
  previewPregnancyByInput,
  regionToDefaultCity,
  getStageLabel,
  getPriorityLabel,
  getPersonalizedCards,
  formatLocalISODate,
} from '@/lib/constants/onboarding';
import { calculatePregnancyStatus } from '@/lib/calculations/pregnancy';

const STAGE_ICONS: Record<FamilyStage, React.ReactNode> = {
  planning: <Heart className="w-5 h-5" />,
  pregnant: <Baby className="w-5 h-5" />,
  child_under_3: <Users className="w-5 h-5" />,
  older_children: <GraduationCap className="w-5 h-5" />,
};

const PRIORITY_ICONS: Record<FamilyPriority, React.ReactNode> = {
  benefits: <Wallet className="w-5 h-5" />,
  health: <Stethoscope className="w-5 h-5" />,
  psychology: <Heart className="w-5 h-5" />,
  infrastructure: <MapPin className="w-5 h-5" />,
};

export function SmartStartModal() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    user,
    isDemoUser,
    onboardingProfile,
    isOnboardingOpen,
    setIsOnboardingOpen,
    saveOnboardingProfile,
    skipOnboarding,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedStage, setSelectedStage] = useState<FamilyStage | null>(null);
  const [pregnancyMode, setPregnancyMode] = useState<PregnancyInputMode>('week');
  const [pregnancyWeek, setPregnancyWeek] = useState<number>(21);
  const [pregnancyLmpDate, setPregnancyLmpDate] = useState<string>(() =>
    lmpDateFromWeek(21)
  );
  const [selectedPriority, setSelectedPriority] =
    useState<FamilyPriority>('benefits');
  const [selectedCity, setSelectedCity] = useState<string>('г. Гомель');
  const [customCity, setCustomCity] = useState<string>('');
  const [useSelmash, setUseSelmash] = useState<boolean>(true);

  useEffect(() => {
    if (!isOnboardingOpen) return;

    setStep(1);
    if (onboardingProfile) {
      setSelectedStage(onboardingProfile.stage);
      const mode = onboardingProfile.pregnancyInputMode || 'week';
      const week = onboardingProfile.pregnancyWeek || 21;
      const lmp =
        onboardingProfile.pregnancyLmpDate || lmpDateFromWeek(week);
      setPregnancyMode(mode);
      setPregnancyWeek(week);
      setPregnancyLmpDate(lmp);
      setSelectedPriority(onboardingProfile.priority);

      const matchedCity = CITY_OPTIONS.find(
        (c) => c.city.toLowerCase() === onboardingProfile.city.toLowerCase()
      );
      if (matchedCity) {
        setSelectedCity(matchedCity.city);
        setCustomCity('');
        setUseSelmash(
          matchedCity.city === 'г. Гомель'
            ? Boolean(onboardingProfile.district)
            : false
        );
      } else {
        setSelectedCity('');
        setCustomCity(onboardingProfile.city);
        setUseSelmash(false);
      }
    } else {
      setSelectedStage(null);
      setPregnancyMode('week');
      setPregnancyWeek(21);
      setPregnancyLmpDate(lmpDateFromWeek(21));
      setSelectedPriority('benefits');

      const def = regionToDefaultCity(user?.region);
      const isListed = CITY_OPTIONS.some((c) => c.city === def.city);
      if (isListed) {
        setSelectedCity(def.city);
        setCustomCity('');
        setUseSelmash(def.city === 'г. Гомель');
      } else {
        setSelectedCity('');
        setCustomCity(def.city);
        setUseSelmash(false);
      }
    }
  }, [isOnboardingOpen, onboardingProfile, user?.region]);

  const pregPreview = previewPregnancyByInput(
    pregnancyMode,
    pregnancyWeek,
    pregnancyLmpDate
  );

  const effectiveStage: FamilyStage = selectedStage || 'child_under_3';
  const effectiveCity = customCity.trim() || selectedCity || 'г. Гомель';
  const effectiveDistrict =
    effectiveCity === 'г. Гомель' && useSelmash ? 'район Сельмаш' : undefined;

  const handleWeekChange = (nextWeek: number) => {
    const clamped = Math.min(40, Math.max(1, nextWeek));
    setPregnancyWeek(clamped);
    setPregnancyLmpDate(lmpDateFromWeek(clamped));
  };

  const handleLmpDateChange = (nextDate: string) => {
    setPregnancyLmpDate(nextDate);
    if (/^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
      const status = calculatePregnancyStatus(nextDate);
      setPregnancyWeek(Math.min(40, Math.max(1, status.currentWeek)));
    }
  };

  const buildPayload = (): Omit<OnboardingProfile, 'completedAt'> => ({
    stage: effectiveStage,
    priority: selectedPriority,
    city: effectiveCity,
    district: effectiveDistrict,
    ...(effectiveStage === 'pregnant'
      ? {
          pregnancyInputMode: pregnancyMode,
          pregnancyWeek: Math.min(40, Math.max(1, pregPreview.currentWeek)),
          pregnancyLmpDate: pregPreview.lmpDate,
        }
      : {}),
  });

  const handleClose = () => {
    if (onboardingProfile) {
      setIsOnboardingOpen(false);
    } else {
      skipOnboarding();
    }
  };

  const handleFinishToHome = () => {
    saveOnboardingProfile(buildPayload());
    if (pathname !== '/') {
      router.push('/');
    }
  };

  const handleFinishToRegister = () => {
    saveOnboardingProfile(buildPayload());
    router.push('/register?from=smart-start');
  };

  const previewProfile: OnboardingProfile = {
    ...buildPayload(),
    completedAt: new Date().toISOString(),
  };
  const previewCards = getPersonalizedCards(previewProfile).slice(0, 3);

  const maxDateToday = formatLocalISODate(new Date());
  const progressPercent = step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <AnimatePresence>
      {isOnboardingOpen && (
      <div
        className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl bg-[#FFFDF9] border border-[#F0E4D7] rounded-t-[32px] sm:rounded-[32px] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden text-[#283D38]"
        >
          {/* Мобильный хвостик для Bottom Sheet */}
          <div className="w-10 h-1 bg-[#D6C7B8] rounded-full mx-auto mt-2.5 sm:hidden shrink-0" />

          {/* Шапка мастера */}
          <div className="px-5 sm:px-7 py-4 border-b border-[#F0E4D7] bg-gradient-to-r from-[#FFFDF9] via-[#FDF6EE] to-[#EAF4ED]/40 shrink-0 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white border border-[#F0E4D7] p-1 flex items-center justify-center shrink-0 shadow-sm">
                  <img
                    src="/images/rodnya-logo.png"
                    alt="Родныя"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-extrabold text-[#1E3029] leading-tight">
                      Умный старт «Родныя»
                    </h2>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDF0EC] text-[#C56557]">
                      {step < 4 ? `Шаг ${step} из 3` : 'Готово'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7C77] mt-0.5 truncate">
                    Подстроим главный экран под вашу семью за 15 секунд
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!onboardingProfile && (
                  <button
                    type="button"
                    onClick={skipOnboarding}
                    className="text-xs font-semibold text-[#6B7C77] hover:text-[#283D38] px-2.5 py-1.5 rounded-xl hover:bg-[#F5ECE1] transition-colors cursor-pointer"
                  >
                    Пропустить
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-8 h-8 rounded-full bg-[#F5ECE1] hover:bg-[#EADDCF] text-[#283D38] flex items-center justify-center transition-colors cursor-pointer"
                  title="Закрыть"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Прогресс-бар */}
            <div className="w-full h-1.5 rounded-full bg-[#EFE5DB] overflow-hidden">
              <div
                className="h-full bg-[#34785D] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Прокручиваемое тело шагов */}
          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
            {/* =============================================================== */}
            {/* ШАГ 1: ЭТАП СЕМЬИ + СРОК БЕРЕМЕННОСТИ                          */}
            {/* =============================================================== */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#1E3029]">
                    1. На каком вы этапе сейчас?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6B7C77] mt-1">
                    Остальные разделы не исчезнут — они останутся доступными в каталоге «Сервисы».
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STAGE_OPTIONS.map((opt) => {
                    const isActive = selectedStage === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedStage(opt.id)}
                        className={`text-left p-4 rounded-3xl border-2 transition-all flex items-start gap-3.5 cursor-pointer ${
                          opt.bgClass
                        } ${
                          isActive
                            ? 'border-[#34785D] ring-2 ring-[#34785D]/20 shadow-sm'
                            : `${opt.borderClass} hover:border-[#C4B2A0]`
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${opt.badgeClass}`}
                        >
                          {STAGE_ICONS[opt.id]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-sm text-[#1E3029]">
                              {opt.title}
                            </span>
                            {isActive && (
                              <CheckCircle2 className="w-4 h-4 text-[#34785D] shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-[#556862] mt-1 leading-relaxed">
                            {opt.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Раскрывающийся блок срока беременности */}
                {selectedStage === 'pregnant' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 sm:p-5 rounded-3xl bg-[#F4F9FD] border border-[#DAE8F6] space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-extrabold text-[#1E3029] block">
                          Уточните срок беременности
                        </span>
                        <span className="text-xs text-[#556862] block">
                          Сразу настроим календарь недель и скрининги Минздрава РБ
                        </span>
                      </div>

                      <div className="inline-flex p-1 rounded-xl bg-white border border-[#DAE8F6] text-xs font-bold self-start">
                        <button
                          type="button"
                          onClick={() => setPregnancyMode('week')}
                          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            pregnancyMode === 'week'
                              ? 'bg-[#2F6D9E] text-white'
                              : 'text-[#556862] hover:text-[#1E3029]'
                          }`}
                        >
                          Знаю неделю
                        </button>
                        <button
                          type="button"
                          onClick={() => setPregnancyMode('lmp_date')}
                          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            pregnancyMode === 'lmp_date'
                              ? 'bg-[#2F6D9E] text-white'
                              : 'text-[#556862] hover:text-[#1E3029]'
                          }`}
                        >
                          По дате начала
                        </button>
                      </div>
                    </div>

                    {pregnancyMode === 'week' ? (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-bold text-[#283D38]">
                            Текущая неделя беременности:
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleWeekChange(pregnancyWeek - 1)}
                              className="w-7 h-7 rounded-full bg-white border border-[#DAE8F6] flex items-center justify-center text-[#2F6D9E] hover:bg-[#EBF3FB] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-sm font-black text-[#2F6D9E] min-w-[68px] text-center">
                              {pregnancyWeek} нед.
                            </span>
                            <button
                              type="button"
                              onClick={() => handleWeekChange(pregnancyWeek + 1)}
                              className="w-7 h-7 rounded-full bg-white border border-[#DAE8F6] flex items-center justify-center text-[#2F6D9E] hover:bg-[#EBF3FB] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <input
                          type="range"
                          min={1}
                          max={40}
                          value={pregnancyWeek}
                          onChange={(e) =>
                            handleWeekChange(Number(e.target.value))
                          }
                          className="w-full accent-[#2F6D9E] cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] font-medium text-[#6B7C77]">
                          <span>1 нед.</span>
                          <span>14 нед. (2 трим.)</span>
                          <span>28 нед. (3 трим.)</span>
                          <span>40 нед.</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white p-3 rounded-2xl border border-[#DAE8F6]">
                        <label
                          htmlFor="smart-start-lmp"
                          className="text-xs font-bold text-[#283D38] flex items-center gap-2"
                        >
                          <Calendar className="w-4 h-4 text-[#2F6D9E]" />
                          <span>Первый день последнего цикла:</span>
                        </label>
                        <input
                          id="smart-start-lmp"
                          type="date"
                          max={maxDateToday}
                          value={pregnancyLmpDate}
                          onChange={(e) => handleLmpDateChange(e.target.value)}
                          className="px-3 py-1.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-xs font-bold text-[#1E3029] focus:outline-none focus:border-[#2F6D9E]"
                        />
                      </div>
                    )}

                    {/* Мгновенное превью срока */}
                    <div className="bg-white rounded-2xl p-3.5 border border-[#DAE8F6] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-extrabold text-[#1E3029]">
                          {pregPreview.currentWeek}-я неделя •{' '}
                          {pregPreview.trimester} триместр
                        </span>
                        <span className="block text-[#556862] mt-0.5">
                          Малыш размером с «{pregPreview.weekDetails.baby_size_fruit}»
                        </span>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#EBF3FB] text-[#2F6D9E] font-bold">
                        До родов ~{pregPreview.daysLeft} дн.
                      </span>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {/* =============================================================== */}
            {/* ШАГ 2: ЧТО СЕЙЧАС ВАЖНЕЕ ВСЕГО                                  */}
            {/* =============================================================== */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#1E3029]">
                    2. Что для вас сейчас важнее всего?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6B7C77] mt-1">
                    Поставим этот модуль на самое видное место главного экрана.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PRIORITY_OPTIONS.map((opt) => {
                    const isActive = selectedPriority === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedPriority(opt.id)}
                        className={`text-left p-4 rounded-3xl border-2 transition-all flex items-start gap-3.5 cursor-pointer ${
                          opt.bgClass
                        } ${
                          isActive
                            ? 'border-[#34785D] ring-2 ring-[#34785D]/20 shadow-sm'
                            : `${opt.borderClass} hover:border-[#C4B2A0]`
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-2xl text-white flex items-center justify-center shrink-0 ${opt.accentBgClass}`}
                        >
                          {PRIORITY_ICONS[opt.id]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-sm text-[#1E3029]">
                              {opt.title}
                            </span>
                            {isActive && (
                              <CheckCircle2 className="w-4 h-4 text-[#34785D] shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-[#556862] mt-1 leading-relaxed">
                            {opt.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* ШАГ 3: ВАШ ГОРОД                                                */}
            {/* =============================================================== */}
            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#1E3029]">
                    3. Ваш город в Беларуси
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6B7C77] mt-1">
                    Нужен для карты садиков, кружков, служб «Одно окно» и врачей рядом.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {CITY_OPTIONS.map((item) => {
                    const isActive =
                      !customCity.trim() && selectedCity === item.city;
                    return (
                      <button
                        key={item.city}
                        type="button"
                        onClick={() => {
                          setSelectedCity(item.city);
                          setCustomCity('');
                          setUseSelmash(item.city === 'г. Гомель');
                        }}
                        className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#EAF4ED] border-[#34785D] shadow-sm'
                            : 'bg-[#FFFDF9] border-[#E9DACB] hover:border-[#C4B2A0]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-sm text-[#1E3029]">
                            {item.shortName}
                          </span>
                          {isActive && (
                            <CheckCircle2 className="w-4 h-4 text-[#34785D] shrink-0" />
                          )}
                        </div>
                        {item.badge ? (
                          <span className="inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FDF0EC] text-[#C56557]">
                            {item.badge}
                          </span>
                        ) : (
                          <span className="block mt-1 text-[11px] text-[#6B7C77]">
                            {item.region}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {!customCity.trim() && selectedCity === 'г. Гомель' && (
                  <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F3EDF9] border border-[#E6DCF2] cursor-pointer">
                    <div className="text-xs">
                      <span className="font-bold text-[#1E3029] block">
                        Пилотная карта: микрорайон Сельмаш
                      </span>
                      <span className="text-[#556862]">
                        Показывать садики, кружки, пандусы и скидки за «Сердечки» в Сельмаше
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={useSelmash}
                      onChange={(e) => setUseSelmash(e.target.checked)}
                      className="w-4 h-4 accent-[#34785D] rounded cursor-pointer shrink-0"
                    />
                  </label>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="smart-start-custom-city"
                    className="text-xs font-bold text-[#283D38] block"
                  >
                    Или введите другой город / районный центр:
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#8C9C96] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="smart-start-custom-city"
                      type="text"
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      placeholder="Например: Мозырь, Бобруйск, Жлобин, Лида..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] text-xs font-medium text-[#283D38] focus:outline-none focus:border-[#34785D]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* ШАГ 4: СВОДКА + МЯГКОЕ ПРЕДЛОЖЕНИЕ АККАУНТА                    */}
            {/* =============================================================== */}
            {step === 4 && (
              <div className="space-y-4">
                <div className="p-4 rounded-3xl bg-[#EAF4ED] border border-[#D5E8D8] space-y-3">
                  <div className="flex items-center gap-2 text-[#245B49] font-extrabold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-[#34785D]" />
                    <span>Мы настроили главный экран под вашу семью</span>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="px-3 py-1 rounded-full bg-white text-[#1E3029] font-bold border border-[#D5E8D8]">
                      {getStageLabel(effectiveStage)}
                      {effectiveStage === 'pregnant' &&
                        ` • ${pregPreview.currentWeek} нед.`}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white text-[#C56557] font-bold border border-[#F6DDD5]">
                      Фокус: {getPriorityLabel(selectedPriority)}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white text-[#2F6D9E] font-bold border border-[#DAE8F6]">
                      {effectiveCity}
                      {effectiveDistrict ? ` (${effectiveDistrict})` : ''}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#6B7C77] uppercase tracking-wider block">
                    Что вынесли для вас наверх главной:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {previewCards.map((card, idx) => (
                      <div
                        key={card.id}
                        className={`p-3 rounded-2xl border ${card.bgClass} ${card.borderClass}`}
                      >
                        <span className="text-[10px] font-bold text-[#6B7C77] block">
                          {idx === 0 ? '★ Ваш приоритет' : card.badgeText}
                        </span>
                        <span className="text-xs font-extrabold text-[#1E3029] block mt-0.5 leading-snug">
                          {card.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Личный аккаунт: показываем приглашение гостям или подтверждение вошедшим */}
                {!user || isDemoUser ? (
                  <div className="p-4 rounded-3xl bg-[#FFF7F3] border border-[#F6DDD5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E3029]">
                        <UserPlus className="w-4 h-4 text-[#E58A7D]" />
                        <span>Хотите сохранить календарь и подключить папу?</span>
                      </div>
                      <p className="text-[11px] text-[#556862] leading-relaxed">
                        Создайте личный аккаунт — выбранный город, этап и срок беременности перенесутся автоматически.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleFinishToRegister}
                      className="px-4 py-2.5 rounded-2xl bg-white border border-[#E58A7D] text-[#C56557] hover:bg-[#FCEEE9] font-bold text-xs shrink-0 transition-colors cursor-pointer"
                    >
                      Создать личный аккаунт
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-[#F8F1E8] border border-[#E9DACB] flex items-center gap-2.5 text-xs text-[#283D38]">
                    <ShieldCheck className="w-4 h-4 text-[#34785D] shrink-0" />
                    <span>
                      Настройки автоматически сохранятся в профиле{' '}
                      <strong>{user.full_name}</strong>.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Нижняя панель навигации по шагам */}
          <div className="px-5 sm:px-7 py-4 border-t border-[#F0E4D7] bg-[#FFFDF9] flex items-center justify-between gap-3 shrink-0">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : 1))}
                className="px-4 py-2.5 rounded-2xl bg-[#F5ECE1] hover:bg-[#EADDCF] text-[#283D38] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Назад</span>
              </button>
            ) : (
              <div className="text-[11px] text-[#8C9C96] hidden sm:block">
                Можно изменить в любой момент
              </div>
            )}

            {step === 1 && (
              <button
                type="button"
                disabled={!selectedStage}
                onClick={() => setStep(2)}
                className="ml-auto px-6 py-3 rounded-2xl bg-[#34785D] hover:bg-[#245B49] disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <span>Далее</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(3)}
                className="ml-auto px-6 py-3 rounded-2xl bg-[#34785D] hover:bg-[#245B49] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <span>Далее</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={() => setStep(4)}
                className="ml-auto px-6 py-3 rounded-2xl bg-[#34785D] hover:bg-[#245B49] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <span>Подобрать мой экран</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 4 && (
              <button
                type="button"
                onClick={handleFinishToHome}
                className="ml-auto px-6 py-3 rounded-2xl bg-[#34785D] hover:bg-[#245B49] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <span>Открыть мою главную</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
}
