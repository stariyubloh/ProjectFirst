import type { GameState } from './types';
import { ceilingOf } from './rating';

const KEYS = ['strength', 'speed', 'technique', 'stamina', 'toughness'] as const;

// Щотижневий ріст: +1 до випадкової характеристики, але не вище стелі потенціалу
export function developWeekly(state: GameState) {
  for (const f of Object.values(state.fighters)) {
    if (f.age > 30) continue;

    const base = f.age <= 22 ? 0.5 : f.age <= 26 ? 0.3 : 0.15;
    const chance = base * (0.7 + 0.1 * f.potential);
    if (Math.random() > chance) continue;

    const sum = KEYS.reduce((s, k) => s + f.stats[k], 0);
    if (sum + 1 > ceilingOf(f.potential) * 5) continue; // стеля досягнута

    const open = KEYS.filter((k) => f.stats[k] < 99);
    if (open.length === 0) continue;
    const key = open[Math.floor(Math.random() * open.length)];
    f.stats[key]++;
  }
}