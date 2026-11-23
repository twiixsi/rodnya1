'use client';

import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  User, 
  Mail, 
  Lock, 
  MapPin, 
  Baby, 
  CheckCircle2, 
  ArrowRight, 
  Heart,
  ShieldCheck,
  ChevronDown,
  Loader2
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

const BELARUS_REGIONS = [
  'г. Минск',
  'Минская область',
  'Брестская область',
  'Витебская область',
  'Гомельская область',
  'Гродненская область',
  'Могилёвская область'
];

const FAMILY_STATUSES = [
  { id: 'expecting', label: '🤰 Ожидаем малыша (беременность)' },
  { id: 'one_child', label: '👶 Воспитываем 1 ребёнка' },
  { id: 'two_children', label: '👦👧 Воспитываем 2 детей' },
  { id: 'large_family', label: '👨‍👩‍👧‍👦 Многодетная семья (3+ детей)' },
];

export function WelcomeAuthModal() {
  const { 
    isWelcomeAuthModalOpen, 
    setIsWelcomeAuthModalOpen, 
    startCleanAccount, 
    loadDemoData 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'register' | 'login'>('register');
  const [fullName, setFullName] = useState('');
  const [region, setRegion] = useState('г. Минск');
  const [familyStatus, setFamilyStatus] = useState('two_children');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');

  if (!isWelcomeAuthModalOpen) return null;

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Имитация реалистичной плавной загрузки и привязки региональных баз
    setLoadingStep('Создание защищенного профиля семьи...');
    await new Promise(r => setTimeout(r, 600));

    setLoadingStep(`Подключение региональных льгот и нормативов (${region})...`);
    await new Promise(r => setTimeout(r, 700));

    setLoadingStep('Синхронизация с экосистемой «Родныя»...');
    await new Promise(r => setTimeout(r, 500));

    const finalName = fullName.trim() || 'Пользователь';
    const finalEmail = emailOrPhone.trim().includes('@') ? emailOrPhone.trim() : `${finalName.toLowerCase().replace(/\s+/g, '.')}@rodnya.by`;

    startCleanAccount(finalName, finalEmail, region);
    setIsLoading(false);
    setIsWelcomeAuthModalOpen(false);
  };

  const handleOpenDemoMode = () => {
    // Вход в режим демонстрации для экспертов и жюри с готовыми детьми и выплатами
    loadDemoData('user');
    setIsWelcomeAuthModalOpen(false);
  };

  const handleCloseGuest = () => {
    // Продолжить без аккаунта
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('rodnya_active_session', 'guest');
    }
    setIsWelcomeAuthModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        className="absolute inset-0" 
        onClick={handleCloseGuest}
      />

      {/* Modal Card / Bottom-Sheet */}
      <div 
        className="relative z-10 w-full sm:max-w-lg bg-[#FFFDF9] rounded-t-[36px] sm:rounded-4xl border border-[#F0E4D7] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="w-12 h-1.5 bg-[#E2D2C0] rounded-full mx-auto mt-3 mb-1 sm:hidden" />

        {/* Header */}
        <div className="px-6 pt-5 pb-3 border-b border-[#F0E4D7] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#EAF5F0] border border-[#CDE5D9] flex items-center justify-center shadow-xs overflow-hidden">
              <img 
                src="/assistant-avatar.png" 
                alt="Родныя" 
                className="w-9 h-9 object-contain"
              />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#283D38] leading-tight">
                Добро пожаловать в «Родныя»!
              </h2>
              <p className="text-[11px] text-[#6B7C77] leading-tight mt-0.5">
                Республиканская экосистема поддержки семьи в Беларуси
              </p>
            </div>
          </div>

          <button
            onClick={handleCloseGuest}
            className="p-1.5 rounded-xl hover:bg-[#F8F1E8] text-[#8C9C96] hover:text-[#283D38] transition-colors"
            title="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#283D38]">
          {/* Tabs Switcher: Регистрация / Вход */}
          <div className="flex bg-[#F5ECE1] p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('register')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'register' 
                  ? 'bg-white text-[#283D38] shadow-xs' 
                  : 'text-[#6B7C77] hover:text-[#283D38]'
              }`}
            >
              Регистрация нового профиля
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'login' 
                  ? 'bg-white text-[#283D38] shadow-xs' 
                  : 'text-[#6B7C77] hover:text-[#283D38]'
              }`}
            >
              Вход по паролю
            </button>
          </div>

          {activeTab === 'register' ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              {/* ФИО */}
              <div className="space-y-1">
                <label className="font-bold text-[#283D38] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#34785D]" />
                  <span>Ваше имя или имя семьи:</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Например: Анна Иванова"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-xs text-[#283D38] placeholder-[#8C9C96] outline-hidden focus:border-[#34785D]"
                />
              </div>

              {/* Регион Беларуси (выпадающий список) */}
              <div className="space-y-1">
                <label className="font-bold text-[#283D38] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#34785D]" />
                  <span>Ваш регион Республики Беларусь:</span>
                </label>
                <div className="relative">
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-xs text-[#283D38] outline-hidden focus:border-[#34785D] appearance-none pr-8 cursor-pointer font-medium"
                  >
                    {BELARUS_REGIONS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#6B7C77] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <p className="text-[10px] text-[#8C9C96]">
                  Необходимо для корректного расчёта местных субсидий и очередей в детские сады
                </p>
              </div>

              {/* Статус семьи */}
              <div className="space-y-1">
                <label className="font-bold text-[#283D38] flex items-center gap-1.5">
                  <Baby className="w-3.5 h-3.5 text-[#34785D]" />
                  <span>Текущий статус семьи:</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {FAMILY_STATUSES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setFamilyStatus(st.id)}
                      className={`p-2.5 rounded-xl border text-left text-[11px] font-semibold transition-all ${
                        familyStatus === st.id
                          ? 'border-[#34785D] bg-[#EAF5F0] text-[#1E3029] shadow-2xs'
                          : 'border-[#E9DACB] bg-[#F8F1E8] text-[#556862] hover:bg-white'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Email / Телефон */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#283D38] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#34785D]" />
                    <span>Email или телефон:</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="user@mail.by"
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-xs text-[#283D38] placeholder-[#8C9C96] outline-hidden focus:border-[#34785D]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#283D38] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#34785D]" />
                    <span>Пароль:</span>
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-xs text-[#283D38] placeholder-[#8C9C96] outline-hidden focus:border-[#34785D]"
                  />
                </div>
              </div>

              {/* Submit Registration Button with Loading State */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-2xl bg-[#34785D] hover:bg-[#245B49] text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 mt-1"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{loadingStep || 'Создание аккаунта...'}</span>
                  </>
                ) : (
                  <>
                    <span>Создать семейный профиль</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="font-bold text-[#283D38]">Email или логин:</label>
                <input
                  type="text"
                  placeholder="anna@rodnya.by"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-xs text-[#283D38] outline-hidden focus:border-[#34785D]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#283D38]">Пароль:</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-xs text-[#283D38] outline-hidden focus:border-[#34785D]"
                />
              </div>

              <button
                type="button"
                onClick={handleRegisterSubmit}
                className="w-full py-3 px-4 rounded-2xl bg-[#34785D] hover:bg-[#245B49] text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Войти в личный кабинет</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ================================================================= */}
          {/* КНОПКА БЫСТРОГО ТЕСТОВОГО ВХОДА (ДЛЯ ЖЮРИ И ЭКСПЕРТОВ) ВНИЗУ */}
          {/* ================================================================= */}
          <div className="pt-2 border-t border-[#F0E4D7] space-y-2.5">
            <div className="flex items-center gap-2 text-[11px] text-[#8C9C96]">
              <span className="flex-1 h-px bg-[#EAE0D4]" />
              <span>или быстрый тестовый вход:</span>
              <span className="flex-1 h-px bg-[#EAE0D4]" />
            </div>

            <button
              type="button"
              onClick={handleOpenDemoMode}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#208253] via-[#34785D] to-[#245B49] text-white shadow-md hover:shadow-lg transition-all flex items-center justify-between group cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-black block leading-tight text-white">
                    🚀 Открыть в тестовой версии (Демо с готовыми данными)
                  </span>
                  <span className="text-[10px] text-white/80 block leading-tight mt-0.5 truncate">
                    Профиль мамы Анны Ивановой, 2 детей, выплаты и календарь
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0 text-white/90 group-hover:translate-x-1 transition-transform ml-2" />
            </button>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleCloseGuest}
                className="text-[11px] text-[#6B7C77] hover:text-[#283D38] hover:underline"
              >
                Продолжить просмотр без входа (как гость) →
              </button>
              <div className="flex items-center gap-1 text-[10px] text-emerald-800 font-semibold bg-[#EAF5F0] px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3 text-[#34785D]" />
                <span>Защита данных РБ</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
