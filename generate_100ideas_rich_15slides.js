const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

async function createRich100IdeasPresentation() {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 inches
  pptx.author = 'Емельяненко Юлия, Гречко Анастасия (УО «ГГМК»)';
  pptx.company = 'УО «Гомельский государственный машиностроительный колледж»';
  pptx.title = '«Родныя» — 100 идей для Беларуси (15 слайдов)';

  // Brand Palette: «100 идей для Беларуси»
  const C_BG = 'FFFDF9';          // Warm milk / cream background
  const C_CARD = 'FFFFFF';        // Crisp white card
  const C_CARD_WARM = 'F9F6F0';   // Warm sand card
  const C_TEXT = '1F1D1B';        // Dark graphite text
  const C_TEXT_MUTED = '6B6560';  // Muted slate text
  const C_TERRA = 'E07A5F';       // Warm terracotta accent
  const C_TERRA_LIGHT = 'FBEFEA'; // Soft peach background
  const C_SAGE = '52B788';        // Sage green
  const C_SAGE_DARK = '2D6A4F';   // Dark sage / forest for contrast
  const C_SAGE_LIGHT = 'EBF7F1';  // Soft sage background
  const C_BORDER = 'EAE2D8';      // Card border
  const C_DARK = '1C2E26';        // Deep forest

  const root = __dirname;
  const aDir = path.join(root, 'assets_100ideas');
  const sDir = path.join(root, 'public', 'images', 'services');

  // Image assets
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

  // Warm theme illustrations
  const imgIllShield = path.join(sDir, 'shield.png');
  const imgIllHealth = path.join(sDir, 'health.png');
  const imgIllBenefits = path.join(sDir, 'benefits.png');
  const imgIllGuide = path.join(sDir, 'guide.png');

  // Helper: Header for slides 2-15
  function addHeader(slide, category, title, slideNum) {
    // Top sage line
    slide.addShape(pptx.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.08, fill: { color: C_SAGE }
    });

    // Category Pill
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 0.22, w: 3.2, h: 0.26, rectRadius: 0.13,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText(category.toUpperCase(), {
      x: 0.6, y: 0.22, w: 3.2, h: 0.26,
      fontSize: 8, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle', fontFace: 'Calibri'
    });

    // Title
    slide.addText(title, {
      x: 0.6, y: 0.48, w: 8.2, h: 0.42,
      fontSize: 18, bold: true, color: C_TEXT, fontFace: 'Calibri'
    });

    // Slide Counter
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 9.05, y: 0.22, w: 0.48, h: 0.28, rectRadius: 0.14,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });
    slide.addText(`${slideNum}`, {
      x: 9.05, y: 0.22, w: 0.48, h: 0.28,
      fontSize: 9.5, bold: true, color: C_TEXT_MUTED, align: 'center', valign: 'middle', fontFace: 'Calibri'
    });
  }

  // ==========================================================
  // СЛАЙД 1. ТИТУЛЬНЫЙ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };

    // Left main card
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 0.5, w: 5.9, h: 4.65, rectRadius: 0.15,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    // Contest Pill
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 0.75, w: 5.3, h: 0.32, rectRadius: 0.16,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('🌟 «100 ИДЕЙ ДЛЯ БЕЛАРУСИ» • НОМИНАЦИЯ «ОБЩЕСТВО И СОЦИАЛЬНАЯ СФЕРА»', {
      x: 0.9, y: 0.75, w: 5.3, h: 0.32,
      fontSize: 7.8, bold: true, color: C_TERRA, align: 'center', valign: 'middle'
    });

    // Logo icon + Brand Title
    if (fs.existsSync(imgLogoIcon)) {
      slide.addImage({ path: imgLogoIcon, x: 0.9, y: 1.18, w: 0.75, h: 0.75 });
    }
    slide.addText('«РОДНЫЯ»', {
      x: 1.75, y: 1.18, w: 4.4, h: 0.75,
      fontSize: 38, bold: true, color: C_TEXT, letterSpacing: 2
    });

    // Subtitle
    slide.addText('Единая цифровая экосистема комплексной поддержки семьи, материнства и детства в Республике Беларусь', {
      x: 0.9, y: 2.0, w: 5.3, h: 0.6,
      fontSize: 12, color: C_TEXT_MUTED, fontFace: 'Calibri'
    });

    // Slogan Banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 2.7, w: 4.2, h: 0.42, rectRadius: 0.1,
      fill: { color: C_SAGE_LIGHT }, line: { color: C_SAGE, width: 1.2 }
    });
    slide.addText('«Забота. Поддержка. Будущее.»', {
      x: 0.9, y: 2.7, w: 4.2, h: 0.42,
      fontSize: 12, italic: true, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle'
    });

    // Special dedication badge
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 3.25, w: 3.8, h: 0.3, rectRadius: 0.08,
      fill: { color: C_CARD_WARM }
    });
    slide.addText('🌸 Приурочено к Году белорусской женщины (2026)', {
      x: 0.9, y: 3.25, w: 3.8, h: 0.3,
      fontSize: 8.5, bold: true, color: C_TERRA, align: 'center', valign: 'middle'
    });

    // Authors info
    slide.addText('Авторы: Емельяненко Юлия, Гречко Анастасия (УО «ГГМК», группа РП-31)\nРуководитель: Полякова Елена Владимировна', {
      x: 0.9, y: 4.3, w: 5.3, h: 0.55,
      fontSize: 9, color: C_TEXT_MUTED
    });

    // Right Card: 3D Mascot Robot + QR Code
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.7, y: 0.5, w: 2.7, h: 4.65, rectRadius: 0.15,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgMascotRobot)) {
      slide.addImage({ path: imgMascotRobot, x: 7.15, y: 0.7, w: 1.8, h: 1.8 });
    }

    if (fs.existsSync(imgQrApp)) {
      slide.addImage({ path: imgQrApp, x: 7.3, y: 2.65, w: 1.5, h: 1.5 });
    }

    slide.addText('rodnya1.vercel.app', {
      x: 6.8, y: 4.25, w: 2.5, h: 0.25,
      fontSize: 8.5, bold: true, color: C_TERRA, align: 'center'
    });
    slide.addText('Наведите камеру на живой MVP', {
      x: 6.8, y: 4.5, w: 2.5, h: 0.25,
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
      x: 0.9, y: 1.25, w: 4.8, h: 0.32, rectRadius: 0.08,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('🌸 2026 ГОД — ГОД БЕЛОРУССКОЙ ЖЕНЩИНЫ', {
      x: 0.9, y: 1.25, w: 4.8, h: 0.32,
      fontSize: 8.8, bold: true, color: C_TERRA, align: 'center', valign: 'middle'
    });

    slide.addText('Что мы исследовали перед стартом разработки:', {
      x: 0.9, y: 1.7, w: 4.8, h: 0.3,
      fontSize: 11, bold: true, color: C_TEXT
    });

    const points = [
      { num: '01', title: 'Демографическая безопасность', text: 'Изучили национальные приоритеты Республики Беларусь по поддержке материнства и семей с детьми.' },
      { num: '02', title: 'Анализ мер господдержки', text: 'Разобрали 15+ законов и постановлений (пособия, семейный капитал, льготы при рождении).' },
      { num: '03', title: 'Интервью с молодыми мамами', text: 'Провели опросы молодых семей Гомеля о страхах, трудностях с документами и нехватке времени.' }
    ];

    points.forEach((p, idx) => {
      const y = 2.05 + idx * 0.72;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.9, y: y, w: 0.45, h: 0.55, rectRadius: 0.06,
        fill: { color: C_SAGE_LIGHT }
      });
      slide.addText(p.num, {
        x: 0.9, y: y, w: 0.45, h: 0.55,
        fontSize: 10, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle'
      });
      slide.addText(p.title, {
        x: 1.45, y: y, w: 4.25, h: 0.25,
        fontSize: 9.5, bold: true, color: C_TEXT
      });
      slide.addText(p.text, {
        x: 1.45, y: y + 0.25, w: 4.25, h: 0.35,
        fontSize: 8.2, color: C_TEXT_MUTED
      });
    });

    // Conclusion Banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 4.3, w: 4.8, h: 0.7, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }, line: { color: C_SAGE, width: 1.2 }
    });
    slide.addText('💡 ГЛАВНЫЙ ВЫВОД: Государственная помощь огромна, но ей нужен единый, тёплый и понятный цифровой мостик к каждой женщине!', {
      x: 1.05, y: 4.3, w: 4.5, h: 0.7,
      fontSize: 9.2, bold: true, color: C_SAGE_DARK, valign: 'middle'
    });

    // Right visual card: Warm illustration of Mother & Baby
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.2, y: 1.05, w: 3.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgIllHealth)) {
      slide.addImage({ path: imgIllHealth, x: 6.4, y: 1.2, w: 2.8, h: 2.5 });
    }

    slide.addText('«Родныя» — цифровой спутник и опора для каждой белорусской семьи', {
      x: 6.4, y: 3.8, w: 2.8, h: 0.6,
      fontSize: 9.5, italic: true, bold: true, color: C_TEXT, align: 'center'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.6, y: 4.5, w: 2.4, h: 0.35, rectRadius: 0.06,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('100% бесплатно для семей', {
      x: 6.6, y: 4.5, w: 2.4, h: 0.35,
      fontSize: 8.5, bold: true, color: C_TERRA, align: 'center', valign: 'middle'
    });
  }

  // ==========================================================
  // СЛАЙД 3. ПРОБЛЕМА РЫНКА: СТРАХИ И БАРЬЕРЫ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Проблема рынка • Страхи и барьеры', 'Почему семьи откладывают рождение детей?', 3);

    const problems = [
      {
        num: '01',
        tag: 'ИНФОРМАЦИЯ',
        title: 'Информационный хаос',
        desc: 'Данные о пособиях, врачах, очередях в детсады и кружках разбросаны более чем по 10+ ведомственным сайтам.',
        ill: imgIllBenefits,
        color: C_TERRA,
        bg: C_TERRA_LIGHT
      },
      {
        num: '02',
        tag: 'БЮРОКРАТИЯ',
        title: 'Бюрократия и стресс',
        desc: 'Сложный юридический язык законов и путаница в справках. Страх допустить ошибку и упустить выплату.',
        ill: imgIllGuide,
        color: C_SAGE_DARK,
        bg: C_SAGE_LIGHT
      },
      {
        num: '03',
        tag: 'ПСИХОЛОГИЯ',
        title: 'Тревожность и одиночество',
        desc: 'Молодой маме не хватает быстрой поддержки специалистов, а близкие оторваны от участия в быту.',
        ill: imgIllShield,
        color: '3B60E4',
        bg: 'EEF2FF'
      }
    ];

    problems.forEach((p, idx) => {
      const x = 0.6 + idx * 3.0;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: x, y: 1.15, w: 2.8, h: 4.0, rectRadius: 0.12,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });

      // Number badge
      slide.addShape(pptx.ShapeType.roundRect, {
        x: x + 0.25, y: 1.35, w: 0.6, h: 0.6, rectRadius: 0.08,
        fill: { color: p.bg }
      });
      slide.addText(p.num, {
        x: x + 0.25, y: 1.35, w: 0.6, h: 0.6,
        fontSize: 14, bold: true, color: p.color, align: 'center', valign: 'middle'
      });

      slide.addShape(pptx.ShapeType.roundRect, {
        x: x + 0.95, y: 1.45, w: 1.55, h: 0.28, rectRadius: 0.06,
        fill: { color: p.bg }
      });
      slide.addText(p.tag, {
        x: x + 0.95, y: 1.45, w: 1.55, h: 0.28,
        fontSize: 7.5, bold: true, color: p.color, align: 'center', valign: 'middle'
      });

      slide.addText(p.title, {
        x: x + 0.25, y: 2.15, w: 2.3, h: 0.35,
        fontSize: 12, bold: true, color: C_TEXT
      });

      slide.addText(p.desc, {
        x: x + 0.25, y: 2.55, w: 2.3, h: 1.1,
        fontSize: 8.8, color: C_TEXT_MUTED
      });

      // Illustration inside card
      if (fs.existsSync(p.ill)) {
        slide.addImage({ path: p.ill, x: x + 0.5, y: 3.75, w: 1.8, h: 1.2 });
      }
    });
  }

  // ==========================================================
  // СЛАЙД 4. НАШЕ РЕШЕНИЕ: БЫЛО / СТАЛО
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Решение • Трансформация опыта', 'Как «Родныя» решает проблемы семьи', 4);

    const rows = [
      {
        b: 'Непонятные законы и формулы',
        a: 'Точный расчёт выплат за 1 минуту',
        sub: 'Калькулятор пособий по актуальным нормам Минтруда и ФСЗН'
      },
      {
        b: 'Путаница в бумагах и сроках',
        a: 'Готовый чек-лист «Декрет без бюрократии»',
        sub: 'Умные пошаговые подсказки и защищенная цифровая папка'
      },
      {
        b: 'Тревога, стресс и одиночество',
        a: 'Связь с психологом, юристом и ИИ 24/7',
        sub: 'Кнопка SOS в 1 касание и квалифицированная помощь'
      },
      {
        b: 'Мама тянет весь быт одна',
        a: 'Общий семейный контур заботы',
        sub: 'Папа, бабушки и дедушки участвуют в уходе со своего смартфона'
      }
    ];

    rows.forEach((r, idx) => {
      const y = 1.1 + idx * 0.98;

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6, y: y, w: 8.8, h: 0.88, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });

      // Left: Was
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.8, y: y + 0.14, w: 3.5, h: 0.6, rectRadius: 0.06,
        fill: { color: C_TERRA_LIGHT }
      });
      slide.addText(`❌ БЫЛО: ${r.b}`, {
        x: 0.95, y: y + 0.14, w: 3.2, h: 0.6,
        fontSize: 8.8, bold: true, color: C_TERRA, valign: 'middle'
      });

      // Arrow
      slide.addText('➔', {
        x: 4.35, y: y + 0.14, w: 0.4, h: 0.6,
        fontSize: 16, bold: true, color: C_SAGE, align: 'center', valign: 'middle'
      });

      // Right: Became
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 4.8, y: y + 0.14, w: 4.4, h: 0.6, rectRadius: 0.06,
        fill: { color: C_SAGE_LIGHT }
      });
      slide.addText(`✔ СТАЛО: ${r.a}\n   (${r.sub})`, {
        x: 4.95, y: y + 0.14, w: 4.1, h: 0.6,
        fontSize: 8.6, bold: true, color: C_SAGE_DARK, valign: 'middle'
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

    // Left block: Family
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.15, w: 2.7, h: 4.0, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_TERRA, width: 1.5 }
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: 1.35, w: 2.3, h: 0.32, rectRadius: 0.06,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('👨‍👩‍👧‍👦 ВСЯ СЕМЬЯ (B2C)', {
      x: 0.8, y: 1.35, w: 2.3, h: 0.32,
      fontSize: 8.5, bold: true, color: C_TERRA, align: 'center', valign: 'middle'
    });
    slide.addText('• Будущие мамы\n• Молодые родители\n• Папы в декрете\n• Бабушки и дедушки\n\n100% бесплатный доступ ко всем сервисам экосистемы', {
      x: 0.8, y: 1.85, w: 2.3, h: 2.1,
      fontSize: 9.2, color: C_TEXT
    });

    if (fs.existsSync(imgIllShield)) {
      slide.addImage({ path: imgIllShield, x: 0.9, y: 3.55, w: 2.1, h: 1.4 });
    }

    // Center Core: Родныя
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 3.5, y: 1.15, w: 3.0, h: 4.0, rectRadius: 0.15,
      fill: { color: C_CARD_WARM }, line: { color: C_SAGE, width: 2 }
    });
    if (fs.existsSync(imgLogoIcon)) {
      slide.addImage({ path: imgLogoIcon, x: 4.5, y: 1.35, w: 1.0, h: 1.0 });
    }
    slide.addText('ПЛАТФОРМА «РОДНЫЯ»\nЕдиное цифровое окно', {
      x: 3.6, y: 2.45, w: 2.8, h: 0.55,
      fontSize: 11, bold: true, color: C_SAGE_DARK, align: 'center'
    });
    slide.addText('✔ Навигатор льгот и пособий\n✔ Здоровое поколение и календарь\n✔ Социальный гид и карта садов\n✔ Семейный щит и SOS-чат\n✔ Цифровая папка документов\n✔ Умный ИИ-помощник', {
      x: 3.7, y: 3.1, w: 2.6, h: 1.9,
      fontSize: 8.5, color: C_TEXT
    });

    // Right block: Institutions & Specialists
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.7, y: 1.15, w: 2.7, h: 4.0, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_SAGE, width: 1.5 }
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.9, y: 1.35, w: 2.3, h: 0.32, rectRadius: 0.06,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('🩺 ИНСТИТУТЫ И B2B', {
      x: 6.9, y: 1.35, w: 2.3, h: 0.32,
      fontSize: 8.5, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle'
    });
    slide.addText('• Детские сады и школы\n• Поликлиники и педиатры\n• Семейные психологи\n• Развивающие кружки\n• Магазины детских товаров\n• Служба «Одно окно», ТЦСОН', {
      x: 6.9, y: 1.85, w: 2.3, h: 2.1,
      fontSize: 9.2, color: C_TEXT
    });

    if (fs.existsSync(imgIllGuide)) {
      slide.addImage({ path: imgIllGuide, x: 7.0, y: 3.55, w: 2.1, h: 1.4 });
    }
  }

  // ==========================================================
  // СЛАЙД 6. СУТЬ ПРОДУКТА — СЕМЕЙНЫЙ СУПЕРАПП
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Продукт • Семейный суперапп', '6 ключевых сервисов в одном приложении', 6);

    // Left specs
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Кроссплатформенный суперапп:', {
      x: 0.85, y: 1.25, w: 3.7, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    const items = [
      'Адаптивный веб-портал для комфортной работы с документами на ПК.',
      'Мобильное приложение (iOS PWA & лёгкий Android APK 4.8 МБ).',
      'Офлайн-доступ: вызов экстренных служб доступен даже без интернета.',
      'Единый тёплый дизайн, сопровождающий семью от беременности до школы.'
    ];

    items.forEach((it, idx) => {
      const y = 1.65 + idx * 0.62;
      slide.addShape(pptx.ShapeType.ellipse, {
        x: 0.85, y: y + 0.04, w: 0.14, h: 0.14, fill: { color: C_TERRA }
      });
      slide.addText(it, {
        x: 1.1, y: y, w: 3.45, h: 0.58,
        fontSize: 8.8, color: C_TEXT_MUTED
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

    // Right: Large real screenshot
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.0, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgPreviewWebMob)) {
      slide.addImage({ path: imgPreviewWebMob, x: 5.15, y: 1.2, w: 4.1, h: 3.85 });
    }
  }

  // ==========================================================
  // СЛАЙД 7. МОДУЛЬ 1: НАВИГАТОР ЛЬГОТ И ПОСОБИЙ
  // ==========================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Модуль 1 • Финансовая уверенность', '«Навигатор льгот и пособий»', 7);

    // Left info
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.8, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Финансовая уверенность семьи в 1 клик:', {
      x: 0.85, y: 1.25, w: 4.3, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Точный расчет выплат с учётом состава семьи, очерёдности ребёнка и статуса мамы.\n• Актуальные нормативы Минтруда и ФСЗН Беларуси.\n• Единовременные пособия при рождении (10–14 БПМ) и ежемесячные выплаты до 3 лет.\n• Семейный капитал: проверка условий и остатка средств.\n• Пошаговый чек-лист документов «Декрет без бюрократии».', {
      x: 0.85, y: 1.65, w: 4.3, h: 1.8,
      fontSize: 9.2, color: C_TEXT
    });

    // Badges
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 3.55, w: 2.05, h: 0.7, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('БПМ РБ\n437.80 BYN', {
      x: 0.85, y: 3.55, w: 2.05, h: 0.7,
      fontSize: 9.5, bold: true, color: C_SAGE_DARK, align: 'center', valign: 'middle'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 3.1, y: 3.55, w: 2.05, h: 0.7, rectRadius: 0.08,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('СЕМЕЙНЫЙ КАПИТАЛ\n31 426 BYN', {
      x: 3.1, y: 3.55, w: 2.05, h: 0.7,
      fontSize: 9.5, bold: true, color: C_TERRA, align: 'center', valign: 'middle'
    });

    slide.addText('Официальные данные: Минтруда, ФСЗН и АСБ Беларусбанк', {
      x: 0.85, y: 4.45, w: 4.3, h: 0.45,
      fontSize: 8, italic: true, color: C_TEXT_MUTED
    });

    // Right screenshot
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
    addHeader(slide, 'Модуль 2 • Здоровье мамы и малыша', '«Здоровое поколение»', 8);

    // Left info
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Медицинский навигатор 360°:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Календарь беременности по неделям с визуализацией плода (клинические протоколы Минздрава РБ).\n• Национальный календарь профилактических прививок Беларуси с напоминаниями.\n• Бытовые таймеры сна, кормлений и активности в 1 касание.\n• Запись к проверенным педиатрам, неонатологам и узким специалистам.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('🩺 Стандарты клинических протоколов Минздрава Республики Беларусь', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_SAGE_DARK, valign: 'middle'
    });

    // Right: 2 Screenshots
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
    addHeader(slide, 'Модуль 3 • Городская среда', '«Социальный гид» и карта свободных мест', 9);

    // Left info
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Вся семейная инфраструктура города:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Уникально для Беларуси: отображение свободных мест в яслях и детских садах в реальном времени!\n• Интерактивная карта поликлиник, развивающих кружков, спортивных секций и детских магазинов («Буслик»).\n• Фильтр объектов «Доступная среда» (пандусы, лифты, комнаты матери и ребёнка).\n• Возможность родителям предлагать проверенные места.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('🌟 Больше не нужно обзванивать 10 садиков — свободные места видны на экране!', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_TERRA, valign: 'middle'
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
    addHeader(slide, 'Модуль 4 • Психологическая и правовая защита', '«Семейный щит & SOS»', 10);

    // Left info
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Защита и психологическая опора матери:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Кнопка SOS в 1 касание: экстренный вызов кризисных служб Беларуси (8-801-100-8801, 8-801-100-1611, 103).\n• Онлайн-чат с проверенными перинатальными и семейными психологами.\n• «Упражнения для гармонии» — методики медиаторов для разрешения бытовых разногласий.\n• Конфиденциальная правовая помощь молодым матерям.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('🕊️ «Вы не одни» — спокойствие и душевный покой матери превыше всего!', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_SAGE_DARK, valign: 'middle'
    });

    // Right screenshots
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
    addHeader(slide, 'Модуль 5 • Семейный контур', '«Личный кабинет и связь поколений»', 11);

    // Left info
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Объединяем мам, пап, бабушек и дедушек:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• «Цифровая папка семьи»: надёжное хранилище справок, свидетельств и медпаспортов.\n• «Копилка первых моментов»: семейный фотодневник первых шагов и слов малыша.\n• Семейный мульти-доступ: папа и бабушки видят график визитов к врачу и список покупок.\n• Бонусные «Сердечки»: обмен активности родителей на реальные скидки партнёров.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_TERRA_LIGHT }
    });
    slide.addText('❤️ Старшее поколение легко участвует в жизни внука прямо со смартфона!', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_TERRA, valign: 'middle'
    });

    // Right screenshots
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
    addHeader(slide, 'Модуль 6 • Интеллект 24/7', '«Умный ИИ-помощник» и цифровой наставник', 12);

    // Left info
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.4, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    slide.addText('Круглосуточный наставник 24/7:', {
      x: 0.85, y: 1.25, w: 3.9, h: 0.3,
      fontSize: 12, bold: true, color: C_TEXT
    });

    slide.addText('• Отвечает на любые вопросы родителей простым, тёплым и понятным языком 24/7.\n• Обучен исключительно на нормативно-правовых актах Республики Беларусь.\n• Мгновенно подсказывает, какие документы собрать для получения пособий.\n• Переводит в нужный раздел приложения или к живому эксперту.', {
      x: 0.85, y: 1.65, w: 3.9, h: 2.3,
      fontSize: 9.2, color: C_TEXT
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.85, y: 4.25, w: 3.9, h: 0.65, rectRadius: 0.08,
      fill: { color: C_SAGE_LIGHT }
    });
    slide.addText('🤖 В разработке: запуск отдельного Telegram-бота «Родныя» для быстрого входа!', {
      x: 0.95, y: 4.25, w: 3.7, h: 0.65,
      fontSize: 9, bold: true, color: C_SAGE_DARK, valign: 'middle'
    });

    // Right: Mascot + Chats screen
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.2, y: 1.05, w: 4.2, h: 4.15, rectRadius: 0.12,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });

    if (fs.existsSync(imgMascotRobot)) {
      slide.addImage({ path: imgMascotRobot, x: 5.35, y: 1.4, w: 1.8, h: 1.8 });
      slide.addText('Дружелюбный маскот-робот', {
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
        { text: 'Трекер беременности и быта малыша', options: { fill: C_CARD_WARM, bold: true, fontSize: 8.5 } },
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
      fill: { color: C_TERRA_LIGHT }, line: { color: C_TERRA, width: 1.5 }
    });
    slide.addText('🌟 ГЛАВНОЕ УТП: Конкуренты закрывают лишь одну узкую задачу, а «Родныя» ведёт всю белорусскую семью комплексно и строго по законам нашей страны!', {
      x: 0.8, y: 4.45, w: 8.4, h: 0.75,
      fontSize: 9.5, bold: true, color: C_TERRA, valign: 'middle'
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
        color: C_TERRA,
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
        fontSize: 8.5, color: C_TEXT_MUTED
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

    // Left: Team info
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
        fontSize: 8.5, bold: true, color: C_TERRA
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
      slide.addImage({ path: imgQrDashboard, x: 6.9, y: 1.65, w: 2.0, h: 2.0 });
    }

    slide.addText('rodnya1.vercel.app/dashboard', {
      x: 6.5, y: 3.8, w: 2.8, h: 0.25,
      fontSize: 8.2, bold: true, color: C_TERRA, align: 'center'
    });
    slide.addText('Спасибо за внимание!\nБудем рады ответить на ваши вопросы.', {
      x: 6.5, y: 4.15, w: 2.8, h: 0.75,
      fontSize: 9, bold: true, color: C_SAGE_DARK, align: 'center'
    });
  }

  const outputPath = path.join(root, 'presentation_100ideas_15slides.pptx');
  await pptx.writeFile({ fileName: outputPath });
  console.log('Rich 15-slide presentation created successfully at:', outputPath);
}

createRich100IdeasPresentation().catch(err => {
  console.error('Error generating presentation:', err);
  process.exit(1);
});
