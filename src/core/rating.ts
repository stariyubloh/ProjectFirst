import type { Fighter, Potential } from './types';
import type { Archetype } from '../data/archtypes';
import type { Style } from '../data/styles';
import { BASE_STATS, EXTRA_STATS, STAT_ORDER, offSkill, fitStats, underStyleCap, ovrKeys, SKILL_STATS } from '../data/stats';
import { DECLINE_AGE } from './ages';


export const CEILING: Record<Potential, number> = { 1: 66, 2: 73, 3: 80, 4: 87, 5: 94 };

export const ceilingOf = (p: number) => CEILING[p as Potential];

// OVR: вісім загальних характеристик і навичка основного стилю. Поки нових немає — середнє базових
export function ovrExact(stats: Fighter['stats'], style?: Style) {
  const keys = style && stats.clinch !== undefined ? ovrKeys(style) : BASE_STATS;
  return keys.reduce((a, k) => a + stats[k]!, 0) / keys.length;
}

export const ovrOf = (f: { stats: Fighter['stats']; mainStyle: Style }) => Math.round(ovrExact(f.stats, f.mainStyle));

type Rated = { age?: number; injury?: unknown; id: string; mainStyle: Style; archetype: Archetype; stats: Fighter['stats']; potential: Potential; maxStats?: Fighter['stats'] };
const KEYS = BASE_STATS;

// з якої базової характеристики виводиться кожна нова
const SOURCE = {
  control: 'technique', aggression: 'strength', composure: 'toughness',
  clinch: 'strength', flexibility: 'speed', submission: 'technique',
} as const;
const ADDED = [...EXTRA_STATS, ...SKILL_STATS];
const NATURE: Partial<Record<Archetype, { aggression?: number; composure?: number }>> = {
  brawler: { aggression: 8 }, berserker: { aggression: 10, composure: -8 }, alpha: { aggression: 5 },
  iceQueen: { aggression: -6, composure: 12 }, technician: { aggression: -4 }, veteran: { composure: 8 },
  ironWall: { composure: 5 }, rebel: { composure: -6 }, prodigy: { composure: -5 },
};

// Додає нові характеристики дівчині, в якої їх ще немає; базові п'ять не чіпає
export function fillStats(f: Rated) {
  addStats(f);
  fitStyle(f);
}

// Основний стиль — найкращий, і зараз, і на максимумі
export function fitStyle(f: Rated) {
  fitStats(f.stats, f.mainStyle);
  const max = f.maxStats;
  if (!max) return;
  fitStats(max, f.mainStyle);
  // поточне значення ніколи не вище за максимум
  for (const k of STAT_ORDER) if (max[k] !== undefined) max[k] = Math.max(max[k]!, f.stats[k]!);
}

function addStats(f: Rated) {
  const max = f.maxStats;
  const striker = offSkill(f.mainStyle) === 'control';
  for (const k of ADDED) {
    if (f.stats[k] !== undefined) continue;
    const nature = k === 'aggression' || k === 'composure' ? NATURE[f.archetype]?.[k] ?? 0 : 0;
    const shift = Math.round(offset(f.id + k) / 2) + (k === 'control' && striker ? -12 : 0) + nature;
    f.stats[k] = Math.max(1, Math.min(99, f.stats[SOURCE[k]] + shift));
    if (max) max[k] = Math.max(f.stats[k]!, Math.min(99, max[SOURCE[k]] + shift));
  }
}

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
  for (const k of ADDED) {
    const now = f.stats[k];
    if (now === undefined) continue;
    max[k] = Math.max(now, Math.min(99, max[SOURCE[k]] + now - f.stats[SOURCE[k]]));
  }
  if (f.stats.clinch !== undefined) fitStats(max, f.mainStyle);
  return max;
}

export const maxStat = (f: Rated, key: keyof Fighter['stats']) => maxStatsOf(f)[key]!;
export const canGrow = (f: Rated, key: keyof Fighter['stats']) => !f.injury && (f.stats[key] ?? 99) < maxStat(f, key)
  && underStyleCap(f.stats, f.mainStyle, key)   // травмована не росте
  && ((f.age ?? 0) < DECLINE_AGE || key === 'technique' || key === 'control' || key === 'composure'
    || (SKILL_STATS as readonly string[]).includes(key));   // після піку росте лише майстерність

// стеля OVR — середнє особистих максимумів
export const ceilingFor = (f: Rated) => Math.round(ovrExact(maxStatsOf(f), f.mainStyle));

// Закріплює максимуми за дівчиною та виводить із них потенціал
export function initMax(f: Rated) {
  fillStats(f);
  f.maxStats = maxStatsOf(f);
  f.potential = minStarsFor(ceilingFor(f));
}

export function raiseMax(f: Rated, by: number) {
  const max = maxStatsOf(f);
  for (const k of STAT_ORDER) if (max[k] !== undefined) max[k] = Math.min(99, max[k]! + by);
  f.maxStats = max;
  f.potential = minStarsFor(ceilingFor(f));
}

// Мінімум зірок, щоб стеля не була нижчою за поточний рівень
export function minStarsFor(ovr: number): Potential {
  for (const p of [1, 2, 3, 4, 5] as Potential[]) if (ovr <= CEILING[p]) return p;
  return 5;
}