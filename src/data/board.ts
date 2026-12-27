// Задачі керівництва: place — яке місце в лізі треба посісти (або краще),
// chance — орієнтовний шанс у відсотках, показується в меню
export type Tier = 'cup' | 'contender' | 'middle' | 'rebuild' | 'survival';

export const TIERS: Record<Tier, { label: string; bonus: number; fine: number }> = {
  cup:       { label: 'Боротьба за кубок', bonus: 80000, fine: 40000 },
  contender: { label: 'Претенденти',       bonus: 60000, fine: 30000 },
  middle:    { label: 'Міцні середняки',   bonus: 45000, fine: 20000 },
  rebuild:   { label: 'Перебудова',        bonus: 35000, fine: 15000 },
  survival:  { label: 'Виживання',         bonus: 30000, fine: 10000 },
};

export type Objective = { tier: Tier; quote: string; place: number; chance: number };

const o = (tier: Tier, place: number, chance: number, quote: string): Objective =>
  ({ tier, place, chance, quote });

export const OBJECTIVES: Record<string, Objective> = {
  mx: o('cup', 3, 42, 'Склад є. Відмовки не приймаються.'),
  br: o('cup', 3, 40, 'Країна чекає на медалі.'),
  ro: o('cup', 3, 30, 'Ми маємо бути на п’єдесталі.'),
  tr: o('cup', 3, 30, 'Гроші платимо великі, чекаємо призів.'),
  pt: o('contender', 5, 39, 'Молодь талановита, час це показати.'),
  jp: o('contender', 5, 36, 'Дисципліна і п’ятірка найкращих.'),
  se: o('contender', 5, 35, 'Без паніки, але хочемо бути серед лідерів.'),
  pl: o('contender', 5, 34, 'Досвіду вистачає. Досвід має перемагати.'),
  ua: o('middle', 8, 52, 'Верхня половина таблиці, а далі побачимо.'),
  us: o('middle', 8, 51, 'Шоу шоу, але потрібен результат.'),
  es: o('middle', 8, 47, 'Будуємо команду. Не відставайте.'),
  cn: o('rebuild', 10, 53, 'Десятка цього року нас влаштує.'),
  it: o('rebuild', 10, 51, 'Ветеранки ще здатні здивувати.'),
  gb: o('rebuild', 10, 47, 'Головне не опинитися на дні.'),
  fr: o('survival', 12, 22, 'Вибратися з низу вже буде успіхом.'),
  de: o('survival', 12, 12, 'Чудес не чекаємо. Здивуйте нас.'),
};
