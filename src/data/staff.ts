// Тренери: 48 сталих фахівців, спільних для всіх країн
import { t as tx } from '../i18n.svelte';
import type { Style } from './styles';

export type Role = 'head' | 'striking' | 'grappling' | 'fitness' | 'psych';
export type Trait = 'analyst' | 'disciplinarian' | 'rehab' | 'motivator';
export type Coach = {
  id: string; role: Role; name: string; rating: number; trait: Trait;
  salary: number;          // за тиждень
  home: string | null;     // код країни, де працює на початку гри
};

export const ROLES: Record<Role, { label: string; icon: string }> = {
  head: { label: tx('Головний тренер'), icon: '🧢' },
  striking: { label: tx('Тренер з ударів'), icon: '🥊' },
  grappling: { label: tx('Тренер з боротьби'), icon: '🤼' },
  fitness: { label: tx('Тренер із фізпідготовки'), icon: '🏋️' },
  psych: { label: tx('Психолог'), icon: '🧠' },
};

export const TRAITS: Record<Trait, { label: string; info: string }> = {
  analyst: { label: tx('Аналітик'), info: tx('Розум тактики: додає холоднокровності та ініціативи в матчі. Для клубів, що борються за топ.') },
  disciplinarian: { label: tx('Дисциплінарний'), info: tx('Сильно навантажує: більше тренувань, але й більше втоми. Для клубів, що розвиваються.') },
  rehab: { label: tx('Реабілітолог'), info: tx('Спеціаліст із травм: швидше відновлення, менше втоми.') },
  motivator: { label: tx('Мотиватор'), info: tx('Піднімає дух і відкриває потенціал: мораль та вища стеля тренувань.') },
};

export const STRIKING: Style[] = ['boxing', 'taekwondo', 'muaitai', 'karate'];
export const GRAPPLING: Style[] = ['wrestling', 'jiujitsu', 'judo'];

// зарплата росте з рейтингом: 57 → $200, 90 → $2000 (головний дорожчий на 30%)
const pay = (role: Role, rating: number) =>
  Math.round((200 + 1800 * ((rating - 57) / 33) ** 2) * (role === 'head' ? 1.3 : 1) / 50) * 50;

const TRAIT_BY: Record<string, Trait> = { A: 'analyst', D: 'disciplinarian', R: 'rehab', M: 'motivator' };

// "Ім'я рейтинг риса країна"; без країни — вільний агент
const LIST: Record<Role, string[]> = {
  head: [
    'Marco Bellini 90 A it', 'Hiroshi Tanaka 88 D jp', 'John Carter 85 M us', 'Klaus Weber 82 A de',
    'Pierre Laurent 78 M fr', 'Miguel Santos 75 D', 'Olena Hrytsenko 72 M', 'James Whitfield 69 A',
    'Piotr Nowak 65 D pl', 'Ana Popescu 61 R', 'Diego Herrera 58 D',
  ],
  striking: [
    'Somchai Prasert 89 D', 'Kim So Yeon 86 A kr', 'Kenji Morata 84 D', 'Roberto Duran Cruz 81 M mx',
    'Li Wei 79 A cn', 'Sergei Volkov 77 D ru', 'Anouk de Vries 74 R nl', 'Carlos Mendez 72 M',
    'Oleh Duda 70 D', 'Emma Clarke 67 A gb', 'Yuki Sato 65 M', 'Jorge Almeida 63 D',
    'Marta Zielinska 60 R', 'Tony Russo 57 M',
  ],
  grappling: [
    'Rafael Silva 90 M br', 'Akira Tanabe 87 D jp', 'Magomed Aliev 85 D ru', 'Ivan Buk 78 A ua',
    'Helena Costa 74 R', 'Giorgio Conti 71 A', 'Lucia Navarro 68 M es', 'Peter Jansen 66 D',
    'Mihai Dobre 62 R ro', 'Sam Porter 59 D',
  ],
  fitness: [
    'Inga Berg 86 R de', 'Darko Velic 82 D', 'Chloe Martin 74 R fr', 'Paulo Ribeiro 69 D br',
    'Petro Zhuk 63 R', 'Nina Kowal 58 D',
  ],
  psych: [
    'Elaine Marsh 89 M us', 'Anna Vogel 83 A', 'Larysa Melnyk 76 M', 'Sofia Ricci 73 R it',
    'Isabel Ortega 68 A', 'Min Ji Park 64 M', 'Victor Hale 58 R',
  ],
};

export const coaches: Coach[] = (Object.keys(LIST) as Role[]).flatMap((role) =>
  LIST[role].map((line) => {
    const m = line.match(/^(.+?) (\d+) ([ADRM])(?: ([a-z]{2}))?$/)!;
    const rating = +m[2];
    return { id: `${role}:${m[1]}`, role, name: m[1], rating, trait: TRAIT_BY[m[3]], salary: pay(role, rating), home: m[4] ?? null };
  }));
