import {
  ChildAgeGroup,
  ChildInterestId,
  FamilyPartner,
  FamilyTask,
  Institution,
  PartnerReward,
} from '@/types';

/**
 * Проверенный пилотный каталог «Социального гида»:
 * г. Гомель, микрорайон Сельмаш и прилегающая часть Железнодорожного района (12 действующих объектов).
 * Примечание: бассейн «Нептун» (ул. Шоссейная, 41/43) закрыт на капитальный ремонт с 2023 г.,
 * поэтому в каталог включены действующие профильные объекты спорта и плавания.
 */
export const GOMEL_SELMASH_INSTITUTIONS: Institution[] = [
  {
    id: 'gomel-selmash-ds136',
    name: 'ГУО «Детский сад № 136 г. Гомеля»',
    type: 'kindergarten',
    address: 'просп. Космонавтов, д. 92А',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4562, 30.9542],
    phone: '+375 (232) 53-24-43, +375 (232) 63-25-82',
    work_hours: 'Пн–Пт: 07:30–18:00; Сб–Вс: выходной',
    description:
      'Государственное учреждение дошкольного образования в микрорайоне Сельмаш. Работают ясельные и дошкольные группы, пункт коррекционно-педагогической помощи (логопед), социально-психологическая служба и объединения по интересам.',
    image_url: '/images/institutions/kindergarten-162.avif',
    age_range: '1,5–6 лет (ясельные и дошкольные группы)',
    groups_info: 'Ясельные и дошкольные группы, логопед',
    specialties: ['Ясли и сад', 'Пункт логопеда', 'Психолог'],
    tags: ['Ясли с 1,5 лет', 'Логопед', 'Кружки для дошкольников'],
    has_ramp: false,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://ds136.by',
    has_online_admin: false,
    age_groups: ['1-3', '3-6'],
    interests: ['kindergarten'],
    queue_status_label: 'Очередь и места: служба «Одно окно» (просп. Ленина, 32)',
    accessibility_note:
      'Пандус: нет; лифт и комната матери и ребёнка — нет данных',
    verified_source: 'ds136.by',
  },
  {
    id: 'gomel-selmash-ds153',
    name: 'ГУО «Санаторный детский сад № 153 г. Гомеля»',
    type: 'kindergarten',
    address: 'ул. 50 лет Завода «Гомсельмаш», д. 9',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4505, 30.9612],
    phone: '+375 (232) 24-94-20, +375 (232) 23-71-19',
    work_hours:
      'Пн–Пт: 07:00–19:00; Сб–Вс: выходной (дежурные группы уточнять по тел.)',
    description:
      'Специализированное санаторное учреждение дошкольного образования для оздоровления часто и длительно болеющих детей в центре Сельмаша. Обеспечивается диетическое питание, лечебно-профилактические и закаливающие процедуры.',
    image_url: '/images/institutions/kindergarten-152.avif',
    age_range: '2–6 лет',
    groups_info: 'Санаторные оздоровительные группы',
    specialties: ['Санаторные группы', 'Диетпитание', 'Закаливание'],
    tags: ['Оздоровление детей', 'По заключению ВКК'],
    has_ramp: false,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://сансад153гомел.бел',
    has_online_admin: false,
    age_groups: ['1-3', '3-6'],
    interests: ['kindergarten'],
    queue_status_label: 'Очередь и направление ВКК: служба «Одно окно»',
    accessibility_note:
      'Пандус: нет; лифт и комната матери и ребёнка — нет данных',
    verified_source: 'сансад153гомел.бел',
  },
  {
    id: 'gomel-selmash-ds126',
    name: 'ГУО «Детский сад № 126 г. Гомеля»',
    type: 'kindergarten',
    address: 'ул. Якуба Коласа, д. 7А',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4458, 30.9662],
    phone: '+375 (232) 56-75-01, +375 (232) 56-75-02',
    work_hours:
      'Пн–Пт: 07:30–18:00 (санаторные группы: 06:30–18:30); Сб–Вс: выходной',
    description:
      'Расположен рядом с ДК «Гомсельмаш» и включает как обычные ясельные и дошкольные, так и санаторные группы с удлинённым графиком пребывания. Проводятся занятия по физическому воспитанию, развитию речи и консультации специалистов.',
    image_url: '/images/institutions/kindergarten-162.avif',
    age_range: '1,5–6 лет',
    groups_info: 'Ясельные, дошкольные и санаторные группы',
    specialties: ['Ясли с 1,5 лет', 'Санаторные группы', 'Развитие речи'],
    tags: ['Рядом с ДК Гомсельмаш', 'Группы до 18:30'],
    has_ramp: false,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://sadiki.by',
    has_online_admin: false,
    age_groups: ['1-3', '3-6'],
    interests: ['kindergarten'],
    queue_status_label: 'Очередь и места: служба «Одно окно» (просп. Ленина, 32)',
    accessibility_note:
      'Доступность для колясок: нет подтверждённых данных (уточнять по телефону)',
    verified_source: 'sadiki.by',
  },
  {
    id: 'gomel-selmash-polyclinic4',
    name: 'Филиал № 4 ГУЗ «Гомельская центральная городская детская клиническая поликлиника»',
    type: 'polyclinic',
    address: 'ул. Богданова, д. 12, корп. 3',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4541, 30.9717],
    phone: '+375 (232) 56-90-07, +375 (232) 56-85-89',
    work_hours: 'Пн–Пт: 07:00–20:00; Сб: 08:00–14:00; Вс: выходной',
    description:
      'Основная детская поликлиника, обслуживающая детское население микрорайона Сельмаш. Работают педиатрические отделения, узкие специалисты, лаборатория, кабинеты физиотерапии, ЭКГ, прививочный кабинет и отделение реабилитации.',
    image_url: '/images/institutions/polyclinic-1.avif',
    age_range: '0–18 лет',
    groups_info: 'Педиатрия, прививки, ЭКГ, реабилитация',
    specialties: ['Педиатрия', 'Прививочный кабинет', 'Реабилитация'],
    tags: ['Онлайн-запись talon.by', 'Узкие специалисты'],
    has_ramp: false,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://gcgdkp.by',
    has_online_admin: false,
    age_groups: ['0-1', '1-3', '3-6', '6-12'],
    interests: ['medical'],
    queue_status_label: 'Онлайн-запись к врачам: talon.by',
    accessibility_note: 'Доступность для колясок: нет подтверждённых данных',
    verified_source: 'gcgdkp.by',
  },
  {
    id: 'gomel-selmash-zhk8',
    name: 'Женская консультация ГУЗ «Гомельская городская клиническая поликлиника № 8»',
    type: 'polyclinic',
    address: 'ул. Героев-Подпольщиков, д. 13',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4662, 30.9722],
    phone: '+375 (232) 34-90-64, +375 (44) 573-42-79',
    work_hours: 'Пн–Пт: 07:00–20:00; Сб: 08:00–14:00; Вс: выходной',
    description:
      'Обслуживает женское население микрорайона Сельмаш. В структуре работают врачи акушеры-гинекологи, кабинет невынашивания беременности, кабинет УЗД, терапевт, психолог, процедурный кабинет для беременных и школа подготовки к родам.',
    image_url: '/images/institutions/polyclinic-pediatric.avif',
    age_range: 'Для будущих мам и женщин',
    groups_info: 'Ведение беременности, УЗД, школа родов',
    specialties: ['Ведение беременности', 'УЗИ и скрининги', 'Психолог'],
    tags: ['Постановка на учёт', 'Школа подготовки к родам'],
    has_ramp: false,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://ggkp8.by',
    has_online_admin: false,
    age_groups: ['0-1'],
    interests: ['medical'],
    queue_status_label: 'Ведение беременности и школа подготовки к родам',
    accessibility_note: 'Доступность для колясок: нет подтверждённых данных',
    verified_source: 'ggkp8.by',
  },
  {
    id: 'gomel-selmash-sdushor',
    name: 'СДЮШОР ППО ОАО «Гомсельмаш»',
    type: 'hobby_club',
    address: 'просп. Космонавтов, д. 49',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4534, 30.9668],
    phone: '+375 (232) 59-27-96, +375 (29) 105-42-69',
    work_hours:
      'Пн–Пт: 09:00–18:00 (администрация); залы и секции: 08:00–22:00',
    description:
      'Главная спортивная школа микрорайона Сельмаш на базе спортивного клуба «Гомсельмаш». Набор детей в секции: лёгкая атлетика, вольная борьба, настольный теннис, велоспорт, тяжёлая атлетика и другие виды; есть игровой и тренажёрный залы.',
    image_url: '/images/institutions/hobby-center.avif',
    age_range: 'с 6–7 лет (по виду спорта)',
    groups_info: 'Лёгкая атлетика, борьба, теннис, велоспорт',
    specialties: ['Детский спорт', 'Спортивные секции', 'Игровой зал'],
    tags: ['Олимпийский резерв', 'Секции с 6–7 лет'],
    has_ramp: false,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://sportfpb.by',
    has_online_admin: false,
    age_groups: ['6-12'],
    interests: ['swimming_sport'],
    accessibility_note: 'Доступность для колясок: нет подтверждённых данных',
    verified_source: 'sportfpb.by',
  },
  {
    id: 'gomel-delfin-pool',
    name: 'Плавательный бассейн «Дельфин» (ГУ «ГДЮСШ № 6»)',
    type: 'hobby_club',
    address: 'ул. Волгоградская, д. 5',
    city: 'г. Гомель',
    district: 'Советский район (ближайший действующий бассейн)',
    region: 'Гомельская область',
    coordinates: [52.4086, 30.9483],
    phone: '+375 (232) 55-00-65',
    work_hours: 'Пн–Вс: 09:00–22:00',
    description:
      'Новый современный плавательный комплекс (открыт в 2024 году; ближайший крупный действующий муниципальный бассейн на период капремонта бассейна «Нептун»). Имеются большая (25 м) и малая (детская) чаши, зал сухого плавания, группы обучения детей и семейные сеансы.',
    image_url: '/images/institutions/pool-olimpic.avif',
    age_range: 'с 5–6 лет (обучение плаванию и семейные сеансы)',
    groups_info: 'Чаша 25 м + малая детская чаша, сухое плавание',
    specialties: ['Обучение плаванию', 'Малая чаша', 'Семейные сеансы'],
    tags: ['Открыт в 2024 г.', 'Большая и детская чаши'],
    has_ramp: false,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://sportschool6.by',
    has_online_admin: false,
    age_groups: ['3-6', '6-12'],
    interests: ['swimming_sport'],
    queue_status_label:
      'Действующий бассейн (бассейн «Нептун» закрыт на капремонт)',
    accessibility_note: 'Доступность для колясок: нет подтверждённых данных',
    verified_source: 'sportschool6.by',
  },
  {
    id: 'gomel-selmash-ctdim',
    name: 'ГУО «Центр творчества детей и молодёжи Железнодорожного района г. Гомеля»',
    type: 'development_center',
    address: 'ул. 50 лет Заводу «Гомсельмаш», д. 24',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4487, 30.9583],
    phone: '+375 (232) 51-27-62, +375 (232) 51-27-63, +375 (232) 51-27-61',
    work_hours: 'Пн–Вс: 08:30–20:00 (по расписанию занятий)',
    description:
      'Крупнейшее государственное учреждение дополнительного образования непосредственно на Сельмаше. Работают бесплатные и платные кружки по хореографии, вокалу, изобразительному и декоративно-прикладному искусству, театру и подготовке к школе.',
    image_url: '/images/institutions/development-genius.avif',
    age_range: '4–18 лет',
    groups_info: 'Хореография, вокал, ИЗО, театр, подготовка к школе',
    specialties: ['Подготовка к школе', 'Танцы и вокал', 'ИЗО и театр'],
    tags: ['Бесплатные и платные кружки', '4–18 лет'],
    has_ramp: false,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://ctdim-jd-gomel.by',
    has_online_admin: false,
    age_groups: ['3-6', '6-12'],
    interests: ['creativity_dance', 'school_prep'],
    accessibility_note: 'Доступность для колясок: нет подтверждённых данных',
    verified_source: 'ctdim-jd-gomel.by',
  },
  {
    id: 'gomel-selmash-dk',
    name: 'Дворец культуры ОАО «Гомсельмаш» (ДК «Гомсельмаш»)',
    type: 'hobby_club',
    address: 'просп. Космонавтов, д. 22',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4481, 30.968],
    phone: '+375 (232) 63-35-38, +375 (232) 63-35-39, +375 (232) 59-25-73',
    work_hours: 'Пн–Вс: 08:30–22:00 (кружки и мероприятия по расписанию)',
    description:
      'Главный культурный центр микрорайона Сельмаш. Действуют детские образцовые и народные коллективы: эстрадные и бальные танцы, вокальные студии, цирковая студия, театральные и художественные кружки, регулярно проходят детские спектакли и праздники.',
    image_url: '/images/institutions/hobby-center.avif',
    age_range: 'с 3–4 лет',
    groups_info: 'Танцы, вокал, цирковая и театральная студии',
    specialties: ['Эстрадные и бальные танцы', 'Вокал и ИЗО', 'Спектакли'],
    tags: ['Пандус у входа', 'Образцовые коллективы'],
    has_ramp: true,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://lepshy.by',
    has_online_admin: false,
    age_groups: ['3-6', '6-12'],
    interests: ['creativity_dance'],
    accessibility_note:
      'Пандус: да (доступный вход); лифт: нет; комната матери и ребёнка — нет данных',
    verified_source: 'lepshy.by / Яндекс Карты',
  },
  {
    id: 'gomel-selmash-detmir',
    name: 'Магазин детских товаров «Детмир» (ООО «Детмир БЕЛ»)',
    type: 'maternity_store',
    address: 'ул. Сухого, д. 2 (ТЦ)',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4656, 30.9714],
    phone: '+375 (17) 397-00-01',
    work_hours: 'Пн–Вс: 10:00–21:00',
    description:
      'Крупный действующий сетевой магазин детских товаров в микрорайоне Сельмаш. В продаже детское питание, смеси, подгузники, средства гигиены для новорождённых, коляски, автокресла, детская одежда, обувь и игрушки.',
    image_url: '/images/institutions/baby-store-minsk.avif',
    age_range: '0–14 лет',
    groups_info: 'Питание, подгузники, коляски, одежда и обувь',
    specialties: ['Детское питание и смеси', 'Коляски и автокресла', 'Одежда 0–14'],
    tags: ['Ежедневно до 21:00', 'Товары для новорождённых'],
    has_ramp: false,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://detmir.by',
    has_online_admin: false,
    age_groups: ['0-1', '1-3', '3-6', '6-12'],
    interests: ['kids_shops'],
    accessibility_note: 'Доступность для колясок: нет подтверждённых данных',
    verified_source: 'detmir.by',
  },
  {
    id: 'gomel-selmash-pharm102',
    name: 'Аптека № 102 Гомельского УП «Фармация»',
    type: 'maternity_store',
    address: 'ул. Богданова, д. 12, корп. 2',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4545, 30.9727],
    phone: '+375 (232) 32-59-49',
    work_hours: 'Пн–Пт: 08:00–20:00; Сб–Вс: 09:00–17:00 (уточнять по телефону)',
    description:
      'Государственная аптека рядом с детской поликлиникой (филиалом № 4). В ассортименте детские лекарственные формы, витамины, уходовая косметика для младенцев, подгузники, соски, бутылочки и специализированное детское питание; отпуск по льготным и электронным рецептам.',
    image_url: '/images/institutions/baby-store-minsk.avif',
    age_range: '0–18 лет (товары для младенцев и детей)',
    groups_info: 'Льготные и электронные рецепты, детская аптечка',
    specialties: ['Льготные рецепты', 'Уход за младенцами', 'Детское питание'],
    tags: ['Пандус: да (1-й этаж)', 'Рядом с поликлиникой № 4'],
    has_ramp: true,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://gomelpharm.by',
    has_online_admin: false,
    age_groups: ['0-1', '1-3', '3-6', '6-12'],
    interests: ['kids_shops', 'medical'],
    accessibility_note:
      'Пандус: да, 1-й этаж (лифт не требуется); комнаты матери и ребёнка нет',
    verified_source: 'gomelpharm.by / Яндекс Карты',
  },
  {
    id: 'gomel-zhd-onewindow',
    name: 'Служба «Одно окно» администрации Железнодорожного района г. Гомеля',
    type: 'one_window',
    address:
      'просп. Ленина, д. 32 (основное здание администрации — просп. Победы, д. 19)',
    city: 'г. Гомель',
    district: 'Железнодорожный район (Сельмаш)',
    region: 'Гомельская область',
    coordinates: [52.4292, 30.9975],
    phone: '+375 (232) 33-99-40, единый 142',
    work_hours:
      'Пн, Ср, Пт: 08:00–17:00; Вт, Чт: 11:00–20:00; Сб: 09:00–13:00; Вс: выходной',
    description:
      'Приём заявлений и выдача решений для семей Железнодорожного района (включая Сельмаш): постановка ребёнка на очередь в детский сад, оформление удостоверения многодетной семьи, назначение семейного капитала, пособий и постановка на учёт нуждающихся в жилье.',
    image_url: '/images/institutions/one-window-minsk.avif',
    age_range: '0–18 лет (оформление документов и пособий)',
    groups_info: 'Без обеденного перерыва; единый справочный 142',
    specialties: ['Очередь в сад', 'Семейный капитал', 'Пособия и удостоверения'],
    tags: ['Пандус (1-й этаж)', 'Вт и Чт до 20:00', 'Справочный 142'],
    has_ramp: true,
    has_elevator: false,
    has_mother_child_room: false,
    website_url: 'https://arw.gov.by',
    has_online_admin: false,
    age_groups: ['0-1', '1-3', '3-6', '6-12'],
    interests: ['one_window', 'kindergarten'],
    queue_status_label:
      'Приём заявлений: очередь в детсады Сельмаша, пособия, семейный капитал',
    accessibility_note:
      'Пандус: да, 1-й этаж (безбарьерная среда); комната матери и ребёнка — нет данных',
    verified_source: 'arw.gov.by / gdgomel.by',
  },
];

