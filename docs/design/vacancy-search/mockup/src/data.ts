export type Option = { value: string; label: string; count: number };

export const SCOPES = [
  { value: 'all', label: 'Везде' },
  { value: 'title', label: 'В названии' },
  { value: 'skills', label: 'В навыках' },
];

export const SORTS = [
  { value: 'relevance', label: 'По релевантности' },
  { value: 'date', label: 'Сначала новые' },
  { value: 'salary_desc', label: 'Зарплата по убыванию' },
  { value: 'salary_asc', label: 'Зарплата по возрастанию' },
];

export const OCCUPATIONS = [
  {
    value: 'engineering',
    label: 'Разработка (2 140)',
    children: [
      { value: 'frontend', label: 'Frontend (512)' },
      { value: 'backend', label: 'Backend (780)' },
      { value: 'fullstack', label: 'Fullstack (301)' },
      { value: 'mobile', label: 'Mobile (164)' },
      { value: 'devops', label: 'DevOps / SRE (236)' },
      { value: 'qa', label: 'QA (147)' },
    ],
  },
  {
    value: 'data',
    label: 'Данные и ML (604)',
    children: [
      { value: 'data_engineer', label: 'Data Engineer (221)' },
      { value: 'data_analyst', label: 'Аналитик данных (198)' },
      { value: 'ml_engineer', label: 'ML Engineer (185)' },
    ],
  },
  {
    value: 'product',
    label: 'Продукт и дизайн (388)',
    children: [
      { value: 'product_manager', label: 'Product Manager (203)' },
      { value: 'designer', label: 'Дизайнер (185)' },
    ],
  },
];

export const SKILLS: Option[] = [
  { value: 'react', label: 'React', count: 486 },
  { value: 'typescript', label: 'TypeScript', count: 702 },
  { value: 'node', label: 'Node.js', count: 344 },
  { value: 'python', label: 'Python', count: 811 },
  { value: 'go', label: 'Go', count: 263 },
  { value: 'kafka', label: 'Kafka', count: 158 },
  { value: 'postgres', label: 'PostgreSQL', count: 529 },
  { value: 'kubernetes', label: 'Kubernetes', count: 301 },
  { value: 'aws', label: 'AWS', count: 455 },
  { value: 'graphql', label: 'GraphQL', count: 121 },
];

export const GRADES: Option[] = [
  { value: 'intern', label: 'Стажёр', count: 38 },
  { value: 'junior', label: 'Junior', count: 141 },
  { value: 'middle', label: 'Middle', count: 466 },
  { value: 'senior', label: 'Senior', count: 612 },
  { value: 'lead', label: 'Lead', count: 129 },
  { value: 'principal', label: 'Principal', count: 22 },
  { value: 'head', label: 'Head', count: 17 },
  { value: 'unknown', label: 'Не указан', count: 203 },
];

export const WORKPLACES: Option[] = [
  { value: 'remote', label: 'Удалённо', count: 734 },
  { value: 'hybrid', label: 'Гибрид', count: 295 },
  { value: 'onsite', label: 'В офисе', count: 211 },
];

export const PLACES = [
  {
    group: 'Страны',
    items: [
      { value: 'country:DE', label: 'Германия · 214' },
      { value: 'country:NL', label: 'Нидерланды · 96' },
      { value: 'country:RS', label: 'Сербия · 41' },
      { value: 'country:AR', label: 'Аргентина · 33' },
    ],
  },
  {
    group: 'Города',
    items: [
      { value: 'city:berlin', label: 'Берлин, Германия · 132' },
      { value: 'city:amsterdam', label: 'Амстердам, Нидерланды · 71' },
      { value: 'city:belgrade', label: 'Белград, Сербия · 29' },
      { value: 'city:buenos_aires', label: 'Буэнос-Айрес, Аргентина · 27' },
    ],
  },
];

export const SALARY_PRESETS = [
  { value: '2000', label: 'от 2 000 $', count: 702 },
  { value: '4000', label: 'от 4 000 $', count: 488 },
  { value: '6000', label: 'от 6 000 $', count: 251 },
  { value: '8000', label: 'от 8 000 $', count: 97 },
];

export const EXPERIENCE: Option[] = [
  { value: 'any', label: 'Не важно', count: 1240 },
  { value: '0', label: 'Нет опыта', count: 64 },
  { value: '1', label: '1 год', count: 188 },
  { value: '3', label: '3 года', count: 655 },
  { value: '5', label: '5 лет и больше', count: 1102 },
];

export const WORK_HOURS: Option[] = [
  { value: 'full_time', label: 'Полная', count: 1121 },
  { value: 'part_time', label: 'Частичная', count: 74 },
];

export const CONTRACTS: Option[] = [
  { value: 'employee', label: 'Штат', count: 980 },
  { value: 'contractor', label: 'Контракт, B2B', count: 233 },
  { value: 'freelance', label: 'Фриланс, проект', count: 41 },
  { value: 'temporary', label: 'Срочный найм', count: 19 },
];

export const LANGUAGES = [
  { value: 'en', label: 'Английский' },
  { value: 'de', label: 'Немецкий' },
  { value: 'es', label: 'Испанский' },
];

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const COMPANIES: Option[] = [
  { value: 'stripe', label: 'Stripe', count: 24 },
  { value: 'airbnb', label: 'Airbnb', count: 18 },
  { value: 'n26', label: 'N26', count: 12 },
  { value: 'miro', label: 'Miro', count: 9 },
];

