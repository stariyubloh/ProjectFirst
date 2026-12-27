import type { GameState } from './types';
import { canGrow } from './rating';
import { ARCHETYPES, effectsOf } from '../data/archtypes';

const KEYS = ['strength', 'speed', 'technique', 'stamina', 'toughness'] as const;

// Щотижневий ріст: +1 до випадкової характеристики, але не вище стелі потенціалу
export function developWeekly(state: GameState) {
  for (const f of Object.values(state.fighters)) {
    if (f.age > 30) continue;

    const base = f.age <= 22 ? 0.5 : f.age <= 26 ? 0.3 : 0.15;
    const chance = base * (0.7 + 0.1 * f.potential) * effectsOf(f.archetype).growth;
    if (Math.random() > chance) continue;

    const open = KEYS.filter((k) => canGrow(f, k));
    if (open.length === 0) continue;
      const bias = ARCHETYPES[f.archetype].bias;
    const pool = bias && open.includes(bias) ? [...open, bias, bias] : open;
    const key = pool[Math.floor(Math.random() * pool.length)];
    f.stats[key]++;
  }
}