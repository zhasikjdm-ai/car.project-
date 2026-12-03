/**
 * Каталог и начальные демонстрационные отзывы. PostgreSQL загружает эти
 * записи при первом обращении к серверному API.
 */

export type Body = "Седан" | "Хэтчбек" | "Кроссовер" | "Универсал";
export type Fuel = "Бензин" | "Дизель" | "Гибрид";
export type Transmission = "АКПП" | "МКПП" | "Вариатор" | "Робот";
export type Drive = "Передний" | "Задний" | "Полный";
export type Severity = "Низкая" | "Средняя" | "Высокая";
export type ReviewStatus = "published" | "pending" | "hidden";
export type Role = "Пользователь" | "Модератор" | "Администратор";

export interface Variant {
  id: string;
  engine: string;
  volume: number;
  power: number;
  fuel: Fuel;
  transmission: Transmission;
  drive: Drive;
  consumption: number; // л/100 км, смешанный цикл
  acceleration: number; // 0-100 км/ч, с
  maxSpeed: number; // км/ч
}

export interface Trim {
  name: string;
  summary: string;
  features: string[];
  safety: string[];
  options: string[];
}

export interface Problem {
  id: string;
  title: string;
  symptoms: string;
  causes: string;
  mileage: string;
  cost: string;
  severity: Severity;
}

export interface Generation {
  slug: string;
  name: string;
  yearFrom: number;
  yearTo: number | null;
  body: Body;
  description: string;
  variants: Variant[];
  trims: Trim[];
  problems: Problem[];
}

export interface Model {
  slug: string;
  name: string;
  description: string;
  generations: Generation[];
}

export interface Brand {
  slug: string;
  name: string;
  country: string;
  hue: number;
  description: string;
  models: Model[];
}

export interface Ratings {
  reliability: number;
  comfort: number;
  dynamics: number;
  economy: number;
  service: number;
}

export interface Review {
  id: string;
  brand: string;
  model: string;
  generation: string;
  author: string;
  date: string; // ISO
  ownership: string;
  mileage: number;
  year: number;
  trim: string;
  yearlyCost: number; // ₸ в год
  ratings: Ratings;
  pros: string;
  cons: string;
  text: string;
  helpful: number;
  status: ReviewStatus;
}

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  registered: string;
  reviews: number;
}

export const ratingLabels: Record<keyof Ratings, string> = {
  reliability: "Надёжность",
  comfort: "Комфорт",
  dynamics: "Динамика",
  economy: "Экономичность",
  service: "Стоимость обслуживания",
};

const v = (
  id: string,
  volume: number,
  power: number,
  fuel: Fuel,
  transmission: Transmission,
  drive: Drive,
  consumption: number,
  acceleration: number,
  maxSpeed: number,
): Variant => ({
  id,
  engine: `${volume.toFixed(1)} л, ${power} л.с.`,
  volume,
  power,
  fuel,
  transmission,
  drive,
  consumption,
  acceleration,
  maxSpeed,
});

