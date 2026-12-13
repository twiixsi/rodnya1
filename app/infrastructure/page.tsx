'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  MapPin,
  Search,
  Phone,
  Clock,
  Heart,
  ExternalLink,
  Plus,
  CheckCircle2,
  Baby,
  Star,
  Info,
  Calendar,
  X,
  Users,
  FileText,
  MessageSquare,
  Home,
  LayoutGrid,
  User,
  SlidersHorizontal,
  Ticket,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '@/lib/context/app-context';
import { ChildAgeGroup, ChildInterestId, Institution } from '@/types';
import { Header } from '@/components/Header';
import { Footer } from '@/components/layout/footer';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  GOMEL_SELMASH_INSTITUTIONS,
  CHILD_AGE_OPTIONS,
  CHILD_INTEREST_OPTIONS,
  matchesChildAge,
  matchesChildInterest,
  isStrollerFriendly,
} from '@/lib/constants/social-guide';
import { HeartsRewardsModal } from '@/components/social/hearts-rewards-modal';

const LeafletMap = dynamic(() => import('@/components/maps/leaflet-map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[460px] rounded-3xl bg-[#F0E6DA] flex flex-col items-center justify-center text-[#556862] gap-3">
      <div className="w-10 h-10 border-4 border-[#34785D] border-t-transparent rounded-full animate-spin" />
      <span className="text-xs font-bold">
        Загрузка интерактивной карты Беларуси...
      </span>
    </div>
  ),
});

type LocationScope = 'gomel_selmash' | 'minsk' | 'all';

