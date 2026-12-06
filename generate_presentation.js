const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

async function createPresentation() {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 inches
  pptx.author = 'Команда УО ГГМК: Емельяненко Юлия, Гречко Анастасия';
  pptx.company = 'УО «Гомельский государственный машиностроительный колледж»';
  pptx.title = 'Родныя — Единая цифровая экосистема поддержки семьи в РБ';

  // Palette
  const C_DARK = '1E3D34';
  const C_GREEN = '2D6A4F';
  const C_EMERALD = '34785D';
  const C_LIGHT_GREEN = 'D8E8E0';
  const C_CORAL = 'E58A7D';
  const C_CORAL_LIGHT = 'FDF0EC';
  const C_BG = 'F8F5F0';
  const C_CARD = 'FFFFFF';
  const C_TEXT = '283D38';
  const C_TEXT_MUTED = '6B7C77';
  const C_BORDER = 'E2DCD5';

  const rootDir = __dirname;
  const qrPath = path.join(rootDir, 'public', 'images', 'qr-prototype.png');
  const mainTelPath = path.join(rootDir, 'glavnayaTel.jpg');
  const calcTelPath = path.join(rootDir, 'calculatorTel.jpg');
  const mainPcPath = path.join(rootDir, 'glavnaya.jpg');
  const calcPcPath = path.join(rootDir, 'calculatorPC.jpg');
  const infraPcPath = path.join(rootDir, 'infrastr.jpg');
  const sosPcPath = path.join(rootDir, 'sosPC.jpg');
  const zakoniPcPath = path.join(rootDir, 'zakoniPC.jpg');

  // Helper for slide header
  function addHeader(slide, category, title, slideNum) {
    // Top bar background accent
    slide.addShape(pptx.ShapeType.rect, {
      x: 0, y: 0, w: 10, h: 0.1, fill: { color: C_EMERALD }
    });

    // Category / Tag
    slide.addText(category.toUpperCase(), {
      x: 0.7, y: 0.28, w: 7.5, h: 0.28,
      fontSize: 10, bold: true, color: C_EMERALD, fontFace: 'Calibri'
    });

    // Title
    slide.addText(title, {
      x: 0.7, y: 0.52, w: 8.5, h: 0.45,
      fontSize: 19, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    // Slide Number badge
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 9.1, y: 0.28, w: 0.45, h: 0.35, rectRadius: 0.08,
      fill: { color: C_LIGHT_GREEN }
    });
    slide.addText(`${slideNum}`, {
      x: 9.1, y: 0.28, w: 0.45, h: 0.35,
      fontSize: 11, bold: true, color: C_DARK, align: 'center', valign: 'middle', fontFace: 'Calibri'
    });
  }

  // ==========================================
  // SLIDE 1: ТИТУЛЬНЫЙ (Пункт а)
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_DARK };

    // Decorative shapes
    slide.addShape(pptx.ShapeType.ellipse, {
      x: 7.5, y: -1.0, w: 4.5, h: 4.5, fill: { color: '245B49', transparency: 60 }
    });
    slide.addShape(pptx.ShapeType.ellipse, {
      x: -1.5, y: 3.5, w: 4.0, h: 4.0, fill: { color: '16362C', transparency: 50 }
    });

    // Contest Pill Badge
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: 0.55, w: 4.2, h: 0.35, rectRadius: 0.15,
      fill: { color: C_EMERALD }
    });
    slide.addText('★ StartUp GSU 2026 | Акселератор Space University & ПВТ', {
      x: 0.8, y: 0.55, w: 4.2, h: 0.35,
      fontSize: 9.5, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', fontFace: 'Calibri'
    });

    // Main Title
    slide.addText('РОДНЫЯ', {
      x: 0.8, y: 1.1, w: 5.5, h: 0.9,
      fontSize: 48, bold: true, color: 'FFFFFF', fontFace: 'Calibri', letterSpacing: 2
    });

    // Subtitle
    slide.addText('Единая цифровая экосистема комплексной поддержки семьи, материнства и детства в Республике Беларусь', {
      x: 0.8, y: 2.1, w: 5.5, h: 0.8,
      fontSize: 15, color: 'E2EFE9', fontFace: 'Calibri'
    });

    // Slogan Banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: 3.05, w: 4.8, h: 0.5, rectRadius: 0.1,
      fill: { color: '2A5245' }, line: { color: C_CORAL, width: 1.5 }
    });
    slide.addText('«Забота. Поддержка. Будущее»', {
      x: 0.8, y: 3.05, w: 4.8, h: 0.5,
      fontSize: 14, italic: true, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', fontFace: 'Calibri'
    });

    // Status Badges
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: 3.75, w: 2.2, h: 0.35, rectRadius: 0.08,
      fill: { color: '1D4A3A' }, line: { color: C_LIGHT_GREEN, width: 1 }
    });
    slide.addText('✔ MVP протестирован', {
      x: 0.8, y: 3.75, w: 2.2, h: 0.35,
      fontSize: 9.5, bold: true, color: 'C9E6D8', align: 'center', valign: 'middle'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 3.1, y: 3.75, w: 2.5, h: 0.35, rectRadius: 0.08,
      fill: { color: '1D4A3A' }, line: { color: C_LIGHT_GREEN, width: 1 }
    });
    slide.addText('✔ Год белорусской женщины', {
      x: 3.1, y: 3.75, w: 2.5, h: 0.35,
      fontSize: 9.5, bold: true, color: 'C9E6D8', align: 'center', valign: 'middle'
    });

    // Footer Author Info
    slide.addText('Команда УО «Гомельский государственный машиностроительный колледж», группа РП-31\nАвторы: Емельяненко Юлия (тимлид), Гречко Анастасия (UI/UX) | Науч. рук.: Полякова Е.В.', {
      x: 0.8, y: 4.6, w: 6.0, h: 0.6,
      fontSize: 10, color: 'A3C2B6', fontFace: 'Calibri'
    });

    // Right Card: Prototype Mockup + QR Code
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.8, y: 0.8, w: 2.7, h: 4.25, rectRadius: 0.2,
      fill: { color: C_CARD }
    });

    if (fs.existsSync(qrPath)) {
      slide.addImage({
        path: qrPath,
        x: 7.15, y: 1.1, w: 2.0, h: 2.0
      });
    }

    slide.addText('НАВЕДИТЕ КАМЕРУ', {
      x: 6.9, y: 3.2, w: 2.5, h: 0.3,
      fontSize: 11, bold: true, color: C_DARK, align: 'center', fontFace: 'Calibri'
    });
    slide.addText('Живой интерактивный прототип\nвеб-портала и мобильного PWA', {
      x: 6.9, y: 3.5, w: 2.5, h: 0.5,
      fontSize: 9.5, color: C_TEXT_MUTED, align: 'center', fontFace: 'Calibri'
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 7.25, y: 4.2, w: 1.8, h: 0.45, rectRadius: 0.1,
      fill: { color: C_CORAL }
    });
    slide.addText('rodnya.by/prototype', {
      x: 7.25, y: 4.2, w: 1.8, h: 0.45,
      fontSize: 9.5, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', fontFace: 'Calibri'
    });
  }

  // ==========================================
  // SLIDE 2: ПРОБЛЕМА, ЦЕЛЬ И АУДИТОРИЯ (Пункт в)
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Пункт в • Актуальность и ценность для рынка', 'Проблема, цель и целевая аудитория проекта', 2);

    // Goal Banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 1.1, w: 8.6, h: 0.75, rectRadius: 0.1,
      fill: { color: C_CARD }, line: { color: C_EMERALD, width: 2 }
    });
    slide.addText('ЦЕЛЬ ПРОЕКТА:', {
      x: 0.9, y: 1.18, w: 1.6, h: 0.3,
      fontSize: 10, bold: true, color: C_EMERALD, fontFace: 'Calibri'
    });
    slide.addText('Укрепление института семьи, всесторонняя поддержка материнства и содействие рождаемости в Республике Беларусь через создание единой доступной цифровой экосистемы, связывающей семьи и экспертов.', {
      x: 2.4, y: 1.18, w: 6.7, h: 0.6,
      fontSize: 10.5, color: C_TEXT, fontFace: 'Calibri'
    });

    // 3 Problem Cards (Left column, w=4.15)
    slide.addText('БОЛИ РЫНКА И ПОЛЬЗОВАТЕЛЕЙ', {
      x: 0.7, y: 2.0, w: 4.15, h: 0.3,
      fontSize: 11, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    const problems = [
      {
        num: '01',
        title: 'Информационный хаос и бюрократия',
        desc: 'Правила выплат, пособий, записи к врачам и очередей в детсады разбросаны по 10+ государственным и ведомственным сайтам.'
      },
      {
        num: '02',
        title: 'Стресс и разобщённость семьи',
        desc: 'Молодым родителям трудно справляться с бытом и документами в одиночку. Бабушкам и дедушкам нужен простой инструмент помощи.'
      },
      {
        num: '03',
        title: 'Сложность поиска проверенных экспертов',
        desc: 'В тревожных или кризисных ситуациях нет быстрого защищенного выхода на квалифицированных врачей, психологов и юристов РБ.'
      }
    ];

    problems.forEach((p, idx) => {
      const y = 2.35 + idx * 0.95;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.7, y: y, w: 4.15, h: 0.85, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.85, y: y + 0.15, w: 0.45, h: 0.55, rectRadius: 0.06,
        fill: { color: C_CORAL_LIGHT }
      });
      slide.addText(p.num, {
        x: 0.85, y: y + 0.15, w: 0.45, h: 0.55,
        fontSize: 13, bold: true, color: C_CORAL, align: 'center', valign: 'middle'
      });
      slide.addText(p.title, {
        x: 1.4, y: y + 0.1, w: 3.3, h: 0.25,
        fontSize: 10.5, bold: true, color: C_DARK
      });
      slide.addText(p.desc, {
        x: 1.4, y: y + 0.35, w: 3.3, h: 0.45,
        fontSize: 9, color: C_TEXT_MUTED
      });
    });

    // Target Audience (Right column, w=4.15)
    slide.addText('ЦЕЛЕВАЯ АУДИТОРИЯ (ДВЕ СТОРОНЫ ЭКОСИСТЕМЫ)', {
      x: 5.15, y: 2.0, w: 4.15, h: 0.3,
      fontSize: 11, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    // Side 1: Family
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.15, y: 2.35, w: 4.15, h: 1.35, rectRadius: 0.1,
      fill: { color: C_CARD }, line: { color: C_EMERALD, width: 1.5 }
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.3, y: 2.45, w: 3.85, h: 0.3, rectRadius: 0.06,
      fill: { color: C_LIGHT_GREEN }
    });
    slide.addText('👨‍👩‍👧‍👦 1. СЕМЬЯ (ПОЛЬЗОВАТЕЛИ B2C)', {
      x: 5.3, y: 2.45, w: 3.85, h: 0.3,
      fontSize: 10, bold: true, color: C_DARK, align: 'center', valign: 'middle'
    });
    slide.addText('• Будущие мамы: ведение беременности, скрининги Минздрава РБ.\n• Молодые родители: калькулятор пособий, таймеры сна, прививки.\n• Бабушки и дедушки: общий семейный доступ к календарю и «Копилке первых моментов» без лишней сложности.', {
      x: 5.3, y: 2.8, w: 3.85, h: 0.85,
      fontSize: 9, color: C_TEXT
    });

    // Side 2: Specialists
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.15, y: 3.85, w: 4.15, h: 1.35, rectRadius: 0.1,
      fill: { color: C_CARD }, line: { color: C_CORAL, width: 1.5 }
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.3, y: 3.95, w: 3.85, h: 0.3, rectRadius: 0.06,
      fill: { color: C_CORAL_LIGHT }
    });
    slide.addText('🩺 2. ПРОФИЛЬНЫЕ СПЕЦИАЛИСТЫ (B2B)', {
      x: 5.3, y: 3.95, w: 3.85, h: 0.3,
      fontSize: 10, bold: true, color: C_DARK, align: 'center', valign: 'middle'
    });
    slide.addText('• Врачи-педиатры и неонатологи: телемедицина и ведение пациентов.\n• Семейные и перинатальные психологи: онлайн-консультации.\n• Юристы по трудовому и социальному праву РБ: помощь с выплатами.\n• Получают легальный поток целевых клиентов и удобную CRM.', {
      x: 5.3, y: 4.3, w: 3.85, h: 0.85,
      fontSize: 9, color: C_TEXT
    });
  }

  // ==========================================
  // SLIDE 3: СУТЬ РЕШЕНИЯ — СУПЕРАПП «РОДНЫЯ» (Пункт б)
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Пункт б • Продукт и функционал', 'Суть решения — единый семейный суперапп «Родныя»', 3);

    // 6 Services Cards on Left & Center (w=5.8)
    const services = [
      {
        icon: '💰',
        title: 'Навигатор льгот и пособий',
        desc: 'Калькулятор выплат РБ (БПМ 437.80 BYN, пособие до 3 лет, капитал 31 426 BYN) + чек-лист оформления.'
      },
      {
        icon: '🩺',
        title: 'Здоровое поколение',
        desc: 'Календарь беременности по протоколам Минздрава РБ, график прививок и таймеры сна/кормлений.'
      },
      {
        icon: '🗺️',
        title: 'Социальный гид',
        desc: 'Интерактивная карта: детсады со свободными местами, поликлиники, развивающие кружки, пандусы.'
      },
      {
        icon: '🛡️',
        title: 'Семейный щит & SOS',
        desc: 'Связь с психологом и юристом, экстренные горячие линии Беларуси (8-801-100-8801) и медиация пар.'
      },
      {
        icon: '📁',
        title: 'Цифровая папка семьи',
        desc: 'Защищенное хранилище справок и паспортов, чек-лист «Декрет без бюрократии» и фотодневник моментов.'
      },
      {
        icon: '🤖',
        title: 'Умный ИИ-помощник',
        desc: 'Интеллектуальный ассистент 24/7 по законодательству Беларуси и будущий Telegram-бот для семей.'
      }
    ];

    // Grid 2 columns x 3 rows
    services.forEach((s, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.7 + col * 2.85;
      const y = 1.15 + row * 1.35;

      slide.addShape(pptx.ShapeType.roundRect, {
        x: x, y: y, w: 2.7, h: 1.22, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });
      slide.addText(`${s.icon} ${s.title}`, {
        x: x + 0.12, y: y + 0.08, w: 2.46, h: 0.28,
        fontSize: 10, bold: true, color: C_DARK
      });
      slide.addText(s.desc, {
        x: x + 0.12, y: y + 0.36, w: 2.46, h: 0.8,
        fontSize: 8.5, color: C_TEXT_MUTED
      });
    });

    // Right Column: Mockup and App preview (w=2.9)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.55, y: 1.15, w: 2.75, h: 3.92, rectRadius: 0.12,
      fill: { color: C_DARK }
    });

    slide.addText('ГОТОВЫЙ РАБОЧИЙ MVP', {
      x: 6.65, y: 1.25, w: 2.55, h: 0.3,
      fontSize: 11, bold: true, color: 'FFFFFF', align: 'center', fontFace: 'Calibri'
    });
    slide.addText('Веб-портал + Мобильное PWA (4.8 МБ)', {
      x: 6.65, y: 1.5, w: 2.55, h: 0.25,
      fontSize: 8.5, color: 'B2D8C7', align: 'center'
    });

    if (fs.existsSync(mainTelPath)) {
      slide.addImage({
        path: mainTelPath,
        x: 6.9, y: 1.82, w: 2.05, h: 3.1
      });
    }
  }

  // ==========================================
  // SLIDE 4: НОВИЗНА, УДЕРЖАНИЕ И СТЕК (Пункты г, д)
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Пункты г, д • Инновационность, Retention и Технологии', 'Новизна, удержание пользователей и техническая база', 4);

    // Left Column: Новизна & Retention (w=4.25)
    slide.addText('ИННОВАЦИОННОСТЬ И RETENTION (УДЕРЖАНИЕ)', {
      x: 0.7, y: 1.15, w: 4.25, h: 0.3,
      fontSize: 11, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    // Card 1: Unique Ecosystem
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 1.5, w: 4.25, h: 1.1, rectRadius: 0.08,
      fill: { color: C_CARD }, line: { color: C_EMERALD, width: 1.5 }
    });
    slide.addText('🌟 Впервые в Беларуси: 4 направления в одном окне', {
      x: 0.85, y: 1.58, w: 3.95, h: 0.25,
      fontSize: 10, bold: true, color: C_DARK
    });
    slide.addText('Финансовая, медицинская, правовая и бытовая поддержка объединены в бесшовную цифровую среду для всех поколений семьи и сертифицированных специалистов.', {
      x: 0.85, y: 1.85, w: 3.95, h: 0.65,
      fontSize: 8.8, color: C_TEXT_MUTED
    });

    // Card 2: Retention Daily Habits
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 2.7, w: 4.25, h: 1.1, rectRadius: 0.08,
      fill: { color: C_CARD }, line: { color: C_CORAL, width: 1.5 }
    });
    slide.addText('❤️ Ежедневные привычки и Семейный доступ', {
      x: 0.85, y: 2.78, w: 3.95, h: 0.25,
      fontSize: 10, bold: true, color: C_DARK
    });
    slide.addText('Утренние микро-советы дня под неделю беременности или возраст малыша, общий доступ для пап и бабушек/дедушек, а также геймификация: бонусные «сердечки» за активность.', {
      x: 0.85, y: 3.05, w: 3.95, h: 0.65,
      fontSize: 8.8, color: C_TEXT_MUTED
    });

    // Card 3: Ready MVP
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 3.9, w: 4.25, h: 1.15, rectRadius: 0.08,
      fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
    });
    slide.addText('🎯 Готовность продукта к масштабированию', {
      x: 0.85, y: 3.98, w: 3.95, h: 0.25,
      fontSize: 10, bold: true, color: C_DARK
    });
    slide.addText('Спроектирован полный UI/UX в Figma, собран интерактивный Next.js MVP с 26+ таблицами БД. Модульная шина позволяет подключать новые города и ведомства без переделки ядра.', {
      x: 0.85, y: 4.25, w: 3.95, h: 0.7,
      fontSize: 8.8, color: C_TEXT_MUTED
    });

    // Right Column: Tech Stack (w=4.25)
    slide.addText('ТЕХНИЧЕСКАЯ АРХИТЕКТУРА И СТЕК', {
      x: 5.05, y: 1.15, w: 4.25, h: 0.3,
      fontSize: 11, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    const techItems = [
      {
        badge: 'Frontend',
        title: 'Next.js 14, React 18, TypeScript, Tailwind CSS',
        desc: 'Высокая скорость, SEO, адаптивность под любые экраны.'
      },
      {
        badge: 'Mobile PWA',
        title: 'Progressive Web App + легкий APK (4.8 МБ)',
        desc: 'Установка на iOS/Android в 1 клик, офлайн-доступ к SOS-номерам.'
      },
      {
        badge: 'Database',
        title: 'Supabase PostgreSQL (26+ реляционных таблиц)',
        desc: 'Row Level Security (RLS) для защиты персональных данных.'
      },
      {
        badge: 'Безопасность',
        title: 'Соответствие закону РБ № 99-З «О защите персональных данных»',
        desc: 'Готовность к хостингу в контуре beCloud / hoster.by (сертификат ОАЦ).'
      }
    ];

    techItems.forEach((t, idx) => {
      const y = 1.5 + idx * 0.88;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.05, y: y, w: 4.25, h: 0.78, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.18, y: y + 0.12, w: 0.95, h: 0.25, rectRadius: 0.05,
        fill: { color: C_LIGHT_GREEN }
      });
      slide.addText(t.badge, {
        x: 5.18, y: y + 0.12, w: 0.95, h: 0.25,
        fontSize: 8, bold: true, color: C_DARK, align: 'center', valign: 'middle'
      });
      slide.addText(t.title, {
        x: 6.22, y: y + 0.1, w: 2.95, h: 0.28,
        fontSize: 9.5, bold: true, color: C_DARK
      });
      slide.addText(t.desc, {
        x: 5.18, y: y + 0.42, w: 4.0, h: 0.3,
        fontSize: 8.2, color: C_TEXT_MUTED
      });
    });
  }

  // ==========================================
  // SLIDE 5: СРАВНЕНИЕ С АНАЛОГАМИ (Пункт е)
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Пункт е • Анализ рынка и конкурентов', 'Сравнение с аналогами в Беларуси и за рубежом', 5);

    // Matrix Table
    const tableData = [
      [
        { text: 'Функция / Критерий оценки', options: { bold: true, fill: C_DARK, color: 'FFFFFF', fontSize: 9.5 } },
        { text: 'Аналоги в РБ\n(MAMA PRO, гос. сайты)', options: { bold: true, fill: '4A5D55', color: 'FFFFFF', fontSize: 9.0, align: 'center' } },
        { text: 'Зарубежные сервисы\n(Flo, amma, BabyCenter)', options: { bold: true, fill: '4A5D55', color: 'FFFFFF', fontSize: 9.0, align: 'center' } },
        { text: '«РОДНЫЯ»\n(Наш проект)', options: { bold: true, fill: C_EMERALD, color: 'FFFFFF', fontSize: 10.0, align: 'center' } }
      ],
      [
        { text: '1. Точный калькулятор пособий и льгот РБ', options: { fill: C_CARD, bold: true, fontSize: 9 } },
        { text: 'Частично (сухой сложный текст)', options: { fill: C_CARD, align: 'center', fontSize: 8.5, color: '8A6D3B' } },
        { text: '❌ Нет (не знают законы РБ)', options: { fill: C_CARD, align: 'center', fontSize: 8.5, color: 'A94442' } },
        { text: '✔ ДА (актуальные БПМ и СЗП)', options: { fill: C_LIGHT_GREEN, bold: true, align: 'center', fontSize: 9, color: C_DARK } }
      ],
      [
        { text: '2. Трекер беременности и быта малыша', options: { fill: 'F9F7F4', bold: true, fontSize: 9 } },
        { text: 'Частично (без таймеров)', options: { fill: 'F9F7F4', align: 'center', fontSize: 8.5, color: '8A6D3B' } },
        { text: '✔ Да (базовый трекер)', options: { fill: 'F9F7F4', align: 'center', fontSize: 8.5, color: '3C763D' } },
        { text: '✔ ДА (протоколы Минздрава РБ)', options: { fill: C_LIGHT_GREEN, bold: true, align: 'center', fontSize: 9, color: C_DARK } }
      ],
      [
        { text: '3. Карта детсадов со свободными местами в РБ', options: { fill: C_CARD, bold: true, fontSize: 9 } },
        { text: '❌ Нет (нет единой карты)', options: { fill: C_CARD, align: 'center', fontSize: 8.5, color: 'A94442' } },
        { text: '❌ Нет объектов в Беларуси', options: { fill: C_CARD, align: 'center', fontSize: 8.5, color: 'A94442' } },
        { text: '✔ ДА («Социальный гид» Leaflet)', options: { fill: C_LIGHT_GREEN, bold: true, align: 'center', fontSize: 9, color: C_DARK } }
      ],
      [
        { text: '4. Экстренная SOS-помощь и кризисный чат', options: { fill: 'F9F7F4', bold: true, fontSize: 9 } },
        { text: 'Отдельные телефонные линии', options: { fill: 'F9F7F4', align: 'center', fontSize: 8.5, color: '8A6D3B' } },
        { text: '❌ Нет связи с экспертами РБ', options: { fill: 'F9F7F4', align: 'center', fontSize: 8.5, color: 'A94442' } },
        { text: '✔ ДА (кнопка SOS + психологи)', options: { fill: C_LIGHT_GREEN, bold: true, align: 'center', fontSize: 9, color: C_DARK } }
      ],
      [
        { text: '5. Умный ИИ-помощник по законам РБ', options: { fill: C_CARD, bold: true, fontSize: 9 } },
        { text: '❌ Нет (только поиск по сайту)', options: { fill: C_CARD, align: 'center', fontSize: 8.5, color: 'A94442' } },
        { text: 'Базовый зарубежный чат', options: { fill: C_CARD, align: 'center', fontSize: 8.5, color: '8A6D3B' } },
        { text: '✔ ДА (24/7 + Telegram-бот)', options: { fill: C_LIGHT_GREEN, bold: true, align: 'center', fontSize: 9, color: C_DARK } }
      ],
      [
        { text: '6. Общий доступ: мама + папа + бабушки', options: { fill: 'F9F7F4', bold: true, fontSize: 9 } },
        { text: '❌ Нет (один аккаунт)', options: { fill: 'F9F7F4', align: 'center', fontSize: 8.5, color: 'A94442' } },
        { text: '❌ Нет (только для мамы)', options: { fill: 'F9F7F4', align: 'center', fontSize: 8.5, color: 'A94442' } },
        { text: '✔ ДА (единый семейный профиль)', options: { fill: C_LIGHT_GREEN, bold: true, align: 'center', fontSize: 9, color: C_DARK } }
      ]
    ];

    slide.addTable(tableData, {
      x: 0.7, y: 1.15, w: 8.6, h: 2.75,
      colW: [2.9, 1.9, 1.9, 1.9],
      border: { pt: 0.5, color: C_BORDER }
    });

    // Key Advantage Banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 4.15, w: 8.6, h: 0.95, rectRadius: 0.1,
      fill: { color: C_CARD }, line: { color: C_CORAL, width: 2 }
    });
    slide.addText('ГЛАВНОЕ КОНКУРЕНТНОЕ ПРЕИМУЩЕСТВО:', {
      x: 0.9, y: 4.25, w: 8.2, h: 0.25,
      fontSize: 10, bold: true, color: C_CORAL, fontFace: 'Calibri'
    });
    slide.addText('Зарубежные приложения изолированы от белорусского правового поля и требуют платной подписки, а государственные сайты сложны и разрознены. «Родныя» ведёт всю семью комплексно в одном окне строго по законодательству Республики Беларусь.', {
      x: 0.9, y: 4.5, w: 8.2, h: 0.5,
      fontSize: 9.5, color: C_TEXT, fontFace: 'Calibri'
    });
  }

  // ==========================================
  // SLIDE 6: ЗАТРАТЫ НА РЕАЛИЗАЦИЮ (Пункт ё)
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Пункт ё • Финансовый план и ресурсное обеспечение', 'Затраты на реализацию и пилотный запуск', 6);

    // Left Box: MVP Costs (w=4.15)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 1.15, w: 4.15, h: 1.35, rectRadius: 0.1,
      fill: { color: C_CARD }, line: { color: C_EMERALD, width: 2 }
    });
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.9, y: 1.28, w: 1.4, h: 0.35, rectRadius: 0.06,
      fill: { color: C_LIGHT_GREEN }
    });
    slide.addText('СТАРТ (MVP)', {
      x: 0.9, y: 1.28, w: 1.4, h: 0.35,
      fontSize: 9, bold: true, color: C_DARK, align: 'center', valign: 'middle'
    });
    slide.addText('0 BYN на разработку', {
      x: 2.4, y: 1.28, w: 2.3, h: 0.35,
      fontSize: 14, bold: true, color: C_EMERALD
    });
    slide.addText('Весь UI/UX-дизайн, программная архитектура, база данных (Supabase) и веб-клиент разработаны собственными силами команды учащихся колледжа.', {
      x: 0.9, y: 1.72, w: 3.75, h: 0.65,
      fontSize: 9, color: C_TEXT_MUTED
    });

    // Right Box: Total Pilot Cost (w=4.15)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 5.15, y: 1.15, w: 4.15, h: 1.35, rectRadius: 0.1,
      fill: { color: C_DARK }
    });
    slide.addText('БЮДЖЕТ ПИЛОТА (3 МЕСЯЦА)', {
      x: 5.35, y: 1.28, w: 3.75, h: 0.3,
      fontSize: 10, bold: true, color: 'A3C2B6', fontFace: 'Calibri'
    });
    slide.addText('450 – 600 BYN', {
      x: 5.35, y: 1.55, w: 3.75, h: 0.5,
      fontSize: 24, bold: true, color: 'FFFFFF'
    });
    slide.addText('Сверхнизкий бюджет запуска для тестирования в г. Гомеле!', {
      x: 5.35, y: 2.05, w: 3.75, h: 0.3,
      fontSize: 8.8, color: 'C9E6D8'
    });

    // 3 Monthly & One-time expense items
    slide.addText('СТРУКТУРА РАСХОДОВ НА ПИЛОТНЫЙ ЭТАП:', {
      x: 0.7, y: 2.65, w: 8.6, h: 0.3,
      fontSize: 11, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    const expenses = [
      {
        icon: '🖥️',
        title: 'Облачный хостинг и домен .by',
        sum: '40 – 60 BYN / мес.',
        desc: 'Размещение в белорусском защищенном дата-центре (beCloud / hoster.by) в соответствии с требованиями ОАЦ по защите данных.'
      },
      {
        icon: '🤖',
        title: 'API умного ИИ-консультанта',
        sum: '50 – 80 BYN / мес.',
        desc: 'Интеграция языковой модели с базой законодательства Республики Беларусь для круглосуточных консультаций семей.'
      },
      {
        icon: '🖨️',
        title: 'Полиграфия и продвижение (разово)',
        sum: '150 – 200 BYN (разово)',
        desc: 'Печать ярких плакатов и стикеров с QR-кодами для женских консультаций, ЗАГСов и отделений ТЦСОН г. Гомеля.'
      }
    ];

    expenses.forEach((e, idx) => {
      const y = 3.0 + idx * 0.72;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.7, y: y, w: 8.6, h: 0.65, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });
      slide.addText(`${e.icon}  ${e.title}`, {
        x: 0.9, y: y + 0.08, w: 4.8, h: 0.25,
        fontSize: 10, bold: true, color: C_DARK
      });
      slide.addText(e.desc, {
        x: 0.9, y: y + 0.32, w: 5.5, h: 0.28,
        fontSize: 8.2, color: C_TEXT_MUTED
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 6.8, y: y + 0.12, w: 2.3, h: 0.4, rectRadius: 0.06,
        fill: { color: C_LIGHT_GREEN }
      });
      slide.addText(e.sum, {
        x: 6.8, y: y + 0.12, w: 2.3, h: 0.4,
        fontSize: 9.5, bold: true, color: C_DARK, align: 'center', valign: 'middle'
      });
    });
  }

  // ==========================================
  // SLIDE 7: ЭКОНОМИЧЕСКОЕ ОБОСНОВАНИЕ И МОНЕТИЗАЦИЯ (Пункт ж)
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Пункт ж • Бизнес-модель и окупаемость', 'Экономическое обоснование и модель монетизации', 7);

    // Baseline Principle Banner
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 1.1, w: 8.6, h: 0.42, rectRadius: 0.06,
      fill: { color: C_LIGHT_GREEN }, line: { color: C_EMERALD, width: 1 }
    });
    slide.addText('🌿 БАЗОВЫЙ ПРИНЦИП: Для семей все основные функции на 100% бесплатны (быстрый органический рост аудитории)', {
      x: 0.7, y: 1.1, w: 8.6, h: 0.42,
      fontSize: 9.5, bold: true, color: C_DARK, align: 'center', valign: 'middle'
    });

    // 5 Revenue Streams (w=5.5)
    slide.addText('5 ИСТОЧНИКОВ МОНЕТИЗАЦИИ', {
      x: 0.7, y: 1.6, w: 5.5, h: 0.25,
      fontSize: 10.5, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    const streams = [
      {
        num: '1',
        title: 'B2B-подписка для бизнеса в «Социальном гиде»',
        rate: '50–100 BYN/мес',
        desc: 'Частные медцентры, детские сады, развивающие центры и магазины платят за приоритет на карте и спецпредложения.'
      },
      {
        num: '2',
        title: 'Комиссия с онлайн-записи к экспертам',
        rate: '10–15% с заказа',
        desc: 'Платформа удерживает комиссию с платных консультаций педиатров, логопедов, семейных психологов и юристов.'
      },
      {
        num: '3',
        title: 'Нативная реклама и CPA-партнерства',
        rate: 'CPA / CPT',
        desc: 'Рекомендации проверенных белорусских товаров для малышей (питание, гигиена, одежда) в советах ИИ.'
      },
      {
        num: '4',
        title: 'Freemium «Родныя+» (для желающих)',
        rate: '5–7 BYN/мес',
        desc: 'Расширенное защищенное облачное хранилище для семейного фотоархива и документов без ограничений.'
      },
      {
        num: '5',
        title: 'Корпоративные пакеты и гранты',
        rate: 'B2B контракты',
        desc: 'Продажа пакетов поддержки компаниям для сотрудниц в декрете (соцпакет) + гранты программ поддержки семьи.'
      }
    ];

    streams.forEach((st, idx) => {
      const y = 1.9 + idx * 0.64;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.7, y: y, w: 5.3, h: 0.58, rectRadius: 0.06,
        fill: { color: C_CARD }, line: { color: C_BORDER, width: 1 }
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.8, y: y + 0.1, w: 0.28, h: 0.38, rectRadius: 0.04,
        fill: { color: C_LIGHT_GREEN }
      });
      slide.addText(st.num, {
        x: 0.8, y: y + 0.1, w: 0.28, h: 0.38,
        fontSize: 9, bold: true, color: C_DARK, align: 'center', valign: 'middle'
      });
      slide.addText(st.title, {
        x: 1.15, y: y + 0.06, w: 3.0, h: 0.22,
        fontSize: 9, bold: true, color: C_DARK
      });
      slide.addText(st.rate, {
        x: 4.15, y: y + 0.06, w: 1.7, h: 0.22,
        fontSize: 8.5, bold: true, color: C_EMERALD, align: 'right'
      });
      slide.addText(st.desc, {
        x: 1.15, y: y + 0.28, w: 4.7, h: 0.26,
        fontSize: 7.8, color: C_TEXT_MUTED
      });
    });

    // Right Column: Unit Economics & Payoff Card (w=3.1)
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.2, y: 1.6, w: 3.1, h: 3.55, rectRadius: 0.12,
      fill: { color: C_DARK }
    });
    slide.addText('РАСЧЁТ ОКУПАЕМОСТИ', {
      x: 6.35, y: 1.75, w: 2.8, h: 0.3,
      fontSize: 11, bold: true, color: 'A3C2B6', align: 'center', fontFace: 'Calibri'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.4, y: 2.1, w: 2.7, h: 0.75, rectRadius: 0.08,
      fill: { color: '245B49' }
    });
    slide.addText('ТОЧКА БЕЗУБЫТОЧНОСТИ', {
      x: 6.4, y: 2.15, w: 2.7, h: 0.2,
      fontSize: 8, color: 'B2D8C7', align: 'center'
    });
    slide.addText('ВСЕГО 3 ПАРТНЁРА', {
      x: 6.4, y: 2.35, w: 2.7, h: 0.45,
      fontSize: 14, bold: true, color: 'FFFFFF', align: 'center'
    });

    slide.addText('Ежемесячные расходы (~120 BYN) окупаются при подключении всего 3 коммерческих организаций города Гомеля!', {
      x: 6.35, y: 2.95, w: 2.8, h: 0.6,
      fontSize: 8.5, color: 'C9E6D8', align: 'center'
    });

    slide.addShape(pptx.ShapeType.roundRect, {
      x: 6.4, y: 3.65, w: 2.7, h: 0.85, rectRadius: 0.08,
      fill: { color: C_CORAL }
    });
    slide.addText('ПРОГНОЗ ВЫРУЧКИ ПО РБ', {
      x: 6.4, y: 3.72, w: 2.7, h: 0.2,
      fontSize: 8, color: 'FFFFFF', align: 'center'
    });
    slide.addText('4 000 – 7 000 BYN / мес.', {
      x: 6.4, y: 3.92, w: 2.7, h: 0.45,
      fontSize: 13, bold: true, color: 'FFFFFF', align: 'center'
    });
    slide.addText('При выходе на 50–80 партнеров в областях Беларуси', {
      x: 6.4, y: 4.6, w: 2.7, h: 0.45,
      fontSize: 8, color: 'A3C2B6', align: 'center'
    });
  }

  // ==========================================
  // SLIDE 8: КОМАНДА И ДОРОЖНАЯ КАРТА (Пункты з, и)
  // ==========================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: C_BG };
    addHeader(slide, 'Пункты з, и • Команда, реализация и масштабирование', 'Команда проекта и план развития (Roadmap)', 8);

    // Left Column: Team (w=4.25)
    slide.addText('КОМАНДА ПРОЕКТА (УО «ГГМК», РП-31)', {
      x: 0.7, y: 1.15, w: 4.25, h: 0.3,
      fontSize: 11, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    const team = [
      {
        name: 'Емельяненко Юлия',
        role: 'Тимлид, системный архитектор, аналитик и Fullstack-разработчик',
        desc: 'Проектирование базы данных Supabase, логика калькуляторов выплат РБ, интеграция API, разработка веб-портала и PWA.'
      },
      {
        name: 'Гречко Анастасия',
        role: 'Lead UI/UX-дизайнер, продуктовый исследователь и QA-инженер',
        desc: 'Дизайн-система экосистемы в Figma, проектирование пользовательских путей (CJM), тестирование интерактивных интерфейсов.'
      },
      {
        name: 'Полякова Елена Владимировна',
        role: 'Научный руководитель проекта, преподаватель колледжа',
        desc: 'Методологическое сопровождение, координация проекта и соответствие образовательным и отраслевым стандартам РБ.'
      }
    ];

    team.forEach((m, idx) => {
      const y = 1.5 + idx * 1.15;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.7, y: y, w: 4.25, h: 1.05, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: idx === 2 ? C_BORDER : C_EMERALD, width: 1.2 }
      });
      slide.addText(m.name, {
        x: 0.85, y: y + 0.08, w: 3.95, h: 0.25,
        fontSize: 10.5, bold: true, color: C_DARK
      });
      slide.addText(m.role, {
        x: 0.85, y: y + 0.33, w: 3.95, h: 0.25,
        fontSize: 8.5, bold: true, color: C_EMERALD
      });
      slide.addText(m.desc, {
        x: 0.85, y: y + 0.58, w: 3.95, h: 0.42,
        fontSize: 8, color: C_TEXT_MUTED
      });
    });

    // Right Column: Roadmap (w=4.25)
    slide.addText('ПОШАГОВЫЙ ПЛАН РАЗВИТИЯ (ROADMAP)', {
      x: 5.05, y: 1.15, w: 4.25, h: 0.3,
      fontSize: 11, bold: true, color: C_DARK, fontFace: 'Calibri'
    });

    const steps = [
      {
        phase: 'ЭТАП 1 • СЕЙЧАС',
        title: 'Готов MVP и дизайн-система',
        desc: 'Разработан портал, PWA, калькулятор выплат и карта. Участие в финале StartUp GSU.'
      },
      {
        phase: 'ЭТАП 2 • ДЕКАБРЬ 2026',
        title: 'Пилотный запуск в г. Гомеле',
        desc: 'Размещение QR-стендов в женских консультациях и ТЦСОН, запуск Telegram-бота.'
      },
      {
        phase: 'ЭТАП 3 • I КВАРТАЛ 2027',
        title: 'Первые 20 B2B-партнёров',
        desc: 'Подключение коммерческих медцентров Гомеля, выход на окупаемость, масштабирование на Брест.'
      },
      {
        phase: 'ЭТАП 4 • II КВАРТАЛ 2027',
        title: 'Национальный охват и ПВТ',
        desc: 'Участие в республиканском StartUp Generation в ПВТ, интеграция с госсервисами РБ.'
      }
    ];

    steps.forEach((st, idx) => {
      const y = 1.5 + idx * 0.88;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.05, y: y, w: 4.25, h: 0.78, rectRadius: 0.08,
        fill: { color: C_CARD }, line: { color: idx === 0 ? C_CORAL : C_BORDER, width: 1.2 }
      });
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.18, y: y + 0.1, w: 1.4, h: 0.22, rectRadius: 0.04,
        fill: idx === 0 ? C_CORAL : C_LIGHT_GREEN
      });
      slide.addText(st.phase, {
        x: 5.18, y: y + 0.1, w: 1.4, h: 0.22,
        fontSize: 7.5, bold: true, color: idx === 0 ? 'FFFFFF' : C_DARK, align: 'center', valign: 'middle'
      });
      slide.addText(st.title, {
        x: 6.65, y: y + 0.08, w: 2.55, h: 0.25,
        fontSize: 9.5, bold: true, color: C_DARK
      });
      slide.addText(st.desc, {
        x: 5.18, y: y + 0.38, w: 4.0, h: 0.35,
        fontSize: 8, color: C_TEXT_MUTED
      });
    });

    // Bottom Call to Action
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7, y: 5.05, w: 8.6, h: 0.42, rectRadius: 0.06,
      fill: { color: C_DARK }
    });
    slide.addText('🤝 ПРИГЛАШАЕМ К ПАРТНЕРСТВУ: Стартап-центр ГГУ, ПВТ, ОАО «Белагропромбанк» и Технопарк «Коралл»!', {
      x: 0.7, y: 5.05, w: 8.6, h: 0.42,
      fontSize: 9.5, bold: true, color: '#FFFFFF', align: 'center', valign: 'middle'
    });
  }

  const outputPath = path.join(rootDir, 'presentation_rodnya.pptx');
  await pptx.writeFile({ fileName: outputPath });
  console.log('Presentation created successfully at:', outputPath);
}

createPresentation().catch(err => {
  console.error('Error generating presentation:', err);
  process.exit(1);
});
