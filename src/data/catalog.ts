import heroPorsche from '../assets/images/hero_porsche_studio_1797512111401.jpg';
import workCeramicTaycan from '../assets/images/work_ceramic_taycan_1797512114808.jpg';
import workInteriorRange from '../assets/images/work_interior_range_1797512114178.jpg';
import workPpfGwagon from '../assets/images/work_ppf_gwagon_1797512112490.jpg';
import workPpfM5 from '../assets/images/work_ppf_m5_1797513465807.jpg';
import type {
  BentoFeatureItem,
  ContactMethod,
  ExtraOption,
  FaqItem,
  HeroStat,
  NavLinkItem,
  ReviewItem,
  ServiceItem,
  VehicleClass,
  WorkFilterId,
  WorkProject,
} from '../types/detailing';

export const STUDIO_INFO = {
  brand: 'APEX DETAIL',
  city: 'Москва',
  cityPrepositional: 'Москве',
  phoneDisplay: '+7 (999) 123-45-67',
  phoneHref: 'tel:+79991234567',
  address: 'Бережковская набережная, д. 20, стр. 8',
  metro: 'м. Киевская / Студенческая',
  hours: 'Ежедневно, 09:00 – 21:00',
  instagram: '@apexstudio.moscow',
  telegramUrl: 'https://t.me/Apex_Studioo_bot',
  email: 'booking@apexstudio.ru',
  heroImage: heroPorsche,
  heroImageAlt: 'Чёрный матовый Porsche 911 GT3 в тёмной студии детейлинга под линейным светом',
  beforeImage: '/assets/aistudio/Gemini_Generated_Image_8152aa8529615007_0cc6da65.jpeg',
  beforeImageAlt: 'Капот и крыло чёрного Porsche 911 до полировки с паутиной царапин и следами моек',
  beforeAfterImage: '/assets/aistudio/Gemini_Generated_Image_65e501f2c96539f9_e4e8a800.jpeg',
  beforeAfterAlt: 'Капот и крыло чёрного Porsche 911 после восстановительной полировки и керамики 9H',
} as const;

export const NAV_LINKS: NavLinkItem[] = [
  { label: 'Услуги', href: '#services' },
  { label: 'Работы', href: '#works' },
  { label: 'Калькулятор', href: '#calculator' },
  { label: 'Отзывы', href: '#reviews' },
];

export const MARQUEE_BRANDS: string[] = [
  'Porsche',
  'Mercedes-Benz',
  'BMW',
  'Audi',
  'Lexus',
  'Range Rover',
  'Zeekr',
  'Li Auto',
];

export const HERO_STATS: HeroStat[] = [
  {
    value: 1200,
    suffix: '+',
    label: 'Автомобилей выдано',
    detail: 'с 2019 года в Москве',
  },
  {
    value: 4.9,
    decimals: 1,
    suffix: '/5',
    label: 'Рейтинг клиентов',
    detail: 'по отзывам в Яндекс Картах и 2ГИС',
  },
  {
    value: 5,
    suffix: ' лет',
    label: 'Гарантия на плёнку',
    detail: 'по официальному договору',
  },
];

