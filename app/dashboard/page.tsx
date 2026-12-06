'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  User, 
  Users, 
  Baby, 
  Calendar, 
  FileText, 
  Bell, 
  ShieldCheck, 
  Sparkles, 
  ChevronRight, 
  Heart, 
  Calculator, 
  Clock, 
  ArrowRight, 
  LogOut, 
  LogIn, 
  Edit3, 
  Plus, 
  Download, 
  Smartphone, 
  X, 
  CheckCircle2, 
  MapPin, 
  Phone,
  Home,
  LayoutGrid,
  MessageSquare,
  Building2,
  Share2
} from 'lucide-react';
import { Header, BrandLogo } from '@/components/Header';
import { Footer } from '@/components/layout/footer';
import { FamilyTreeGame } from '@/components/games/family-tree-game';
import { useApp } from '@/lib/context/app-context';
import { MOCK_ARTICLES } from '@/lib/supabase/mock-data';

const BELARUS_REGIONS = [
  'г. Минск',
  'Брестская область',
  'Витебская область',
  'Гомельская область',
  'Гродненская область',
  'Минская область',
  'Могилёвская область'
];

export default function DashboardPage() {
  const { 
    user, 
    isDemoUser, 
    logout, 
    switchUserRole, 
    updateUserProfile, 
    childrenList, 
    addChild, 
    documents, 
    events, 
    notifications, 
    unreadNotificationsCount,
    completedChecklistItems, 
    favorites, 
    institutions, 
    setIsDownloadModalOpen,
    heartsBalance 
  } = useApp();

  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showAddChildModal, setShowAddChildModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showPregnancyModal, setShowPregnancyModal] = useState(false);
  const [showHeartsModal, setShowHeartsModal] = useState(false);

  // Profile edit form state
  const [editName, setEditName] = useState(user?.full_name || 'Анна Ковалёва');
  const [editPhone, setEditPhone] = useState(user?.phone || '+375 (29) 678-43-21');
  const [editRegion, setEditRegion] = useState(user?.region || 'Гомель, РБ');

  // Pregnancy / baby state
  const [pregnancyWeek, setPregnancyWeek] = useState('21');
  const [pregnancyDueDate, setPregnancyDueDate] = useState('2027-05-28');

  // Invite family member form state
  const [inviteName, setInviteName] = useState('');
  const [inviteRelation, setInviteRelation] = useState('grandmother');
  const [invitePhone, setInvitePhone] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState(false);

  // Quick child form state
  const [newChildName, setNewChildName] = useState('');
  const [newChildBirthDate, setNewChildBirthDate] = useState('');
  const [newChildGender, setNewChildGender] = useState<'male' | 'female'>('female');
  const [newChildNotes, setNewChildNotes] = useState('');

  const favoriteInstitutions = institutions.filter(inst => favorites.includes(inst.id));

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile({
      full_name: editName.trim(),
      phone: editPhone.trim(),
      region: editRegion
    });
    setShowEditProfileModal(false);
  };

  const handleAddChildSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChildName || !newChildBirthDate) return;
    await addChild({
      name: newChildName.trim(),
      birth_date: newChildBirthDate,
      gender: newChildGender,
      notes: newChildNotes.trim() || undefined
    });
    setShowAddChildModal(false);
    setNewChildName('');
    setNewChildBirthDate('');
    setNewChildNotes('');
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteSuccess(true);
    setTimeout(() => {
      setInviteSuccess(false);
      setShowInviteModal(false);
      setInviteName('');
      setInvitePhone('');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F5] text-[#283D38] selection:bg-[#208253] selection:text-white font-sans relative">
      
      {/* =========================================================================
          1. МОБИЛЬНАЯ ВЕРСИЯ (block md:hidden) — Нативный мобильный PWA профиль
          ========================================================================= */}
      <div className="block md:hidden">
        <div className="max-w-md mx-auto min-h-screen flex flex-col relative px-4 pt-3 pb-28">
          
          {/* Единая мобильная шапка и Drawer */}
          <Header mode="mobile" title="Личный кабинет" backHref="/" />

          {!user ? (
            /* ЭКРАН ВЫХОДА / ВХОДА (аккуратно растянут по ширине мобильного экрана без огромных пустых полей) */
            <div className="w-full bg-white rounded-[28px] p-6 border border-[#EFE5DB] shadow-2xs text-center space-y-5 my-auto">
              <div className="w-16 h-16 rounded-full bg-[#EAF1E8] text-[#208253] flex items-center justify-center mx-auto shadow-2xs">
                <User className="w-8 h-8 stroke-[1.8]" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-[#1E3029]">
                  Вход в профиль семьи
                </h1>
                <p className="text-xs text-[#556862] leading-relaxed">
                  Войдите в аккаунт или используйте быстрый демо-доступ, чтобы управлять выплатами, документами и медицинскими консультациями.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  onClick={() => switchUserRole('user')}
                  className="w-full py-3 px-4 rounded-2xl bg-[#208253] hover:bg-[#196b44] active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                >
                  <LogIn className="w-4 h-4 stroke-[2.2]" />
                  <span>Войти как Анна (Демо-профиль)</span>
                </button>

                <Link
                  href="/login"
                  className="w-full py-3 px-4 rounded-2xl bg-[#FAF5EF] hover:bg-[#F0E4D7] active:scale-95 text-[#283D38] font-bold text-xs flex items-center justify-center gap-2 transition-all border border-[#E9DACB]"
                >
                  <span>Войти по логину и паролю</span>
                </Link>

                <Link
                  href="/register"
                  className="w-full py-2.5 px-4 text-xs font-semibold text-[#556862] hover:text-[#208253] block transition-colors"
                >
                  Зарегистрировать новую семью
                </Link>
              </div>
            </div>
          ) : (
            /* ОСНОВНОЙ МОБИЛЬНЫЙ ПРОФИЛЬ АВТОРИЗОВАННОГО ПОЛЬЗОВАТЕЛЯ */
            <div className="space-y-3.5">
              
              {/* ВЕРХНИЙ БЛОК (Карточка пользователя):
                  Круглый аватар Анны, имя, город (Гомель, РБ), статус («21 неделя беременности») 
                  и плашка бонусного баланса: «Ваши сердечки: 120» с кнопкой обмена на скидки */}
              <div className="bg-white rounded-[28px] p-4 border border-[#EFE5DB] shadow-2xs space-y-3.5">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#208253] shadow-xs shrink-0 bg-[#EAF1E8] flex items-center justify-center">
                    <img 
                      src={user.avatar_url || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80"}
                      alt={user.full_name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-base text-[#1E3029] truncate leading-tight">
                      {user.full_name || 'Анна Ковалёва'}
                    </h2>

                    <div className="flex items-center gap-1 text-[11px] text-[#556862] mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#208253] shrink-0" />
                      <span className="truncate">{user.region || 'Гомель, РБ'}</span>
                    </div>

                    <div className="mt-1.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EAF1E8] text-[#208253] text-[10.5px] font-bold shadow-2xs">
                        <Baby className="w-3 h-3 text-[#208253]" />
                        <span>{pregnancyWeek} неделя беременности</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Плашка бонусного баланса: «Ваши сердечки: 120» (векторный Heart из Lucide, никаких эмодзи!) */}
                <div className="bg-[#FAF5EF] rounded-2xl p-3 border border-[#F0E4D7] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#E58A7D] shadow-2xs shrink-0">
                      <Heart className="w-4 h-4 fill-[#E58A7D] text-[#E58A7D]" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] text-[#7A6B5D] font-medium block leading-tight">
                        Бонусная программа экосистемы
                      </span>
                      <div className="text-xs font-bold text-[#1E3029] flex items-center gap-1 leading-tight">
                        <span>Ваши сердечки:</span>
                        <span className="text-[#208253] font-black text-sm">{heartsBalance}</span>
                        <Heart className="w-3.5 h-3.5 fill-[#E58A7D] text-[#E58A7D] shrink-0 inline" />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowHeartsModal(true)}
                    className="px-3 py-1.5 rounded-xl bg-[#208253] hover:bg-[#196b44] text-white text-[10.5px] font-bold shrink-0 transition-colors cursor-pointer shadow-2xs active:scale-95"
                  >
                    Обменять на скидки
                  </button>
                </div>
              </div>

              {/* МИНИ-ИГРА: Вырасти семейное дерево */}
              <FamilyTreeGame />


              {/* БЛОК «МОЯ СЕМЬЯ»: Карточка семейного доступа,
                  где показан подключенный профиль супруга (Папа — подключен) 
                  и кнопка «+ Пригласить близкого» (для бабушки или папы) */}
              <div className="bg-white rounded-[28px] p-4 border border-[#EFE5DB] shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#208253]" />
                    <h3 className="font-bold text-xs sm:text-sm text-[#1E3029]">
                      Моя семья и доступ
                    </h3>
                  </div>
                  <span className="text-[10.5px] text-[#208253] font-semibold bg-[#EAF1E8] px-2 py-0.5 rounded-full">
                    Общий профиль
                  </span>
                </div>

                {/* Подключенный профиль супруга */}
                <div className="p-2.5 rounded-2xl bg-[#FAF5EF] border border-[#F0E4D7] flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#E5EFE3] border border-[#D5E8D8] shrink-0 flex items-center justify-center">
                      <img
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80"
                        alt="Дмитрий Ковалёв"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#208253] ring-2 ring-white" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-[#1E3029] truncate">
                        Дмитрий Ковалёв
                      </h4>
                      <span className="text-[10.5px] text-[#208253] font-semibold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#208253]" />
                        <span>Папа • подключен</span>
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] text-[#556862] bg-white px-2 py-1 rounded-xl border border-[#E8DDD1] font-medium shrink-0">
                    Полный доступ
                  </span>
                </div>

                {/* Кнопка «+ Пригласить близкого» */}
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="w-full py-2.5 px-3 rounded-2xl border border-dashed border-[#208253]/40 bg-[#EAF1E8]/40 hover:bg-[#EAF1E8] text-[#208253] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-98"
                >
                  <Plus className="w-4 h-4 stroke-[2.2]" />
                  <span>+ Пригласить близкого (бабушка, папа)</span>
                </button>
              </div>


              {/* СПИСОК НАСТРОЕК И ДОКУМЕНТОВ (вертикальные белые плашки с иконками и стрелкой ChevronRight) */}
              <div className="space-y-2">
                
                {/* 1. Мои документы и справки */}
                <Link
                  href="/documents"
                  className="bg-white rounded-2xl p-3.5 border border-[#EFE5DB] shadow-2xs hover:shadow-xs active:scale-[0.99] transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#EBF3F9] text-[#2F6D9E] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs sm:text-[13px] text-[#1E3029] group-hover:text-[#208253] transition-colors truncate">
                        Мои документы и справки
                      </h4>
                      <p className="text-[10.5px] text-[#556862] truncate mt-0.5">
                        Сохранённые чек-листы, заявления и справки
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A2B1AA] group-hover:text-[#208253] group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>

                {/* 2. Данные малыша и дата родов */}
                <button
                  type="button"
                  onClick={() => setShowPregnancyModal(true)}
                  className="w-full bg-white rounded-2xl p-3.5 border border-[#EFE5DB] shadow-2xs hover:shadow-xs active:scale-[0.99] transition-all flex items-center justify-between group cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#FCEAE6] text-[#E26D5C] flex items-center justify-center shrink-0">
                      <Baby className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs sm:text-[13px] text-[#1E3029] group-hover:text-[#E26D5C] transition-colors truncate">
                        Данные малыша и дата родов
                      </h4>
                      <p className="text-[10.5px] text-[#556862] truncate mt-0.5">
                        {pregnancyWeek} неделя • ПДР: {pregnancyDueDate} • Редактировать
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A2B1AA] group-hover:text-[#E26D5C] group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>

                {/* 3. Уведомления и напоминания */}
                <Link
                  href="/notifications"
                  className="bg-white rounded-2xl p-3.5 border border-[#EFE5DB] shadow-2xs hover:shadow-xs active:scale-[0.99] transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
                      <Bell className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs sm:text-[13px] text-[#1E3029] group-hover:text-[#D97706] transition-colors truncate">
                        Уведомления и напоминания
                      </h4>
                      <p className="text-[10.5px] text-[#556862] truncate mt-0.5">
                        Напоминания о приёмах, выплатах и прививках
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A2B1AA] group-hover:text-[#D97706] group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>

                {/* 4. Настройки аккаунта */}
                <button
                  type="button"
                  onClick={() => {
                    setEditName(user.full_name);
                    setEditPhone(user.phone || '');
                    setEditRegion(user.region);
                    setShowEditProfileModal(true);
                  }}
                  className="w-full bg-white rounded-2xl p-3.5 border border-[#EFE5DB] shadow-2xs hover:shadow-xs active:scale-[0.99] transition-all flex items-center justify-between group cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#EAF1E8] text-[#208253] flex items-center justify-center shrink-0">
                      <Edit3 className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs sm:text-[13px] text-[#1E3029] group-hover:text-[#208253] transition-colors truncate">
                        Настройки аккаунта
                      </h4>
                      <p className="text-[10.5px] text-[#556862] truncate mt-0.5">
                        Телефон, регион, безопасность и персональные данные
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#A2B1AA] group-hover:text-[#208253] group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              </div>


              {/* КНОПКА ВЫХОДА ИЗ АККАУНТА: аккуратная кнопка в самом низу */}
              <div className="pt-2">
                <button
                  onClick={logout}
                  className="w-full py-3 px-4 rounded-2xl bg-white border border-[#F5D5D5] hover:bg-red-50 text-[#C8232A] font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-2xs cursor-pointer active:scale-98"
                >
                  <LogOut className="w-4 h-4 stroke-[2.2]" />
                  <span>Выйти из аккаунта</span>
                </button>
              </div>

            </div>
          )}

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
            <Link
              href="/chats"
              className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] relative transition-colors"
            >
              <div className="relative">
                <MessageSquare className="w-5 h-5 stroke-[1.8]" />
                <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] bg-[#E54B4B] text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5">
                  1
                </span>
              </div>
              <span className="text-[10px] mt-1 font-medium">Сообщения</span>
            </Link>
            <Link
              href="/dashboard"
              className="flex flex-col items-center justify-center text-[#208253] font-bold relative"
            >
              <User className="w-5 h-5 stroke-[2.5]" />
              <span className="text-[10px] mt-1 font-bold text-[#208253]">Профиль</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#208253] absolute -bottom-1" />
            </Link>
          </nav>

        </div>
      </div>


      {/* =========================================================================
          2. ВЕРСИЯ ДЛЯ ПК (hidden md:block) — ПОЛНОЦЕННЫЙ ДЕСКТОПНЫЙ ПОРТАЛ
          ========================================================================= */}
      <div className="hidden md:block">
        <Header />

        <div className="max-w-7xl mx-auto px-6 pt-6 pb-12 space-y-8 relative z-10">
          
          {/* Верхняя плашка профиля десктопа */}
          <div className="bg-[#FFFDF9] rounded-3xl p-6 lg:p-8 border border-[#F0E4D7] shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl overflow-hidden border-2 border-[#208253] shadow-sm shrink-0 bg-[#EAF1E8] flex items-center justify-center">
                  {user?.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 text-[#208253]" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E3029]">
                      {user ? user.full_name : 'Личный кабинет'}
                    </h1>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EAF1E8] text-[#208253]">
                      Семейный профиль • Республика Беларусь
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7C77]">
                    {user?.email || 'anna.kovaleva@rodnya.by'} • {user?.region || 'Гомель, РБ'} {user?.phone ? `• ${user.phone}` : ''}
                  </p>
                  <div className="pt-1 flex items-center gap-3 text-xs text-[#556862]">
                    <span>Детей: <b>{childrenList.length}</b></span>
                    <span>•</span>
                    <span>Документов: <b>{documents.length}</b></span>
                    <span>•</span>
                    <span>Событий: <b>{events.filter(e => !e.is_completed).length}</b></span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {user ? (
                  <>
                    <button
                      onClick={() => {
                        setEditName(user.full_name);
                        setEditPhone(user.phone || '');
                        setEditRegion(user.region);
                        setShowEditProfileModal(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#F8F1E8] hover:bg-[#F0E4D7] text-xs font-semibold text-[#283D38] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#208253]" />
                      <span>Редактировать</span>
                    </button>

                    <Link
                      href="/family"
                      className="px-4 py-2 rounded-xl bg-[#F8F1E8] hover:bg-[#F0E4D7] text-xs font-semibold text-[#283D38] transition-colors"
                    >
                      Семья и дети
                    </Link>

                    <button
                      onClick={logout}
                      className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Выйти из этого аккаунта"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Выйти</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => switchUserRole('user')}
                    className="px-5 py-2.5 rounded-xl bg-[#208253] hover:bg-[#196b44] text-white font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Войти как Анна (Демо)</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Сетка десктопного дашборда */}
          {user && (
            <>
              <FamilyTreeGame />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Левая колонка (7 из 12) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Карточка детей */}
                <div className="bg-[#FFFDF9] rounded-3xl p-6 border border-[#F0E4D7] shadow-soft space-y-4">
                  <div className="flex items-center justify-between border-b border-[#F0E4D7] pb-3">
                    <h2 className="font-bold text-base text-[#283D38] flex items-center gap-2">
                      <Baby className="w-5 h-5 text-[#208253]" />
                      <span>Мои дети</span>
                    </h2>
                    <button
                      onClick={() => setShowAddChildModal(true)}
                      className="text-xs text-[#208253] hover:underline flex items-center gap-1 font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Добавить</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {childrenList.map((child) => (
                      <div key={child.id} className="p-4 rounded-2xl bg-[#FAF5EF] border border-[#F0E4D7] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-[#283D38]">{child.name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-[#E9DACB] text-[#6B7C77]">
                            {child.gender === 'male' ? 'Сын' : 'Дочь'}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B7C77]">
                          Дата рождения: {new Date(child.birth_date).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Чек-лист «Декрет без бюрократии» */}
                <div className="bg-[#FFFDF9] rounded-3xl p-6 border border-[#F0E4D7] shadow-soft space-y-3">
                  <h2 className="font-bold text-base text-[#283D38] flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#208253]" />
                    <span>Прогресс чек-листа «Декрет без бюрократии»</span>
                  </h2>
                  <div className="p-4 rounded-2xl bg-[#EAF1E8] text-xs space-y-2">
                    <div className="flex items-center justify-between font-bold text-[#208253]">
                      <span>Выполнено {completedChecklistItems.length} шагов</span>
                      <Link href="/benefits" className="hover:underline">Продолжить оформление →</Link>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white overflow-hidden">
                      <div 
                        className="h-full bg-[#208253] rounded-full transition-all"
                        style={{ width: `${Math.min(100, Math.max(15, completedChecklistItems.length * 20))}%` }}
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Правая колонка (5 из 12) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Документы */}
                <div className="bg-[#FFFDF9] rounded-3xl p-6 border border-[#F0E4D7] shadow-soft space-y-4">
                  <div className="flex items-center justify-between border-b border-[#F0E4D7] pb-3">
                    <h2 className="font-bold text-base text-[#283D38] flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#208253]" />
                      <span>Документы и заявления ({documents.length})</span>
                    </h2>
                    <Link href="/documents" className="text-xs text-[#208253] hover:underline font-bold">
                      Все →
                    </Link>
                  </div>

                  <div className="space-y-2">
                    {documents.slice(0, 3).map((doc) => (
                      <div key={doc.id} className="p-3 rounded-2xl bg-[#FAF5EF] border border-[#F0E4D7] flex items-center justify-between text-xs">
                        <div className="min-w-0 pr-2">
                          <span className="font-bold text-[#283D38] block truncate">{doc.title}</span>
                          <span className="text-[10px] text-[#6B7C77]">{doc.category || 'Документ'}</span>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EAF1E8] text-[#208253] font-bold shrink-0">
                          {doc.status === 'active' ? 'Принято' : 'В работе'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Избранные учреждения */}
                <div className="bg-[#FFFDF9] rounded-3xl p-6 border border-[#F0E4D7] shadow-soft space-y-4">
                  <div className="flex items-center justify-between border-b border-[#F0E4D7] pb-3">
                    <h2 className="font-bold text-base text-[#283D38] flex items-center gap-2">
                      <Heart className="w-5 h-5 text-[#E58A7D]" />
                      <span>Избранные сады и поликлиники</span>
                    </h2>
                    <Link href="/infrastructure" className="text-xs text-[#208253] hover:underline font-bold">
                      Карта →
                    </Link>
                  </div>

                  <div className="space-y-2">
                    {favoriteInstitutions.length > 0 ? (
                      favoriteInstitutions.map((inst) => (
                        <div key={inst.id} className="p-3 rounded-2xl bg-[#FAF5EF] border border-[#F0E4D7] text-xs">
                          <span className="font-bold text-[#283D38] block">{inst.name}</span>
                          <span className="text-[10px] text-[#6B7C77]">{inst.address}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#6B7C77]">Нет избранных учреждений. Добавьте их на карте инфраструктуры.</p>
                    )}
                  </div>
                </div>

              </div>

            </div>
            </>
          )}

        </div>

        <Footer />
      </div>


      {/* =========================================================================
          МОДАЛЬНЫЕ ОКНА (ОБЩИЕ ДЛЯ ВСЕХ ЭКРАНОВ)
          ========================================================================= */}
      
      {/* 1. Модальное окно приглашения близкого (Моя семья) */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-[#F0E4D7] shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#F0E4D7] pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1E3029]">
                <Users className="w-4 h-4 text-[#208253]" />
                <span>Пригласить близкого</span>
              </div>
              <button
                onClick={() => setShowInviteModal(false)}
                className="p-1 rounded-full text-[#6B7C77] hover:bg-[#F8F1E8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inviteSuccess ? (
              <div className="p-4 rounded-2xl bg-[#EAF1E8] text-[#208253] text-center space-y-1 text-xs font-bold">
                <CheckCircle2 className="w-8 h-8 mx-auto" />
                <p>Приглашение успешно отправлено!</p>
              </div>
            ) : (
              <form onSubmit={handleInviteSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-[#283D38] block mb-1">Кого пригласить?</label>
                  <select
                    value={inviteRelation}
                    onChange={(e) => setInviteRelation(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden"
                  >
                    <option value="father">Папа (супруг)</option>
                    <option value="grandmother">Бабушка</option>
                    <option value="grandfather">Дедушка</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-[#283D38] block mb-1">Имя</label>
                  <input
                    type="text"
                    required
                    placeholder="Например, Ольга Сергеевна"
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#283D38] block mb-1">Номер телефона</label>
                  <input
                    type="tel"
                    required
                    placeholder="+375 (29) 000-00-00"
                    value={invitePhone}
                    onChange={(e) => setInvitePhone(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#208253] hover:bg-[#196b44] text-white font-bold transition-colors cursor-pointer"
                  >
                    Отправить доступ по SMS
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 2. Модальное окно редактирования срока беременности / родов */}
      {showPregnancyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-[#F0E4D7] shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#F0E4D7] pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1E3029]">
                <Baby className="w-4 h-4 text-[#E26D5C]" />
                <span>Данные беременности и родов</span>
              </div>
              <button
                onClick={() => setShowPregnancyModal(false)}
                className="p-1 rounded-full text-[#6B7C77] hover:bg-[#F8F1E8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#283D38] block mb-1">Текущий срок беременности (недели)</label>
                <input
                  type="number"
                  min="1"
                  max="42"
                  value={pregnancyWeek}
                  onChange={(e) => setPregnancyWeek(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-[#283D38] block mb-1">Предполагаемая дата родов (ПДР)</label>
                <input
                  type="date"
                  value={pregnancyDueDate}
                  onChange={(e) => setPregnancyDueDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden font-medium"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowPregnancyModal(false)}
                  className="w-full py-2.5 rounded-xl bg-[#208253] hover:bg-[#196b44] text-white font-bold transition-colors cursor-pointer"
                >
                  Сохранить изменения
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Модальное окно редактирования профиля */}
      {showEditProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#F0E4D7] shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0E4D7] pb-3">
              <h3 className="font-extrabold text-base text-[#283D38] flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#208253]" />
                <span>Редактирование профиля</span>
              </h3>
              <button
                onClick={() => setShowEditProfileModal(false)}
                className="p-1 rounded-full text-[#6B7C77] hover:bg-[#F8F1E8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#283D38] block">Имя и фамилия</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#283D38] block">Телефон</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#283D38] block">Регион (Область / Город)</label>
                <select
                  value={editRegion}
                  onChange={(e) => setEditRegion(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden"
                >
                  {BELARUS_REGIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowEditProfileModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#FAF5EF] text-[#283D38] font-bold"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#208253] hover:bg-[#196b44] text-white font-bold"
                >
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Модальное окно добавления ребенка */}
      {showAddChildModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#F0E4D7] shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0E4D7] pb-3">
              <h3 className="font-extrabold text-base text-[#283D38] flex items-center gap-2">
                <Baby className="w-5 h-5 text-[#208253]" />
                <span>Добавление ребёнка</span>
              </h3>
              <button
                onClick={() => setShowAddChildModal(false)}
                className="p-1 rounded-full text-[#6B7C77] hover:bg-[#F8F1E8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddChildSubmit} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#283D38] block">Имя ребёнка</label>
                <input
                  type="text"
                  required
                  placeholder="Михаил"
                  value={newChildName}
                  onChange={(e) => setNewChildName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#283D38] block">Дата рождения</label>
                  <input
                    type="date"
                    required
                    value={newChildBirthDate}
                    onChange={(e) => setNewChildBirthDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#283D38] block">Пол</label>
                  <select
                    value={newChildGender}
                    onChange={(e) => setNewChildGender(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF5EF] border border-[#E9DACB] text-[#283D38] focus:outline-hidden"
                  >
                    <option value="female">Девочка</option>
                    <option value="male">Мальчик</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddChildModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#FAF5EF] text-[#283D38] font-bold"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#208253] hover:bg-[#196b44] text-white font-bold"
                >
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Модальное окно программы «Сердечки» */}
      {showHeartsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-[#FFFDF9] rounded-3xl max-w-sm w-full p-6 border border-[#F0E4D7] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0E4D7] pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1E3029]">
                <Heart className="w-5 h-5 fill-[#E58A7D] text-[#E58A7D]" />
                <span>Бонусные сердечки</span>
              </div>
              <button
                onClick={() => setShowHeartsModal(false)}
                className="p-1.5 rounded-full hover:bg-[#F5ECE1] text-[#6B7C77] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#283D38] leading-relaxed">
              <div className="bg-[#FEECEB] border border-[#F8DDD4] rounded-2xl p-3.5 flex items-center justify-between">
                <span className="font-semibold text-[#556862]">Ваш текущий баланс:</span>
                <span className="text-base font-black text-[#C56557]">{heartsBalance} ❤️</span>
              </div>
              <p>
                Сердечки начисляются за ежедневную заботу о семейном дереве (+10 ❤️) и сбор сумки в роддом (+20 ❤️).
              </p>
              <p className="text-[#6B7C77]">
                На этапе масштабирования платформы сердечки можно будет обменивать на скидки у партнёров (детские магазины, аптеки, развивающие центры).
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowHeartsModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#208253] hover:bg-[#196b44] text-white font-bold text-xs cursor-pointer"
            >
              Понятно
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