export default function InfrastructurePage() {
  const {
    institutions: initialInstitutions,
    favorites,
    toggleFavorite,
    addInstitutionProposal,
    childrenList,
    user,
    isDemoUser,
    onboardingProfile,
    heartsBalance,
    familyPartners,
    unreadMessagesCount,
  } = useApp();

  const [institutionsList, setInstitutionsList] =
    useState<Institution[]>(initialInstitutions);

  const [locationScope, setLocationScope] = useState<LocationScope>(() => {
    if (onboardingProfile?.city?.toLowerCase().includes('минск')) {
      return 'minsk';
    }
    return 'gomel_selmash';
  });

  const hasSyncedOnboardingCity = useRef(false);

  const [selectedAgeGroup, setSelectedAgeGroup] =
    useState<ChildAgeGroup>('all');
  const [selectedInterest, setSelectedInterest] =
    useState<ChildInterestId>('all');
  const [onlyStrollerFriendly, setOnlyStrollerFriendly] = useState(false);
  const [onlyWithDiscount, setOnlyWithDiscount] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedInst, setSelectedInst] = useState<Institution | null>(
    () =>
      initialInstitutions.find((i) => i.city.toLowerCase().includes('гомель')) ||
      initialInstitutions[0] ||
      null
  );

  // Rewards modal
  const [isRewardsModalOpen, setIsRewardsModalOpen] = useState<boolean>(false);

  // Application Modal State
  const [isApplyModalOpen, setIsApplyModalOpen] = useState<boolean>(false);
  const [applyChildName, setApplyChildName] = useState<string>(
    childrenList[0]?.name || ''
  );
  const [applyPhone, setApplyPhone] = useState<string>(
    user?.phone || '+375 (29) 000-00-00'
  );
  const [applyNotes, setApplyNotes] = useState<string>(
    'Прошу рассмотреть постановку в группу раннего возраста на осень 2026 года.'
  );
  const [applySubmitted, setApplySubmitted] = useState<boolean>(false);

  // Proposal modal state
  const [showProposalModal, setShowProposalModal] = useState<boolean>(false);
  const [proposalForm, setProposalForm] = useState({
    facility_name: '',
    category: 'kindergarten',
    address: '',
    city: 'г. Гомель',
    feature_type: 'mother_child_room' as const,
    description: '',
  });
  const [proposalSubmitted, setProposalSubmitted] = useState<boolean>(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Синхронизация города один раз с профилем Умного старта
  useEffect(() => {
    if (hasSyncedOnboardingCity.current || !onboardingProfile?.city) return;
    hasSyncedOnboardingCity.current = true;
    const cityLower = onboardingProfile.city.toLowerCase();
    if (cityLower.includes('минск')) {
      setLocationScope('minsk');
      setProposalForm((prev) => ({ ...prev, city: 'г. Минск' }));
    } else if (cityLower.includes('гомель')) {
      setLocationScope('gomel_selmash');
      setProposalForm((prev) => ({ ...prev, city: 'г. Гомель' }));
    }
  }, [onboardingProfile]);

  useEffect(() => {
    if (childrenList[0]?.name && !applyChildName) {
      setApplyChildName(childrenList[0].name);
    }
  }, [childrenList, applyChildName]);

  // Загрузка учреждений из Supabase с сохранением пилота Гомель (Сельмаш)
  useEffect(() => {
    async function loadInstitutionsFromDatabase() {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data, error } = await supabase
            .from('institutions')
            .select('*')
            .order('name');

          if (data && data.length > 0 && !error) {
            const formatted: Institution[] = data.map((item: any) => ({
              id: item.id,
              name: item.name,
              type: item.type,
              address: item.address,
              city: item.city || 'г. Минск',
              district: item.district || 'Центральный район',
              region: item.region || 'г. Минск',
              coordinates: [
                item.latitude || item.coordinates?.[0] || 53.8965,
                item.longitude || item.coordinates?.[1] || 27.608,
              ],
              phone: item.phone || '+375 (17) 307-45-12',
              work_hours: item.work_hours || 'Пн-Пт 07:00 - 19:00',
              description: item.description || '',
              image_url:
                item.image_url || '/images/institutions/kindergarten-162.avif',
              free_spots: item.free_spots ?? 5,
              free_spots_nursery: item.free_spots_nursery ?? 2,
              free_spots_garden: item.free_spots_garden ?? 3,
              age_range: item.age_range || 'от 1.5 до 6 лет',
              groups_info: item.groups_info || '14 групп, 16 в группе',
              specialties: Array.isArray(item.specialties)
                ? item.specialties
                : Array.isArray(item.tags)
                ? item.tags
                : ['Группы и бассейн', 'Услуги и питание'],
              tags: Array.isArray(item.tags)
                ? item.tags
                : ['Бассейн', 'Логопед'],
              has_ramp: Boolean(item.has_ramp),
              has_elevator: Boolean(item.has_elevator),
              has_mother_child_room: Boolean(item.has_mother_child_room),
              rating: Number(item.rating || 4.9),
              reviews_count: Number(item.reviews_count || 50),
              badge_text: item.badge_text || '',
              website_url: item.website_url,
              has_online_admin: Boolean(item.has_online_admin),
              admin_name: item.admin_name,
              admin_role: item.admin_role,
              admin_id: item.admin_id,
            }));

            const dbIds = new Set(formatted.map((i) => i.id));
            const merged = [
              ...GOMEL_SELMASH_INSTITUTIONS.filter((g) => !dbIds.has(g.id)),
              ...formatted,
            ];
            setInstitutionsList(merged);
          }
        } catch (err) {
          console.error('Supabase load note:', err);
        }
      }
    }

    loadInstitutionsFromDatabase();
  }, []);

  // Умная фильтрация: локация + возраст + интерес + коляски + скидки + поиск
  const filteredInstitutions = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return institutionsList.filter((inst) => {
      const matchesLocation =
        locationScope === 'all'
          ? true
          : locationScope === 'gomel_selmash'
          ? inst.city.toLowerCase().includes('гомель')
          : inst.city.toLowerCase().includes('минск');

      if (!matchesLocation) return false;
      if (!matchesChildAge(inst, selectedAgeGroup)) return false;
      if (!matchesChildInterest(inst, selectedInterest)) return false;
      if (onlyStrollerFriendly && !isStrollerFriendly(inst)) return false;
      if (onlyWithDiscount && !inst.partner_discount) return false;

      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.address.toLowerCase().includes(q) ||
        inst.district.toLowerCase().includes(q) ||
        inst.description.toLowerCase().includes(q) ||
        (inst.specialties &&
          inst.specialties.some((s) => s.toLowerCase().includes(q))) ||
        (inst.tags && inst.tags.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }, [
    institutionsList,
    locationScope,
    selectedAgeGroup,
    selectedInterest,
    onlyStrollerFriendly,
    onlyWithDiscount,
    searchQuery,
  ]);

  // Автопереключение выбранного объекта при смене локации или фильтров
  useEffect(() => {
    if (filteredInstitutions.length === 0) {
      setSelectedInst(null);
      return;
    }
    if (
      !selectedInst ||
      !filteredInstitutions.some((i) => i.id === selectedInst.id)
    ) {
      setSelectedInst(filteredInstitutions[0]);
    }
  }, [filteredInstitutions, selectedInst]);

  const hasActiveChildFilters =
    selectedAgeGroup !== 'all' ||
    selectedInterest !== 'all' ||
    onlyStrollerFriendly ||
    onlyWithDiscount ||
    Boolean(searchQuery.trim());

  const resetAllFilters = () => {
    setSelectedAgeGroup('all');
    setSelectedInterest('all');
    setOnlyStrollerFriendly(false);
    setOnlyWithDiscount(false);
    setSearchQuery('');
  };

  const recommendedInstitutions = filteredInstitutions.slice(0, 12);

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInst) return;
    setApplySubmitted(true);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('kindergarten_applications').insert({
          child_name: applyChildName || 'Ребёнок по заявлению',
          parent_name: user?.full_name || 'Заявитель',
          parent_phone: applyPhone,
          target_institution_id:
            selectedInst.id.includes('-') && selectedInst.id.length === 36
              ? selectedInst.id
              : null,
          target_institution_name: selectedInst.name,
          application_number: `BY-2026-${Math.floor(
            1000 + Math.random() * 9000
          )}-OKNO`,
          group_type: 'nursery',
          notes: applyNotes,
        });
      } catch (err) {
        console.warn('Supabase application insert note:', err);
      }
    }

    setTimeout(() => {
      setApplySubmitted(false);
      setIsApplyModalOpen(false);
      showToast(
        `Заявление в «${selectedInst.name}» направлено в службу «Одно окно»!`
      );
    }, 1500);
  };

  const handleProposalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInstitutionProposal(proposalForm);
    setProposalSubmitted(true);
    setTimeout(() => {
      setProposalSubmitted(false);
      setShowProposalModal(false);
      showToast('Объект отправлен на модерацию в реестр Беларуси.');
    }, 1800);
  };

  const mapDefaultCenter: [number, number] =
    locationScope === 'gomel_selmash' ? [52.453, 30.965] : [53.8965, 27.608];

  return (
    <div className="min-h-screen bg-[#FFF9F5] text-[#283D38] relative selection:bg-[#34785D] selection:text-white flex flex-col justify-between">
      {/* Ботанические фоны по краям экрана на десктопе */}
      <div
        className="pointer-events-none absolute left-0 top-36 bottom-20 w-24 sm:w-32 opacity-20 hidden md:block bg-repeat-y bg-contain"
        style={{ backgroundImage: `url('/images/botanical-branch.svg')` }}
      />
      <div
        className="pointer-events-none absolute right-0 top-36 bottom-20 w-24 sm:w-32 opacity-20 hidden md:block bg-repeat-y bg-contain scale-x-[-1]"
        style={{ backgroundImage: `url('/images/botanical-branch.svg')` }}
      />

      <Header />

      <div>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-24 md:pb-16 space-y-5 relative z-10">
          {/* Заголовок + переключатель пилота */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-2">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF5F0] border border-[#CFE4D8] text-[#208253] text-[11px] font-bold">
                <MapPin className="w-3.5 h-3.5" />
                <span>Модуль «Социальный гид» • Пилот: Гомель, Сельмаш</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#1E3029]">
                Ясли, сады, кружки, клиники и магазины рядом
              </h1>
              <p className="text-xs sm:text-sm text-[#556862] max-w-3xl leading-relaxed">
                Умный подбор под возраст и интересы ребёнка с отметками доступности для колясок, статусом очереди в «Одном окне» и скидками за «Сердечки»
              </p>
            </div>

            {/* Переключатель локации */}
            <div className="flex items-center gap-1.5 bg-[#F3ECE2] p-1 rounded-2xl border border-[#E5D7C6] overflow-x-auto no-scrollbar shrink-0">
              {[
                { id: 'gomel_selmash', label: '📍 Гомель • Сельмаш' },
                { id: 'minsk', label: 'Минск' },
                { id: 'all', label: 'Вся Беларусь' },
              ].map((loc) => {
                const active = locationScope === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      setLocationScope(loc.id as LocationScope);
                      setProposalForm((prev) => ({
                        ...prev,
                        city: loc.id === 'minsk' ? 'г. Минск' : 'г. Гомель',
                      }));
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1E3029] text-white shadow-sm'
                        : 'text-[#556862] hover:text-[#1E3029]'
                    }`}
                  >
                    {loc.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Умный подбор под ребёнка (Возраст + Интерес + Коляски + Скидки) */}
          <section className="bg-white rounded-3xl p-4 sm:p-5 border border-[#EDE2D5] shadow-sm space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#208253]" />
                <h2 className="font-bold text-sm sm:text-base text-[#1E3029]">
                  Умный подбор под ребёнка
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#208253] bg-[#EAF4ED] px-2.5 py-1 rounded-full">
                  Найдено: {filteredInstitutions.length}
                </span>
                {hasActiveChildFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C56557] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Сбросить</span>
                  </button>
                )}
              </div>
            </div>

            {/* Возраст ребёнка */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#6B7C77] block">
                Возраст ребёнка:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 text-xs">
                {CHILD_AGE_OPTIONS.map((opt) => {
                  const active = selectedAgeGroup === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedAgeGroup(opt.id)}
                      className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#208253] text-white shadow-sm'
                          : 'bg-[#F8F1E8] hover:bg-[#EDE3D5] text-[#283D38] border border-[#E9DACB]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Интересы и направление */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#6B7C77] block">
                Интерес или услуга:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 text-xs">
                {CHILD_INTEREST_OPTIONS.map((opt) => {
                  const active = selectedInterest === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedInterest(opt.id)}
                      className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1E3029] text-white shadow-sm'
                          : 'bg-[#F8F1E8] hover:bg-[#EDE3D5] text-[#283D38] border border-[#E9DACB]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Дополнительные фильтры: коляски и скидки + строка поиска */}
            <div className="flex flex-col md:flex-row md:items-center gap-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOnlyStrollerFriendly((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    onlyStrollerFriendly
                      ? 'bg-[#EAF4ED] border-[#208253] text-[#1E5D42]'
                      : 'bg-[#FAF5EF] border-[#E9DACB] text-[#556862] hover:bg-[#F0E4D7]'
                  }`}
                >
                  👶 Удобно с коляской (пандус/лифт)
                </button>

                <button
                  type="button"
                  onClick={() => setOnlyWithDiscount((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    onlyWithDiscount
                      ? 'bg-[#FEECEB] border-[#E58A7D] text-[#B84A39]'
                      : 'bg-[#FAF5EF] border-[#E9DACB] text-[#556862] hover:bg-[#F0E4D7]'
                  }`}
                >
                  ❤️ Со скидками за «Сердечки»
                </button>
              </div>

              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#8C9C96] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Поиск по улице, названию, кружку..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-8 py-2 rounded-xl bg-[#FAF5EF] border border-[#E8DDD1] text-xs text-[#1E3029] placeholder-[#8C9C96] focus:outline-none focus:border-[#34785D]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#8C9C96] hover:text-[#1E3029] cursor-pointer"
                    aria-label="Очистить поиск"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Карта + Карточка выбранного объекта */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Карта Leaflet */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-3 border border-[#EDE2D5] shadow-sm">
              <div className="h-[460px] sm:h-[520px] lg:h-[620px] w-full">
                <LeafletMap
                  institutions={filteredInstitutions}
                  selectedInstitution={selectedInst}
                  onSelectInstitution={(inst) => setSelectedInst(inst)}
                  center={mapDefaultCenter}
                  zoom={13}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 px-2 text-xs text-[#556862]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
                  <span>
                    Показано учреждений на карте:{' '}
                    <b>{filteredInstitutions.length}</b>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowProposalModal(true)}
                  className="font-bold text-[#208253] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Предложить новый объект в реестр</span>
                </button>
              </div>
            </div>

            {/* Правая колонка */}
            <div className="lg:col-span-4 space-y-4">
              {selectedInst ? (
                <div className="bg-white rounded-3xl overflow-hidden border border-[#EDE2D5] shadow-sm space-y-3">
                  <div className="relative h-48 w-full bg-[#EDE2D5] overflow-hidden">
                    <img
                      src={selectedInst.image_url}
                      alt={selectedInst.name}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      loading="eager"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        toggleFavorite(selectedInst.id);
                        showToast(
                          favorites.includes(selectedInst.id)
                            ? 'Удалено из избранного'
                            : 'Добавлено в избранное'
                        );
                      }}
                      className={`absolute top-3 right-3 p-2.5 rounded-full bg-white/90 backdrop-blur-sm transition-colors shadow-sm cursor-pointer ${
                        favorites.includes(selectedInst.id)
                          ? 'text-[#D96B5D]'
                          : 'text-[#8C9C96] hover:text-[#1E3029]'
                      }`}
                      title="Добавить в избранное"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          favorites.includes(selectedInst.id)
                            ? 'fill-current'
                            : ''
                        }`}
                      />
                    </button>

                    {selectedInst.free_spots !== undefined &&
                      selectedInst.free_spots > 0 && (
                        <div className="absolute bottom-3 left-3 bg-[#208253] text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                          Свободных мест: {selectedInst.free_spots}
                        </div>
                      )}
                  </div>

                  <div className="p-5 pt-1 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#556862] bg-[#F5EEE6] px-3 py-1 rounded-full">
                        {selectedInst.type === 'kindergarten' &&
                          'Детский ясли-сад'}
                        {selectedInst.type === 'polyclinic' &&
                          'Медицинское учреждение'}
                        {selectedInst.type === 'development_center' &&
                          'Развивающий центр'}
                        {selectedInst.type === 'hobby_club' &&
                          'Кружки и секции'}
                        {selectedInst.type === 'one_window' &&
                          'Служба «Одно окно»'}
                        {selectedInst.type === 'maternity_store' &&
                          'Магазин для мам и малышей'}
                        {selectedInst.type === 'leisure_food' &&
                          'Досуг и питание'}
                        {selectedInst.type === 'family_center' &&
                          'Семейный центр'}
                      </span>

                      {selectedInst.rating && selectedInst.reviews_count ? (
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{selectedInst.rating}</span>
                          <span className="text-[#8C9C96] font-normal text-[11px]">
                            ({selectedInst.reviews_count})
                          </span>
                        </div>
                      ) : selectedInst.verified_source ? (
                        <span className="text-[10.5px] font-bold text-[#208253] bg-[#EAF4ED] px-2.5 py-0.5 rounded-full truncate max-w-[160px]">
                          ✓ {selectedInst.verified_source}
                        </span>
                      ) : null}
                    </div>

                    <h2 className="font-extrabold text-lg text-[#1E3029] leading-tight">
                      {selectedInst.name}
                    </h2>

                    <p className="text-xs text-[#556862] leading-relaxed">
                      {selectedInst.description}
                    </p>

                    {/* Статус очереди или скидка партнёра */}
                    {selectedInst.queue_status_label && (
                      <div className="px-3 py-2 rounded-xl bg-[#EAF4ED] border border-[#CFE4D8] text-[11px] font-bold text-[#1E5D42]">
                        {selectedInst.queue_status_label}
                      </div>
                    )}

                    {selectedInst.partner_discount && (
                      <button
                        type="button"
                        onClick={() => setIsRewardsModalOpen(true)}
                        className="w-full px-3 py-2 rounded-xl bg-[#FEECEB] hover:bg-[#FDE0DC] border border-[#F5CFC9] text-[11px] font-bold text-[#B84A39] flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Ticket className="w-3.5 h-3.5" />
                          <span>
                            Бонус «Родныя»: {selectedInst.partner_discount}
                          </span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Доступность для колясок */}
                    {(selectedInst.has_ramp ||
                      selectedInst.has_elevator ||
                      selectedInst.has_mother_child_room) && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {selectedInst.has_ramp && (
                          <span className="text-[10.5px] font-semibold px-2.5 py-1 rounded-full bg-[#EBF5EE] text-[#208253]">
                            ♿ Пандус подтверждён
                          </span>
                        )}
                        {selectedInst.has_elevator && (
                          <span className="text-[10.5px] font-semibold px-2.5 py-1 rounded-full bg-[#EBF3FB] text-[#2F6D9E]">
                            🛗 Лифт
                          </span>
                        )}
                        {selectedInst.has_mother_child_room && (
                          <span className="text-[10.5px] font-semibold px-2.5 py-1 rounded-full bg-[#FDF0EC] text-[#C56557]">
                            🍼 Комната мамы и ребёнка
                          </span>
                        )}
                      </div>
                    )}

                    {selectedInst.accessibility_note && (
                      <div className="px-3 py-1.5 rounded-xl bg-[#F8F3EC] border border-[#E9DACB] text-[11px] text-[#556862]">
                        {selectedInst.accessibility_note}
                      </div>
                    )}

                    {/* Мета-строки */}
                    <div className="space-y-2 pt-2 text-xs text-[#556862] border-t border-[#F0E4D7]">
                      {selectedInst.age_range && (
                        <div className="flex items-center gap-2">
                          <Baby className="w-3.5 h-3.5 text-[#34785D] shrink-0" />
                          <span className="font-medium text-[#1E3029]">
                            Возраст: {selectedInst.age_range}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-[#34785D] shrink-0" />
                        <span className="font-medium text-[#1E3029]">
                          {selectedInst.groups_info || '14 групп, 16 в группе'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#34785D] shrink-0" />
                        <a
                          href={`tel:${selectedInst.phone
                            .split(',')[0]
                            .replace(/[^\d+]/g, '')}`}
                          className="font-bold text-[#1E3029] hover:underline"
                        >
                          {selectedInst.phone}
                        </a>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#34785D] shrink-0" />
                        <span>{selectedInst.work_hours}</span>
                      </div>

                      <div className="flex items-start gap-2 pt-0.5 text-[11px]">
                        <MapPin className="w-3.5 h-3.5 text-[#34785D] shrink-0 mt-0.5" />
                        <span>
                          {selectedInst.address}, {selectedInst.city}
                        </span>
                      </div>
                    </div>

                    {selectedInst.has_online_admin ? (
                      <div className="p-3.5 rounded-2xl bg-[#EAF4ED] border border-[#BDE0C8] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1E5D42]">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Администратор онлайн</span>
                          </span>
                          <span className="text-[10px] font-semibold text-[#34785D] bg-white px-2 py-0.5 rounded-full border border-[#BDE0C8]">
                            {selectedInst.admin_role === 'kindergarten_admin'
                              ? 'Заведующая'
                              : selectedInst.admin_role === 'hobby_admin'
                              ? 'Руководитель'
                              : selectedInst.admin_role === 'doctor'
                              ? 'Врач'
                              : 'Специалист'}
                          </span>
                        </div>

                        <div className="text-xs text-[#283D38]">
                          <span className="font-bold block text-[#1E3029]">
                            {selectedInst.admin_name}
                          </span>
                        </div>

                        <Link
                          href={`/chats?institutionId=${
                            selectedInst.id
                          }&adminName=${encodeURIComponent(
                            selectedInst.admin_name || 'Администратор'
                          )}&org=${encodeURIComponent(
                            selectedInst.name
                          )}&adminRole=${encodeURIComponent(
                            selectedInst.admin_role || ''
                          )}`}
                          className="w-full py-2.5 rounded-xl bg-[#208253] hover:bg-[#186842] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Написать в чат учреждения</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="p-3 rounded-2xl bg-[#F8F3EC] border border-[#E9DACB] space-y-1 text-xs text-[#6B7C77]">
                        <div className="flex items-center gap-1.5 text-[#7A5B3E] font-bold text-[11px]">
                          <Info className="w-3.5 h-3.5 shrink-0" />
                          <span>Запись по телефону или через «Одно окно»</span>
                        </div>
                        <p className="text-[11px] leading-relaxed">
                          Телефон:{' '}
                          <a
                            href={`tel:${selectedInst.phone
                              .split(',')[0]
                              .replace(/[^\d+]/g, '')}`}
                            className="font-bold text-[#1E3029] underline"
                          >
                            {selectedInst.phone}
                          </a>
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsApplyModalOpen(true)}
                        className="flex-1 py-3 rounded-2xl bg-[#208253] hover:bg-[#186842] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Подать заявку</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          showToast(
                            `Напоминание о «${selectedInst.name}» добавлено в ваш семейный календарь.`
                          );
                        }}
                        className="p-3 rounded-2xl bg-[#F5EEE6] hover:bg-[#EAE0D5] text-[#1E3029] transition-colors cursor-pointer"
                        title="Добавить в календарь семьи"
                      >
                        <Calendar className="w-4 h-4 text-[#556862]" />
                      </button>

                      {selectedInst.website_url && (
                        <a
                          href={selectedInst.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3 rounded-2xl bg-[#F5EEE6] hover:bg-[#EAE0D5] text-[#1E3029] transition-colors cursor-pointer"
                          title="Официальный сайт учреждения"
                        >
                          <ExternalLink className="w-4 h-4 text-[#556862]" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-6 border border-[#EDE2D5] shadow-sm text-center space-y-3">
                  <Search className="w-8 h-8 text-[#8C9C96] mx-auto" />
                  <h3 className="font-bold text-sm text-[#1E3029]">
                    По выбранным фильтрам мест не найдено
                  </h3>
                  <p className="text-xs text-[#6B7C77]">
                    Попробуйте выбрать другой возраст, интерес или переключить регион на «Вся Беларусь».
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-4 py-2 rounded-xl bg-[#208253] text-white text-xs font-bold cursor-pointer"
                  >
                    Сбросить фильтры
                  </button>
                </div>
              )}

              {/* Список подходящих объектов */}
              <div className="bg-white rounded-3xl p-5 border border-[#EDE2D5] shadow-sm space-y-3">
                <h3 className="text-xs font-bold text-[#6B7C77] uppercase tracking-wider">
                  ПОДХОДЯЩИЕ МЕСТА РЯДОМ ({recommendedInstitutions.length}):
                </h3>

                {recommendedInstitutions.length === 0 ? (
                  <p className="text-xs text-[#8C9C96]">
                    Список пуст — ослабьте фильтры выше.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    {recommendedInstitutions.map((item) => {
                      const isSelected = selectedInst?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedInst(item)}
                          className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#EAF4ED] border-[#34785D] shadow-sm'
                              : 'bg-[#F8F3EC] hover:bg-[#EFE8DD] border-[#EFE5DB]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-0.5 min-w-0">
                              <span className="font-bold text-xs text-[#1E3029] block truncate">
                                {item.name}
                              </span>
                              <span className="text-[11px] text-[#6B7C77] block truncate">
                                {item.address} • {item.city}
                              </span>
                              {item.partner_discount && (
                                <span className="inline-block text-[10px] font-bold text-[#C56557] mt-0.5">
                                  {item.partner_discount}
                                </span>
                              )}
                            </div>

                            {item.free_spots !== undefined &&
                              item.free_spots > 0 && (
                                <span className="text-[10px] bg-[#208253] text-white px-2 py-0.5 rounded-full font-bold shrink-0">
                                  {item.free_spots} мест
                                </span>
                              )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Нижние карточки: Бонусные «Сердечки» + Семейный профиль для двоих */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="bg-[#FFFDF9] rounded-3xl p-5 border border-[#F3DDD5] shadow-sm flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C56557]">
                    <Heart className="w-4 h-4 fill-[#E58A7D] text-[#E58A7D]" />
                    <span>Бонусная программа «Сердечки»</span>
                  </div>
                  <h3 className="font-extrabold text-base text-[#1E3029]">
                    У вас накоплено: {heartsBalance} ❤️
                  </h3>
                  <p className="text-xs text-[#556862] leading-relaxed">
                    Обменивайте сердечки на пилотные скидки в магазине «Детмир» (ул. Сухого, 2), Аптеке № 102 «Фармация», бассейне «Дельфин», ДК «Гомсельмаш», сетях «Шаговита» и «МамаМаркет».
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsRewardsModalOpen(true)}
                className="w-full sm:w-fit px-4 py-2.5 rounded-2xl bg-[#E58A7D] hover:bg-[#D56E5F] text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Ticket className="w-4 h-4" />
                <span>Обменять сердечки на скидки</span>
              </button>
            </div>

            <div className="bg-[#FFFDF9] rounded-3xl p-5 border border-[#DDEBE1] shadow-sm flex flex-col justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#208253]">
                  <Users className="w-4 h-4" />
                  <span>Семейный профиль для двоих</span>
                </div>
                <h3 className="font-extrabold text-base text-[#1E3029]">
                  {familyPartners.length > 0
                    ? `Подключено близких: ${familyPartners.length}`
                    : 'Подключите папу или бабушку'}
                </h3>
                <p className="text-xs text-[#556862] leading-relaxed">
                  Делитесь календарём врачей, прививками, очередью в детский сад и распределяйте бытовые задачи в одном профиле.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href="/dashboard"
                  className="px-4 py-2.5 rounded-2xl bg-[#208253] hover:bg-[#196b44] text-white text-xs font-bold transition-colors inline-flex items-center gap-2"
                >
                  <span>Открыть семейный доступ</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/family"
                  className="px-4 py-2.5 rounded-2xl bg-[#F8F1E8] hover:bg-[#EDE2D4] text-[#283D38] text-xs font-bold transition-colors"
                >
                  Календарь семьи
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Footer (desktop) */}
      <div className="hidden md:block">
        <Footer />
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="block md:hidden fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-slate-100 h-16 flex justify-around items-center z-40 px-2 shadow-lg rounded-b-[36px]">
        <Link
          href="/"
          className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
        >
          <Home className="w-5 h-5 stroke-[1.8]" />
          <span className="text-[10px] mt-1 font-medium">Главная</span>
        </Link>

        <Link
          href="/services"
          className="flex flex-col items-center justify-center text-[#208253] font-bold relative"
        >
          <LayoutGrid className="w-5 h-5 stroke-[2.5]" />
          <span className="text-[10px] mt-1 font-bold text-[#208253]">
            Сервисы
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#208253] absolute -bottom-1" />
        </Link>

        <Link
          href="/chats"
          className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] relative transition-colors"
        >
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

        <Link
          href="/dashboard"
          className="flex flex-col items-center justify-center text-[#8C9C96] hover:text-[#283D38] transition-colors"
        >
          <User className="w-5 h-5 stroke-[1.8]" />
          <span className="text-[10px] mt-1 font-medium">Профиль</span>
        </Link>
      </nav>

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-[#1E3029] text-white px-5 py-3 rounded-2xl shadow-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#438C5B]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Модалка «Сердечки» и витрина скидок */}
      <HeartsRewardsModal
        isOpen={isRewardsModalOpen}
        onClose={() => setIsRewardsModalOpen(false)}
      />

      {/* Modal 1: Подать заявку в учреждение */}
      {isApplyModalOpen && selectedInst && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] rounded-4xl max-w-md w-full p-6 sm:p-8 border border-[#F0E4D7] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0E4D7]">
              <div>
                <h3 className="font-bold text-base text-[#1E3029]">
                  Подача заявки в «{selectedInst.name}»
                </h3>
                <p className="text-[11px] text-[#6B7C77]">
                  Служба «Одно окно» • {selectedInst.district || selectedInst.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsApplyModalOpen(false)}
                className="w-7 h-7 rounded-full bg-[#F0E4D7] text-[#1E3029] flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {applySubmitted ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-[#208253] mx-auto animate-bounce" />
                <h4 className="font-bold text-sm text-[#1E3029]">
                  Заявление успешно зарегистрировано!
                </h4>
                <p className="text-xs text-[#6B7C77] max-w-sm mx-auto">
                  Предварительная заявка сохранена. Официальная постановка в очередь по Железнодорожному району г. Гомеля оформляется через службу «Одно окно» (просп. Ленина, д. 32, тел. 142).
                </p>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-[#1E3029]">
                    Ребёнок для зачисления:
                  </label>
                  {childrenList.length > 0 ? (
                    <select
                      value={applyChildName}
                      onChange={(e) => setApplyChildName(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#1E3029]"
                    >
                      {childrenList.map((ch) => (
                        <option key={ch.id} value={ch.name}>
                          {ch.name} ({ch.birth_date})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      placeholder="ФИО ребёнка и дата рождения"
                      value={applyChildName}
                      onChange={(e) => setApplyChildName(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#1E3029]"
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[#1E3029]">
                    Контактный телефон родителя:
                  </label>
                  <input
                    type="text"
                    required
                    value={applyPhone}
                    onChange={(e) => setApplyPhone(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#1E3029]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[#1E3029]">
                    Комментарий или льгота:
                  </label>
                  <textarea
                    rows={3}
                    value={applyNotes}
                    onChange={(e) => setApplyNotes(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#1E3029]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-[#208253] hover:bg-[#186842] text-white font-bold text-xs shadow-sm transition-colors cursor-pointer"
                >
                  Отправить электронное заявление
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal 2: Предложить объект в экосистему */}
      {showProposalModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] rounded-4xl max-w-lg w-full p-6 sm:p-8 border border-[#F0E4D7] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0E4D7]">
              <div>
                <h3 className="font-bold text-base text-[#1E3029]">
                  Предложить учреждение или объект
                </h3>
                <p className="text-[11px] text-[#6B7C77]">
                  Добавьте детский сад, клинику или кружок в реестр Беларуси
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProposalModal(false)}
                className="w-7 h-7 rounded-full bg-[#F0E4D7] text-[#1E3029] flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {proposalSubmitted ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-[#208253] mx-auto animate-bounce" />
                <h4 className="font-bold text-sm text-[#1E3029]">
                  Спасибо за вашу инициативу!
                </h4>
                <p className="text-xs text-[#6B7C77] max-w-sm mx-auto">
                  Объект направлен на модерацию и после проверки появится на карте «Родныя».
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleProposalSubmit}
                className="space-y-3 text-xs"
              >
                <div className="space-y-1">
                  <label className="font-semibold text-[#1E3029]">
                    Название объекта:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Например: Ясли-сад № 136 или Студия творчества"
                    value={proposalForm.facility_name}
                    onChange={(e) =>
                      setProposalForm({
                        ...proposalForm,
                        facility_name: e.target.value,
                      })
                    }
                    className="w-full p-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#1E3029]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-[#1E3029]">
                      Город / Населённый пункт:
                    </label>
                    <input
                      type="text"
                      required
                      value={proposalForm.city}
                      onChange={(e) =>
                        setProposalForm({
                          ...proposalForm,
                          city: e.target.value,
                        })
                      }
                      className="w-full p-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#1E3029]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-[#1E3029]">
                      Категория:
                    </label>
                    <select
                      value={proposalForm.category}
                      onChange={(e) =>
                        setProposalForm({
                          ...proposalForm,
                          category: e.target.value,
                        })
                      }
                      className="w-full p-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#1E3029]"
                    >
                      <option value="kindergarten">Детский сад / ясли</option>
                      <option value="polyclinic">Поликлиника / клиника</option>
                      <option value="development_center">
                        Развивающий центр
                      </option>
                      <option value="hobby_club">Кружки и секции</option>
                      <option value="maternity_store">
                        Магазин для мам и малышей
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[#1E3029]">
                    Точный адрес:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Улица, номер дома, корпус"
                    value={proposalForm.address}
                    onChange={(e) =>
                      setProposalForm({
                        ...proposalForm,
                        address: e.target.value,
                      })
                    }
                    className="w-full p-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#1E3029]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[#1E3029]">
                    Описание удобств и доступности:
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Наличие пандуса для коляски, бассейна, развивающих занятий..."
                    value={proposalForm.description}
                    onChange={(e) =>
                      setProposalForm({
                        ...proposalForm,
                        description: e.target.value,
                      })
                    }
                    className="w-full p-2.5 rounded-xl bg-[#F8F1E8] border border-[#E9DACB] text-[#1E3029]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-[#208253] hover:bg-[#186842] text-white font-bold text-xs shadow-sm transition-colors cursor-pointer"
                >
                  Отправить объект на модерацию
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