export const VEHICLE_CLASSES: VehicleClass[] = [
  {
    id: 'sedan',
    name: 'Седан / Хэтчбек',
    examples: 'BMW 5, Mercedes E, Porsche Taycan',
    multiplier: 1.0,
    factorLabel: 'Базовый тариф',
  },
  {
    id: 'crossover',
    name: 'Кроссовер',
    examples: 'Porsche Macan, BMW X5, Li Auto L7',
    multiplier: 1.15,
    factorLabel: '+15% к площади',
  },
  {
    id: 'suv',
    name: 'Внедорожник / G-класс',
    examples: 'Mercedes G, Range Rover, LX 600',
    multiplier: 1.32,
    factorLabel: '+32% к площади',
  },
  {
    id: 'sport',
    name: 'Бизнес / Спорткар',
    examples: 'Porsche 911, Mercedes S, Zeekr 001 FR',
    multiplier: 1.25,
    factorLabel: 'Сложная геометрия',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'ppf',
    index: '01',
    name: 'Оклейка полиуретаном',
    shortName: 'Оклейка PPF',
    summary:
      'Полная защита кузова антигравийной плёнкой SunTek / Llumar 200 мкм с самовосстановлением от царапин и подворотом краёв без резки на лаке.',
    baseMin: 190_000,
    baseMax: 240_000,
    minDays: 4,
    maxDays: 5,
    warranty: 'Гарантия 5 лет',
    highlights: ['Глянцевый или матовый сатин', 'Электронные лекала под модель', 'Невидимые стыки и подвороты'],
    featured: true,
  },
  {
    id: 'ceramic',
    index: '02',
    name: 'Полировка + керамика',
    shortName: 'Полировка и керамика',
    summary:
      'Многоэтапная коррекция ЛКП до 95% глубины глянца и нанесение двух слоёв керамического состава 9H для гидрофобной защиты.',
    baseMin: 35_000,
    baseMax: 48_000,
    minDays: 2,
    maxDays: 3,
    warranty: 'Гарантия 2 года',
    highlights: ['Замер толщины ЛКП по карте', '2 слоя 9H + гидрофобный топ', 'Контрольный осмотр через 14 дней'],
  },
  {
    id: 'interior',
    index: '03',
    name: 'Химчистка салона',
    shortName: 'Химчистка салона',
    summary:
      'Деликатная очистка кожи, алькантары, шпона и текстиля гипоаллергенными составами с консервацией и озонацией воздуха.',
    baseMin: 18_000,
    baseMax: 26_000,
    minDays: 1,
    maxDays: 2,
    warranty: 'Защита кожи 12 мес',
    highlights: ['Безопасный разбор при необходимости', 'Матовый крем без жирного блеска', 'Удаление запахов озоном'],
  },
  {
    id: 'all-in',
    index: '04',
    name: 'Комплекс «Всё включено»',
    shortName: 'Комплекс «Всё включено»',
    summary:
      'Флагманский цикл для нового автомобиля: полная оклейка PPF, керамика поверх плёнки, стёкла, диски и полная консервация салона.',
    baseMin: 240_000,
    baseMax: 310_000,
    minDays: 5,
    maxDays: 6,
    warranty: 'Гарантия 5 лет',
    highlights: ['Экономия до 18% от прайса', 'Керамика для плёнки и дисков', 'Полная консервация интерьера'],
  },
];

export const EXTRA_OPTIONS: ExtraOption[] = [
  {
    id: 'anti-rain',
    name: 'Антидождь',
    note: 'Все стёкла, до 12 мес',
    minPrice: 6_000,
    maxPrice: 8_000,
    extraDays: 0.25,
  },
  {
    id: 'soundproofing',
    name: 'Шумоизоляция',
    note: 'Двери и колёсные арки',
    minPrice: 55_000,
    maxPrice: 72_000,
    extraDays: 1.5,
  },
  {
    id: 'windshield-ppf',
    name: 'Бронирование лобового',
    note: 'От сколов и пескоструя',
    minPrice: 22_000,
    maxPrice: 28_000,
    extraDays: 0.5,
  },
  {
    id: 'tinting',
    name: 'Тонировка',
    note: 'Атермальная керамическая плёнка',
    minPrice: 12_000,
    maxPrice: 16_000,
    extraDays: 0.25,
  },
  {
    id: 'wheel-detailing',
    name: 'Детейлинг дисков',
    note: 'Со снятием и керамикой суппортов',
    minPrice: 10_000,
    maxPrice: 14_000,
    extraDays: 0.5,
  },
];

export const WHY_US_ITEMS: BentoFeatureItem[] = [
  {
    id: 'clean-box',
    title: 'Пылезащитный бокс',
    description:
      'Закрытая зона с приточной HEPA-фильтрацией, обеспыленным полом и стабильной температурой. Ни одной соринки под плёнкой или свежим слоем керамики.',
    metric: '+22 °C · HEPA',
    icon: 'wind',
    spanClass: 'lg:col-span-5',
  },
  {
    id: 'suntek-llumar',
    title: 'Плёнка SunTek / Llumar',
    description:
      'Работаем только с оригинальным американским полиуретаном 190–210 мкм. Перед стартом показываем серийный номер рулона и сертификат поставки.',
    metric: '190–210 мкм',
    icon: 'shield',
    spanClass: 'lg:col-span-4',
  },
  {
    id: 'photo-report',
    title: 'Фотоотчёт каждого этапа',
    description:
      'Присылаем фото и короткие видео из бокса в Telegram или WhatsApp после каждого ключевого этапа.',
    metric: 'Ежедневно',
    icon: 'camera',
    spanClass: 'lg:col-span-3',
  },
  {
    id: 'parking',
    title: 'Охраняемый паркинг',
    description:
      'Закрытая территория на Бережковской набережной с круглосуточным видеонаблюдением, охраной и контролем доступа по пропускам.',
    metric: '24/7 охрана',
    icon: 'lock',
    spanClass: 'lg:col-span-4',
  },
  {
    id: 'paint-gauge',
    title: 'Замер толщины ЛКП',
    description:
      'Составляем карту кузова толщиномером до начала полировки, чтобы сохранить заводской запас лака.',
    metric: 'Точность 1 мкм',
    icon: 'gauge',
    spanClass: 'lg:col-span-3',
  },
  {
    id: 'warranty',
    title: 'Официальная гарантия 5 лет',
    description:
      'Фиксируем обязательства в договоре и сервисной книжке: защита от пожелтения, расслоения и отклеивания кромок плюс бесплатный контрольный осмотр через 14 дней.',
    metric: '5 лет по договору',
    icon: 'award',
    spanClass: 'lg:col-span-5',
  },
];