export const CHILD_AGE_OPTIONS: { id: ChildAgeGroup; label: string; hint: string }[] = [
  { id: 'all', label: 'Любой возраст', hint: 'Все программы' },
  { id: '0-1', label: '0–1 год', hint: 'Груднички и мамы' },
  { id: '1-3', label: '1–3 года', hint: 'Ясли и раннее развитие' },
  { id: '3-6', label: '3–6 лет', hint: 'Сад и подготовка' },
  { id: '6-12', label: '6–12 лет', hint: 'Школа и секции' },
];

export const CHILD_INTEREST_OPTIONS: { id: ChildInterestId; label: string }[] = [
  { id: 'all', label: 'Все интересы' },
  { id: 'kindergarten', label: 'Ясли / детский сад' },
  { id: 'swimming_sport', label: 'Плавание и спорт' },
  { id: 'creativity_dance', label: 'Творчество и танцы' },
  { id: 'school_prep', label: 'Подготовка к школе' },
  { id: 'kids_shops', label: 'Детские магазины и аптека' },
  { id: 'medical', label: 'Поликлиники и ЖК' },
  { id: 'one_window', label: '«Одно окно» и очередь' },
];

export function matchesChildAge(inst: Institution, age: ChildAgeGroup): boolean {
  if (age === 'all') return true;
  if (inst.age_groups && inst.age_groups.length > 0) {
    return inst.age_groups.includes(age);
  }

  const rangeText = `${inst.age_range || ''} ${inst.description}`.toLowerCase();
  if (age === '0-1') {
    return (
      inst.type === 'polyclinic' ||
      inst.type === 'maternity_store' ||
      inst.type === 'one_window' ||
      inst.type === 'family_center' ||
      rangeText.includes('груднич') ||
      rangeText.includes('новорож') ||
      rangeText.includes('0-') ||
      rangeText.includes('0–')
    );
  }
  if (age === '1-3') {
    return (
      inst.type === 'kindergarten' ||
      inst.type === 'development_center' ||
      inst.type === 'polyclinic' ||
      inst.type === 'maternity_store' ||
      inst.type === 'leisure_food' ||
      inst.type === 'one_window'
    );
  }
  if (age === '3-6') {
    return inst.type !== 'crisis_center';
  }
  return (
    inst.type === 'hobby_club' ||
    inst.type === 'development_center' ||
    inst.type === 'polyclinic' ||
    inst.type === 'maternity_store' ||
    inst.type === 'one_window' ||
    inst.type === 'leisure_food'
  );
}