export const brands: Brand[] = [
  {
    slug: "toyota",
    name: "Toyota",
    country: "Япония",
    hue: 8,
    description:
      "Японский производитель, известный репутацией надёжных и малозатратных в обслуживании автомобилей.",
    models: [
      {
        slug: "camry",
        name: "Camry",
        description: "Среднеразмерный седан бизнес-класса, один из самых популярных в своём сегменте.",
        generations: [
          {
            slug: "xv70",
            name: "XV70",
            yearFrom: 2017,
            yearTo: null,
            body: "Седан",
            description:
              "Восьмое поколение на платформе TNGA. Заметно улучшены управляемость и шумоизоляция по сравнению с предшественником.",
            variants: [
              v("camry-xv70-20", 2.0, 150, "Бензин", "АКПП", "Передний", 7.0, 10.2, 200),
              v("camry-xv70-25", 2.5, 181, "Бензин", "АКПП", "Передний", 7.6, 9.1, 210),
            ],
            trims: [
              {
                name: "Comfort",
                summary: "Базовое оснащение с упором на безопасность.",
                features: ["Климат-контроль", "Мультимедиа с экраном", "Камера заднего вида"],
                safety: ["6 подушек безопасности", "ESP", "Система контроля слепых зон (опция)"],
                options: ["Кожаный салон", "Люк"],
              },
              {
                name: "Prestige",
                summary: "Расширенный комфорт и помощь водителю.",
                features: ["Кожаный салон", "Вентиляция сидений", "Беспроводная зарядка"],
                safety: ["Адаптивный круиз-контроль", "Контроль полосы движения", "Круговой обзор"],
                options: ["Проекционный дисплей", "Аудиосистема премиум"],
              },
            ],
            problems: [
              {
                id: "camry-xv70-p1",
                title: "Износ стоек стабилизатора",
                symptoms: "Стук в подвеске на неровностях.",
                causes: "Естественный износ шарниров, дорожные условия.",
                mileage: "от 40 000 км",
                cost: "ок. 15 000 ₸ за пару",
                severity: "Низкая",
              },
              {
                id: "camry-xv70-p2",
                title: "Загрязнение топливной аппаратуры",
                symptoms: "Нестабильный холостой ход, рост расхода.",
                causes: "Некачественное топливо.",
                mileage: "от 80 000 км",
                cost: "ок. 40 000 ₸ за чистку",
                severity: "Средняя",
              },
            ],
          },
        ],
      },
      {
        slug: "corolla",
        name: "Corolla",
        description: "Компактный автомобиль для города и семьи, известный лёгким обслуживанием.",
        generations: [
          {
            slug: "e210",
            name: "E210",
            yearFrom: 2018,
            yearTo: null,
            body: "Седан",
            description: "Двенадцатое поколение, более динамичный дизайн и современные системы помощи водителю.",
            variants: [
              v("corolla-e210-16", 1.6, 122, "Бензин", "Вариатор", "Передний", 6.5, 11.0, 185),
              v("corolla-e210-20", 2.0, 150, "Бензин", "Вариатор", "Передний", 6.6, 9.8, 200),
            ],
            trims: [
              {
                name: "Standard",
                summary: "Необходимый минимум для ежедневной эксплуатации.",
                features: ["Кондиционер", "Аудиосистема с Bluetooth", "Электропакет"],
                safety: ["Подушки безопасности", "ABS", "ESP"],
                options: ["Легкосплавные диски"],
              },
              {
                name: "Luxe",
                summary: "Улучшенный комфорт и мультимедиа.",
                features: ["Климат-контроль", "Подогрев сидений", "Экран 8 дюймов"],
                safety: ["Toyota Safety Sense", "Камера заднего вида"],
                options: ["Кожаный салон"],
              },
            ],
            problems: [
              {
                id: "corolla-e210-p1",
                title: "Шум и вибрации вариатора",
                symptoms: "Гул и подёргивания при разгоне.",
                causes: "Нерегулярная замена масла в вариаторе.",
                mileage: "от 90 000 км",
                cost: "от 25 000 ₸ за замену масла",
                severity: "Средняя",
              },
              {
                id: "corolla-e210-p2",
                title: "Износ тормозных колодок",
                symptoms: "Скрип при торможении.",
                causes: "Стиль езды, городской цикл.",
                mileage: "от 30 000 км",
                cost: "ок. 12 000 ₸",
                severity: "Низкая",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "kia",
    name: "Kia",
    country: "Южная Корея",
    hue: 215,
    description: "Корейский бренд с широкой линейкой доступных моделей и длительной гарантией.",
    models: [
      {
        slug: "rio",
        name: "Rio",
        description: "Популярный компактный седан и хэтчбек для города.",
        generations: [
          {
            slug: "fb",
            name: "FB (рестайлинг)",
            yearFrom: 2017,
            yearTo: 2020,
            body: "Седан",
            description: "Четвёртое поколение после рестайлинга: улучшенная отделка и расширенная оснастка.",
            variants: [
              v("rio-fb-14", 1.4, 100, "Бензин", "МКПП", "Передний", 6.0, 11.5, 180),
              v("rio-fb-16", 1.6, 123, "Бензин", "АКПП", "Передний", 6.6, 10.3, 190),
            ],
            trims: [
              {
                name: "Classic",
                summary: "Простая комплектация для базового использования.",
                features: ["Кондиционер", "Аудиоподготовка", "Центральный замок"],
                safety: ["2 подушки безопасности", "ABS"],
                options: ["Подогрев сидений"],
              },
              {
                name: "Prestige",
                summary: "Расширенное оснащение для комфорта.",
                features: ["Климат-контроль", "Камера заднего вида", "Мультимедиа 7 дюймов"],
                safety: ["6 подушек безопасности", "ESP"],
                options: ["Кожаная отделка руля"],
              },
            ],
            problems: [
              {
                id: "rio-fb-p1",
                title: "Люфт рулевой рейки",
                symptoms: "Стук в руле на неровностях.",
                causes: "Износ втулок рулевой рейки.",
                mileage: "от 70 000 км",
                cost: "ок. 35 000 ₸",
                severity: "Средняя",
              },
              {
                id: "rio-fb-p2",
                title: "Износ сальников двигателя",
                symptoms: "Масляные пятна на двигателе.",
                causes: "Возраст, пробег.",
                mileage: "от 120 000 км",
                cost: "ок. 20 000 ₸",
                severity: "Низкая",
              },
            ],
          },
        ],
      },
      {
        slug: "sportage",
        name: "Sportage",
        description: "Семейный кроссовер, один из самых узнаваемых в классе.",
        generations: [
          {
            slug: "nq5",
            name: "NQ5",
            yearFrom: 2021,
            yearTo: null,
            body: "Кроссовер",
            description: "Пятое поколение с заметно более смелым дизайном и просторным салоном.",
            variants: [
              v("sportage-nq5-20", 2.0, 150, "Бензин", "АКПП", "Передний", 8.0, 10.5, 190),
              v("sportage-nq5-25", 2.5, 190, "Бензин", "АКПП", "Полный", 9.2, 8.8, 205),
            ],
            trims: [
              {
                name: "Comfort",
                summary: "Базовое оснащение для семейной эксплуатации.",
                features: ["Климат-контроль", "Экран 8 дюймов", "Электропривод багажника"],
                safety: ["6 подушек безопасности", "Контроль слепых зон"],
                options: ["Панорамная крыша"],
              },
              {
                name: "Prestige",
                summary: "Расширенный комфорт и современные ассистенты.",
                features: ["Кожаный салон", "Цифровая панель приборов", "Беспроводная зарядка"],
                safety: ["Адаптивный круиз-контроль", "Круговой обзор"],
                options: ["Аудиосистема премиум"],
              },
            ],
            problems: [
              {
                id: "sportage-nq5-p1",
                title: "Скрипы салона",
                symptoms: "Посторонние звуки в пластике при езде.",
                causes: "Сборка, перепады температур.",
                mileage: "от 20 000 км",
                cost: "по гарантии",
                severity: "Низкая",
              },
              {
                id: "sportage-nq5-p2",
                title: "Некорректная работа мультимедиа",
                symptoms: "Зависания и перезагрузки системы.",
                causes: "Программное обеспечение.",
                mileage: "любой",
                cost: "обновление ПО",
                severity: "Низкая",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "volkswagen",
    name: "Volkswagen",
    country: "Германия",
    hue: 220,
    description: "Крупнейший европейский автопроизводитель с акцентом на качество сборки и управляемость.",
    models: [
      {
        slug: "polo",
        name: "Polo",
        description: "Компактный седан, ориентированный на практичность и доступность.",
        generations: [
          {
            slug: "mk6-sedan",
            name: "Mk6 седан",
            yearFrom: 2020,
            yearTo: null,
            body: "Седан",
            description: "Современная версия популярной модели с обновлённым интерьером и ассистентами.",
            variants: [
              v("polo-mk6-16", 1.6, 110, "Бензин", "АКПП", "Передний", 6.7, 10.5, 188),
              v("polo-mk6-14t", 1.4, 125, "Бензин", "Робот", "Передний", 6.0, 9.6, 200),
            ],
            trims: [
              {
                name: "Origin",
                summary: "Базовая версия для простых задач.",
                features: ["Кондиционер", "Радио с USB", "Электростеклоподъёмники"],
                safety: ["ESP", "6 подушек безопасности"],
                options: ["Камера заднего вида"],
              },
              {
                name: "Status",
                summary: "Больше комфорта и мультимедиа.",
                features: ["Климат-контроль", "Подогрев сидений", "Экран 8 дюймов"],
                safety: ["Парктроники", "Контроль давления в шинах"],
                options: ["Легкосплавные диски"],
              },
            ],
            problems: [
              {
                id: "polo-mk6-p1",
                title: "Шумы при работе робота",
                symptoms: "Рывки на малых скоростях.",
                causes: "Особенности работы коробки.",
                mileage: "от 60 000 км",
                cost: "диагностика и адаптация",
                severity: "Средняя",
              },
              {
                id: "polo-mk6-p2",
                title: "Износ резины стеклоочистителей",
                symptoms: "Полосы на стекле.",
                causes: "Естественный износ.",
                mileage: "ежегодно",
                cost: "ок. 5 000 ₸",
                severity: "Низкая",
              },
            ],
          },
        ],
      },
      {
        slug: "tiguan",
        name: "Tiguan",
        description: "Компактный кроссовер с упором на качество и комфорт.",
        generations: [
          {
            slug: "ii",
            name: "II",
            yearFrom: 2016,
            yearTo: 2023,
            body: "Кроссовер",
            description: "Второе поколение на платформе MQB, увеличенный салон и багажник.",
            variants: [
              v("tiguan-ii-14t", 1.4, 150, "Бензин", "Робот", "Передний", 7.3, 9.2, 200),
              v("tiguan-ii-20t", 2.0, 180, "Бензин", "Робот", "Полный", 8.2, 7.8, 217),
            ],
            trims: [
              {
                name: "Trendline",
                summary: "Базовая версия кроссовера.",
                features: ["Кондиционер", "Система Bluetooth", "Мультируль"],
                safety: ["ESP", "6 подушек безопасности"],
                options: ["Подогрев сидений"],
              },
              {
                name: "Highline",
                summary: "Максимум комфорта и оснащения.",
                features: ["Кожаный салон", "Панорамная крыша", "Цифровая панель"],
                safety: ["Адаптивный круиз-контроль", "Круговой обзор"],
                options: ["Аудиосистема премиум"],
              },
            ],
            problems: [
              {
                id: "tiguan-ii-p1",
                title: "Течь масла через сальники",
                symptoms: "Следы масла на моторе.",
                causes: "Старение сальников.",
                mileage: "от 100 000 км",
                cost: "ок. 30 000 ₸",
                severity: "Средняя",
              },
              {
                id: "tiguan-ii-p2",
                title: "Износ сцеплений робота",
                symptoms: "Подёргивания при трогании.",
                causes: "Нагрузка в городском цикле.",
                mileage: "от 100 000 км",
                cost: "от 200 000 ₸",
                severity: "Высокая",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "bmw",
    name: "BMW",
    country: "Германия",
    hue: 205,
    description: "Премиальный производитель, делающий ставку на динамику и управляемость.",
    models: [
      {
        slug: "3-series",
        name: "3 Series",
        description: "Спортивный седан бизнес-класса, эталон управляемости в сегменте.",
        generations: [
          {
            slug: "g20",
            name: "G20",
            yearFrom: 2018,
            yearTo: null,
            body: "Седан",
            description: "Седьмое поколение с современными ассистентами и цифровой приборной панелью.",
            variants: [
              v("bmw3-g20-20", 2.0, 184, "Бензин", "АКПП", "Задний", 6.7, 7.1, 235),
              v("bmw3-g20-30", 3.0, 374, "Бензин", "АКПП", "Полный", 8.5, 4.2, 250),
            ],
            trims: [
              {
                name: "Base",
                summary: "Базовая версия.",
                features: ["Климат-контроль", "Цифровая панель", "Навигация"],
                safety: ["Подушки безопасности", "ESP"],
                options: ["Спортивные сиденья"],
              },
              {
                name: "M Sport",
                summary: "Спортивный пакет с агрессивным дизайном.",
                features: ["Спортивный руль", "Обвес M", "Спортивная подвеска"],
                safety: ["Контроль полосы", "Парковочный ассистент"],
                options: ["Лазерные фары"],
              },
            ],
            problems: [
              {
                id: "bmw3-g20-p1",
                title: "Течь охлаждающей жидкости",
                symptoms: "Падение уровня антифриза.",
                causes: "Износ патрубков и помпы.",
                mileage: "от 90 000 км",
                cost: "от 60 000 ₸",
                severity: "Средняя",
              },
              {
                id: "bmw3-g20-p2",
                title: "Стоимость расходников",
                symptoms: "Высокие затраты на ТО.",
                causes: "Премиальный класс.",
                mileage: "любой",
                cost: "выше среднего",
                severity: "Низкая",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "lada",
    name: "Lada",
    country: "Россия",
    hue: 30,
    description: "Отечественный производитель доступных автомобилей с простым и недорогим обслуживанием.",
    models: [
      {
        slug: "vesta",
        name: "Vesta",
        description: "Популярный седан и универсал, получивший широкую известность в регионе.",
        generations: [
          {
            slug: "sedan",
            name: "Седан",
            yearFrom: 2015,
            yearTo: null,
            body: "Седан",
            description: "Современная модель отечественного бренда с узнаваемым дизайном.",
            variants: [
              v("vesta-sedan-16", 1.6, 106, "Бензин", "МКПП", "Передний", 7.0, 11.4, 180),
              v("vesta-sedan-18", 1.8, 122, "Бензин", "Робот", "Передний", 7.6, 10.8, 185),
            ],
            trims: [
              {
                name: "Classic",
                summary: "Базовая комплектация.",
                features: ["Кондиционер", "Центральный замок", "Электростеклоподъёмники"],
                safety: ["2 подушки безопасности", "ABS"],
                options: ["Подогрев сидений"],
              },
              {
                name: "Luxe",
                summary: "Расширенное оснащение.",
                features: ["Климат-контроль", "Камера заднего вида", "Мультимедиа"],
                safety: ["ESP", "Парктроник"],
                options: ["Легкосплавные диски"],
              },
            ],
            problems: [
              {
                id: "vesta-sedan-p1",
                title: "Шумы подвески",
                symptoms: "Стук и скрипы на неровностях.",
                causes: "Износ сайлентблоков.",
                mileage: "от 50 000 км",
                cost: "ок. 20 000 ₸",
                severity: "Низкая",
              },
              {
                id: "vesta-sedan-p2",
                title: "Нестабильная работа робота",
                symptoms: "Рывки при переключении.",
                causes: "Особенности калибровки.",
                mileage: "от 40 000 км",
                cost: "диагностика и настройка",
                severity: "Средняя",
              },
            ],
          },
        ],
      },
    ],
  },
];

const r = (
  reliability: number,
  comfort: number,
  dynamics: number,
  economy: number,
  service: number,
): Ratings => ({ reliability, comfort, dynamics, economy, service });

export const reviews: Review[] = [
  {
    id: "r1",
    brand: "toyota",
    model: "camry",
    generation: "xv70",
    author: "Ерлан",
    date: "2026-09-12",
    ownership: "2 года",
    mileage: 54000,
    year: 2020,
    trim: "Prestige",
    yearlyCost: 180000,
    ratings: r(5, 5, 4, 4, 4),
    pros: "Тихий салон, надёжный двигатель, ровная подвеска.",
    cons: "Небольшой клиренс, мягковатый руль.",
    text: "Взял автомобиль с пробегом 20 000 км. За два года менял только расходники. Для города и трассы подходит отлично, расход около 8 литров.",
    helpful: 14,
    status: "published",
  },
  {
    id: "r2",
    brand: "toyota",
    model: "camry",
    generation: "xv70",
    author: "Алия",
    date: "2026-08-03",
    ownership: "1 год 6 мес.",
    mileage: 28000,
    year: 2021,
    trim: "Comfort",
    yearlyCost: 120000,
    ratings: r(5, 4, 3, 4, 5),
    pros: "Недорогое ТО, удобные сиденья.",
    cons: "Динамика скромная на версии 2.0.",
    text: "Машина для спокойной езды. Обгоны требуют планирования, но комфорт и экономия по обслуживанию искупают этот недостаток.",
    helpful: 6,
    status: "published",
  },
  {
    id: "r3",
    brand: "toyota",
    model: "corolla",
    generation: "e210",
    author: "Данияр",
    date: "2026-07-21",
    ownership: "3 года",
    mileage: 71000,
    year: 2019,
    trim: "Luxe",
    yearlyCost: 95000,
    ratings: r(5, 4, 3, 5, 5),
    pros: "Экономичная, простая в обслуживании.",
    cons: "Шумоизоляция могла быть лучше.",
    text: "Использую как основной городской автомобиль. Расход около 7 литров, за три года никаких серьёзных проблем.",
    helpful: 9,
    status: "published",
  },
  {
    id: "r4",
    brand: "kia",
    model: "rio",
    generation: "fb",
    author: "Мадина",
    date: "2026-06-18",
    ownership: "4 года",
    mileage: 96000,
    year: 2018,
    trim: "Prestige",
    yearlyCost: 110000,
    ratings: r(4, 3, 3, 4, 4),
    pros: "Недорогие запчасти, просторный салон.",
    cons: "Шумный на трассе, жёсткая подвеска.",
    text: "Для города подходит отлично. На трассе слышен гул, но за свои деньги автомобиль оправдал ожидания.",
    helpful: 4,
    status: "published",
  },
  {
    id: "r5",
    brand: "kia",
    model: "sportage",
    generation: "nq5",
    author: "Тимур",
    date: "2026-09-30",
    ownership: "1 год",
    mileage: 17000,
    year: 2023,
    trim: "Prestige",
    yearlyCost: 140000,
    ratings: r(4, 5, 4, 3, 3),
    pros: "Просторный салон, современные экраны, хорошая шумоизоляция.",
    cons: "Расход выше заявленного, мелкие скрипы пластика.",
    text: "Для семьи автомобиль подошёл идеально. Ассистенты помогают на трассе, а мультимедиа работает быстро.",
    helpful: 11,
    status: "published",
  },
  {
    id: "r6",
    brand: "volkswagen",
    model: "polo",
    generation: "mk6-sedan",
    author: "Саят",
    date: "2026-05-09",
    ownership: "2 года",
    mileage: 38000,
    year: 2021,
    trim: "Status",
    yearlyCost: 130000,
    ratings: r(4, 4, 4, 4, 3),
    pros: "Управляемость, качество сборки.",
    cons: "Дороговатое обслуживание у дилера.",
    text: "Приятный в управлении автомобиль. Тихий салон и аккуратная отделка. Расходники заметно дороже, чем у корейских конкурентов.",
    helpful: 5,
    status: "published",
  },
  {
    id: "r7",
    brand: "volkswagen",
    model: "tiguan",
    generation: "ii",
    author: "Нурлан",
    date: "2026-04-14",
    ownership: "5 лет",
    mileage: 118000,
    year: 2018,
    trim: "Highline",
    yearlyCost: 260000,
    ratings: r(3, 5, 5, 3, 2),
    pros: "Динамика, комфорт, багажник.",
    cons: "Дорогое обслуживание коробки.",
    text: "Отличный автомобиль на дальних дистанциях. После 100 000 км потребовалось дорогое обслуживание коробки, к этому нужно быть готовым.",
    helpful: 17,
    status: "published",
  },
  {
    id: "r8",
    brand: "bmw",
    model: "3-series",
    generation: "g20",
    author: "Арман",
    date: "2026-03-02",
    ownership: "2 года",
    mileage: 34000,
    year: 2021,
    trim: "M Sport",
    yearlyCost: 420000,
    ratings: r(4, 4, 5, 3, 1),
    pros: "Управляемость, динамика, интерьер.",
    cons: "Очень дорогие запчасти и ТО.",
    text: "Это настоящий драйверский автомобиль. Каждое обслуживание — серьёзные деньги, но удовольствие от езды того стоит.",
    helpful: 8,
    status: "published",
  },
  {
    id: "r9",
    brand: "lada",
    model: "vesta",
    generation: "sedan",
    author: "Бахыт",
    date: "2026-02-11",
    ownership: "3 года",
    mileage: 82000,
    year: 2019,
    trim: "Luxe",
    yearlyCost: 80000,
    ratings: r(3, 3, 3, 3, 5),
    pros: "Дешёвое ТО, доступные запчасти.",
    cons: "Шумоизоляция слабая, мелкие недоработки.",
    text: "За свои деньги отличный вариант. Расходники очень дешёвые, в целом ничего серьёзного не ломалось.",
    helpful: 3,
    status: "published",
  },
  {
    id: "r10",
    brand: "toyota",
    model: "camry",
    generation: "xv70",
    author: "Гость1990",
    date: "2026-10-28",
    ownership: "6 мес.",
    mileage: 9000,
    year: 2024,
    trim: "Comfort",
    yearlyCost: 60000,
    ratings: r(4, 4, 4, 4, 4),
    pros: "Новая машина, всё работает.",
    cons: "Пока не нашёл.",
    text: "Купил недавно, впечатления положительные. Отзыв ждёт проверки модератором.",
    helpful: 0,
    status: "pending",
  },
  {
    id: "r11",
    brand: "kia",
    model: "rio",
    generation: "fb",
    author: "Аноним77",
    date: "2026-10-30",
    ownership: "1 год",
    mileage: 15000,
    year: 2019,
    trim: "Classic",
    yearlyCost: 70000,
    ratings: r(2, 2, 2, 2, 2),
    pros: "Нет.",
    cons: "Всё плохо.",
    text: "Текст с нарушением правил общения, скрыт модератором (демо).",
    helpful: 0,
    status: "hidden",
  },
];

export const users: UserRow[] = [
  { id: "u1", name: "Ерлан", email: "erlan@example.com", role: "Пользователь", registered: "2025-11-02", reviews: 1 },
  { id: "u2", name: "Алия", email: "aliya@example.com", role: "Пользователь", registered: "2025-12-14", reviews: 1 },
  { id: "u3", name: "Данияр", email: "daniyar@example.com", role: "Пользователь", registered: "2025-10-01", reviews: 1 },
  { id: "u4", name: "Мадина", email: "madina@example.com", role: "Модератор", registered: "2025-09-20", reviews: 1 },
  { id: "u5", name: "Админ", email: "admin@example.com", role: "Администратор", registered: "2025-08-01", reviews: 0 },
];

export interface Report {
  id: string;
  reviewId: string;
  reason: string;
  from: string;
}

export const reports: Report[] = [
  { id: "p1", reviewId: "r11", reason: "Нецензурная лексика и оскорбления", from: "Алия" },
  { id: "p2", reviewId: "r10", reason: "Подозрение на рекламу", from: "Ерлан" },
];

// ---------- Вспомогательные функции ----------

export interface CarEntry {
  brand: Brand;
  model: Model;
  gen: Generation;
}

export function allCars(): CarEntry[] {
  return brands.flatMap((brand) =>
    brand.models.flatMap((model) => model.generations.map((gen) => ({ brand, model, gen }))),
  );
}

export const genHref = (b: string, m: string, g: string) => `/cars/${b}/${m}/${g}`;

export function getBrand(slug: string) {
  return brands.find((b) => b.slug === slug);
}

export function getModel(brand: string, model: string) {
  const b = getBrand(brand);
  const m = b?.models.find((x) => x.slug === model);
  return b && m ? { brand: b, model: m } : undefined;
}

export function getCar(brand: string, model: string, generation: string): CarEntry | undefined {
  const bm = getModel(brand, model);
  const gen = bm?.model.generations.find((g) => g.slug === generation);
  return bm && gen ? { brand: bm.brand, model: bm.model, gen } : undefined;
}

export function reviewsFor(brand: string, model: string, generation: string, includeAll = false) {
  return reviews
    .filter(
      (x) =>
        x.brand === brand &&
        x.model === model &&
        x.generation === generation &&
        (includeAll || x.status === "published"),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const avg = (nums: number[]) => (nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : 0);

export const reviewOverall = (rv: Review) => avg(Object.values(rv.ratings));

export interface RatingSummary {
  count: number;
  overall: number;
  categories: Ratings;
}

/** Средние оценки считаются только по опубликованным отзывам. */
export function ratingFor(brand: string, model: string, generation: string): RatingSummary | null {
  const list = reviewsFor(brand, model, generation);
  if (!list.length) return null;
  const categories = {} as Ratings;
  (Object.keys(ratingLabels) as (keyof Ratings)[]).forEach((key) => {
    categories[key] = avg(list.map((x) => x.ratings[key]));
  });
  return { count: list.length, overall: avg(Object.values(categories)), categories };
}

export function carTitle(c: CarEntry) {
  return `${c.brand.name} ${c.model.name} ${c.gen.name}`;
}

export function yearsLabel(g: Generation) {
  return `${g.yearFrom}–${g.yearTo ?? "н.в."}`;
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря",
  ];
  return `${d} ${months[m - 1]} ${y}`;
}

export const formatMoney = (n: number) => `${n.toLocaleString("ru-RU")} ₸`;

export const bestVariant = (g: Generation) =>
  g.variants.reduce((best, x) => (x.power > best.power ? x : best), g.variants[0]);