export const CONTACT_METHODS: { id: ContactMethod; label: string; hint: string }[] = [
  { id: 'telegram', label: 'Telegram', hint: 'Отправим смету в чат' },
  { id: 'whatsapp', label: 'WhatsApp', hint: 'Ответим за 5–10 минут' },
  { id: 'phone', label: 'Звонок', hint: 'Перезвонит мастер-приёмщик' },
];

export const WORK_FILTERS: { id: WorkFilterId; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'ppf', label: 'Плёнка' },
  { id: 'ceramic', label: 'Керамика' },
  { id: 'interior', label: 'Химчистка' },
];

export const WORKS: WorkProject[] = [
  {
    id: 'g63-matte-ppf',
    vehicle: 'Mercedes-AMG G 63',
    year: '2025',
    category: 'Плёнка',
    filter: 'ppf',
    serviceId: 'ppf',
    vehicleClassId: 'suv',
    duration: '5 дней',
    priceRub: 315_000,
    spec: 'Llumar Valor · Сатин 200 мкм',
    summary:
      'Перевели глянцевый графит в глубокий заводской сатин с защитой от пескоструя, сколов на трассе и зимних реагентов.',
    deliverables: [
      'Оклейка кузова матовой плёнкой с подворотом всех кромок',
      'Бронирование лобового стекла и оптики',
      'Гидрофобная керамика для матовых плёнок',
      'Защита глянцевых вставок в салоне',
    ],
    image: workPpfGwagon,
    imageAlt: 'Матовый графитовый Mercedes-AMG G 63 в студии детейлинга после оклейки полиуретаном',
  },
  {
    id: 'taycan-ceramic',
    vehicle: 'Porsche Taycan 4S',
    year: '2024',
    category: 'Керамика',
    filter: 'ceramic',
    serviceId: 'ceramic',
    vehicleClassId: 'sedan',
    duration: '3 дня',
    priceRub: 54_000,
    spec: 'Коррекция 96% · 9H × 2',
    summary:
      'Убрали голограммы после дилерской мойки, вернули зеркальную глубину чёрному лаку и закрыли керамикой с гидрофобным слоем.',
    deliverables: [
      'Трёхэтапная восстановительная полировка',
      'Два слоя керамики 9H + защитный топ-коут',
      'Детейлинг колёсных дисков и суппортов со снятием',
      'Покрытие антидождь на всю полусферу',
    ],
    image: workCeramicTaycan,
    imageAlt: 'Чёрный глянцевый Porsche Taycan с каплями воды на крыле после нанесения керамики',
  },
  {
    id: 'range-rover-interior',
    vehicle: 'Range Rover Autobiography',
    year: '2025',
    category: 'Химчистка',
    filter: 'interior',
    serviceId: 'interior',
    vehicleClassId: 'suv',
    duration: '2 дня',
    priceRub: 32_000,
    spec: 'Кожа Semi-Aniline · Озонация',
    summary:
      'Бережная очистка коньячной кожи, восстановление исходной матовой фактуры и консервация от окрашивания одеждой.',
    deliverables: [
      'Деликатная чистка кожи и перфорации',
      'Матовый защитный состав с UV-фильтром',
      'Уход за открытопористым шпоном и алюминием',
      'Озонация салона и системы кондиционирования',
    ],
    image: workInteriorRange,
    imageAlt: 'Салон Range Rover Autobiography с коньячной перфорированной кожей после химчистки',
  },
  {
    id: 'bmw-m5-ppf',
    vehicle: 'BMW M5 Competition',
    year: '2025',
    category: 'Плёнка',
    filter: 'ppf',
    serviceId: 'ppf',
    vehicleClassId: 'sedan',
    duration: '4 дня',
    priceRub: 225_000,
    spec: 'SunTek Ultra · Глянец 200 мкм',
    summary:
      'Полная невидимая оклейка чёрного металлика глянцевым полиуретаном с усилением глубины цвета и защитой оптики.',
    deliverables: [
      'Легкая корректирующая полировка перед оклейкой',
      'Полная оклейка SunTek Ultra по электронным лекалам',
      'Защита фар, стоек дверей и погрузочной зоны',
      'Контрольный осмотр и подклейка через 14 дней',
    ],
    image: workPpfM5,
    imageAlt: 'Чёрный глянцевый BMW M5 Competition в тёмной студии после оклейки полиуретановой плёнкой',
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Алексей Соколов',
    initials: 'АС',
    source: 'Яндекс Карты',
    rating: '5.0',
    vehicle: 'Porsche Cayenne GTS',
    service: 'Комплекс «Всё включено»',
    date: 'Ноябрь 2026',
    quote:
      'Пригнал машину сразу из автосалона на Бережковскую. Ни одного видимого шва на бампере и кромках, каждый вечер присылали фотоотчёт в Telegram. На выдаче дали договор и гарантию 5 лет, итоговая сумма совпала с расчётом на сайте.',
  },
  {
    id: 'rev-2',
    author: 'Мария Крылова',
    initials: 'МК',
    source: '2ГИС',
    rating: '5.0',
    vehicle: 'Mercedes-AMG GLE 53',
    service: 'Полировка + керамика',
    date: 'Октябрь 2026',
    quote:
      'После двух московских зим чёрный кузов заметно потускнел от моек и реагентов. За два с половиной дня вернули эффект нового автомобиля — вода буквально скатывается, а грязь после МКАД смывается без усилий.',
  },
  {
    id: 'rev-3',
    author: 'Дмитрий Волков',
    initials: 'ДВ',
    source: 'Яндекс Карты',
    rating: '5.0',
    vehicle: 'Li Auto L9',
    service: 'Оклейка полиуретаном',
    date: 'Сентябрь 2026',
    quote:
      'Заехал по рекомендации и остался полностью доволен. Стерильный бокс, закрытый охраняемый паркинг, перед работой замерили толщину ЛКП. Через две недели бесплатно пригласили на контрольную мойку и проверили все подвороты.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-warranty',
    question: 'Как работает официальная гарантия 5 лет на плёнку?',
    answer:
      'При выдаче автомобиля мы подписываем договор и гарантийный сертификат с указанием марки и серии плёнки (SunTek / Llumar). Гарантия покрывает пожелтение, расслоение, растрескивание материала и отклеивание кромок по нашей вине. Через 14 дней проводим бесплатный контрольный осмотр.',
  },
  {
    id: 'faq-wash',
    question: 'Когда можно мыть автомобиль после нанесения керамики или оклейки?',
    answer:
      'Первые 7–10 дней после нанесения керамики или оклейки полиуретаном мы не рекомендуем мыть машину с активной химией — составу и клеевому слою нужно полностью полимеризоваться. После этого можно пользоваться обычной двухфазной мойкой, избегая жёстких щёток и поднесения струи ближе 40 см к кромкам.',
  },
  {
    id: 'faq-timing',
    question: 'Сколько времени занимают основные работы?',
    answer:
      'Химчистка салона занимает 1–2 дня, многоэтапная полировка с двумя слоями керамики — 2–3 дня, полная оклейка кузова полиуретаном — 4–5 дней. Если автомобиль нужен быстрее, в калькуляторе можно выбрать экспресс-формат: мы подключаем вторую смену мастеров.',
  },
  {
    id: 'faq-payment',
    question: 'Какие способы оплаты доступны и нужна ли предоплата?',
    answer:
      'Принимаем оплату банковской картой, наличными, по СБП и по безналичному расчёту для юридических лиц. Осмотр и запись бесплатны; предоплата требуется только при заказе редкой цветной или матовой плёнки под конкретный автомобиль — все остальные работы оплачиваются после приёмки результата.',
  },
  {
    id: 'faq-prep',
    question: 'Нужно ли мыть автомобиль перед приездом в студию?',
    answer:
      'Нет, специальная подготовка не нужна. Мы в любом случае начинаем с собственной трёхфазной детейлинг-мойки, удаления битума и металлических вкраплений, после чего осматриваем лак под инспекционными лампами и согласуем финальную смету до старта работ.',
  },
];
