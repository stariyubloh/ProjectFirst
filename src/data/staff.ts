import { t as tx } from '../i18n.svelte';
import type { Style } from './styles';

export type Role = 'head' | 'striking' | 'grappling' | 'fitness' | 'psych';
export type Coach = { id: string; role: Role; name: string; level: 1 | 2 | 3; salary: number; spec?: Style };

export const ROLES: Record<Role, { label: string; icon: string; info: string }> = {
  head: { label: tx('Головний тренер'), icon: '🧢', info: tx('Прискорює ріст характеристик і впливає на мораль. Бюджетний тренер мораль псує.') },
  striking: { label: tx('Тренер ударів'), icon: '🥊', info: tx('Бокс, тхеквондо, муай-тай, карате: володіння стилем і техніка.') },
  grappling: { label: tx('Тренер боротьби'), icon: '🤼', info: tx('Боротьба, джиу-джитсу, дзюдо: володіння стилем і сила.') },
  fitness: { label: tx('Тренер із фізпідготовки'), icon: '🏋️', info: tx('Міцність і швидше відновлення від втоми.') },
  psych: { label: tx('Психолог'), icon: '🧠', info: tx('Піднімає мораль і знімає стрес.') },
};

export const STRIKING: Style[] = ['boxing', 'taekwondo', 'muaitai', 'karate'];
export const GRAPPLING: Style[] = ['wrestling', 'jiujitsu', 'judo'];

const c = (role: Role, level: 1 | 2 | 3, name: string, salary: number, spec?: Style): Coach =>
  ({ id: `${role}-${name}`, role, level, name, salary, spec });

export const coaches: Coach[] = [
  c('head', 1, tx('Богдан Сич'), 300), c('head', 2, tx('Марта Кравець'), 900), c('head', 3, tx('Віктор Гром'), 2000),
  c('striking', 1, tx('Олег Дуда'), 250, 'boxing'), c('striking', 2, tx('Кім Со Йон'), 700, 'taekwondo'),
  c('striking', 2, tx('Сомчай Прасерт'), 700, 'muaitai'), c('striking', 3, tx('Кендзі Мората'), 1500, 'karate'),
  c('grappling', 1, tx('Іван Бук'), 250, 'wrestling'), c('grappling', 2, tx('Рафаел Сілва'), 700, 'jiujitsu'),
  c('grappling', 3, tx('Акіра Танабе'), 1500, 'judo'),
  c('fitness', 1, tx('Петро Жук'), 200), c('fitness', 2, tx('Інга Берг'), 600), c('fitness', 3, tx('Дарко Велич'), 1300),
  c('psych', 1, tx('Лариса Мельник'), 200), c('psych', 2, tx('Анна Фогель'), 600), c('psych', 3, tx('Д-р Елен Марш'), 1300),
];