export function matchesChildInterest(
  inst: Institution,
  interest: ChildInterestId
): boolean {
  if (interest === 'all') return true;
  if (inst.interests && inst.interests.length > 0) {
    return inst.interests.includes(interest);
  }

  const haystack = [
    inst.name,
    inst.description,
    ...(inst.specialties || []),
    ...(inst.tags || []),
  ]
    .join(' ')
    .toLowerCase();

  switch (interest) {
    case 'kindergarten':
      return inst.type === 'kindergarten';
    case 'swimming_sport':
      return (
        haystack.includes('плаван') ||
        haystack.includes('бассейн') ||
        haystack.includes('спорт') ||
        haystack.includes('гимнаст')
      );
    case 'creativity_dance':
      return (
        inst.type === 'hobby_club' ||
        haystack.includes('творчеств') ||
        haystack.includes('танц') ||
        haystack.includes('рисован') ||
        haystack.includes('хореограф')
      );
    case 'school_prep':
      return (
        inst.type === 'development_center' ||
        haystack.includes('подготовк') ||
        haystack.includes('школ') ||
        haystack.includes('монтессори') ||
        haystack.includes('логопед')
      );
    case 'kids_shops':
      return inst.type === 'maternity_store';
    case 'medical':
      return inst.type === 'polyclinic';
    case 'one_window':
      return inst.type === 'one_window';
    default:
      return true;
  }
}

