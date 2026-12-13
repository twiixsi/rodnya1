import { BELARUS_BENEFITS_CONSTANTS } from '@/lib/constants/benefits';

export interface BenefitCalcParams {
  childOrder: '1' | '2' | '3+';
  earlyRegistration: 'yes' | 'no';
  olderChildren: 'none' | 'standard' | 'disabled';
  disabilityStatus: 'none' | 'disability';
  motherEmployment: 'leave' | 'working';
  isTwins: boolean;
  isLowIncomeOrSingle: boolean;
}

export interface BenefitCalcResults {
  lumpSum: number;
  baseMonthly: number;
  olderChildrenMonthly: number;
  monthlyTotal: number;
  twinsBonus: number;
  hasFreeFoodAndGASP: boolean;
  hasFamilyCapital: boolean;
  familyCapitalAmount: number;
}

export type SubmissionTarget = 'one_window' | 'employer';
export type DocumentKind = 'benefits' | 'family_capital';

export interface ApplicantFormData {
  submissionTarget: SubmissionTarget;
  authorityName: string;
  fullName: string;
  address: string;
  phone: string;
  passportSeriesNumber: string;
  personalNumber: string;
  passportIssuedBy: string;
  childFullName: string;
  childBirthDate: string;
  childPersonalNumber: string;
  caretakerInfo: string;
  spouseFullName: string;
}

export interface RequiredDocumentItem {
  id: string;
  title: string;
  reason: string;
  whereToGet: string;
  isConditional: boolean;
}

