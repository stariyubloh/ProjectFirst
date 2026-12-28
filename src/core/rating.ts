import type { Fighter, Potential } from './types';
import { DECLINE_AGE } from './ages';


export const CEILING: Record<Potential, number> = { 1: 66, 2: 73, 3: 80, 4: 87, 5: 94 };

export const ceilingOf = (p: number) => CEILING[p as Potential];

export const ovrExact = (stats: Fighter['stats']) =>
  Object.values(stats).reduce((a, b) => a + b, 0) / 5;

export const ovrOf = (f: { stats: Fighter['stats'] }) => Math.round(ovrExact(f.stats));

type Rated = { age?: number; injury?: unknown; id: string; stats: Fighter['stats']; potential: Potential; maxStats?: Fighter['stats'] };
const KEYS = ['strength', 'speed', 'technique', 'stamina', 'toughness'] as const;

// стале «випадкове» число для дівчини: -10..10
function offset(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 21) - 10;
}

export function maxStatsOf(f: Rated): Fighter['stats'] {
  if (f.maxStats) return f.maxStats;
  const raw = KEYS.map((k) => offset(f.id + k));
  const mean = raw.reduce((a, b) => a + b, 0) / 5;
  const max = {} as Fighter['stats'];
  KEYS.forEach((k, i) => {
    max[k] = Math.min(99, Math.max(f.stats[k], Math.round(CEILING[f.potential] + raw[i] - mean)));
  });
  return max;
}

export const maxStat = (f: Rated, key: keyof Fighter['stats']) => maxStatsOf(f)[key];
export const canGrow = (f: Rated, key: keyof Fighter['stats']) => !f.injury && f.stats[key] < maxStat(f, key)   // травмована не росте
  && ((f.age ?? 0) < DECLINE_AGE || key === 'technique');   // після піку росте лише техніка

// стеля OVR — середнє особистих максимумів
export const ceilingFor = (f: Rated) => Math.round(ovrExact(maxStatsOf(f)));

// Закріплює максимуми за дівчиною та виводить із них потенціал
export function initMax(f: Rated) {
  f.maxStats = maxStatsOf(f);
  f.potential = minStarsFor(ceilingFor(f));
}

export function raiseMax(f: Rated, by: number) {
  const max = maxStatsOf(f);
  for (const k of KEYS) max[k] = Math.min(99, max[k] + by);
  f.maxStats = max;
  f.potential = minStarsFor(ceilingFor(f));
}

// Мінімум зірок, щоб стеля не була нижчою за поточний рівень
export function minStarsFor(ovr: number): Potential {
  for (const p of [1, 2, 3, 4, 5] as Potential[]) if (ovr <= CEILING[p]) return p;
  return 5;
}