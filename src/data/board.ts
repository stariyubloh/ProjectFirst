import { t as tx } from '../i18n.svelte';
// Задачі керівництва: place — яке місце в лізі треба посісти (або краще),
// chance — орієнтовний шанс у відсотках, показується в меню
export type Tier = 'cup' | 'contender' | 'middle' | 'rebuild' | 'survival';

export const TIERS: Record<Tier, { label: string; bonus: number; fine: number }> = {
  cup:       { label: tx('Боротьба за кубок'), bonus: 20000, fine: 10000 },
  contender: { label: tx('Претенденти'),       bonus: 16000, fine: 8000 },
  middle:    { label: tx('Міцні середняки'),   bonus: 12000, fine: 6000 },
  rebuild:   { label: tx('Перебудова'),        bonus: 10000, fine: 5000 },
  survival:  { label: tx('Виживання'),         bonus: 8000, fine: 4000 },
};

export type Objective = { tier: Tier; quote: string; place: number; chance: number };

const o = (tier: Tier, place: number, chance: number, quote: string): Objective =>
  ({ tier, place, chance, quote });

export const OBJECTIVES: Record<string, Objective> = {
  mx: o('cup', 3, 42, tx('Склад є. Відмовки не приймаються.')),
  br: o('cup', 3, 40, tx('Країна чекає на медалі.')),
  ro: o('cup', 3, 30, tx('Ми маємо бути на п’єдесталі.')),
  tr: o('cup', 3, 30, tx('Гроші платимо великі, чекаємо призів.')),
  pt: o('contender', 5, 39, tx('Молодь талановита, час це показати.')),
  jp: o('contender', 5, 36, tx('Дисципліна і п’ятірка найкращих.')),
  se: o('contender', 5, 35, tx('Без паніки, але хочемо бути серед лідерів.')),
  pl: o('contender', 5, 34, tx('Досвіду вистачає. Досвід має перемагати.')),
  ua: o('middle', 8, 52, tx('Верхня половина таблиці, а далі побачимо.')),
  us: o('middle', 8, 51, tx('Шоу шоу, але потрібен результат.')),
  es: o('middle', 8, 47, tx('Будуємо команду. Не відставайте.')),
  cn: o('rebuild', 10, 53, tx('Десятка цього року нас влаштує.')),
  it: o('rebuild', 10, 51, tx('Ветеранки ще здатні здивувати.')),
  gb: o('rebuild', 10, 47, tx('Головне не опинитися на дні.')),
  fr: o('survival', 12, 22, tx('Вибратися з низу вже буде успіхом.')),
  de: o('survival', 12, 12, tx('Чудес не чекаємо. Здивуйте нас.')),
};