export function formatMoneyByn(value: number): string {
  const fixed = value.toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formattedInt},${decPart} BYN`;
}

export function getDefaultOneWindowAuthority(city?: string, district?: string): string {
  const normalizedCity = (city || '').trim().toLowerCase();
  const normalizedDistrict = (district || '').trim().toLowerCase();

  if (normalizedCity.includes('гомел')) {
    if (normalizedDistrict.includes('сельмаш') || normalizedDistrict.includes('железнодорож')) {
      return 'Службу «Одно окно» администрации Железнодорожного района г. Гомеля';
    }
    if (normalizedDistrict.includes('совет')) {
      return 'Службу «Одно окно» администрации Советского района г. Гомеля';
    }
    if (normalizedDistrict.includes('новобелиц')) {
      return 'Службу «Одно окно» администрации Новобелицкого района г. Гомеля';
    }
    if (normalizedDistrict.includes('централ')) {
      return 'Службу «Одно окно» администрации Центрального района г. Гомеля';
    }
    return 'Службу «Одно окно» администрации Железнодорожного района г. Гомеля (или исполкома по месту жительства)';
  }

  if (normalizedCity.includes('минск')) {
    return 'Службу «Одно окно» администрации района г. Минска по месту регистрации';
  }
  if (normalizedCity.includes('брест')) {
    return 'Службу «Одно окно» администрации района г. Бреста по месту регистрации';
  }
  if (normalizedCity.includes('гродн')) {
    return 'Службу «Одно окно» администрации района г. Гродно по месту регистрации';
  }
  if (normalizedCity.includes('витебск')) {
    return 'Службу «Одно окно» администрации района г. Витебска по месту регистрации';
  }
  if (normalizedCity.includes('могил')) {
    return 'Службу «Одно окно» администрации района г. Могилёва по месту регистрации';
  }

  const cityLabel = (city || '').trim() || 'г. Гомель';
  return `Службу «Одно окно» районного (городского) исполнительного комитета (${cityLabel})`;
}

export function getSubmissionRecommendation(
  params: BenefitCalcParams,
  kind: DocumentKind
): { title: string; description: string; preferredTarget: SubmissionTarget } {
  if (kind === 'family_capital') {
    return {
      title: 'Подаётся только в службу «Одно окно» исполкома',
      description:
        'Заявление о назначении Семейного капитала принимается в службе «Одно окно» районного или городского исполкома по месту жительства в течение 6 месяцев со дня рождения (усыновления) 3-го и последующего ребёнка.',
      preferredTarget: 'one_window',
    };
  }

  if (params.motherEmployment === 'working' || params.isLowIncomeOrSingle) {
    return {
      title: 'Рекомендуем подачу через службу «Одно окно»',
      description:
        'Для индивидуальных предпринимателей, неработающих родителей, сотрудников микроорганизаций (до 15 чел.), а также при оформлении бесплатного детского питания (ГАСП) документы подаются в службу «Одно окно» / УСЗН по месту жительства.',
      preferredTarget: 'one_window',
    };
  }

  return {
    title: 'По месту работы (или через службу «Одно окно»)',
    description:
      'Если вы или супруг официально трудоустроены в организации со штатом более 15 человек, заявление на детские пособия подаётся в комиссию по месту работы. В остальных случаях (ИП, неработающие, малые предприятия) — в службу «Одно окно» исполкома.',
    preferredTarget: 'employer',
  };
}

export function buildRequestedBenefitsList(
  params: BenefitCalcParams,
  results: BenefitCalcResults
): string[] {
  const { BPM, SZP } = BELARUS_BENEFITS_CONSTANTS;
  const list: string[] = [];

  const birthBpm = params.childOrder === '1' ? 10 : 14;
  const birthSum = birthBpm * BPM;
  list.push(
    `единовременное пособие в связи с рождением ${
      params.childOrder === '1'
        ? 'первого ребёнка'
        : params.childOrder === '2'
        ? 'второго ребёнка'
        : 'третьего и последующих детей'
    } (${birthBpm} БПМ — ${formatMoneyByn(birthSum)}, ст. 10 Закона РБ № 7-З)`
  );

  if (params.earlyRegistration === 'yes') {
    list.push(
      `единовременное пособие женщинам, ставшим на учёт в организациях здравоохранения до 12-недельного срока беременности (100% БПМ — ${formatMoneyByn(
        BPM
      )}, ст. 9 Закона РБ № 7-З)`
    );
  }

  if (params.isTwins) {
    list.push(
      `единовременная выплата на приобретение детских вещей первой необходимости при рождении двойни (по 2 БПМ на каждого ребёнка — ${formatMoneyByn(
        results.twinsBonus
      )}, Указ Президента РБ № 572 / Закон № 7-З)`
    );
  }

  const careRate =
    params.disabilityStatus === 'disability'
      ? '45% СЗП'
      : params.childOrder === '1'
      ? '35% СЗП'
      : '40% СЗП';
  const employmentNote =
    params.motherEmployment === 'working'
      ? ' в размере 50% (занятость > 0,5 ставки / ИП)'
      : '';
  const careFullHint =
    params.disabilityStatus === 'disability'
      ? formatMoneyByn(0.45 * SZP)
      : params.childOrder === '1'
      ? formatMoneyByn(0.35 * SZP)
      : formatMoneyByn(0.4 * SZP);

  list.push(
    `ежемесячное пособие по уходу за ребёнком в возрасте до 3 лет (${careRate}${employmentNote} — ${formatMoneyByn(
      results.baseMonthly
    )}/мес${params.motherEmployment === 'working' ? `, полная ставка ${careFullHint}` : ''}, ст. 13 Закона РБ № 7-З)`
  );

  if (params.olderChildren === 'standard') {
    list.push(
      `ежемесячное пособие семьям на детей в возрасте от 3 до 18 лет в период воспитания ребёнка в возрасте до 3 лет (50% БПМ — ${formatMoneyByn(
        results.olderChildrenMonthly
      )}/мес, ст. 14 Закона РБ № 7-З)`
    );
  } else if (params.olderChildren === 'disabled') {
    list.push(
      `ежемесячное пособие на ребёнка-инвалида старше 3 лет (70% БПМ — ${formatMoneyByn(
        results.olderChildrenMonthly
      )}/мес, Закон РБ № 7-З)`
    );
  }

  if (params.isLowIncomeOrSingle) {
    list.push(
      'государственная адресная социальная помощь в виде бесплатного обеспечения продуктами питания детей первых двух лет жизни (Указ Президента РБ № 41)'
    );
  }

  return list;
}

export function buildPersonalDocumentChecklist(
  params: BenefitCalcParams,
  kind: DocumentKind
): RequiredDocumentItem[] {
  if (kind === 'family_capital') {
    const items: RequiredDocumentItem[] = [
      {
        id: 'fc-passport',
        title: 'Паспорта обоих родителей (или единственного родителя)',
        reason: 'Удостоверение личности и подтверждение гражданства РБ',
        whereToGet: 'На руках у заявителя (оригиналы)',
        isConditional: false,
      },
      {
        id: 'fc-births',
        title: 'Свидетельства о рождении всех несовершеннолетних детей',
        reason: 'Подтверждение статуса семьи с 3+ несовершеннолетними детьми',
        whereToGet: 'Органы ЗАГС / личный архив',
        isConditional: false,
      },
      {
        id: 'fc-marriage',
        title: 'Свидетельство о браке (или документы о статусе неполной семьи)',
        reason: 'Подтверждение состава семьи (свидетельство о расторжении брака / решение суда для неполных семей)',
        whereToGet: 'Органы ЗАГС / суд',
        isConditional: false,
      },
      {
        id: 'fc-residence',
        title: 'Справка о месте жительства и составе семьи',
        reason: 'Подтверждение совместного проживания семьи в Республике Беларусь',
        whereToGet: 'РСЦ / ЖЭС / сельисполком (или запрашивает «Одно окно»)',
        isConditional: false,
      },
      {
        id: 'fc-employment',
        title: 'Документы о занятости трудоспособного отца (или родителя в неполной семье)',
        reason: 'Требуется подтверждение занятости на дату обращения и не менее 6 месяцев из последних 12 месяцев',
        whereToGet: 'Отдел кадров по месту работы / трудовая книжка / выписка ФСЗН',
        isConditional: true,
      },
      {
        id: 'fc-bank',
        title: 'Решение исполкома (через 1 мес.) → открытие депозита в ОАО «АСБ Беларусбанк»',
        reason: `Зачисление ${BELARUS_BENEFITS_CONSTANTS.FAMILY_CAPITAL_FORMATTED} BYN на счёт «Семейный капитал»`,
        whereToGet: 'Отделение ОАО «АСБ Беларусбанк» после получения решения',
        isConditional: false,
      },
    ];
    return items;
  }

  const docs: RequiredDocumentItem[] = [
    {
      id: 'ben-passport',
      title: 'Паспорт или иной документ, удостоверяющий личность заявителя',
      reason: 'Обязательно для всех заявителей при подаче в «Одно окно» или комиссию',
      whereToGet: 'На руках (оригинал)',
      isConditional: false,
    },
    {
      id: 'ben-zags-cert',
      title: 'Справка о рождении ребёнка (для назначения единовременного пособия)',
      reason: 'Основание для выплаты 10 БПМ / 14 БПМ при рождении малыша',
      whereToGet: 'Выдаётся в органах ЗАГС одновременно со свидетельством о рождении',
      isConditional: false,
    },
    {
      id: 'ben-birth-doc',
      title: `Свидетельство о рождении ${params.isTwins ? 'обоих детей (двойни)' : 'ребёнка'}`,
      reason: 'Подтверждение факта и даты рождения, очерёдности детей в семье',
      whereToGet: 'Органы ЗАГС (оригинал + копия)',
      isConditional: false,
    },
    {
      id: 'ben-family-comp',
      title: 'Справка о месте жительства и составе семьи',
      reason: 'Подтверждение воспитания детей в семье и фактического проживания в РБ',
      whereToGet: 'РСЦ / ЖЭС (при обращении в «Одно окно» могут запросить самостоятельно)',
      isConditional: false,
    },
    {
      id: 'ben-second-parent',
      title: 'Справка о неполучении пособий вторым родителем (с места работы/учёбы или УСЗН)',
      reason: 'Исключает двойное назначение выплаты на одного ребёнка',
      whereToGet: 'Бухгалтерия по месту работы супруга / управление соцзащиты',
      isConditional: false,
    },
    {
      id: 'ben-bank',
      title: 'Реквизиты базового социального счёта (IBAN в банке РБ)',
      reason: 'С 2025 года пособия перечисляются на базовый счёт (Беларусбанк, Белагропромбанк и др.)',
      whereToGet: 'Отделение банка или мобильное приложение банка',
      isConditional: false,
    },
  ];

  if (params.earlyRegistration === 'yes') {
    docs.push({
      id: 'ben-vkk-12w',
      title: 'Заключение ВКК женской консультации о постановке на учёт до 12 недель',
      reason: `Выбрано в калькуляторе: даёт право на доплату ${formatMoneyByn(
        BELARUS_BENEFITS_CONSTANTS.BPM
      )}`,
      whereToGet: 'Государственная женская консультация / поликлиника',
      isConditional: true,
    });
  }

  if (params.motherEmployment === 'working') {
    docs.push({
      id: 'ben-ip-work',
      title: 'Свидетельство о госрегистрации ИП либо приказ/справка о режиме рабочего времени',
      reason: 'Выбрана занятость > 0,5 ставки или ИП (применяется ставка 50% к пособию до 3 лет)',
      whereToGet: 'Исполком / ЕГР (для ИП) или отдел кадров работодателя',
      isConditional: true,
    });
  }

  if (params.olderChildren !== 'none') {
    docs.push({
      id: 'ben-older-children',
      title: 'Свидетельства о рождении старших детей + справка из детского сада/школы/вуза',
      reason: 'Выбрано наличие старших детей 3–18 лет (назначение доплаты 50% или 70% БПМ)',
      whereToGet: 'Учреждение образования по месту учёбы/посещения старшего ребёнка',
      isConditional: true,
    });
  }

  if (params.disabilityStatus === 'disability' || params.olderChildren === 'disabled') {
    docs.push({
      id: 'ben-disability',
      title: 'Удостоверение инвалида и заключение МРЭК о степени утраты здоровья ребёнка',
      reason: 'Подтверждение права на повышенную ставку (45% СЗП до 3 лет / 70% БПМ старше 3 лет)',
      whereToGet: 'МРЭК / управление по труду, занятости и соцзащите',
      isConditional: true,
    });
  }

  if (params.childOrder === '3+') {
    docs.push({
      id: 'ben-large-family',
      title: 'Удостоверение многодетной семьи (при наличии на момент подачи)',
      reason: 'Выбран 3-й и последующий ребёнок — открывает льготы и право на Семейный капитал',
      whereToGet: 'ТЦСОН / служба «Одно окно» администрации района',
      isConditional: true,
    });
  }

  if (params.isLowIncomeOrSingle) {
    docs.push({
      id: 'ben-gasp-income',
      title: 'Справки о доходах семьи за 6–12 мес. / документ о статусе неполной семьи',
      reason: 'Отмечен доход ниже БПМ или неполная семья — для бесплатного детского питания до 2 лет и ГАСП',
      whereToGet: 'Бухгалтерия по месту работы, ЗАГС (ф. №2), ФСЗН / ТЦСОН',
      isConditional: true,
    });
  }

  return docs;
}

export function buildOfficialBenefitNamesText(params: BenefitCalcParams): string {
  const names: string[] = ['пособие в связи с рождением ребенка'];

  if (params.earlyRegistration === 'yes') {
    names.push(
      'пособие женщинам, ставшим на учет в организациях здравоохранения до 12-недельного срока беременности'
    );
  }

  if (params.isTwins) {
    names.push(
      'единовременная выплата при рождении двойни на приобретение детских вещей первой необходимости'
    );
  }

  names.push('пособие по уходу за ребенком в возрасте до 3 лет');

  if (params.olderChildren === 'standard') {
    names.push(
      'пособие семьям на детей в возрасте от 3 до 18 лет в период воспитания ребенка в возрасте до 3 лет'
    );
  } else if (params.olderChildren === 'disabled') {
    names.push('пособие на ребенка-инвалида старше 3 лет');
  }

  if (params.isLowIncomeOrSingle) {
    names.push(
      'государственная адресная социальная помощь в виде бесплатного обеспечения продуктами питания детей первых двух лет жизни'
    );
  }

  return names.join(', ');
}

export interface StatementFieldsView {
  authorityLine: string;
  applicantNameLine: string;
  addressLine: string;
  passportLine1: string;
  passportLine2: string;
  passportLine3: string;
  benefitsLine: string;
  childLine1: string;
  caretakerLine: string;
  employmentLine: string;
  parentsLine1: string;
  parentsLine2: string;
  parentsLine3: string;
  spouseLine: string;
  docsCountText: string;
  todayDay: string;
  todayMonth: string;
  todayYearShort: string;
}

function formatBirthDateRu(rawDate: string): string {
  const trimmed = rawDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-');
    return `${d}.${m}.${y} г.`;
  }
  return trimmed;
}

export function buildStatementFieldsView(
  form: ApplicantFormData,
  params: BenefitCalcParams,
  docsCount: number
): StatementFieldsView {
  const now = new Date();
  const monthsGenitive = [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ];

  const fullName = form.fullName.trim();
  const phone = form.phone.trim();
  const address = form.address.trim();
  const passportSeries = form.passportSeriesNumber.trim();
  const personalNum = form.personalNumber.trim();
  const passportIssued = form.passportIssuedBy.trim();
  const childName = form.childFullName.trim();
  const childBirth = formatBirthDateRu(form.childBirthDate);
  const childPersonal = form.childPersonalNumber.trim();
  const spouse = form.spouseFullName.trim();

  return {
    authorityLine: form.authorityName.trim(),
    applicantNameLine: fullName,
    addressLine: [address, phone ? `тел. ${phone}` : ''].filter(Boolean).join(', '),
    passportLine1: passportSeries ? `паспорт ${passportSeries}` : '',
    passportLine2: passportIssued,
    passportLine3: personalNum ? `идентификационный номер ${personalNum}` : '',
    benefitsLine: buildOfficialBenefitNamesText(params),
    childLine1: [childName, childBirth, childPersonal].filter(Boolean).join(', '),
    caretakerLine:
      form.caretakerInfo.trim() ||
      (fullName
        ? `мать, ${fullName}${personalNum ? `, ${personalNum}` : ''}`
        : ''),
    employmentLine:
      params.motherEmployment === 'working'
        ? 'работаю более 0,5 ставки / осуществляю деятельность ИП'
        : 'не осуществляю дополнительную занятость (в отпуске по уходу за ребенком до 3 лет)',
    parentsLine1: [fullName, spouse].filter(Boolean).join('; '),
    parentsLine2: personalNum,
    parentsLine3: [fullName ? 'мать' : '', spouse ? 'отец' : ''].filter(Boolean).join(', '),
    spouseLine: spouse,
    docsCountText: String(docsCount),
    todayDay: String(now.getDate()).padStart(2, '0'),
    todayMonth: monthsGenitive[now.getMonth()],
    todayYearShort: String(now.getFullYear()).slice(-2),
  };
}

export function generateOfficialStatementText(
  kind: DocumentKind,
  form: ApplicantFormData,
  params: BenefitCalcParams,
  _results: BenefitCalcResults,
  docsCount: number
): string {
  const f = buildStatementFieldsView(form, params, docsCount);
  const blank = '____________________________________________';
  const blankShort = '______________________';

  if (kind === 'family_capital') {
    return [
      'Приложение 1',
      'к Положению о порядке и условиях назначения,',
      'финансирования (перечисления), распоряжения',
      'и использования средств семейного капитала',
      '(Постановление Совета Министров РБ от 24.02.2015 № 128)',
      'Форма',
      '',
      `В ${f.authorityLine || blank}`,
      `от ${f.applicantNameLine || blank},`,
      `проживающей(-его) ${f.addressLine || blank},`,
      `${f.passportLine1 || 'паспорт ________ № ______________'}`,
      `${f.passportLine2 || blank}`,
      `${f.passportLine3 || `идентификационный номер ${blankShort}`}`,
      '',
      'ЗАЯВЛЕНИЕ',
      'о назначении семейного капитала',
      '',
      `Прошу назначить семейный капитал в размере ${BELARUS_BENEFITS_CONSTANTS.FAMILY_CAPITAL_FORMATTED} белорусских рублей в связи с рождением (усыновлением) третьего (последующего) ребенка.`,
      '',
      'Сведения о ребенке, в связи с рождением которого возникло право на семейный капитал:',
      f.childLine1 || blank,
      '',
      'Сведения о составе семьи (второй родитель / супруг(-а)):',
      f.spouseLine || blank,
      '',
      `К заявлению прилагаю документы на ${f.docsCountText} л.`,
      '',
      'Подтверждаю достоверность представленных сведений и документов. Обязуюсь уведомить о наличии оснований для отказа или изменения состава семьи в установленный законодательством срок.',
      '',
      `${f.todayDay} ${f.todayMonth} 20${f.todayYearShort} г.        Подпись: _______________`,
    ].join('\n');
  }

  return [
    'Приложение 1',
    'к Положению о порядке назначения',
    'и выплаты государственных пособий',
    'семьям, воспитывающим детей',
    '(в редакции постановления Совета',
    'Министров Республики Беларусь',
    '12.12.2017 № 952)',
    'Форма',
    '',
    'В комиссию по назначению государственных',
    'пособий семьям, воспитывающим детей, и',
    'пособий по временной нетрудоспособности',
    f.authorityLine || blank,
    `от ${f.applicantNameLine || blank},`,
    `проживающей(-его) ${f.addressLine || blank},`,
    `${f.passportLine1 || blank}`,
    `${f.passportLine2 || blank}`,
    `${f.passportLine3 || blank}`,
    '',
    'ЗАЯВЛЕНИЕ',
    'о назначении государственных пособий семьям, воспитывающим детей',
    '',
    `Прошу назначить ${f.benefitsLine}`,
    '',
    'Сведения о детях:',
    `${f.childLine1 || blank},`,
    `${blank},`,
    `${blank},`,
    '',
    'Сообщаю, что уход за ребенком в возрасте до 3 лет осуществляет:',
    `${f.caretakerLine || blank}.`,
    '',
    'Одновременно представляю следующие сведения о дополнительной занятости в период осуществления ухода за ребенком в возрасте до 3 лет:',
    `${f.employmentLine}.`,
    '',
    'Дополнительно сообщаю сведения о родителях ребенка в возрасте до 3 лет (матери (мачехе) в полной семье, родителе в неполной семье), усыновителе (удочерителе) ребенка в возрасте до 3 лет либо о родителях ребенка-инвалида в возрасте до 18 лет (матери (мачехе), отце (отчиме) в полной семье, родителе в неполной семье), усыновителе (удочерителе), опекуне (попечителе) ребенка-инвалида в возрасте до 18 лет (при обращении за назначением пособия по уходу за ребенком в возрасте до 3 лет или пособия по уходу за ребенком-инвалидом в возрасте до 18 лет в соответствии с пунктом 2 статьи 12, пунктом 3 статьи 18 Закона:',
    `${f.parentsLine1 || blank},`,
    `${f.parentsLine2 || blank},`,
    `${f.parentsLine3 || blank}`,
    '',
    `К заявлению прилагаю документы на ${f.docsCountText} л.`,
    '',
    'Подтверждаю, что ребенок (дети) воспитывается (воспитываются) в моей семье, проживает (проживают) в Республике Беларусь, не обучается (не обучаются) в дневной форме получения образования за пределами Республики Беларусь, не находится (не находятся) в учреждении образования с круглосуточным режимом пребывания, учреждении социального обслуживания, осуществляющем стационарное социальное обслуживание, детском интернатном учреждении, доме ребенка, приемной семье, детском доме семейного типа, учреждении образования с получением государственного обеспечения, доме ребенка исправительной колонии, учреждении уголовно-исполнительной системы.',
    '',
    'Обязуюсь в пятидневный срок сообщить сведения о своей дополнительной занятости, изменениях в составе семьи и занятости ее членов, зачислении ребенка (детей) в учреждение образования с круглосуточным режимом пребывания, учреждение социального обслуживания, осуществляющее стационарное социальное обслуживание, об отобрании ребенка (детей) из семьи, лишении родительских прав, выезде ребенка за пределы Республики Беларусь сроком более чем на два месяца, проживании ребенка (детей) более 183 дней в году и (или) обучении в дневной форме получения образования за пределами Республики Беларусь, предоставлении матери ребенка отпуска по беременности и родам (в случае если другое лицо находится в отпуске по уходу за ребенком до достижения им возраста 3 лет (отпуске по уходу за детьми, предоставляемом по месту службы) или им приостановлена соответствующая деятельность в связи с уходом за ребенком в возрасте до 3 лет) и других обстоятельствах, влекущих прекращение выплаты государственного пособия или изменение его размера.',
    '',
    'Об ответственности за непредставление, несвоевременное представление сведений, влияющих на право на государственное пособие или изменение его размера, либо представление ложной информации, недостоверных (поддельных) документов предупрежден(а).',
    '',
    `${f.todayDay} ${f.todayMonth} 20${f.todayYearShort} г.        (подпись) _______________`,
    '',
    'Документы приняты',
    '№ ___________________',
    '____ _______________ 20___ г.',
    '(фамилия, инициалы специалиста) _______________   (подпись) _______________',
  ].join('\n');
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fieldLineHtml(
  value: string,
  caption: string,
  suffix = ''
): string {
  const safeVal = value ? escapeHtml(value) : '&nbsp;';
  return `
    <div class="field-group">
      <div class="line-row">
        <div class="line-fill">${safeVal}</div>${suffix ? `<span class="line-suffix">${suffix}</span>` : ''}
      </div>
      ${caption ? `<div class="line-caption">${caption}</div>` : ''}
    </div>
  `;
}

export function generatePrintableHtml(
  kind: DocumentKind,
  form: ApplicantFormData,
  params: BenefitCalcParams,
  results: BenefitCalcResults,
  checklist: RequiredDocumentItem[]
): string {
  const f = buildStatementFieldsView(form, params, checklist.length);

  const docTitle =
    kind === 'family_capital'
      ? 'Заявление о назначении семейного капитала (Пост. № 128)'
      : 'Заявление о назначении государственных пособий (Прил. 1 № 952)';

  const checklistHtml = checklist
    .map(
      (item, idx) => `
      <li style="margin-bottom: 10px; padding: 8px 10px; border: 1px solid #ddd; border-radius: 6px; page-break-inside: avoid;">
        <div style="font-weight: bold;">${idx + 1}. [ &nbsp; ] ${escapeHtml(item.title)}</div>
        <div style="font-size: 11px; color: #444; margin-top: 3px;">Основание: ${escapeHtml(item.reason)}</div>
        <div style="font-size: 11px; color: #1d5b42; margin-top: 2px;">Где получить: ${escapeHtml(item.whereToGet)}</div>
      </li>
    `
    )
    .join('');

  const benefitsSummaryHtml = buildRequestedBenefitsList(params, results)
    .map((item) => `<li style="margin-bottom: 4px;">${escapeHtml(item)}</li>`)
    .join('');

  const headerHtml =
    kind === 'family_capital'
      ? `
      <div class="grif">
        Приложение 1<br/>
        к Положению о порядке и условиях<br/>
        назначения, финансирования (перечисления),<br/>
        распоряжения и использования<br/>
        средств семейного капитала<br/>
        (в редакции постановления Совета<br/>
        Министров Республики Беларусь<br/>
        24.02.2015 № 128)<br/>
        <div class="forma-label">Форма</div>
      </div>
      <div class="addressee">
        <div class="addressee-prefix">В ${f.authorityLine ? `<span class="inline-line">${escapeHtml(f.authorityLine)}</span>` : '<span class="inline-line">&nbsp;</span>'}</div>
        <div class="line-caption">(наименование местного исполнительного и распорядительного органа)</div>
        <div class="inline-prefix-row">
          <span class="prefix-text">от</span>
          <div class="line-fill">${f.applicantNameLine ? escapeHtml(f.applicantNameLine) : '&nbsp;'}</div>
          <span class="line-suffix">,</span>
        </div>
        <div class="line-caption">(фамилия, собственное имя, отчество (если таковое имеется) заявителя)</div>
        <div class="inline-prefix-row">
          <span class="prefix-text">проживающей(-его)</span>
          <div class="line-fill">${f.addressLine ? escapeHtml(f.addressLine) : '&nbsp;'}</div>
          <span class="line-suffix">,</span>
        </div>
        <div class="line-caption">(адрес места жительства, телефон)</div>
        ${fieldLineHtml(f.passportLine1, '(данные документа, удостоверяющего личность: серия, номер,')}
        ${fieldLineHtml(f.passportLine2, 'дата выдачи, наименование государственного органа,')}
        ${fieldLineHtml(f.passportLine3, 'его выдавшего, идентификационный номер (при наличии))')}
      </div>
      <div class="title-block">
        <div class="title-main">ЗАЯВЛЕНИЕ</div>
        <div class="title-sub">о назначении семейного капитала</div>
      </div>
      <p class="official-para">
        Прошу назначить семейный капитал в размере ${BELARUS_BENEFITS_CONSTANTS.FAMILY_CAPITAL_FORMATTED} белорусских рублей
        в связи с рождением (усыновлением) третьего (последующего) ребенка.
      </p>
      <div class="prompt-label">Сведения о ребенке, в связи с рождением которого возникло право на семейный капитал:</div>
      ${fieldLineHtml(f.childLine1, '(фамилия, собственное имя, отчество, дата рождения ребенка, идентификационный номер)', '.')}
      <div class="prompt-label">Сведения о составе семьи (второй родитель / супруг(-а)):</div>
      ${fieldLineHtml(f.spouseLine, '(фамилия, собственное имя, отчество супруга(-и), данные о составе семьи)', '.')}
      <div class="attachments-row">
        К заявлению прилагаю документы на <span class="short-line">${escapeHtml(f.docsCountText)}</span> л.
      </div>
      <p class="official-para">
        Подтверждаю достоверность представленных сведений и документов. Обязуюсь уведомить о наличии оснований для отказа или изменения состава семьи в установленный законодательством срок.
      </p>
      `
      : `
      <div class="grif">
        Приложение 1<br/>
        к Положению о порядке назначения<br/>
        и выплаты государственных пособий<br/>
        семьям, воспитывающим детей<br/>
        (в редакции постановления Совета<br/>
        Министров Республики Беларусь<br/>
        12.12.2017 № 952)<br/>
        <div class="forma-label">Форма</div>
      </div>
      <div class="addressee">
        <div class="addressee-title">
          В комиссию по назначению государственных<br/>
          пособий семьям, воспитывающим детей, и<br/>
          пособий по временной нетрудоспособности
        </div>
        ${fieldLineHtml(f.authorityLine, '(наименование государственного органа, организации)')}
        <div class="inline-prefix-row">
          <span class="prefix-text">от</span>
          <div class="line-fill">${f.applicantNameLine ? escapeHtml(f.applicantNameLine) : '&nbsp;'}</div>
          <span class="line-suffix">,</span>
        </div>
        <div class="line-caption">(фамилия, собственное имя, отчество (если таковое имеется) заявителя)</div>
        <div class="inline-prefix-row">
          <span class="prefix-text">проживающей(-его)</span>
          <div class="line-fill">${f.addressLine ? escapeHtml(f.addressLine) : '&nbsp;'}</div>
          <span class="line-suffix">,</span>
        </div>
        ${fieldLineHtml(f.passportLine1, '(данные документа, удостоверяющего личность:')}
        ${fieldLineHtml('', 'вид документа, серия (при наличии), номер,')}
        ${fieldLineHtml(f.passportLine2, 'дата выдачи, наименование (код) государственного органа,')}
        ${fieldLineHtml(f.passportLine3, 'его выдавшего, идентификационный номер (при наличии))')}
      </div>

      <div class="title-block">
        <div class="title-main">ЗАЯВЛЕНИЕ</div>
        <div class="title-sub">о назначении государственных пособий семьям, воспитывающим детей</div>
      </div>

      <div class="inline-prefix-row">
        <span class="prefix-text">Прошу назначить</span>
        <div class="line-fill">${escapeHtml(f.benefitsLine)}</div>
      </div>
      <div class="line-caption">(указываются виды</div>
      ${fieldLineHtml('', 'государственных пособий)')}

      ${fieldLineHtml(f.childLine1, '(фамилия, собственное имя, отчество (если таковое имеется), дата рождения ребенка и идентификационный номер (при наличии))', ',')}
      ${fieldLineHtml('', '(фамилия, собственное имя, отчество (если таковое имеется), дата рождения ребенка и идентификационный номер (при наличии))', ',')}
      ${fieldLineHtml('', '(фамилия, собственное имя, отчество (если таковое имеется), дата рождения ребенка и идентификационный номер (при наличии))', ',')}

      <div class="prompt-label">Сообщаю, что уход за ребенком в возрасте до 3 лет осуществляет:</div>
      ${fieldLineHtml(f.caretakerLine, '(фамилия, собственное имя, отчество (если таковое имеется) лица,', ',')}
      ${fieldLineHtml('', 'осуществляющего уход за ребенком, идентификационный номер, указанный в документе,<br/>удостоверяющем личность этого лица (при наличии), родственные отношения с ребенком)', '.')}

      <div class="inline-prefix-row" style="margin-top: 4px;">
        <span class="prefix-text">Одновременно представляю следующие сведения о дополнительной занятости в период осуществления ухода за ребенком в возрасте до 3 лет:</span>
        <div class="line-fill" style="min-width: 140px;">${escapeHtml(f.employmentLine)}</div>
      </div>
      <div class="line-caption">(указывается дополнительный</div>
      ${fieldLineHtml('', 'вид деятельности лица, осуществляющего уход за ребенком в возрасте до 3 лет)')}

      <p class="official-intro">
        Дополнительно сообщаю сведения о родителях ребенка в возрасте до 3 лет (матери (мачехе) в полной семье, родителе в неполной семье), усыновителе (удочерителе) ребенка в возрасте до 3 лет либо о родителях ребенка-инвалида в возрасте до 18 лет (матери (мачехе), отце (отчиме) в полной семье, родителе в неполной семье), усыновителе (удочерителе), опекуне (попечителе) ребенка-инвалида в возрасте до 18 лет (при обращении за назначением пособия по уходу за ребенком в возрасте до 3 лет или пособия по уходу за ребенком-инвалидом в возрасте до 18 лет в соответствии с пунктом 2 статьи 12, пунктом 3 статьи 18 Закона:
      </p>
      ${fieldLineHtml(f.parentsLine1, '(фамилия, собственное имя, отчество (если таковое имеется) указанных лиц,', ',')}
      ${fieldLineHtml(f.parentsLine2, 'идентификационный номер, указанный в документе, удостоверяющем их личность', ',')}
      ${fieldLineHtml(f.parentsLine3, '(при наличии), родственные отношения с ребенком)')}

      <div class="attachments-row">
        К заявлению прилагаю документы на <span class="short-line">${escapeHtml(f.docsCountText)}</span> л.
      </div>

      <p class="official-para">
        Подтверждаю, что ребенок (дети) воспитывается (воспитываются) в моей семье, проживает (проживают) в Республике Беларусь, не обучается (не обучаются) в дневной форме получения образования за пределами Республики Беларусь, не находится (не находятся) в учреждении образования с круглосуточным режимом пребывания, учреждении социального обслуживания, осуществляющем стационарное социальное обслуживание, детском интернатном учреждении, доме ребенка, приемной семье, детском доме семейного типа, учреждении образования с получением государственного обеспечения, доме ребенка исправительной колонии, учреждении уголовно-исполнительной системы.
      </p>
      <p class="official-para">
        Обязуюсь в пятидневный срок сообщить сведения о своей дополнительной занятости, изменениях в составе семьи и занятости ее членов, зачислении ребенка (детей) в учреждение образования с круглосуточным режимом пребывания, учреждение социального обслуживания, осуществляющее стационарное социальное обслуживание, об отобрании ребенка (детей) из семьи, лишении родительских прав, выезде ребенка за пределы Республики Беларусь сроком более чем на два месяца, проживании ребенка (детей) более 183 дней в году и (или) обучении в дневной форме получения образования за пределами Республики Беларусь, предоставлении матери ребенка отпуска по беременности и родам (в случае если другое лицо находится в отпуске по уходу за ребенком до достижения им возраста 3 лет (отпуске по уходу за детьми, предоставляемом по месту службы) или им приостановлена соответствующая деятельность в связи с уходом за ребенком в возрасте до 3 лет) и других обстоятельствах, влекущих прекращение выплаты государственного пособия или изменение его размера.
      </p>
      <p class="official-para">
        Об ответственности за непредставление, несвоевременное представление сведений, влияющих на право на государственное пособие или изменение его размера, либо представление ложной информации, недостоверных (поддельных) документов предупрежден(а).
      </p>
      `;

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(docTitle)} — Родныя</title>
  <style>
    @page { size: A4; margin: 14mm 15mm 14mm 20mm; }
    body {
      font-family: "Times New Roman", Georgia, serif;
      color: #000;
      font-size: 10.5pt;
      line-height: 1.28;
      margin: 0;
      padding: 0;
    }
    .sheet { max-width: 720px; margin: 0 auto; }
    .grif {
      text-align: right;
      font-size: 9pt;
      line-height: 1.22;
      margin-bottom: 6px;
    }
    .forma-label {
      margin-top: 6px;
      font-size: 9.5pt;
    }
    .addressee {
      margin-left: 46%;
      margin-bottom: 14px;
    }
    .addressee-title {
      font-size: 10.5pt;
      line-height: 1.25;
      margin-bottom: 4px;
    }
    .addressee-prefix {
      display: flex;
      align-items: flex-end;
      gap: 4px;
    }
    .inline-line {
      flex: 1;
      border-bottom: 1px solid #000;
      padding: 0 3px 1px;
    }
    .inline-prefix-row {
      display: flex;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 4px;
    }
    .prefix-text { white-space: normal; }
    .field-group { margin-bottom: 2px; }
    .line-row {
      display: flex;
      align-items: flex-end;
    }
    .line-fill {
      flex: 1;
      border-bottom: 1px solid #000;
      min-height: 14px;
      padding: 0 4px 1px;
      font-size: 10pt;
      line-height: 1.25;
    }
    .line-suffix {
      margin-left: 2px;
      line-height: 1;
    }
    .line-caption {
      font-size: 7.5pt;
      font-style: italic;
      text-align: center;
      line-height: 1.15;
      margin-top: 1px;
      margin-bottom: 4px;
    }
    .title-block {
      text-align: center;
      margin: 10px 0 8px;
    }
    .title-main {
      font-size: 11.5pt;
      font-weight: bold;
      letter-spacing: 0.04em;
    }
    .title-sub {
      font-size: 10.5pt;
      font-weight: bold;
    }
    .prompt-label {
      margin-top: 4px;
      margin-bottom: 2px;
    }
    .official-intro {
      text-align: justify;
      text-indent: 9mm;
      margin: 6px 0 4px;
      font-size: 10pt;
      line-height: 1.26;
    }
    .attachments-row {
      margin: 6px 0 4px;
    }
    .short-line {
      display: inline-block;
      min-width: 48px;
      border-bottom: 1px solid #000;
      text-align: center;
      padding: 0 4px;
    }
    .official-para {
      text-align: justify;
      text-indent: 9mm;
      margin: 3px 0;
      font-size: 10pt;
      line-height: 1.26;
    }
    .sign-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-top: 18px;
      gap: 24px;
    }
    .date-slot { white-space: nowrap; }
    .sign-box { width: 42%; }
    .accepted-block {
      margin-top: 16px;
      page-break-inside: avoid;
    }
    .page-break { page-break-before: always; padding-top: 8px; }
    .checklist-title {
      font-family: Arial, sans-serif;
      font-size: 14pt;
      color: #1E3029;
      margin-bottom: 6px;
    }
    .checklist-note {
      font-family: Arial, sans-serif;
      font-size: 10pt;
      color: #555;
      margin-bottom: 12px;
    }
    .summary-box {
      font-family: Arial, sans-serif;
      font-size: 10pt;
      background: #fdf6ee;
      border: 1px solid #eadccf;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 14px;
    }
    .checklist-ul {
      font-family: Arial, sans-serif;
      font-size: 10pt;
      list-style: none;
      padding: 0;
      margin: 0;
    }
  </style>
</head>
<body>
  <div class="sheet">
    ${headerHtml}

    <div class="sign-grid">
      <div class="date-slot">
        <span class="short-line" style="min-width:28px;">${escapeHtml(f.todayDay)}</span>
        <span class="short-line" style="min-width:95px;">${escapeHtml(f.todayMonth)}</span>
        20<span class="short-line" style="min-width:26px;">${escapeHtml(f.todayYearShort)}</span> г.
      </div>
      <div class="sign-box">
        <div class="line-fill">&nbsp;</div>
        <div class="line-caption">(подпись)</div>
      </div>
    </div>

    <div class="accepted-block">
      <div>Документы приняты</div>
      <div style="margin: 4px 0;">№ <span class="short-line" style="min-width:140px;">&nbsp;</span></div>
      <div style="margin: 6px 0 14px;">
        <span class="short-line" style="min-width:28px;">&nbsp;</span>
        <span class="short-line" style="min-width:95px;">&nbsp;</span>
        20<span class="short-line" style="min-width:26px;">&nbsp;</span> г.
      </div>
      <div class="sign-grid" style="margin-top: 8px;">
        <div class="sign-box">
          <div class="line-fill">&nbsp;</div>
          <div class="line-caption">(фамилия, инициалы специалиста)</div>
        </div>
        <div class="sign-box">
          <div class="line-fill">&nbsp;</div>
          <div class="line-caption">(подпись)</div>
        </div>
      </div>
    </div>

    <div class="page-break">
      <h2 class="checklist-title">Памятка по выплатам и документам («Родныя»)</h2>
      <div class="summary-box">
        <div><strong>Единовременно при рождении:</strong> ${escapeHtml(formatMoneyByn(results.lumpSum))}</div>
        <div><strong>Ежемесячно до 3 лет:</strong> ${escapeHtml(formatMoneyByn(results.monthlyTotal))}</div>
        ${
          results.hasFamilyCapital
            ? `<div><strong>Семейный капитал:</strong> ${BELARUS_BENEFITS_CONSTANTS.FAMILY_CAPITAL_FORMATTED},00 BYN</div>`
            : ''
        }
        ${
          results.hasFreeFoodAndGASP
            ? '<div><strong>Дополнительно:</strong> право на бесплатное детское питание до 2 лет и ГАСП</div>'
            : ''
        }
        <div style="margin-top: 6px;"><strong>Положенные виды выплат по расчёту:</strong></div>
        <ul style="margin: 4px 0 0 18px; padding: 0;">
          ${benefitsSummaryHtml}
        </ul>
      </div>
      <p class="checklist-note">
        Возьмите оригиналы документов и их копии при обращении в службу «Одно окно» или комиссию по месту работы.
      </p>
      <ul class="checklist-ul">
        ${checklistHtml}
      </ul>
    </div>
  </div>
</body>
</html>`;
}