export function isStrollerFriendly(inst: Institution): boolean {
  return Boolean(inst.has_ramp || inst.has_elevator);
}

/**
 * Пилотная витрина предложений программы «Сердечки» на базе реальных локаций.
 */
export const PARTNER_REWARDS: PartnerReward[] = [
  {
    id: 'rew-detmir-selmash',
    partnerName: 'Магазин детских товаров «Детмир» (Сельмаш)',
    category: 'shop',
    city: 'Гомель, ул. Сухого, д. 2 (ТЦ)',
    discountLabel: '-15%',
    title: 'Скидка 15% на товары для новорождённых и одежду',
    description:
      'Пилотное предложение: подгузники, детское питание, коляски, автокресла и одежда 0–14 лет.',
    costHearts: 50,
    badge: 'Пилот Сельмаш',
    codePrefix: 'DETM',
  },
  {
    id: 'rew-pharm102-selmash',
    partnerName: 'Аптека № 102 «Фармация» (Сельмаш)',
    category: 'pharmacy',
    city: 'Гомель, ул. Богданова, д. 12, корп. 2',
    discountLabel: '-7%',
    title: 'Бонус 7% на уходовые средства и детскую аптечку',
    description:
      'Пилотное предложение рядом с детской поликлиникой № 4: витамины для мам, подгузники, соски и средства ухода за младенцем.',
    costHearts: 25,
    badge: 'Пилот Сельмаш',
    codePrefix: 'FARM',
  },
  {
    id: 'rew-delfin-pool',
    partnerName: 'Плавательный бассейн «Дельфин» (ГДЮСШ № 6)',
    category: 'sport',
    city: 'Гомель, ул. Волгоградская, д. 5',
    discountLabel: '-20%',
    title: 'Скидка 20% на семейный сеанс или детское занятие',
    description:
      'Пилотное предложение: большая (25 м) и малая детская чаши, группы обучения плаванию с 5–6 лет и семейное посещение.',
    costHearts: 35,
    badge: 'Спорт',
    codePrefix: 'DELF',
  },
  {
    id: 'rew-dk-gomselmash',
    partnerName: 'ДК «Гомсельмаш» — детские студии и спектакли',
    category: 'development',
    city: 'Гомель, просп. Космонавтов, д. 22',
    discountLabel: 'Пробное',
    title: 'Приглашение на пробное занятие или детский спектакль',
    description:
      'Пилотное предложение: эстрадные и бальные танцы, вокал, цирковая и художественная студии для детей от 3–4 лет.',
    costHearts: 20,
    badge: 'Творчество',
    codePrefix: 'DKGM',
  },
  {
    id: 'rew-shagovita',
    partnerName: 'Сеть детской обуви «Шаговита»',
    category: 'shop',
    city: 'Вся Беларусь (включая Гомель)',
    discountLabel: '-10%',
    title: 'Скидка 10% на первую пару анатомической обуви',
    description:
      'Пилотное предложение: профилактическая детская обувь белорусского производства для первых шагов малыша.',
    costHearts: 40,
    badge: 'РБ',
    codePrefix: 'SHGV',
  },
  {
    id: 'rew-mamamarket-rb',
    partnerName: 'Сеть магазинов для будущих мам «МамаМаркет»',
    category: 'shop',
    city: 'Вся Беларусь и онлайн-заказ',
    discountLabel: '-10%',
    title: 'Скидка 10% на бельё для беременных и сумку в роддом',
    description:
      'Пилотное предложение: одежда для беременных и кормящих мам, бандажи и комплекты в роддом.',
    costHearts: 45,
    badge: 'Для мам',
    codePrefix: 'MAMA',
  },
];

