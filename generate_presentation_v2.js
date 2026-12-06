const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

async function createVisualPresentation() {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 inches
  pptx.author = 'Команда УО ГГМК: Емельяненко Юлия, Гречко Анастасия';
  pptx.company = 'УО «Гомельский государственный машиностроительный колледж»';
  pptx.title = '«Родныя» — Презентация проекта';

  // Palette
  const C_DARK = '15332A';       // Deep forest green
  const C_GREEN = '2D6A4F';      // Forest green
  const C_EMERALD = '34785D';    // Brand Emerald
  const C_LIGHT_MINT = 'E6F3EC'; // Soft mint
  const C_CORAL = 'E58A7D';      // Accent Coral
  const C_CORAL_LIGHT = 'FDF2EF';// Soft peach
  const C_BG = 'F6F3EE';         // Warm modern backdrop
  const C_CARD = 'FFFFFF';       // Pure card white
  const C_TEXT = '1F352E';       // Charcoal text
  const C_TEXT_MUTED = '6B7C77'; // Slate text
  const C_BORDER = 'E3DCD3';     // Subtle border

  const root = __dirname;
  const imgGlavnayaTel = path.join(root, 'glavnayaTel.jpg');
  const imgCalcTel = path.join(root, 'calculatorTel.jpg');
  const imgBeremTel = path.join(root, 'beremennostTel.jpg');
  const imgSosTel = path.join(root, 'sosTel.jpg');
  const imgGlavnayaPC = path.join(root, 'glavnaya.jpg');
  const imgCalcPC = path.join(root, 'calculatorPC.jpg');
  const imgInfrastr = path.join(root, 'infrastr.jpg');
  const imgStat = path.join(root, 'statistika.jpg');
  const imgQR = path.join(root, 'public', 'images', 'qr-prototype.png');
  const imgLogoIcon = path.join(root, 'icon-512x512.png');
  const imgTelService = path.join(root, 'TelService.png');

  // Helper for slide header: minimal, modern, clean
  function addSlideHeader(slide, badgeText, titleText, slideNumber) {
    // Top accent border
    slide.addShape(pptx.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.08, fill: { color: C_EMERALD }
    });

    // Category Pill
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 0.22, w: 2.6, h: 0.26, rectRadius: 0.13,
      fill: { color: C_LIGHT_MINT }
    });
    slide.addText(badgeText.toUpperCase(), {
      x: 0.6, y: 0.22, w: 2.6, h: 0.26,
      fontSize: 8, bold: true, color: C_EMERALD, align: 'center', valign: 'middle', fontFace: 'Calibri'
    });

    // Big Punchy Title
    slide.addText(titleText, {
      x: 0.6, y: 0.48, w: 8.0, h: 0.42,
      fontSize: 18, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    // Slide number circle
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 9.1, y: 0.22, w: 0.38, h: 0.38,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });
    slide.addText(`${slideNumber}`, {
      x: 9.1, y: 0.22, w: 0.38, h: 0.38,
      fontSize: 10, bold: true, color: C_DARK, align: 'center', valign: 'middle', fontFace: 'Calibri'
    });
  }

  // ==========================================
  // СЛАЙД 1: ТИТУЛЬНЫЙ (Пункт а) — Visual Hero Keynote
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_DARK };

    // Decorative circle glow
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 6.5, y: -1.0, w: 5.5, h: 5.5, fill: { color: '245B49', transparency: 65 }
    });

    // Contest Pill
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 0.5, w: 4.8, h: 0.32, rectRadius: 0.16,
      fill: { color: '235243' }, line: { color: '3F8269', width: 1 }
    });
    slide.addText('★ Финал StartUp GSU 2026 | Акселератор Space University & ПВТ', {
      x: 0.7, y: 0.5, w: 4.8, h: 0.32,
      fontSize: 9, bold: true, color: 'D2ECE0', align: 'center', valign: 'middle'
    });

    // App Logo icon
    if (fs.existsSync(imgLogoIcon)) {
      slide.addImage({
        path: imgLogoIcon,
        x: 0.7, y: 1.0, w: 0.75, h: 0.75
      });
    }

    // Title
    slide.addText('РОДНЫЯ', {
      x: 1.55, y: 0.95, w: 4.5, h: 0.8,
      fontSize: 44, bold: true, color: 'FFFFFF', letterSpacing: 2
    });

    // Subtitle (concise)
    slide.addText('Единая цифровая экосистема поддержки семьи, материнства и детства в Беларуси', {
      x: 0.7, y: 1.85, w: 5.5, h: 0.65,
      fontSize: 14, color: 'D8EDE3', fontFace: 'Calibri'
    });

    // Slogan Banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 2.65, w: 4.2, h: 0.45, rectRadius: 0.1,
      fill: { color: '264F42' }, line: { color: C_CORAL, width: 1.5 }
    });
    slide.addText('«Забота. Поддержка. Будущее»', {
      x: 0.7, y: 2.65, w: 4.2, h: 0.45,
      fontSize: 13, italic: true, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
    });

    // 2 Quick Metric Badges
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 3.3, w: 2.5, h: 0.65, rectRadius: 0.08,
      fill: { color: '1C4135' }, line: { color: '366B58', width: 1 }
    });
    slide.addText('ГОТОВЫЙ MVP\nВеб-портал + PWA (4.8 МБ)', {
      x: 0.7, y: 3.3, w: 2.5, h: 0.65,
      fontSize: 8.5, bold: true, color: 'A9DFC7', align: 'center', valign: 'middle'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 3.35, y: 3.3, w: 2.5, h: 0.65, rectRadius: 0.08,
      fill: { color: '1C4135' }, line: { color: '366B58', width: 1 }
    });
    slide.addText('ГОД БЕЛОРУССКОЙ ЖЕНЩИНЫ\nДемографический приоритет РБ', {
      x: 3.35, y: 3.3, w: 2.5, h: 0.65,
      fontSize: 8.5, bold: true, color: 'A9DFC7', align: 'center', valign: 'middle'
    });

    // Author Team
    slide.addText('Команда УО «Гомельский государственный машиностроительный колледж», гр. РП-31\nЕмельяненко Юлия (тимлид/dev), Гречко Анастасия (UI/UX) • Науч. рук.: Полякова Е.В.', {
      x: 0.7, y: 4.65, w: 5.5, h: 0.55,
      fontSize: 9.5, color: '95BDB0'
    });

    // VISUAL 1: Real Phone Mockup
    if (fs.existsSync(imgGlavnayaTel)) {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 6.45, y: 0.65, w: 1.8, h: 3.75, rectRadius: 0.15,
        fill: { color: '000000' }
      });
      slide.addImage({
        path: imgGlavnayaTel,
        x: 6.5, y: 0.7, w: 1.7, h: 3.65
      });
    }

    // VISUAL 2: QR Code Card
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 8.35, y: 1.0, w: 1.4, h: 3.0, rectRadius: 0.1,
      fill: { color: C_CARD }
    });
    if (fs.existsSync(imgQR)) {
      slide.addImage({
        path: imgQR,
        x: 8.45, y: 1.1, w: 1.2, h: 1.2
      });
    }
    slide.addText('ОТСКАНИРУЙТЕ\nПРОТОТИП', {
      x: 8.35, y: 2.35, w: 1.4, h: 0.45,
      fontSize: 7.5, bold: true, color: C_DARK, align: 'center'
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 8.45, y: 2.9, w: 1.2, h: 0.35, rectRadius: 0.06,
      fill: { color: C_CORAL }
    });
    slide.addText('MVP онлайн', {
      x: 8.45, y: 2.9, w: 1.2, h: 0.35,
      fontSize: 7.5, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
    });
  }

  // ==========================================
  // СЛАЙД 2: ПРОБЛЕМА, ЦЕЛЬ И ЦА (Пункт в) — Visual Contrast
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addSlideHeader(slide, 'Пункт в • Актуальность и рынок', 'Проблема, цель и целевая аудитория', 2);

    // Goal Banner (short & strong)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.0, w: 8.8, h: 0.55, rectRadius: 0.08,
      fill: { color: C_CARD }, line: { color: C_EMERALD, width: 2 }
    });
    slide.addText('🎯 ЦЕЛЬ:', {
      x: 0.75, y: 1.0, w: 1.0, h: 0.55,
      fontSize: 10, bold: true, color: C_EMERALD, valign: 'middle'
    });
    slide.addText('Укрепление института семьи и поддержка рождаемости в РБ через единую цифровую экосистему для родителей и специалистов.', {
      x: 1.6, y: 1.0, w: 7.6, h: 0.55,
      fontSize: 10, bold: true, color: C_TEXT, valign: 'middle'
    });

    // 3 Visual Problem Cards (Left, w=4.3)
    const probs = [
      {
        num: '10+',
        label: 'САЙТОВ ХАОСА',
        title: 'Информационный хаос',
        desc: 'Выплаты, сады и врачи разбросаны без единого окна.'
      },
      {
        num: '3×',
        label: 'БОЛЬШЕ СТРЕССА',
        title: 'Стресс и разобщенность',
        desc: 'Родители одни в быту, а бабушки оторваны от помощи.'
      },
      {
        num: '0',
        label: 'ЕДИНЫХ ПЛАТФОРМ',
        title: 'Дефицит проверенных врачей',
        desc: 'Нет быстрого выхода на психологов и юристов в кризисе.'
      }
    ];

    probs.forEach((p, idx) => {
      const y = 1.7 + idx * 1.15;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6, y: y, w: 4.25, h: 1.02, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });

      // Big Number Badge
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.75, y: y + 0.12, w: 1.1, h: 0.78, rectRadius: 0.06,
        fill: { color: C_CORAL_LIGHT }
      });
      slide.addText(p.num, {
        x: 0.75, y: y + 0.14, w: 1.1, h: 0.45,
        fontSize: 18, bold: true, color: C_CORAL, align: 'center'
      });
      slide.addText(p.label, {
        x: 0.75, y: y + 0.55, w: 1.1, h: 0.25,
        fontSize: 6.5, bold: true, color: C_CORAL, align: 'center'
      });

      slide.addText(p.title, {
        x: 1.95, y: y + 0.14, w: 2.8, h: 0.25,
        fontSize: 11, bold: true, color: C_DARK
      });
      slide.addText(p.desc, {
        x: 1.95, y: y + 0.42, w: 2.8, h: 0.45,
        fontSize: 8.5, color: C_TEXT_MUTED
      });
    });

    // Right Column: Target Audience with Visual Mockup & Cards (w=4.3)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.15, y: 1.7, w: 4.25, h: 1.6, rectRadius: 0.1,
      fill: { color: C_CARD }, line: { color: C_EMERALD, width: 1.5 }
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.3, y: 1.82, w: 2.6, h: 0.3, rectRadius: 0.06,
      fill: { color: C_LIGHT_MINT }
    });
    slide.addText('👨‍👩‍👧‍👦 ВСЯ СЕМЬЯ (ПОЛЬЗОВАТЕЛИ)', {
      x: 5.3, y: 1.82, w: 2.6, h: 0.3,
      fontSize: 8.5, bold: true, color: C_DARK, align: 'center', valign: 'middle'
    });
    slide.addText('• Будущие мамы: ведение беременности по Минздраву\n• Молодые родители: калькулятор пособий и таймеры\n• Бабушки и дедушки: общий семейный фотодневник', {
      x: 5.3, y: 2.2, w: 3.9, h: 0.95,
      fontSize: 8.8, color: C_TEXT
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.15, y: 3.45, w: 4.25, h: 1.8, rectRadius: 0.1,
      fill: { color: C_CARD }, line: { color: C_CORAL, width: 1.5 }
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.3, y: 3.58, w: 2.8, h: 0.3, rectRadius: 0.06,
      fill: { color: C_CORAL_LIGHT }
    });
    slide.addText('🩺 ВРАЧИ И ЭКСПЕРТЫ (ПАРТНЁРЫ)', {
      x: 5.3, y: 3.58, w: 2.8, h: 0.3,
      fontSize: 8.5, bold: true, color: C_DARK, align: 'center', valign: 'middle'
    });
    slide.addText('• Педиатры, психологи, юристы и логопеды Беларуси\n• Готовая витрина записей и онлайн-консультаций\n• Легальный доход и поток проверенных пациентов', {
      x: 5.3, y: 3.98, w: 3.9, h: 0.95,
      fontSize: 8.8, color: C_TEXT
    });
  }

  // ==========================================
  // СЛАЙД 3: СУТЬ РЕШЕНИЯ (Пункт б) — Real Screenshots Heavy!
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addSlideHeader(slide, 'Пункт б • Продукт и функционал', 'Суть решения — семейный суперапп «Родныя»', 3);

    // Left Column: 6 Services as punchy visual pills (w=4.2)
    const services = [
      { icon: '💰', title: 'Навигатор льгот', desc: 'Калькулятор пособий по нормам РБ (БПМ 437.80 BYN, капитал 31 426 BYN)' },
      { icon: '🩺', title: 'Здоровое поколение', desc: 'Календарь беременности Минздрава РБ и таймеры ухода' },
      { icon: '🗺️', title: 'Социальный гид', desc: 'Интерактивная карта: детсады с местами, кружки, пандусы' },
      { icon: '🛡️', title: 'Семейный щит & SOS', desc: 'Кнопка SOS, психологи и горячие линии РБ в 1 клик' },
      { icon: '📁', title: 'Цифровая папка', desc: 'Чек-лист документов семьи и фотодневник малыша' },
      { icon: '🤖', title: 'Умный ИИ-помощник', desc: 'Круглосуточный навигатор по законам РБ + бот в Telegram' }
    ];

    services.forEach((s, idx) => {
      const y = 1.05 + idx * 0.71;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6, y: y, w: 4.1, h: 0.65, rectRadius: 0.06,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });
      slide.addText(`${s.icon} ${s.title}`, {
        x: 0.75, y: y + 0.07, w: 3.8, h: 0.24,
        fontSize: 9.5, bold: true, color: C_DARK
      });
      slide.addText(s.desc, {
        x: 0.75, y: y + 0.31, w: 3.8, h: 0.28,
        fontSize: 7.8, color: C_TEXT_MUTED
      });
    });

    // Right: 2 Real Mockups (Desktop Laptop Frame + Mobile Phone Frame)
    // 1. Desktop Screenshot (Top Right)
    if (fs.existsSync(imgCalcPC)) {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 4.95, y: 1.05, w: 4.45, h: 2.45, rectRadius: 0.08,
        fill: { color: 'FFFFFF' }, line: { color: C_BORDER, width: 1.5 }
      });
      slide.addImage({
        path: imgCalcPC,
        x: 5.0, y: 1.1, w: 4.35, h: 2.35
      });
      // Label
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.1, y: 1.15, w: 2.1, h: 0.25, rectRadius: 0.04,
        fill: { color: C_DARK }
      });
      slide.addText('ВЕБ-ПОРТАЛ: КАЛЬКУЛЯТОР РБ', {
        x: 5.1, y: 1.15, w: 2.1, h: 0.25,
        fontSize: 6.8, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
      });
    }

    // 2. Mobile Screenshots (Bottom Right: 2 phones side by side!)
    if (fs.existsSync(imgGlavnayaTel)) {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 4.95, y: 3.65, w: 2.1, h: 1.6, rectRadius: 0.08,
        fill: { color: '000000' }
      });
      slide.addImage({
        path: imgGlavnayaTel,
        x: 5.0, y: 3.7, w: 2.0, h: 1.5
      });
    }

    if (fs.existsSync(imgCalcTel)) {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 7.3, y: 3.65, w: 2.1, h: 1.6, rectRadius: 0.08,
        fill: { color: '000000' }
      });
      slide.addImage({
        path: imgCalcTel,
        x: 7.35, y: 3.7, w: 2.0, h: 1.5
      });
    }
  }

  // ==========================================
  // СЛАЙД 4: НОВИЗНА, УДЕРЖАНИЕ И ТЕХНОЛОГИИ (Пункты г, д)
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addSlideHeader(slide, 'Пункты г, д • Инновационность и Архитектура', 'Новизна, удержание пользователей и техническая база', 4);

    // Left Column: 4 Big Visual Metric Cards (w=4.8)
    const cards = [
      {
        badge: 'ВПЕРВЫЕ В БЕЛАРУСИ',
        color: C_EMERALD,
        title: 'Комплексная экосистема 4-в-1',
        desc: 'Финансы, медицина, право и быт объединены для всех поколений семьи.'
      },
      {
        badge: 'RETENTION & ГЕЙМИФИКАЦИЯ',
        color: C_CORAL,
        title: 'Ежедневные привычки и «сердечки»',
        desc: 'Утренние подсказки дня, семейный календарь и баллы на скидки партнеров.'
      },
      {
        badge: 'МОБИЛЬНОСТЬ И ОФЛАЙН',
        color: C_GREEN,
        title: 'PWA + APK всего 4.8 МБ',
        desc: 'Установка на iOS/Android в 1 клик. SOS-номера доступны даже без интернета!'
      },
      {
        badge: 'БЕЗОПАСНОСТЬ ДАННЫХ',
        color: C_DARK,
        title: 'Закон РБ № 99-З & ОАЦ',
        desc: 'Supabase PostgreSQL (26+ таблиц), RLS-защита, контур beCloud в Беларуси.'
      }
    ];

    cards.forEach((c, idx) => {
      const y = 1.05 + idx * 1.05;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6, y: y, w: 4.8, h: 0.95, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.75, y: y + 0.1, w: 2.1, h: 0.22, rectRadius: 0.04,
        fill: { color: C_LIGHT_MINT }
      });
      slide.addText(c.badge, {
        x: 0.75, y: y + 0.1, w: 2.1, h: 0.22,
        fontSize: 7, bold: true, color: c.color, align: 'center', valign: 'middle'
      });

      slide.addText(c.title, {
        x: 0.75, y: y + 0.35, w: 4.5, h: 0.25,
        fontSize: 10.5, bold: true, color: C_DARK
      });
      slide.addText(c.desc, {
        x: 0.75, y: y + 0.6, w: 4.5, h: 0.3,
        fontSize: 8.5, color: C_TEXT_MUTED
      });
    });

    // Right Column: Visual Screenshots (Two App Features: Pregnancy + SOS)
    if (fs.existsSync(imgBeremTel)) {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.65, y: 1.05, w: 1.8, h: 4.15, rectRadius: 0.1,
        fill: { color: '000000' }
      });
      slide.addImage({
        path: imgBeremTel,
        x: 5.7, y: 1.1, w: 1.7, h: 4.05
      });
    }

    if (fs.existsSync(imgSosTel)) {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 7.6, y: 1.05, w: 1.8, h: 4.15, rectRadius: 0.1,
        fill: { color: '000000' }
      });
      slide.addImage({
        path: imgSosTel,
        x: 7.65, y: 1.1, w: 1.7, h: 4.05
      });
    }
  }

  // ==========================================
  // СЛАЙД 5: СРАВНЕНИЕ С АНАЛОГАМИ (Пункт е) — Visual Matrix + Real Map Screenshot
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addSlideHeader(slide, 'Пункт е • Анализ рынка', 'Сравнение с аналогами в Беларуси и за рубежом', 5);

    // Matrix Table on the Left (w=5.7)
    const tableData = [
      [
        { text: 'Критерий / Функция', options: { bold: true, fill: C_DARK, color: 'FFFFFF', fontSize: 8.5 } },
        { text: 'Аналоги в РБ\n(сайты, MAMA PRO)', options: { bold: true, fill: '3D5A50', color: 'FFFFFF', fontSize: 7.5, align: 'center' } },
        { text: 'Зарубежные\n(Flo, amma)', options: { bold: true, fill: '3D5A50', color: 'FFFFFF', fontSize: 7.5, align: 'center' } },
        { text: '«РОДНЫЯ»\n(Наш проект)', options: { bold: true, fill: C_EMERALD, color: 'FFFFFF', fontSize: 9.0, align: 'center' } }
      ],
      [
        { text: 'Калькулятор пособий РБ', options: { fill: C_CARD, bold: true, fontSize: 8 } },
        { text: 'Частично', options: { fill: C_CARD, align: 'center', fontSize: 7.5, color: 'B45309' } },
        { text: '❌ Нет', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '✔ ДА (актуально)', options: { fill: C_LIGHT_MINT, bold: true, align: 'center', fontSize: 8.5, color: C_DARK } }
      ],
      [
        { text: 'Трекер беременности', options: { fill: 'FAF8F5', bold: true, fontSize: 8 } },
        { text: 'Частично', options: { fill: 'FAF8F5', align: 'center', fontSize: 7.5, color: 'B45309' } },
        { text: '✔ Да', options: { fill: 'FAF8F5', align: 'center', fontSize: 8, color: '16A34A' } },
        { text: '✔ ДА (по Минздраву)', options: { fill: C_LIGHT_MINT, bold: true, align: 'center', fontSize: 8.5, color: C_DARK } }
      ],
      [
        { text: 'Карта мест в детсадах РБ', options: { fill: C_CARD, bold: true, fontSize: 8 } },
        { text: '❌ Нет', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '❌ Нет', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '✔ ДА (карта Leaflet)', options: { fill: C_LIGHT_MINT, bold: true, align: 'center', fontSize: 8.5, color: C_DARK } }
      ],
      [
        { text: 'Кризисный SOS-чат РБ', options: { fill: 'FAF8F5', bold: true, fontSize: 8 } },
        { text: 'Линии по тел.', options: { fill: 'FAF8F5', align: 'center', fontSize: 7.5, color: 'B45309' } },
        { text: '❌ Нет', options: { fill: 'FAF8F5', align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '✔ ДА (в 1 клик)', options: { fill: C_LIGHT_MINT, bold: true, align: 'center', fontSize: 8.5, color: C_DARK } }
      ],
      [
        { text: 'ИИ по законам Беларуси', options: { fill: C_CARD, bold: true, fontSize: 8 } },
        { text: '❌ Нет', options: { fill: C_CARD, align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: 'Базовый', options: { fill: C_CARD, align: 'center', fontSize: 7.5, color: 'B45309' } },
        { text: '✔ ДА (24/7 + бот)', options: { fill: C_LIGHT_MINT, bold: true, align: 'center', fontSize: 8.5, color: C_DARK } }
      ],
      [
        { text: 'Семейный мульти-доступ', options: { fill: 'FAF8F5', bold: true, fontSize: 8 } },
        { text: '❌ Нет', options: { fill: 'FAF8F5', align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '❌ Нет', options: { fill: 'FAF8F5', align: 'center', fontSize: 8, color: 'DC2626' } },
        { text: '✔ ДА (мама+папа+бабушка)', options: { fill: C_LIGHT_MINT, bold: true, align: 'center', fontSize: 8.5, color: C_DARK } }
      ]
    ];

    slide.addTable(tableData, {
      x: 0.6, y: 1.05, w: 5.6, h: 2.8,
      colW: [2.1, 1.15, 1.15, 1.2],
      border: { pt: 0.5, color: C_BORDER }
    });

    // Key Advantage Callout (below table)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 4.0, w: 5.6, h: 1.15, rectRadius: 0.08,
      fill: { color: C_CARD }, line: { color: C_CORAL, width: 2 }
    });
    slide.addText('🌟 ГЛАВНОЕ ПРЕИМУЩЕСТВО:', {
      x: 0.75, y: 4.08, w: 5.3, h: 0.22,
      fontSize: 9, bold: true, color: C_CORAL
    });
    slide.addText('Конкуренты закрывают лишь 1 узкую задачу (только цикл или только сухие статьи), а «Родныя» ведёт всю семью комплексно и строго по законам Беларуси.', {
      x: 0.75, y: 4.32, w: 5.3, h: 0.75,
      fontSize: 8.5, color: C_TEXT
    });

    // Right: Visual Map Screenshot (Leaflet)
    if (fs.existsSync(imgInfrastr)) {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 6.4, y: 1.05, w: 3.0, h: 4.1, rectRadius: 0.1,
        fill: { color: 'FFFFFF' }, line: { color: C_BORDER, width: 1.5 }
      });
      slide.addImage({
        path: imgInfrastr,
        x: 6.45, y: 1.1, w: 2.9, h: 3.5
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 6.55, y: 4.65, w: 2.7, h: 0.4, rectRadius: 0.06,
        fill: { color: C_DARK }
      });
      slide.addText('Уникальная карта садов со свободными местами', {
        x: 6.55, y: 4.65, w: 2.7, h: 0.4,
        fontSize: 7.2, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle'
      });
    }
  }

  // ==========================================
  // СЛАЙД 6: ЗАТРАТЫ НА РЕАЛИЗАЦИЮ (Пункт ё) — Numbers Dashboard!
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addSlideHeader(slide, 'Пункт ё • Финансовый план', 'Затраты на реализацию и пилотный запуск', 6);

    // Top: 2 Huge Impact Metric Cards
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.05, w: 4.25, h: 1.45, rectRadius: 0.1,
      fill: { color: C_CARD }, line: { color: C_EMERALD, width: 2 }
    });
    slide.addText('РАЗРАБОТКА MVP', {
      x: 0.8, y: 1.18, w: 3.8, h: 0.22,
      fontSize: 8.5, bold: true, color: C_TEXT_MUTED
    });
    slide.addText('0 BYN', {
      x: 0.8, y: 1.4, w: 3.8, h: 0.65,
      fontSize: 32, bold: true, color: C_EMERALD
    });
    slide.addText('Архитектура, дизайн и код созданы силами команды колледжа', {
      x: 0.8, y: 2.05, w: 3.8, h: 0.35,
      fontSize: 8, color: C_TEXT_MUTED
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.15, y: 1.05, w: 4.25, h: 1.45, rectRadius: 0.1,
      fill: { color: C_DARK }
    });
    slide.addText('БЮДЖЕТ ПИЛОТА (3 МЕСЯЦА В ГОМЕЛЕ)', {
      x: 5.35, y: 1.18, w: 3.8, h: 0.22,
      fontSize: 8.5, bold: true, color: 'A3C2B6'
    });
    slide.addText('450 – 600 BYN', {
      x: 5.35, y: 1.4, w: 3.8, h: 0.65,
      fontSize: 30, bold: true, color: 'FFFFFF'
    });
    slide.addText('Сверхнизкий порог входа для масштабного социального эффекта', {
      x: 5.35, y: 2.05, w: 3.8, h: 0.35,
      fontSize: 8, color: 'C9E6D8'
    });

    // Bottom 3 Expense Cards
    const expenses = [
      {
        icon: '🖥️',
        title: 'Белорусский облачный хостинг beCloud / hoster.by',
        sum: '40–60 BYN / мес.',
        desc: 'Размещение в защищенном контуре по требованиям ОАЦ'
      },
      {
        icon: '🤖',
        title: 'API умного ИИ-консультанта',
        sum: '50–80 BYN / мес.',
        desc: 'Круглосуточные ответы по базе законов Беларуси'
      },
      {
        icon: '🖨️',
        title: 'Полиграфия с QR-кодами (разово на пилот)',
        sum: '150–200 BYN',
        desc: 'Плакаты для женских консультаций, ЗАГСов и ТЦСОН Гомеля'
      }
    ];

    expenses.forEach((e, idx) => {
      const y = 2.65 + idx * 0.85;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6, y: y, w: 8.8, h: 0.75, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });
      slide.addText(`${e.icon}  ${e.title}`, {
        x: 0.8, y: y + 0.12, w: 5.6, h: 0.25,
        fontSize: 10, bold: true, color: C_DARK
      });
      slide.addText(e.desc, {
        x: 0.8, y: y + 0.38, w: 5.6, h: 0.28,
        fontSize: 8.2, color: C_TEXT_MUTED
      });

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 6.9, y: y + 0.15, w: 2.3, h: 0.45, rectRadius: 0.06,
        fill: idx === 2 ? C_CORAL_LIGHT : C_LIGHT_MINT
      });
      slide.addText(e.sum, {
        x: 6.9, y: y + 0.15, w: 2.3, h: 0.45,
        fontSize: 10, bold: true, color: idx === 2 ? C_CORAL : C_DARK, align: 'center', valign: 'middle'
      });
    });
  }

  // ==========================================
  // СЛАЙД 7: ЭКОНОМИКА И МОНЕТИЗАЦИЯ (Пункт ж) — High-Impact Economics
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addSlideHeader(slide, 'Пункт ж • Бизнес-модель и окупаемость', 'Экономическое обоснование и модель монетизации', 7);

    // Free principle banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 1.02, w: 8.8, h: 0.4, rectRadius: 0.06,
      fill: { color: C_LIGHT_MINT }
    });
    slide.addText('🌿 БАЗОВЫЙ ПРИНЦИП: Для семей все основные функции на 100% БЕСПЛАТНЫ', {
      x: 0.6, y: 1.02, w: 8.8, h: 0.4,
      fontSize: 9, bold: true, color: C_DARK, align: 'center', valign: 'middle'
    });

    // Left Column: 5 Streams (w=4.8)
    const streams = [
      { num: '1', title: 'B2B-подписка детсадов и медцентров на карте', price: '50–100 BYN / мес.' },
      { num: '2', title: 'Комиссия 10–15% с онлайн-записи к экспертам', price: '10–15% с заказа' },
      { num: '3', title: 'Нативная CPA-реклама детских товаров РБ', price: 'CPA / CPT' },
      { num: '4', title: 'Freemium «Родныя+» (облачный фотоархив)', price: '5–7 BYN / мес.' },
      { num: '5', title: 'Корпоративные соцпакеты для компаний (B2B)', price: 'B2B контракты' }
    ];

    streams.forEach((s, idx) => {
      const y = 1.55 + idx * 0.72;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6, y: y, w: 4.8, h: 0.64, rectRadius: 0.06,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.75, y: y + 0.12, w: 0.35, h: 0.4, rectRadius: 0.04,
        fill: { color: C_LIGHT_MINT }
      });
      slide.addText(s.num, {
        x: 0.75, y: y + 0.12, w: 0.35, h: 0.4,
        fontSize: 10, bold: true, color: C_DARK, align: 'center', valign: 'middle'
      });
      slide.addText(s.title, {
        x: 1.2, y: y + 0.08, w: 2.5, h: 0.48,
        fontSize: 8.5, bold: true, color: C_DARK
      });
      slide.addText(s.price, {
        x: 3.75, y: y + 0.15, w: 1.5, h: 0.35,
        fontSize: 8.5, bold: true, color: C_EMERALD, align: 'right'
      });
    });

    // Right Column: Break-even & Revenue Dashboard (w=3.8)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.6, y: 1.55, w: 3.8, h: 3.6, rectRadius: 0.12,
      fill: { color: C_DARK }
    });

    // Break-even
    slide.addText('ТОЧКА БЕЗУБЫТОЧНОСТИ', {
      x: 5.8, y: 1.75, w: 3.4, h: 0.25,
      fontSize: 8.5, bold: true, color: 'A3C2B6', align: 'center'
    });
    slide.addText('ВСЕГО 3 ПАРТНЁРА', {
      x: 5.8, y: 2.05, w: 3.4, h: 0.6,
      fontSize: 22, bold: true, color: 'FFFFFF', align: 'center'
    });
    slide.addText('Ежемесячные расходы (~120 BYN) окупаются при подключении всего 3 коммерческих организаций Гомеля!', {
      x: 5.8, y: 2.7, w: 3.4, h: 0.55,
      fontSize: 8.2, color: 'C9E6D8', align: 'center'
    });

    // Revenue Projection
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.85, y: 3.45, w: 3.3, h: 1.45, rectRadius: 0.08,
      fill: { color: C_CORAL }
    });
    slide.addText('ПРОГНОЗ ВЫРУЧКИ ПО РБ', {
      x: 5.85, y: 3.55, w: 3.3, h: 0.22,
      fontSize: 8.5, bold: true, color: 'FFFFFF', align: 'center'
    });
    slide.addText('4 000 – 7 000 BYN', {
      x: 5.85, y: 3.8, w: 3.3, h: 0.55,
      fontSize: 18, bold: true, color: 'FFFFFF', align: 'center'
    });
    slide.addText('в месяц при выходе на 50–80 партнеров', {
      x: 5.85, y: 4.4, w: 3.3, h: 0.35,
      fontSize: 7.8, color: 'FFFFFF', align: 'center'
    });
  }

  // ==========================================
  // СЛАЙД 8: КОМАНДА И ROADMAP (Пункты з, и) — Visual Team & Timeline
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addSlideHeader(slide, 'Пункты з, и • Команда и Стратегия', 'Команда проекта и дорожная карта (Roadmap)', 8);

    // Left Column: Team Cards (w=4.25)
    slide.addText('КОМАНДА УО «ГГМК» (ГРУППА РП-31):', {
      x: 0.6, y: 1.05, w: 4.25, h: 0.25,
      fontSize: 9.5, bold: true, color: C_DARK
    });

    const team = [
      {
        name: 'Юлия Емельяненко',
        role: 'Тимлид, Архитектор, Full-stack Dev',
        desc: 'БД Supabase, логика калькуляторов, интеграция API'
      },
      {
        name: 'Анастасия Гречко',
        role: 'Lead UI/UX-дизайнер, QA-тестировщик',
        desc: 'Дизайн-система Figma, сценарии взаимодействия'
      },
      {
        name: 'Елена Владимировна Полякова',
        role: 'Научный руководитель проекта',
        desc: 'Методическое сопровождение и координация'
      }
    ];

    team.forEach((t, idx) => {
      const y = 1.35 + idx * 1.05;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6, y: y, w: 4.25, h: 0.95, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: idx === 2 ? C_BORDER : C_EMERALD, width: 1.2 }
      });
      slide.addText(t.name, {
        x: 0.8, y: y + 0.1, w: 3.8, h: 0.24,
        fontSize: 10.5, bold: true, color: C_DARK
      });
      slide.addText(t.role, {
        x: 0.8, y: y + 0.35, w: 3.8, h: 0.22,
        fontSize: 8.5, bold: true, color: C_EMERALD
      });
      slide.addText(t.desc, {
        x: 0.8, y: y + 0.58, w: 3.8, h: 0.28,
        fontSize: 7.8, color: C_TEXT_MUTED
      });
    });

    // Right Column: Visual Timeline Pipeline (w=4.4)
    slide.addText('ДОРОЖНАЯ КАРТА (ROADMAP):', {
      x: 5.1, y: 1.05, w: 4.4, h: 0.25,
      fontSize: 9.5, bold: true, color: C_DARK
    });

    const roadmap = [
      { stage: '1. СЕЙЧАС', title: 'Финал StartUp GSU 2026', desc: 'MVP готов к пилотированию', active: true },
      { stage: '2. ДЕКАБРЬ 2026', title: 'Пилот в г. Гомеле', desc: 'QR-стенды в консультациях + бот в Telegram', active: false },
      { stage: '3. I КВ. 2027', title: 'Первые 20 B2B-партнёров', desc: 'Выход на окупаемость, старт в Бресте', active: false },
      { stage: '4. II КВ. 2027', title: 'Финал «StartUp Generation»', desc: 'Защита в Парке высоких технологий (ПВТ)', active: false }
    ];

    roadmap.forEach((r, idx) => {
      const y = 1.35 + idx * 0.82;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.1, y: y, w: 4.3, h: 0.74, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: r.active ? C_CORAL : C_BORDER, width: 1.2 }
      });

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.25, y: y + 0.1, w: 1.4, h: 0.22, rectRadius: 0.04,
        fill: r.active ? C_CORAL : C_LIGHT_MINT
      });
      slide.addText(r.stage, {
        x: 5.25, y: y + 0.1, w: 1.4, h: 0.22,
        fontSize: 7.5, bold: true, color: r.active ? 'FFFFFF' : C_DARK, align: 'center', valign: 'middle'
      });

      slide.addText(r.title, {
        x: 6.75, y: y + 0.08, w: 2.5, h: 0.25,
        fontSize: 9.2, bold: true, color: C_DARK
      });
      slide.addText(r.desc, {
        x: 5.25, y: y + 0.38, w: 4.0, h: 0.3,
        fontSize: 7.8, color: C_TEXT_MUTED
      });
    });

    // Bottom Call to Action Banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.6, y: 4.75, w: 8.8, h: 0.45, rectRadius: 0.06,
      fill: { color: C_DARK }
    });
    slide.addText('🤝 Приглашаем к сотрудничеству: Стартап-центр ГГУ, ПВТ, ОАО «Белагропромбанк» и Технопарк «Коралл»!', {
      x: 0.6, y: 4.75, w: 8.8, h: 0.45,
      fontSize: 9, bold: true, color: '#FFFFFF', align: 'center', valign: 'middle'
    });
  }

  const outputPath = path.join(root, 'presentation_rodnya.pptx');
  await pptx.writeFile({ fileName: outputPath });
  console.log('Visual presentation created successfully at:', outputPath);
}

createVisualPresentation().catch(err => {
  console.error('Error generating presentation:', err);
  process.exit(1);
});