export const POSTED: Option[] = [
  { value: 'all', label: 'За всё время', count: 1240 },
  { value: '30', label: 'За месяц', count: 990 },
  { value: '7', label: 'За неделю', count: 356 },
  { value: '3', label: 'За 3 дня', count: 148 },
  { value: '1', label: 'За сутки', count: 41 },
];

export const EXTRAS: Option[] = [
  { value: 'relocation', label: 'Помогают с переездом', count: 162 },
  { value: 'visa', label: 'Спонсируют визу', count: 88 },
  { value: 'equity', label: 'Есть опционы или доля', count: 214 },
  { value: 'no_agency', label: 'Без кадровых агентств', count: 1105 },
];

export type Vacancy = {
  id: string;
  title: string;
  company: string;
  salary?: string;
  salaryUsd?: string;
  salaryNote?: string;
  places: string;
  workplace: string;
  anywhere?: boolean;
  grades: string[];
  terms: string[];
  summary: string;
  skills: string[];
  matchedSkills: string[];
  posted: string;
  postedExact: string;
  source: string;
  flags: string[];
  agency?: boolean;
};

export const VACANCIES: Vacancy[] = [
  {
    id: '1',
    title: 'Senior Frontend Engineer (React)',
    company: 'Stripe',
    salary: '7 500 – 9 500 $ в месяц',
    salaryNote: 'до вычета налогов',
    places: 'Берлин, Германия · Амстердам, Нидерланды',
    workplace: 'Гибрид',
    grades: ['Senior'],
    terms: ['Полная', 'Штат'],
    summary:
      'Разработка дашборда для платёжных команд: новые экраны, дизайн-система, производительность больших таблиц.',
    skills: ['React', 'TypeScript', 'GraphQL', 'Jest', 'Webpack'],
    matchedSkills: ['React', 'TypeScript'],
    posted: 'сегодня',
    postedExact: '10 декабря 2026, 09:14',
    source: 'Greenhouse',
    flags: ['Релокация', 'Опционы'],
  },
  {
    id: '2',
    title: 'Frontend Developer',
    company: 'N26',
    salary: '70 000 – 85 000 € в год',
    salaryUsd: '≈ 6 300 – 7 700 $ в месяц',
    salaryNote: 'до вычета налогов',
    places: 'Можно работать из любой страны',
    workplace: 'Удалённо',
    anywhere: true,
    grades: ['Middle', 'Senior'],
    terms: ['Полная', 'Контракт, B2B'],
    summary:
      'Мобильный веб-банк: формы онбординга, A/B-тесты, доступность. Команда из 6 человек, релизы каждую неделю.',
    skills: ['React', 'TypeScript', 'Next.js', 'Cypress'],
    matchedSkills: ['React', 'TypeScript'],
    posted: '2 дня назад',
    postedExact: '8 декабря 2026, 16:40',
    source: 'Ashby',
    flags: [],
  },
  {
    id: '3',
    title: 'Fullstack Engineer, Growth',
    company: 'Airbnb',
    salary: 'от 160 000 $ в год',
    salaryUsd: '≈ от 13 300 $ в месяц',
    places: 'Сан-Франциско, США',
    workplace: 'В офисе',
    grades: ['Senior', 'Lead'],
    terms: ['Полная', 'Штат'],
    summary:
      'Эксперименты в воронке бронирования: от фичи на React до сервиса на Node.js и аналитики результатов.',
    skills: ['React', 'Node.js', 'TypeScript', 'Kafka', 'PostgreSQL'],
    matchedSkills: ['React', 'TypeScript'],
    posted: '3 дня назад',
    postedExact: '7 декабря 2026, 11:02',
    source: 'Greenhouse',
    flags: ['Спонсируют визу'],
  },
  {
    id: '4',
    title: 'React Native Developer',
    company: 'Miro',
    places: 'Амстердам, Нидерланды',
    workplace: 'Гибрид',
    grades: ['Middle'],
    terms: ['Полная', 'Штат'],
    summary:
      'Мобильное приложение для совместной работы с досками: офлайн-режим, синхронизация, жесты.',
    skills: ['React Native', 'TypeScript', 'Redux'],
    matchedSkills: ['TypeScript'],
    posted: '6 дней назад',
    postedExact: '4 декабря 2026, 10:30',
    source: 'Greenhouse',
    flags: ['Релокация'],
  },
  {
    id: '5',
    title: 'Frontend Engineer (React, TypeScript) для клиента из финтеха',
    company: 'TalentHub',
    salary: '4 000 – 5 500 $ в месяц',
    salaryNote: 'на руки',
    places: 'Белград, Сербия',
    workplace: 'Удалённо',
    grades: ['Middle'],
    terms: ['Полная', 'Контракт, B2B'],
    summary: 'Кадровое агентство ищет разработчика в продуктовую команду клиента.',
    skills: ['React', 'TypeScript', 'Redux Toolkit'],
    matchedSkills: ['React', 'TypeScript'],
    posted: '12 дней назад',
    postedExact: '28 ноября 2026, 13:00',
    source: 'Telegram',
    flags: [],
    agency: true,
  },
];
