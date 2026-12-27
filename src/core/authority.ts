import type { Fighter } from './types';
import { ovrOf } from './rating';
import type { Archetype } from '../data/archtypes';

const BONUS: Partial<Record<Archetype, number>> = {
  alpha: 12, veteran: 10, rebel: 5, iceQueen: 4, prodigy: -4, underdog: -8,
};
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

// Поки авторитет не змінювався, рахуємо його з сили, віку й характеру
export const authorityOf = (f: Fighter): number =>
  f.authority ?? clamp(10 + (ovrOf(f) - 50) + (f.age - 18) * 1.5 + (BONUS[f.archetype] ?? 0));

export function changeAuthority(f: Fighter, delta: number) {
  f.authority = clamp(authorityOf(f) + delta);
}