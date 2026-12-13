import {
  FamilyPriority,
  FamilyStage,
  OnboardingProfile,
  PregnancyInputMode,
} from '@/types';
import { BELARUS_BENEFITS_CONSTANTS } from '@/lib/constants/benefits';
import { calculatePregnancyStatus, WeekDetails } from '@/lib/calculations/pregnancy';

export interface StageOption {
  id: FamilyStage;
  title: string;
  shortTitle: string;
  subtitle: string;
  routeStep: number;
  bgClass: string;
  borderClass: string;
  badgeClass: string;
}

export interface PriorityOption {
  id: FamilyPriority;
  title: string;
  shortTitle: string;
  subtitle: string;
  href: string;
  bgClass: string;
  borderClass: string;
  accentBgClass: string;
}

export interface CityOption {
  city: string;
  shortName: string;
  region: string;
  isPilot?: boolean;
  badge?: string;
  defaultDistrict?: string;
}

export interface PersonalizedHomeCard {
  id: string;
  domain: FamilyPriority;
  title: string;
  subtitle: string;
  highlightValue?: string;
  highlightLabel?: string;
  ctaLabel: string;
  href: string;
  badgeText: string;
  imageSrc: string;
  bgClass: string;
  borderClass: string;
  accentBgClass: string;
  accentTextClass: string;
  isTopPriority?: boolean;
}

export const DOMAIN_CARD_IMAGES: Record<FamilyPriority, string> = {
  benefits: '/images/home/card-benefits.jpg',
  health: '/images/home/card-health.jpg',
  infrastructure: '/images/home/card-infrastructure.jpg',
  psychology: '/images/home/card-psychology.jpg',
};

export const DEFAULT_HOME_PROFILE: OnboardingProfile = {
  stage: 'child_under_3',
  priority: 'infrastructure',
  city: 'г. Гомель',
  district: 'район Сельмаш',
  completedAt: '',
  skipped: false,
};

export interface EffectivePregnancyInfo {
  lmpDate: string;
  currentWeek: number;
  currentDayOfWeek: number;
  trimester: 1 | 2 | 3;
  estimatedDueDate: string;
  daysPassed: number;
  daysLeft: number;
  progressPercent: number;
  weekDetails: WeekDetails;
}

export const STAGE_OPTIONS: StageOption[] = [
  {
    id: 'planning',
    title: 'Планируем пополнение',
    shortTitle: 'Планируем',
    subtitle: 'Анализы, подготовка и прогноз выплат',
    routeStep: 1,
    bgClass: 'bg-[#FDF0EC]',
    borderClass: 'border-[#F6DDD5]',
    badgeClass: 'bg-[#E58A7D] text-white',
  },
  {
    id: 'pregnant',
    title: 'Ожидаем малыша',
    shortTitle: 'Беременность',
    subtitle: 'Календарь недель, декрет и скрининги',
    routeStep: 2,
    bgClass: 'bg-[#EBF3FB]',
    borderClass: 'border-[#DAE8F6]',
    badgeClass: 'bg-[#2F6D9E] text-white',
  },
  {
    id: 'child_under_3',
    title: 'Ребёнок до 3 лет',
    shortTitle: 'До 3 лет',
    subtitle: 'Пособия до 3 лет, ясли, педиатр и опора',
    routeStep: 3,
    bgClass: 'bg-[#EAF4ED]',
    borderClass: 'border-[#D5E8D8]',
    badgeClass: 'bg-[#34785D] text-white',
  },
  {
    id: 'older_children',
    title: 'Старшие дети (3+)',
    shortTitle: 'Дети 3+',
    subtitle: 'Садики, кружки рядом, школа и льготы',
    routeStep: 5,
    bgClass: 'bg-[#F2EFF9]',
    borderClass: 'border-[#E6DCF2]',
    badgeClass: 'bg-[#8667AC] text-white',
  },
];

