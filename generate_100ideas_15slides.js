const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

async function create100IdeasPresentation() {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 inches
  pptx.author = 'Емельяненко Юлия, Гречко Анастасия (УО «ГГМК»)';
  pptx.company = 'УО «Гомельский государственный машиностроительный колледж»';
  pptx.title = '«Родныя» — 100 идей для Беларуси (15 слайдов)';

  // Brand Palette: «100 идей для Беларуси»
  const C_BG = 'FFFDF9';          // Warm milk / cream background
  const C_CARD = 'FFFFFF';        // Crisp white card
  const C_CARD_WARM = 'F9F5EE';   // Warm tinted card
  const C_TEXT = '1F1D1B';        // Dark graphite text
  const C_TEXT_MUTED = '6B6560';  // Muted slate text
  const C_TERRACOTTA = 'E07A5F';  // Warm terracotta accent
  const C_TERRA_LIGHT = 'FBEFEA'; // Soft peach background
  const C_SAGE = '52B788';        // Sage green
  const C_SAGE_DARK = '2D6A4F';   // Dark sage / forest for contrast
  const C_SAGE_LIGHT = 'EBF7F1';  // Soft sage background
  const C_BORDER = 'EAE2D8';      // Card border
  const C_DARK = '1D3028';        // Dark forest for hero banners

  const root = __dirname;
  const aDir = path.join(root, 'assets_100ideas');

  const imgMascotRobot = path.join(aDir, 'mascot_robot.png');
  const imgMascotCard = path.join(aDir, 'mascot_card.jpg');
  const imgPreviewWebMob = path.join(aDir, 'preview_web_mobile.jpg');
  const imgProfileFamily = path.join(aDir, 'profile_family_access.png');
  const imgChats = path.join(aDir, 'chats_dialogs.jpg');
  const imgChatPsychologist = path.join(aDir, 'chat_psychologist.png');
  const imgCalcBenefits = path.join(aDir, 'calc_benefits.png');
  const imgShieldSos = path.join(aDir, 'family_shield_sos.png');
  const imgHealthDoctors = path.join(aDir, 'health_doctors.png');
  const imgKindergarten = path.join(aDir, 'social_guide_kindergarten.jpg');
  const imgRecommendations = path.join(aDir, 'social_guide_recommendations.png');
  const imgPregnancy = path.join(aDir, 'pregnancy_calendar_garnet.jpg');
  const imgServicesWeb = path.join(aDir, 'services_cards_web.jpg');
  const imgCabinetDashboard = path.join(aDir, 'family_cabinet_dashboard.jpg');
  const imgQrApp = path.join(aDir, 'qr_rodnya_app.png');
  const imgQrDashboard = path.join(aDir, 'qr_rodnya_dashboard.png');
  const imgLogoIcon = path.join(root, 'icon-512x512.png');

  // Universal Clean Slide Header Helper
  function addHeader(slide, category, title, slideNum) {
    // Subtle top accent line
    slide.addShape(pptx.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.08, fill: { color: C_SAGE }
    });

    // Category badge
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 0.22, w: 3.1, h: 0.26, rectRadius: 0.13,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText(category.toUpperCase(), {
      x: 0.6, y: 0.22, w: 3.1, h: 0.26,
      fontSize: 8, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle', fontFace: 'Calibri'
    });

    // Big punchy headline
    slide.addText(title, {
      x: 0.6, y: 0.48, w: 8.2, h: 0.42,
      fontSize: 18, bold: true, color: C_TEXT, fontFace: 'Calibri'
    });

    // Slide Counter Pill
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 9.05, y: 0.22, w: 0.45, h: 0.28, rectRadius: 0.14,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });
    slide.addText(`${slideNum}`, {
      x: 9.05, y: 0.22, w: 0.45, h: 0.28,
      fontSize: 9.5, bold: true, color: C_TEXT_MUTED, align: 'center', valign: 'middle', fontFace: 'Calibri'
    });
  }

  // ==========================================================
  // СЛАЙД 1. ТИТУЛЬНЫЙ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };

    // Left card: Project & Contest info
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 0.5, w: 5.8, h: 4.65, rectRadius: 0.15,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    // Contest Pill
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 0.8, w: 5.2, h: 0.32, rectRadius: 0.16,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('🌟 «100 ИДЕЙ ДЛЯ БЕЛАРУСИ» • НОМИНАЦИЯ «ОБЩЕСТВО И СОЦИАЛЬНАЯ СФЕРА»', {
      x: 0.9, y: 0.8, w: 5.2, h: 0.32,
      fontSize: 7.8, bold: true, color: C_TERRACOTTA, align: 'center', valign: 'middle'
    });

    // Logo icon + Title
    if (fs.existsSync(imgLogoIcon)) {
      slide.addImage({ path: imgLogoIcon, x: 0.9, y: 1.25, w: 0.75, h: 0.75 });
    }
    slide.addText('«РОДНЫЯ»', {
      x: 1.75, y: 1.25, w: 4.35, h: 0.75,
      fontSize: 38, bold: true, color: C_TEXT, letterSpacing: 2
    });

    // Subtitle
    slide.addText('Единая цифровая экосистема комплексной поддержки семьи, материнства и детства в Республике Беларусь', {
      x: 0.9, y: 2.1, w: 5.2, h: 0.65,
      fontSize: 12.5, color: C_TEXT_MUTED, fontFace: 'Calibri'
    });

    // Slogan Banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 2.85, w: 4.2, h: 0.42, rectRadius: 0.1,
      fill: { color: C_SAGE_LIGHT }, line: { color: C_SAGE, width: 1.2 }
    });
    slide.addText('«Забота. Поддержка. Будущее.»', {
      x: 0.9, y: 2.85, w: 4.2, h: 0.42,
      fontSize: 12, italic: true, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle'
    });

    // Special dedication badge
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 3.4, w: 3.8, h: 0.3, rectRadius: 0.08,
      fill: { color: C_CARD_WARM }
    });
    slide.addText('🌸 Приурочено к Году белорусской женщины (2026)', {
      x: 0.9, y: 3.4, w: 3.8, h: 0.3,
      fontSize: 8.5, bold: true, color: C_TERRACOTTA, align: 'center', valign: 'middle'
    });

    // Authors & supervisor
    slide.addText('Авторы: Емельяненко Юлия, Гречко Анастасия (УО «ГГМК», группа РП-31)\nРуководитель: Полякова Елена Владимировна', {
      x: 0.9, y: 4.35, w: 5.2, h: 0.55,
      fontSize: 9, color: C_TEXT_MUTED
    });

    // Right Card: Mascot + QR Code
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.6, y: 0.5, w: 2.8, h: 4.65, rectRadius: 0.15,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgMascotRobot)) {
      slide.addImage({ path: imgMascotRobot, x: 7.1, y: 0.7, w: 1.8, h: 1.8 });
    }

    if (fs.existsSync(imgQrApp)) {
      slide.addImage({ path: imgQrApp, x: 7.25, y: 2.6, w: 1.5, h: 1.5 });
    }

    slide.addText('rodnya1.vercel.app', {
      x: 6.7, y: 4.2, w: 2.6, h: 0.25,
      fontSize: 8.5, bold: true, color: C_TERRACOTTA, align: 'center'
    });
    slide.addText('Наведите камеру на живой MVP', {
      x: 6.7, y: 4.45, w: 2.6, h: 0.25,
      fontSize: 7.5, color: C_TEXT_MUTED, align: 'center'
    });
  }

  // ==========================================================
  // СЛАЙД 2. ГОД БЕЛОРУССКОЙ ЖЕНЩИНЫ И ВЫБОР ТЕМЫ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Актуальность • 2026 год', 'Почему мы создали проект «Родныя»?', 2);

    // Left main card (w=5.5)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 5.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 1.3, w: 4.8, h: 0.35, rectRadius: 0.08,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('🌸 2026 ГОД — ГОД БЕЛОРУССКОЙ ЖЕНЩИНЫ', {
      x: 0.9, y: 1.3, w: 4.8, h: 0.35,
      fontSize: 9, bold: true, color: C_TERRACOTTA, align: 'center', valign: 'middle'
    });

    slide.addText('Что мы сделали перед стартом разработки:', {
      x: 0.9, y: 1.8, w: 4.8, h: 0.3,
      fontSize: 11, bold: true, color: C_TEXT
    });

    const researchPoints = [
      'Изучили демографическую ситуацию и национальные программы поддержки семьи в РБ.',
      'Проанализировали 15+ законов и постановлений (пособия, семейный капитал, декретный отпуск).',
      'Провели опрос молодых мам и семей г. Гомеля о трудностях оформления льгот и быта.'
    ];

    researchPoints.forEach((pt, idx) => {
      const y = 2.2 + idx * 0.65;
      slide.addShape(pptx.ShapeType.ellipse, {
        x: 0.9, y: y + 0.04, w: 0.18, h: 0.18, fill: { color: C_SAGE }
      });
      slide.addText(pt, {
        x: 1.2, y: y, w: 4.5, h: 0.55,
        fontSize: 9.2, color: C_TEXT, fontFace: 'Calibri'
      });
    });

    // Big Conclusion Box
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 4.25, w: 4.8, h: 0.75, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }, line: { color: C_SAGE, width: 1.5 }
    });
    slide.addText('💡 ГЛАВНЫЙ ВЫВОД: Государственная поддержка в Беларуси огромна, но ей необходим единый, тёплый и понятный цифровой мостик к каждой женщине!', {
      x: 1.05, y: 4.25, w: 4.5, h: 0.75,
      fontSize: 9.5, bold: true, color: C_SAGE_DARK, valign: 'middle'
    });

    // Right visual card: 3D mascot with welcoming aura (w=3.2)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.2, y: 1.05, w: 3.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgMascotCard)) {
      slide.addImage({ path: imgMascotCard, x: 6.4, y: 1.25, w: 2.8, h: 2.8 });
    }

    slide.addText('«Родныя» — цифровая рука помощи для каждой семьи Беларуси', {
      x: 6.4, y: 4.2, w: 2.8, h: 0.7,
      fontSize: 9.5, italic: true, bold: true, color: C_TEXT, align: 'center'
    });
  }

  // ==========================================================
  // СЛАЙД 3. ПРОБЛЕМА РЫНКА: СТРАХИ И БАРЬЕРЫ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Проблема рынка • Барьеры родителей', 'Почему семьи откладывают рождение детей?', 3);

    // 3 Cards Layout
    const cards = [
      {
        num: '01',
        tag: 'ИНФОРМАЦИЯ',
        title: 'Информационный хаос',
        desc: 'Данные о пособиях, очередях в садики, поликлиниках и кружках разбросаны более чем по 10+ государственным и городским сайтам без единой логики.',
        color: C_TERRACOTTA,
        bg: C_TERRA_LIGHT
      },
      {
        num: '02',
        tag: 'БЮРОКРАТИЯ',
        title: 'Сложный язык и стресс',
        desc: 'Законодательные акты написаны сухим юридическим языком. Молодые мамы путаются в справках, сроках подачи и боятся упустить положенные выплаты.',
        color: C_SAGE_DARK,
        bg: C_SAGE_LIGHT
      },
      {
        num: '03',
        tag: 'ПСИХОЛОГИЯ',
        title: 'Тревожность и одиночество',
        desc: 'Молодой маме трудно тянуть весь быт одной. Не хватает быстрого выхода на проверенных врачей и психологов, а близкие оторваны от участия.',
        color: '3B60E4',
        bg: 'EEF2FF'
      }
    ];

    cards.forEach((c, idx) => {
      const x = 0.6 + idx * 3.0;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: x, y: 1.15, w: 2.8, h: 4.0, rectRadius: 0.12,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });

      // Top number badge
      slide.addShape(pptx.ShapeType.roundRect, {
        x: x + 0.25, y: 1.4, w: 0.7, h: 0.7, rectRadius: 0.1,
        fill: { color: c.bg }
      });
      slide.addText(c.num, {
        x: x + 0.25, y: 1.4, w: 0.7, h: 0.7,
        fontSize: 16, bold: true, color: c.color, align: 'center', valign: 'middle'
      });

      slide.addShape(pptx.ShapeType.roundRect, {
        x: x + 1.1, y: 1.55, w: 1.45, h: 0.26, rectRadius: 0.06,
        fill: { color: c.bg }
      });
      slide.addText(c.tag, {
        x: x + 1.1, y: 1.55, w: 1.45, h: 0.26,
        fontSize: 7.5, bold: true, color: c.color, align: 'center', valign: 'middle'
      });

      slide.addText(c.title, {
        x: x + 0.25, y: 2.35, w: 2.3, h: 0.45,
        fontSize: 13, bold: true, color: C_TEXT
      });

      slide.addText(c.desc, {
        x: x + 0.25, y: 2.9, w: 2.3, h: 1.9,
        fontSize: 9.2, color: C_TEXT_MUTED, fontFace: 'Calibri'
      });
    });
  }

  // ==========================================================
  // СЛАЙД 4. НАШЕ РЕШЕНИЕ: ОТ ТРЕВОГИ К УВЕРЕННОСТИ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Концепция решения • Было / Стало', 'Как «Родныя» решает проблемы семьи', 4);

    const blocks = [
      {
        before: 'Непонятные законы и формулы',
        after: 'Точный расчёт всех выплат за 1 минуту',
        detail: 'Персональный калькулятор по нормам Минтруда и ФСЗН'
      },
      {
        before: 'Путаница в справках и документах',
        after: 'Готовый чек-лист «Декрет без бюрократии»',
        detail: 'Умные подсказки и защищенная цифровая папка'
      },
      {
        before: 'Тревога, стресс и отсутствие помощи',
        after: 'Связь с психологом и ИИ-помощником 24/7',
        detail: 'SOS-кнопка, консультации врачей и гос. горячие линии'
      },
      {
        before: 'Мама тянет весь уход в одиночку',
        after: 'Общий семейный контур заботы',
        detail: 'Подключение папы, бабушек и дедушек в 1 клик'
      }
    ];

    blocks.forEach((b, idx) => {
      const y = 1.1 + idx * 0.98;

      // Container
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6, y: y, w: 8.8, h: 0.88, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });

      // "Было" pill
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.8, y: y + 0.14, w: 3.5, h: 0.6, rectRadius: 0.06,
        fill: { color: C_TERRA_LIGHT }
      });
      slide.addText(`❌ БЫЛО: ${b.before}`, {
        x: 0.95, y: y + 0.14, w: 3.2, h: 0.6,
        fontSize: 8.8, bold: true, color: C_TERRACOTTA, valign: 'middle'
      });

      // Arrow
      slide.addText('➔', {
        x: 4.35, y: y + 0.14, w: 0.4, h: 0.6,
        fontSize: 16, bold: true, color: C_SAGE, align: 'center', valign: 'middle'
      });

      // "Стало" pill
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 4.8, y: y + 0.14, w: 4.4, h: 0.6, rectRadius: 0.06,
        fill: { color: C_SAGE_LIGHT }
      });
      slide.addText(`✔ СТАЛО: ${b.after}\n   (${b.detail})`, {
        x: 4.95, y: y + 0.14, w: 4.1, h: 0.6,
        fontSize: 8.8, bold: true, color: C_SAGE_DARK, valign: 'middle'
      });
    });
  }

  // ==========================================================
  // СЛАЙД 5. АРХИТЕКТУРА ЭКОСИСТЕМЫ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Архитектура платформы • Связь 360°', 'Единое окно для всей семьи и специалистов', 5);

    // Left block: Family (w=2.6)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.15, w: 2.6, h: 4.0, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_TERRACOTTA, width: 1.5 }
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: 1.35, w: 2.2, h: 0.32, rectRadius: 0.06,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('👨‍👩‍👧‍👦 ВСЯ СЕМЬЯ (B2C)', {
      x: 0.8, y: 1.35, w: 2.2, h: 0.32,
      fontSize: 8.5, bold: true, color: C_TERRACOTTA, align: 'center', valign: 'middle'
    });
    slide.addText('• Будущие мамы\n• Молодые родители\n• Папы в декрете\n• Бабушки и дедушки\n\n100% бесплатный доступ к заботе и расчётам', {
      x: 0.8, y: 1.9, w: 2.2, h: 3.0,
      fontSize: 9.5, color: C_TEXT, fontFace: 'Calibri'
    });

    // Center Core: Platform "Родныя" (w=3.4)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 3.4, y: 1.15, w: 3.2, h: 4.0, rectRadius: 0.15,
      fill: { color: C_CARD_WARM }, line: { color: C_SAGE, width: 2 }
    });
    if (fs.existsSync(imgLogoIcon)) {
      slide.addImage({ path: imgLogoIcon, x: 4.5, y: 1.4, w: 1.0, h: 1.0 });
    }
    slide.addText('ПЛАТФОРМА «РОДНЫЯ»\nЕдиное цифровое окно', {
      x: 3.5, y: 2.5, w: 3.0, h: 0.6,
      fontSize: 12, bold: true, color: C_SAGE_DARK, align: 'center'
    });
    slide.addText('• Калькулятор пособий РБ\n• Календарь здоровья\n• Социальный гид и карта\n• SOS-помощь и психологи\n• Цифровая папка документов\n• Умный ИИ-помощник', {
      x: 3.65, y: 3.2, w: 2.7, h: 1.8,
      fontSize: 8.8, color: C_TEXT, fontFace: 'Calibri'
    });

    // Right block: Partners & Institutions (w=2.6)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.8, y: 1.15, w: 2.6, h: 4.0, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_SAGE, width: 1.5 }
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 7.0, y: 1.35, w: 2.2, h: 0.32, rectRadius: 0.06,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('🩺 ИНСТИТУТЫ И B2B', {
      x: 7.0, y: 1.35, w: 2.2, h: 0.32,
      fontSize: 8.5, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle'
    });
    slide.addText('• Детские сады и школы\n• Поликлиники и врачи\n• Психологи и медиаторы\n• Развивающие кружки\n• Магазины детских товаров\n• Соцслужбы (ТЦСОН, ЗАГС)', {
      x: 7.0, y: 1.9, w: 2.2, h: 3.0,
      fontSize: 9.5, color: C_TEXT, fontFace: 'Calibri'
    });
  }

  // ==========================================================
  // СЛАЙД 6. СУТЬ ПРОДУКТА — СЕМЕЙНЫЙ СУПЕРАПП
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Продукт • Суперапп нового поколения', '6 ключевых сервисов в одном приложении', 6);

    // Left: Description & Tech Specs (w=4.2)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Кроссплатформенный суперапп:', {
      x: 0.85, y: 1.25, w: 3.7, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    const specs = [
      'Адаптивный веб-портал для детальной работы с документами на компьютере.',
      'Устанавливаемое PWA-приложение для iOS и Android.',
      'Лёгкий установочный APK всего 4.8 МБ с офлайн-доступом к экстренным службам.',
      'Единая бесшовная среда: от планирования беременности до школы ребенка.'
    ];

    specs.forEach((s, idx) => {
      const y = 1.65 + idx * 0.65;
      slide.addShape(pptx.ShapeType.ellipse, {
        x: 0.85, y: y + 0.04, w: 0.14, h: 0.14, fill: { color: C_TERRACOTTA }
      });
      slide.addText(s, {
        x: 1.1, y: y, w: 3.45, h: 0.6,
        fontSize: 8.8, color: C_TEXT_MUTED, fontFace: 'Calibri'
      });
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.4, w: 3.7, h: 0.55, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('🌟 100% готовность UI/UX и рабочего MVP!', {
      x: 0.85, y: 4.4, w: 3.7, h: 0.55,
      fontSize: 9.5, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle'
    });

    // Right: Large Mockup Frame
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.0, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgPreviewWebMob)) {
      slide.addImage({ path: imgPreviewWebMob, x: 5.15, y: 1.25, w: 4.1, h: 3.75 });
    }
  }

  // ==========================================================
  // СЛАЙД 7. МОДУЛЬ 1: НАВИГАТОР ЛЬГОТ И ПОСОБИЙ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Сервис 1 • Финансовая грамотность', 'Модуль «Навигатор льгот и пособий»', 7);

    // Left info (w=4.8)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.8, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Финансовая уверенность белорусской семьи:', {
      x: 0.85, y: 1.25, w: 4.3, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Точный расчет выплат в 1 клик с учетом состава семьи и статуса мамы.\n• Актуальные нормативы Минтруда и ФСЗН РБ (БПМ 437.80 BYN, семейный капитал 31 426 BYN).\n• Пособия при рождении (10–14 БПМ) и ежемесячные выплаты до 3 лет.\n• Интерактивный чек-лист документов «Декрет без бюрократии».', {
      x: 0.85, y: 1.65, w: 4.3, h: 1.6,
      fontSize: 9.2, color: C_TEXT, fontFace: 'Calibri'
    });

    // 2 Quick Metric Badges
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 3.45, w: 2.05, h: 0.75, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('БПМ РБ\n437.80 BYN', {
      x: 0.85, y: 3.45, w: 2.05, h: 0.75,
      fontSize: 9.5, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 3.1, y: 3.45, w: 2.05, h: 0.75, rectRadius: 0.08,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('СЕМЕЙНЫЙ КАПИТАЛ\n31 426 BYN', {
      x: 3.1, y: 3.45, w: 2.05, h: 0.75,
      fontSize: 9.5, bold: true, color: C_TERRACOTTA, align: 'center', valign: 'middle'
    });

    slide.addText('Данные строго из официальных источников: Минтруда, ФСЗН и Беларусбанк', {
      x: 0.85, y: 4.45, w: 4.3, h: 0.45,
      fontSize: 8, italic: true, color: C_TEXT_MUTED
    });

    // Right screenshot frame (w=3.8)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.6, y: 1.05, w: 3.8, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });
    if (fs.existsSync(imgCalcBenefits)) {
      slide.addImage({ path: imgCalcBenefits, x: 6.2, y: 1.15, w: 2.6, h: 3.95 });
    }
  }

  // ==========================================================
  // СЛАЙД 8. МОДУЛЬ 2: ЗДОРОВОЕ ПОКОЛЕНИЕ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Сервис 2 • Здоровье мамы и малыша', 'Модуль «Здоровое поколение»', 8);

    // Left info (w=4.4)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Комплексный медицинский спутник:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Календарь беременности по неделям с визуализацией размера плода (по стандартам Минздрава РБ).\n• Национальный календарь профилактических прививок Беларуси с умными уведомлениями.\n• Бытовые таймеры сна, кормлений и активности малыша в одно касание.\n• Запись к проверенным педиатрам, неонатологам и узким специалистам.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT, fontFace: 'Calibri'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('🩺 Клинические протоколы Минздрава РБ + удобство мамы каждый день!', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_SAGE_DARK, valign: 'middle'
    });

    // Right: 2 Screenshots side-by-side (Pregnancy + Doctor appointment)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.2, y: 1.05, w: 4.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgPregnancy)) {
      slide.addImage({ path: imgPregnancy, x: 5.35, y: 1.2, w: 1.9, h: 3.85 });
    }
    if (fs.existsSync(imgHealthDoctors)) {
      slide.addImage({ path: imgHealthDoctors, x: 7.35, y: 1.2, w: 1.9, h: 3.85 });
    }
  }

  // ==========================================================
  // СЛАЙД 9. МОДУЛЬ 3: СОЦИАЛЬНЫЙ ГИД
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Сервис 3 • Городская среда', 'Модуль «Социальный гид» и карта инфраструктуры', 9);

    // Left info (w=4.4)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Вся семейная инфраструктура города:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Уникальная функция в РБ: отображение свободных мест в детских яслях-садах в реальном времени!\n• Интерактивная карта поликлиник, развивающих кружков, секций и детских магазинов («Буслик» и др.).\n• Фильтр объектов «Доступная среда» (пандусы, лифты, комнаты матери и ребёнка).\n• Возможность для родителей предлагать новые проверенные места.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT, fontFace: 'Calibri'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('🌟 Больше не нужно обзванивать 10 садиков — свободные места видны на экране!', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_TERRACOTTA, valign: 'middle'
    });

    // Right screenshots
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.2, y: 1.05, w: 4.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgKindergarten)) {
      slide.addImage({ path: imgKindergarten, x: 5.35, y: 1.2, w: 1.9, h: 3.85 });
    }
    if (fs.existsSync(imgRecommendations)) {
      slide.addImage({ path: imgRecommendations, x: 7.35, y: 1.2, w: 1.9, h: 3.85 });
    }
  }

  // ==========================================================
  // СЛАЙД 10. МОДУЛЬ 4: СЕМЕЙНЫЙ ЩИТ & SOS
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Сервис 4 • Безопасность и опора', 'Модуль «Семейный щит & SOS»', 10);

    // Left info (w=4.4)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Психологическая и правовая защита матери:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Кнопка SOS: экстренный вызов кризисных служб Беларуси (8-801-100-8801, 8-801-100-1611, 103) в 1 касание.\n• Онлайн-чат с проверенными семейными и перинатальными психологами.\n• Модуль «Упражнения для гармонии» — методики медиаторов для разрешения бытовых конфликтов.\n• Конфиденциальная правовая помощь молодым матерям.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT, fontFace: 'Calibri'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('🕊️ «Вы не одни» — спокойствие и душевная гармония мамы превыше всего!', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_SAGE_DARK, valign: 'middle'
    });

    // Right screenshots (SOS screen + psychologist chat)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.2, y: 1.05, w: 4.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgShieldSos)) {
      slide.addImage({ path: imgShieldSos, x: 5.35, y: 1.2, w: 1.9, h: 3.85 });
    }
    if (fs.existsSync(imgChatPsychologist)) {
      slide.addImage({ path: imgChatPsychologist, x: 7.35, y: 1.2, w: 1.9, h: 3.85 });
    }
  }

  // ==========================================================
  // СЛАЙД 11. МОДУЛЬ 5: ЛИЧНЫЙ КАБИНЕТ И СВЯЗЬ ПОКОЛЕНИЙ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Сервис 5 • Семейный контур', 'Модуль «Личный кабинет и связь поколений»', 11);

    // Left info (w=4.4)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Объединяем мам, пап, бабушек и дедушек:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• «Цифровая папка семьи»: защищённое хранилище справок, свидетельств и паспортов.\n• «Копилка первых моментов»: семейный фотодневник достижений и первых шагов малыша.\n• Семейный мульти-доступ: папа и бабушки видят график осмотров и список покупок в 1 клик.\n• Бонусные «Сердечки»: обмен активности родителей на реальные скидки партнёров.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT, fontFace: 'Calibri'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('❤️ Семья становится сплочённой командой, где каждый окружён заботой!', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_TERRACOTTA, valign: 'middle'
    });

    // Right screenshots (Profile family access + Family cabinet dashboard)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.2, y: 1.05, w: 4.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgProfileFamily)) {
      slide.addImage({ path: imgProfileFamily, x: 5.35, y: 1.2, w: 1.9, h: 3.85 });
    }
    if (fs.existsSync(imgCabinetDashboard)) {
      slide.addImage({ path: imgCabinetDashboard, x: 7.35, y: 1.2, w: 1.9, h: 3.85 });
    }
  }

  // ==========================================================
  // СЛАЙД 12. МОДУЛЬ 6: УМНЫЙ ИИ-ПОМОЩНИК
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Сервис 6 • Интеллект 24/7', 'Модуль «Умный ИИ-помощник» и цифровой наставник', 12);

    // Left info (w=4.4)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Круглосуточный наставник белорусской семьи:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Отвечает на любые вопросы родителей простым, тёплым и понятным языком 24/7.\n• Обучен исключительно на нормативно-правовых актах Республики Беларусь.\n• Мгновенно подсказывает, какие документы собрать для льгот и выплат.\n• Перенаправляет в нужный раздел приложения или к живому эксперту.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT, fontFace: 'Calibri'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('🤖 В разработке: запуск отдельного Telegram-бота «Родныя» для быстрого входа!', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_SAGE_DARK, valign: 'middle'
    });

    // Right screenshots (3D Mascot + Dialogs screen)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.2, y: 1.05, w: 4.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgMascotRobot)) {
      slide.addImage({ path: imgMascotRobot, x: 5.35, y: 1.4, w: 1.8, h: 1.8 });
      slide.addText('Дружелюбный маскот-помощник', {
        x: 5.35, y: 3.4, w: 1.8, h: 0.4,
        fontSize: 7.5, bold: true, color: C_TEXT_MUTED, align: 'center'
      });
    }
    if (fs.existsSync(imgChats)) {
      slide.addImage({ path: imgChats, x: 7.35, y: 1.2, w: 1.9, h: 3.85 });
    }
  }

  // ==========================================================
  // СЛАЙД 13. СРАВНЕНИЕ С АНАЛОГАМИ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Анализ рынка • Конкурентные преимущества', 'Почему «Родныя» лучше существующих сервисов?', 13);

    const tableData = [
      [
        { text: 'Функция / Возможность', options: { bold: true, fill: C_DARK, color: 'FFFFFF', fontSize: 9 } },
        { text: 'MAMA PRO и гос. сайты РБ', options: { bold: true, fill: '3F5A50', color: 'FFFFFF', fontSize: 8.5, align: 'center' } },
        { text: 'Зарубежные трекеры\n(Flo, amma)', options: { bold: true, fill: '3F5A50', color: 'FFFFFF', fontSize: 8.5, align: 'center' } },
        { text: 'Экосистема «РОДНЫЯ»', options: { bold: true, fill: C_SAGE_DARK, color: 'FFFFFF', fontSize: 9.5, align: 'center' } }
      ],
      [
        { text: 'Точный калькулятор пособий РБ', options: { fill: C_CARD, bold: true, fontSize: 8.5 } },
        { text: 'Частично (сухой текст)', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'B45309' } },
        { text: '❌ Нет (не знают законов РБ)', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '✔ ДА (актуальные БПМ)', options: { fill: C_SAGE_LIGHT, bold: true, align: 'center', fontSize: 9, color: C_SAGE_DARK } }
      ],
      [
        { text: 'Трекер беременности и быта', options: { fill: C_CARD_WARM, bold: true, fontSize: 8.5 } },
        { text: 'Частично', options: { fill: C_CARD_WARM, align: 'center', fontSize: 8, color: 'B45309' } },
        { text: '✔ Да', options: { fill: C_CARD_WARM, align: 'center', fontSize: 8, color: '16A34A' } },
        { text: '✔ ДА (по Минздраву РБ)', options: { fill: C_SAGE_LIGHT, bold: true, align: 'center', fontSize: 9, color: C_SAGE_DARK } }
      ],
      [
        { text: 'Карта садов со свободными местами', options: { fill: C_CARD, bold: true, fontSize: 8.5 } },
        { text: '❌ Нет единой карты', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '❌ Нет объектов в Беларуси', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '✔ ДА («Социальный гид»)', options: { fill: C_SAGE_LIGHT, bold: true, align: 'center', fontSize: 9, color: C_SAGE_DARK } }
      ],
      [
        { text: 'Кризисный SOS-чат (психолог/юрист)', options: { fill: C_CARD_WARM, bold: true, fontSize: 8.5 } },
        { text: 'Отдельные телефонные линии', options: { fill: C_CARD_WARM, align: 'center', fontSize: 8, color: 'B45309' } },
        { text: '❌ Нет специалистов в РБ', options: { fill: C_CARD_WARM, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '✔ ДА (в 1 касание 24/7)', options: { fill: C_SAGE_LIGHT, bold: true, align: 'center', fontSize: 9, color: C_SAGE_DARK } }
      ],
      [
        { text: 'Умный ИИ по законодательству РБ', options: { fill: C_CARD, bold: true, fontSize: 8.5 } },
        { text: '❌ Нет (только поиск по сайту)', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: 'Базовый зарубежный чат', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'B45309' } },
        { text: '✔ ДА (+ Telegram-бот)', options: { fill: C_SAGE_LIGHT, bold: true, align: 'center', fontSize: 9, color: C_SAGE_DARK } }
      ],
      [
        { text: 'Семейный доступ (мама, папа, бабушка)', options: { fill: C_CARD_WARM, bold: true, fontSize: 8.5 } },
        { text: '❌ Нет', options: { fill: C_CARD_WARM, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '❌ Нет', options: { fill: C_CARD_WARM, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '✔ ДА (общий контур семьи)', options: { fill: C_SAGE_LIGHT, bold: true, align: 'center', fontSize: 9, color: C_SAGE_DARK } }
      ]
    ];

    slide.addTable(tableData, {
      x: 0.6, y: 1.1, w: 8.8, h: 3.2,
      colW: [2.8, 2.0, 2.0, 2.0],
      border: { pt: 0.5, color: C_BORDER }
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 4.45, w: 8.8, h: 0.75, rectRadius: 0.08,
      fill: { color: C_TERRA_LIGHT }, line: { color: C_TERRACOTTA, width: 1.5 }
    });
    slide.addText('🌟 ГЛАВНОЕ УТП: Конкуренты закрывают лишь одну узкую задачу, а «Родныя» ведёт всю белорусскую семью комплексно и строго по законам нашей страны!', {
      x: 0.8, y: 4.45, w: 8.4, h: 0.75,
      fontSize: 9.5, bold: true, color: C_TERRACOTTA, valign: 'middle'
    });
  }

  // ==========================================================
  // СЛАЙД 14. ТЕКУЩАЯ СТАДИЯ И ПЛАН РАЗВИТИЯ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Roadmap • Дорожная карта проекта', 'Что сделано и куда мы движемся дальше', 14);

    const steps = [
      {
        num: '1',
        tag: 'ГОТОВО СЕЙЧАС',
        title: 'MVP и Дизайн-система',
        desc: 'Спроектирован весь UI/UX в едином тёплом стиле. Запущен и работает онлайн-прототип rodnya1.vercel.app с демо-профилем мамы и базой нормативов.',
        color: C_SAGE_DARK,
        bg: C_SAGE_LIGHT
      },
      {
        num: '2',
        tag: 'БЛИЖАЙШИЙ ШАГ',
        title: 'Telegram-бот и полный код',
        desc: 'Перенос нового дизайна во фронтенд и запуск отдельного Telegram-бота «Родныя» для быстрого расчёта пособий и ответов на вопросы мам.',
        color: C_TERRACOTTA,
        bg: C_TERRA_LIGHT
      },
      {
        num: '3',
        tag: 'БЕЗОПАСНОСТЬ И ТЕСТ',
        title: 'Защита данных и пилот',
        desc: 'Размещение в сертифицированном облаке Беларуси (beCloud / hoster.by) по Закону № 99-З «О защите персональных данных». Пилот на фокус-группе семей Гомеля.',
        color: '3B60E4',
        bg: 'EEF2FF'
      },
      {
        num: '4',
        tag: 'МАСШТАБИРОВАНИЕ',
        title: 'Вся Беларусь при поддержке БРСМ',
        desc: '100% бесплатный доступ для семей. Размещение плакатов с QR-кодами в женских консультациях, роддомах, ЗАГСах и ТЦСОН во всех регионах Беларуси.',
        color: C_DARK,
        bg: C_CARD_WARM
      }
    ];

    steps.forEach((st, idx) => {
      const y = 1.1 + idx * 0.98;

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6, y: y, w: 8.8, h: 0.88, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });

      // Number badge
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.8, y: y + 0.12, w: 0.65, h: 0.64, rectRadius: 0.06,
        fill: { color: st.bg }
      });
      slide.addText(st.num, {
        x: 0.8, y: y + 0.12, w: 0.65, h: 0.64,
        fontSize: 15, bold: true, color: st.color, align: 'center', valign: 'middle'
      });

      // Tag pill
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 1.6, y: y + 0.12, w: 2.1, h: 0.22, rectRadius: 0.04,
        fill: { color: st.bg }
      });
      slide.addText(st.tag, {
        x: 1.6, y: y + 0.12, w: 2.1, h: 0.22,
        fontSize: 7.2, bold: true, color: st.color, align: 'center', valign: 'middle'
      });

      slide.addText(st.title, {
        x: 3.85, y: y + 0.1, w: 4.8, h: 0.25,
        fontSize: 10.5, bold: true, color: C_TEXT
      });

      slide.addText(st.desc, {
        x: 1.6, y: y + 0.38, w: 7.6, h: 0.45,
        fontSize: 8.5, color: C_TEXT_MUTED, fontFace: 'Calibri'
      });
    });
  }

  // ==========================================================
  // СЛАЙД 15. КОМАНДА ПРОЕКТА И ФИНАЛ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };

    // Big Slogan Header
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 0.45, w: 8.8, h: 0.8, rectRadius: 0.1,
      fill: { color: C_SAGE_LIGHT }, line: { color: C_SAGE, width: 1.5 }
    });
    slide.addText('Счастливая женщина — крепкая семья — сильная Беларусь!', {
      x: 0.6, y: 0.45, w: 8.8, h: 0.8,
      fontSize: 16, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle'
    });

    // Left: Team info (w=5.5)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.45, w: 5.6, h: 3.7, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Команда проекта (УО «ГГМК», группа РП-31):', {
      x: 0.85, y: 1.65, w: 5.1, h: 0.3,
      fontSize: 11, bold: true, color: C_TEXT
    });

    const members = [
      {
        name: 'Емельяненко Юлия',
        role: 'Тимлид, системная архитектура, аналитика и разработка',
        desc: 'База данных, алгоритмы калькуляторов выплат РБ, интеграция API, Next.js'
      },
      {
        name: 'Гречко Анастасия',
        role: 'UI/UX-дизайн, пользовательские сценарии и тестирование',
        desc: 'Дизайн-система Figma, сценарии заботы, тестирование на фокус-группах'
      },
      {
        name: 'Полякова Елена Владимировна',
        role: 'Руководитель проекта, преподаватель колледжа',
        desc: 'Методическое сопровождение, координация и отраслевые стандарты'
      }
    ];

    members.forEach((m, idx) => {
      const y = 2.05 + idx * 0.95;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.85, y: y, w: 5.1, h: 0.85, rectRadius: 0.06,
        fill: { color: C_CARD_WARM }
      });
      slide.addText(m.name, {
        x: 1.0, y: y + 0.08, w: 4.8, h: 0.22,
        fontSize: 10, bold: true, color: C_TEXT
      });
      slide.addText(m.role, {
        x: 1.0, y: y + 0.3, w: 4.8, h: 0.22,
        fontSize: 8.5, bold: true, color: C_TERRACOTTA
      });
      slide.addText(m.desc, {
        x: 1.0, y: y + 0.52, w: 4.8, h: 0.25,
        fontSize: 7.8, color: C_TEXT_MUTED
      });
    });

    // Right: QR code card
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.4, y: 1.45, w: 3.0, h: 3.7, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgQrDashboard)) {
      slide.addImage({ path: imgQrDashboard, x: 6.9, y: 1.7, w: 2.0, h: 2.0 });
    }

    slide.addText('rodnya1.vercel.app/dashboard', {
      x: 6.5, y: 3.85, w: 2.8, h: 0.25,
      fontSize: 8.2, bold: true, color: C_TERRACOTTA, align: 'center'
    });
    slide.addText('Спасибо за внимание!\nБудем рады ответить на ваши вопросы.', {
      x: 6.5, y: 4.15, w: 2.8, h: 0.75,
      fontSize: 9, bold: true, color: C_SAGE_DARK, align: 'center'
    });
  }

  const outputPath = path.join(root, 'presentation_100ideas_15slides.pptx');
  await pptx.writeFile({ fileName: outputPath });
  console.log('15-slide presentation created successfully at:', outputPath);
}

create100IdeasPresentation().catch(err => {
  console.error('Error generating 15-slide presentation:', err);
  process.exit(1);
});
