import type { Style } from './styles';

export type Role = 'head' | 'striking' | 'grappling' | 'fitness' | 'psych';
export type Coach = { id: string; role: Role; name: string; level: 1 | 2 | 3; salary: number; spec?: Style };

export const ROLES: Record<Role, { label: string; icon: string; info: string }> = {
  head: { label: 'Головний тренер', icon: '🧢', info: 'Прискорює ріст характеристик і впливає на мораль. Бюджетний тренер мораль псує.' },
  striking: { label: 'Тренер ударів', icon: '🥊', info: 'Бокс, тхеквондо, муай-тай, карате: володіння стилем і техніка.' },
  grappling: { label: 'Тренер боротьби', icon: '🤼', info: 'Боротьба, джиу-джитсу, дзюдо: володіння стилем і сила.' },
  fitness: { label: 'Тренер із фізпідготовки', icon: '🏋️', info: 'Міцність і швидше відновлення від втоми.' },
  psych: { label: 'Психолог', icon: '🧠', info: 'Піднімає мораль і знімає стрес.' },
};

export const STRIKING: Style[] = ['boxing', 'taekwondo', 'muaitai', 'karate'];
export const GRAPPLING: Style[] = ['wrestling', 'jiujitsu', 'judo'];

const c = (role: Role, level: 1 | 2 | 3, name: string, salary: number, spec?: Style): Coach =>
  ({ id: `${role}-${name}`, role, level, name, salary, spec });

export const coaches: Coach[] = [
  c('head', 1, 'Богдан Сич', 300), c('head', 2, 'Марта Кравець', 900), c('head', 3, 'Віктор Гром', 2000),
  c('striking', 1, 'Олег Дуда', 250, 'boxing'), c('striking', 2, 'Кім Со Йон', 700, 'taekwondo'),
  c('striking', 2, 'Сомчай Прасерт', 700, 'muaitai'), c('striking', 3, 'Кендзі Мората', 1500, 'karate'),
  c('grappling', 1, 'Іван Бук', 250, 'wrestling'), c('grappling', 2, 'Рафаел Сілва', 700, 'jiujitsu'),
  c('grappling', 3, 'Акіра Танабе', 1500, 'judo'),
  c('fitness', 1, 'Петро Жук', 200), c('fitness', 2, 'Інга Берг', 600), c('fitness', 3, 'Дарко Велич', 1300),
  c('psych', 1, 'Лариса Мельник', 200), c('psych', 2, 'Анна Фогель', 600), c('psych', 3, 'Д-р Елен Марш', 1300),
];