export const PRIORITY_OPTIONS: PriorityOption[] = [
  {
    id: 'benefits',
    title: 'Пособия и документы',
    shortTitle: 'Пособия',
    subtitle: 'Точный расчёт выплат и заявления в «Одно окно»',
    href: '/benefits',
    bgClass: 'bg-[#FCEEE9]',
    borderClass: 'border-[#F6DDD5]',
    accentBgClass: 'bg-[#E58A7D]',
  },
  {
    id: 'health',
    title: 'Здоровье и врачи',
    shortTitle: 'Здоровье',
    subtitle: 'Календарь недель, прививки и запись к специалистам',
    href: '/health',
    bgClass: 'bg-[#EBF3FB]',
    borderClass: 'border-[#DAE8F6]',
    accentBgClass: 'bg-[#2F6D9E]',
  },
  {
    id: 'psychology',
    title: 'Психологическая опора',
    shortTitle: 'Психология',
    subtitle: 'SOS-линии 24/7, медиация и профильные психологи',
    href: '/psychology',
    bgClass: 'bg-[#EBF4EE]',
    borderClass: 'border-[#DCECE1]',
    accentBgClass: 'bg-[#34785D]',
  },
  {
    id: 'infrastructure',
    title: 'Садики и кружки рядом',
    shortTitle: 'Рядом с домом',
    subtitle: 'Сады, секции, колясочная доступность, пилот Сельмаш',
    href: '/infrastructure',
    bgClass: 'bg-[#F3EDF9]',
    borderClass: 'border-[#E6DCF2]',
    accentBgClass: 'bg-[#8667AC]',
  },
];

export const CITY_OPTIONS: CityOption[] = [
  {
    city: 'г. Гомель',
    shortName: 'Гомель',
    region: 'Гомельская область',
    isPilot: true,
    badge: 'Пилот • Сельмаш',
    defaultDistrict: 'район Сельмаш',
  },
  {
    city: 'г. Минск',
    shortName: 'Минск',
    region: 'г. Минск',
  },
  {
    city: 'г. Брест',
    shortName: 'Брест',
    region: 'Брестская область',
  },
  {
    city: 'г. Гродно',
    shortName: 'Гродно',
    region: 'Гродненская область',
  },
  {
    city: 'г. Витебск',
    shortName: 'Витебск',
    region: 'Витебская область',
  },
  {
    city: 'г. Могилёв',
    shortName: 'Могилёв',
    region: 'Могилёвская область',
  },
];

function formatByn(value: number, fractionDigits = 2): string {
  const fixed = value.toFixed(fractionDigits);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return fractionDigits > 0 ? `${formattedInt},${decPart}` : formattedInt;
}