export const RELATION_LABELS: Record<FamilyPartner['relation'], string> = {
  father: 'Папа (супруг)',
  grandmother: 'Бабушка',
  grandfather: 'Дедушка',
  guardian: 'Опекун',
};

export const TASK_CATEGORY_LABELS: Record<FamilyTask['category'], string> = {
  household: 'Быт',
  doctors: 'Врачи',
  kids: 'Малыш и сад',
  shopping: 'Покупки',
};

/**
 * Демо-данные для режима просмотра Анны (не подгружаются гостям и новым аккаунтам).
 */
export const DEMO_FAMILY_PARTNERS: FamilyPartner[] = [
  {
    id: 'partner-demo-1',
    name: 'Дмитрий Иванов',
    relation: 'father',
    phone: '+375 (29) 512-34-89',
    status: 'connected',
    inviteCode: 'RODNYA-4821',
    permissions: {
      calendar: true,
      tasks: true,
      documents: true,
    },
    invitedAt: '2026-10-01T10:00:00Z',
  },
];

export const DEMO_FAMILY_TASKS: FamilyTask[] = [
  {
    id: 'task-demo-1',
    title: 'Забрать результаты анализов перед приёмом педиатра в филиале № 4',
    assignee: 'Папа (супруг)',
    dueDate: 'Завтра',
    category: 'doctors',
    completed: false,
    createdAt: '2026-12-12T09:00:00Z',
  },
  {
    id: 'task-demo-2',
    title: 'Купить подгузники и детское питание в «Детмире» (ул. Сухого, 2)',
    assignee: 'Бабушка',
    dueDate: 'На выходных',
    category: 'shopping',
    completed: true,
    createdAt: '2026-12-10T14:30:00Z',
  },
];