export function formatLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function lmpDateFromWeek(week: number): string {
  const clampedWeek = Math.min(40, Math.max(1, Math.round(week)));
  const now = new Date();
  const localToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Сдвигаем на середину выбранной недели, чтобы расчёт не зависел от времени суток
  const daysAgo = (clampedWeek - 1) * 7 + 3;
  const lmp = new Date(localToday.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  return formatLocalISODate(lmp);
}

export function getEffectivePregnancyInfo(
  profile: OnboardingProfile | null
): EffectivePregnancyInfo | null {
  if (!profile || profile.stage !== 'pregnant') return null;

  const lmpDate =
    profile.pregnancyLmpDate && /^\d{4}-\d{2}-\d{2}$/.test(profile.pregnancyLmpDate)
      ? profile.pregnancyLmpDate
      : lmpDateFromWeek(profile.pregnancyWeek || 21);

  return calculatePregnancyStatus(lmpDate);
}

export function previewPregnancyByInput(
  mode: PregnancyInputMode,
  week: number,
  lmpDate: string
): EffectivePregnancyInfo {
  const effectiveLmp =
    mode === 'lmp_date' && /^\d{4}-\d{2}-\d{2}$/.test(lmpDate)
      ? lmpDate
      : lmpDateFromWeek(week);
  return calculatePregnancyStatus(effectiveLmp);
}

export function cityToRegion(city?: string): string {
  if (!city) return 'Гомельская область';
  const normalized = city.trim().toLowerCase();

  const exact = CITY_OPTIONS.find((item) => item.city.toLowerCase() === normalized);
  if (exact) return exact.region;

  if (normalized.includes('минск') && !normalized.includes('област')) {
    return 'г. Минск';
  }
  if (normalized.includes('гомел') || normalized.includes('мозыр') || normalized.includes('жлобин') || normalized.includes('речиц') || normalized.includes('светлогор')) {
    return 'Гомельская область';
  }
  if (normalized.includes('брест') || normalized.includes('пинск') || normalized.includes('баранович') || normalized.includes('кобрин')) {
    return 'Брестская область';
  }
  if (normalized.includes('гродн') || normalized.includes('лид') || normalized.includes('слоним') || normalized.includes('волковыс')) {
    return 'Гродненская область';
  }
  if (normalized.includes('витебск') || normalized.includes('орш') || normalized.includes('полоцк') || normalized.includes('новополоцк')) {
    return 'Витебская область';
  }
  if (normalized.includes('могил') || normalized.includes('бобруйск') || normalized.includes('осипович') || normalized.includes('горк')) {
    return 'Могилёвская область';
  }
  if (normalized.includes('минск') || normalized.includes('борисов') || normalized.includes('солигорск') || normalized.includes('молодечн') || normalized.includes('жодин') || normalized.includes('слуцк')) {
    return 'Минская область';
  }

  return 'г. Минск';
}

export function regionToDefaultCity(region?: string): { city: string; district?: string } {
  if (!region) {
    return { city: 'г. Гомель', district: 'район Сельмаш' };
  }
  const normalized = region.trim().toLowerCase();

  const exactCity = CITY_OPTIONS.find((c) => c.city.toLowerCase() === normalized);
  if (exactCity) {
    return { city: exactCity.city, district: exactCity.defaultDistrict };
  }

  if (normalized.includes('гомел')) return { city: 'г. Гомель', district: 'район Сельмаш' };
  if (normalized.includes('брест')) return { city: 'г. Брест' };
  if (normalized.includes('гродн')) return { city: 'г. Гродно' };
  if (normalized.includes('витебск')) return { city: 'г. Витебск' };
  if (normalized.includes('могил')) return { city: 'г. Могилёв' };
  if (normalized.includes('минск')) return { city: 'г. Минск' };

  return { city: region };
}

export function getStageLabel(stage: FamilyStage): string {
  return STAGE_OPTIONS.find((s) => s.id === stage)?.title || 'Семья';
}

export function getPriorityLabel(priority: FamilyPriority): string {
  return PRIORITY_OPTIONS.find((p) => p.id === priority)?.title || 'Пособия и документы';
}

export function getRouteActiveStep(stage?: FamilyStage): number {
  if (!stage) return 2;
  return STAGE_OPTIONS.find((s) => s.id === stage)?.routeStep ?? 2;
}

export function getOrderedModuleIds(profile: OnboardingProfile | null): FamilyPriority[] {
  const defaultOrder: FamilyPriority[] = ['benefits', 'psychology', 'health', 'infrastructure'];
  if (!profile || profile.skipped) {
    return defaultOrder;
  }
  return [
    profile.priority,
    ...defaultOrder.filter((id) => id !== profile.priority),
  ];
}

export function getDailyMicroTip(profile: OnboardingProfile | null): string {
  if (!profile) {
    return 'для малыша 1–3 лет: больше движения!';
  }
  if (profile.stage === 'pregnant') {
    const info = getEffectivePregnancyInfo(profile);
    const week = info?.currentWeek || profile.pregnancyWeek || 21;
    return `для ${week}-й недели: прогулка и вода!`;
  }
  if (profile.stage === 'planning') {
    return 'подготовка: фолиевая кислота и сон!';
  }
  if (profile.stage === 'older_children') {
    return 'для детей 3+: 30 мин активных игр!';
  }
  return 'для малыша 1–3 лет: больше движения!';
}

export function getPersonalizedCards(profile: OnboardingProfile): PersonalizedHomeCard[] {
  const { BPM, SZP, FAMILY_CAPITAL_FORMATTED } = BELARUS_BENEFITS_CONSTANTS;
  const firstLumpSum = formatByn(10 * BPM + BPM); // 10 БПМ + учёт до 12 недель
  const secondLumpSum = formatByn(14 * BPM + BPM);
  const monthly1st = formatByn(0.35 * SZP);
  const monthly2nd = formatByn(0.40 * SZP);

  const cityDisplay =
    profile.district && profile.city === 'г. Гомель'
      ? profile.district
      : profile.city;

  const pregInfo = getEffectivePregnancyInfo(profile);

  let rawCards: Omit<PersonalizedHomeCard, 'imageSrc'>[] = [];

  if (profile.stage === 'planning') {
    rawCards = [
      {
        id: 'plan-health',
        domain: 'health',
        title: 'Подготовка и чек-лист анализов',
        subtitle: 'Фолиевая кислота, осмотр и запись к врачам',
        highlightValue: 'Минздрав РБ',
        highlightLabel: 'Программа подготовки',
        ctaLabel: 'Открыть',
        href: '/health',
        badgeText: 'Здоровье и врачи',
        bgClass: 'bg-[#EBF3FB]',
        borderClass: 'border-[#DAE8F6]',
        accentBgClass: 'bg-[#2F6D9E]',
        accentTextClass: 'text-[#2F6D9E]',
      },
      {
        id: 'plan-benefits',
        domain: 'benefits',
        title: 'Прогноз выплат при рождении',
        subtitle: `Поддержка от ${firstLumpSum} BYN разово и ${monthly1st} BYN/мес`,
        highlightValue: `от ${firstLumpSum} BYN`,
        highlightLabel: `разово + ${monthly1st} BYN/мес`,
        ctaLabel: 'Рассчитать',
        href: '/benefits',
        badgeText: 'Пособия и документы',
        bgClass: 'bg-[#FCEEE9]',
        borderClass: 'border-[#F6DDD5]',
        accentBgClass: 'bg-[#E58A7D]',
        accentTextClass: 'text-[#C56557]',
      },
      {
        id: 'plan-psychology',
        domain: 'psychology',
        title: 'Тренажёр гармонии для пары',
        subtitle: 'Диалог без обвинений и совместный семейный бюджет',
        highlightValue: '3 практики',
        highlightLabel: 'Семейный щит и медиаторы',
        ctaLabel: 'Открыть',
        href: '/psychology',
        badgeText: 'Психологическая опора',
        bgClass: 'bg-[#EBF4EE]',
        borderClass: 'border-[#DCECE1]',
        accentBgClass: 'bg-[#34785D]',
        accentTextClass: 'text-[#34785D]',
      },
      {
        id: 'plan-infra',
        domain: 'infrastructure',
        title: `Инфраструктура рядом (${cityDisplay})`,
        subtitle: 'Женские консультации, ясли и семейные центры на карте',
        highlightValue: profile.city,
        highlightLabel: 'Доступная среда и маршруты',
        ctaLabel: 'На карту',
        href: '/infrastructure',
        badgeText: 'Социальный гид',
        bgClass: 'bg-[#F3EDF9]',
        borderClass: 'border-[#E6DCF2]',
        accentBgClass: 'bg-[#8667AC]',
        accentTextClass: 'text-[#8667AC]',
      },
    ];
  } else if (profile.stage === 'pregnant') {
    const week = pregInfo?.currentWeek || profile.pregnancyWeek || 21;
    const trimester = pregInfo?.trimester || 2;
    const daysLeft = pregInfo?.daysLeft ?? 130;
    const fruit = pregInfo?.weekDetails.baby_size_fruit || 'Спелое манго';

    rawCards = [
      {
        id: 'preg-health',
        domain: 'health',
        title: `${week}-я неделя • ${trimester} триместр`,
        subtitle: `Малыш как «${fruit}». Скрининги Минздрава РБ и сумка в роддом`,
        highlightValue: `~${daysLeft} дн.`,
        highlightLabel: 'до предполагаемой даты родов',
        ctaLabel: 'Открыть',
        href: '/health?tab=pregnancy',
        badgeText: 'Календарь недель',
        bgClass: 'bg-[#EBF3FB]',
        borderClass: 'border-[#DAE8F6]',
        accentBgClass: 'bg-[#2F6D9E]',
        accentTextClass: 'text-[#2F6D9E]',
      },
      {
        id: 'preg-benefits',
        domain: 'benefits',
        title: 'Декретные и учёт до 12 недель',
        subtitle: `Расчёт выплат (${firstLumpSum} BYN) и трекер «Декрет без бюрократии»`,
        highlightValue: `${firstLumpSum} BYN`,
        highlightLabel: `10 БПМ + до 12 нед. (2-й: ${secondLumpSum})`,
        ctaLabel: 'Рассчитать',
        href: '/benefits',
        badgeText: 'Пособия и документы',
        bgClass: 'bg-[#FCEEE9]',
        borderClass: 'border-[#F6DDD5]',
        accentBgClass: 'bg-[#E58A7D]',
        accentTextClass: 'text-[#C56557]',
      },
      {
        id: 'preg-psychology',
        domain: 'psychology',
        title: 'Перинатальный психолог и SOS',
        subtitle: 'Снижение тревоги перед родами, поддержка пары 24/7',
        highlightValue: '24/7',
        highlightLabel: 'Анонимная опора и специалисты РБ',
        ctaLabel: 'Открыть',
        href: '/psychology',
        badgeText: 'Семейный щит',
        bgClass: 'bg-[#EBF4EE]',
        borderClass: 'border-[#DCECE1]',
        accentBgClass: 'bg-[#34785D]',
        accentTextClass: 'text-[#34785D]',
      },
      {
        id: 'preg-infra',
        domain: 'infrastructure',
        title: `Роддома и «Одно окно» (${cityDisplay})`,
        subtitle: 'Маршруты без ступенек для колясок и сады заранее',
        highlightValue: profile.city,
        highlightLabel: 'Подготовка среды до рождения',
        ctaLabel: 'На карту',
        href: '/infrastructure',
        badgeText: 'Социальный гид',
        bgClass: 'bg-[#F3EDF9]',
        borderClass: 'border-[#E6DCF2]',
        accentBgClass: 'bg-[#8667AC]',
        accentTextClass: 'text-[#8667AC]',
      },
    ];
  } else if (profile.stage === 'child_under_3') {
    rawCards = [
      {
        id: 'u3-infra',
        domain: 'infrastructure',
        title: `Ясли, садики и кружки (${cityDisplay})`,
        subtitle: 'Подбор с отметками доступности для колясок и статусом очереди',
        highlightValue: profile.city === 'г. Гомель' ? 'Сельмаш' : profile.city,
        highlightLabel: 'Места рядом с домом',
        ctaLabel: 'Открыть',
        href: '/infrastructure',
        badgeText: 'Социальный гид',
        bgClass: 'bg-[#F3EDF9]',
        borderClass: 'border-[#E6DCF2]',
        accentBgClass: 'bg-[#8667AC]',
        accentTextClass: 'text-[#8667AC]',
      },
      {
        id: 'u3-benefits',
        domain: 'benefits',
        title: 'Пособие по уходу до 3 лет',
        subtitle: `Расчёт выплат (${monthly1st}–${monthly2nd} BYN/мес), ИП и полставки`,
        highlightValue: `${monthly1st} BYN`,
        highlightLabel: `в мес. на 1-го (${monthly2nd} на 2-го и далее)`,
        ctaLabel: 'Рассчитать',
        href: '/benefits',
        badgeText: 'Пособия и документы',
        bgClass: 'bg-[#FCEEE9]',
        borderClass: 'border-[#F6DDD5]',
        accentBgClass: 'bg-[#E58A7D]',
        accentTextClass: 'text-[#C56557]',
      },
      {
        id: 'u3-health',
        domain: 'health',
        title: 'Педиатры и прививки РБ',
        subtitle: 'Свободные окна к специалистам, онлайн-визит и вакцинация',
        highlightValue: 'До 3 лет',
        highlightLabel: 'График осмотров и прививок',
        ctaLabel: 'Открыть',
        href: '/health',
        badgeText: 'Здоровое поколение',
        bgClass: 'bg-[#EBF3FB]',
        borderClass: 'border-[#DAE8F6]',
        accentBgClass: 'bg-[#2F6D9E]',
        accentTextClass: 'text-[#2F6D9E]',
      },
      {
        id: 'u3-psychology',
        domain: 'psychology',
        title: 'Поддержка от выгорания и SOS',
        subtitle: 'Быстрая помощь психолога и распределение задач в семье',
        highlightValue: 'SOS 24/7',
        highlightLabel: 'Кризисный чат и медиация',
        ctaLabel: 'Открыть',
        href: '/psychology',
        badgeText: 'Семейный щит',
        bgClass: 'bg-[#EBF4EE]',
        borderClass: 'border-[#DCECE1]',
        accentBgClass: 'bg-[#34785D]',
        accentTextClass: 'text-[#34785D]',
      },
    ];
  } else {
    // older_children
    rawCards = [
      {
        id: 'old-infra',
        domain: 'infrastructure',
        title: `Садики, секции и школа (${cityDisplay})`,
        subtitle: 'Плавание, спорт, творчество и детсады с доступной средой',
        highlightValue: profile.city === 'г. Гомель' ? 'Сельмаш' : profile.city,
        highlightLabel: 'Подбор по возрасту и интересам',
        ctaLabel: 'Открыть',
        href: '/infrastructure',
        badgeText: 'Социальный гид',
        bgClass: 'bg-[#F3EDF9]',
        borderClass: 'border-[#E6DCF2]',
        accentBgClass: 'bg-[#8667AC]',
        accentTextClass: 'text-[#8667AC]',
      },
      {
        id: 'old-benefits',
        domain: 'benefits',
        title: 'Семейный капитал и льготы',
        subtitle: `Пособия на детей 3+, скидки на питание и капитал ${FAMILY_CAPITAL_FORMATTED} BYN`,
        highlightValue: `${FAMILY_CAPITAL_FORMATTED} BYN`,
        highlightLabel: 'Семейный капитал и льготы РБ',
        ctaLabel: 'Проверить',
        href: '/benefits',
        badgeText: 'Пособия и документы',
        bgClass: 'bg-[#FCEEE9]',
        borderClass: 'border-[#F6DDD5]',
        accentBgClass: 'bg-[#E58A7D]',
        accentTextClass: 'text-[#C56557]',
      },
      {
        id: 'old-health',
        domain: 'health',
        title: 'Врачи, логопед и ревакцинация',
        subtitle: 'Справки в сад и школу, узкие специалисты и календарь прививок',
        highlightValue: 'Осмотры',
        highlightLabel: 'Педиатр и логопед-дефектолог',
        ctaLabel: 'Открыть',
        href: '/health',
        badgeText: 'Здоровое поколение',
        bgClass: 'bg-[#EBF3FB]',
        borderClass: 'border-[#DAE8F6]',
        accentBgClass: 'bg-[#2F6D9E]',
        accentTextClass: 'text-[#2F6D9E]',
      },
      {
        id: 'old-psychology',
        domain: 'psychology',
        title: 'Семейный психолог и медиатор',
        subtitle: 'Адаптация к саду и школе, бережный диалог и опора 24/7',
        highlightValue: '24/7',
        highlightLabel: 'Забота о климате в семье',
        ctaLabel: 'Открыть',
        href: '/psychology',
        badgeText: 'Семейный щит',
        bgClass: 'bg-[#EBF4EE]',
        borderClass: 'border-[#DCECE1]',
        accentBgClass: 'bg-[#34785D]',
        accentTextClass: 'text-[#34785D]',
      },
    ];
  }

  const cards: PersonalizedHomeCard[] = rawCards.map((c) => ({
    ...c,
    imageSrc: DOMAIN_CARD_IMAGES[c.domain],
  }));

  // Поднимаем выбранный приоритет на 1-е место
  const topIndex = cards.findIndex((c) => c.domain === profile.priority);
  if (topIndex > 0) {
    const [topCard] = cards.splice(topIndex, 1);
    cards.unshift(topCard);
  }
  if (cards.length > 0) {
    cards[0] = { ...cards[0], isTopPriority: true };
  }

  return cards;
}
