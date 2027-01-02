import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import { trainingBoost } from './motives';
import type { GameState, Fighter, StatKey, TrainingFocus, TrainingPlan, TrainingReport } from './types';
import { canGrow, fitStyle } from './rating';
import { BASE_STATS, EXTRA_STATS, SKILL_STATS } from '../data/stats';
import { DECLINE_AGE } from './ages';
import { ARCHETYPES, effectsOf } from '../data/archtypes';
import { gymMultiplier, rehabFactor } from './facilities';

export const STAT_KEYS: StatKey[] = [...BASE_STATS];
const DEFAULT_PLAN: TrainingPlan = { focus: 'general', intensity: null };

// Залежність від інтенсивності 1-10 (їх же використовує інтерфейс для підказок)
// Загальна швидкість росту від тренувань: 1 = як раніше, 2 = удвічі швидше
export const TRAINING_SPEED = 2;
export const gainFactor = (i: number) =>
  (i <= 5 ? 0.3 + (i - 1) * 0.175 : 1 + (i - 5) * 0.2) * TRAINING_SPEED;
export const focusAccuracy = (i: number) => 0.3 + ((i - 1) * 0.7) / 9;
export const fatigueGain = (i: number) => (i - 1) * 1.8;
export const doubleChance = (i: number) => Math.min(0.6, 0.1 + Math.max(0, i - 5) * 0.08);

const clamp = (n: number) => Math.max(0, Math.min(100, n));

function pickStat(f: Fighter, focus: TrainingFocus, accuracy: number): StatKey | null {
  if (focus !== 'general' && focus !== 'rest' && canGrow(f, focus) && Math.random() < accuracy) {
    return focus;
  }
  const open = STAT_KEYS.filter((k) => canGrow(f, k));
  if (open.length === 0) return null;
  const bias = ARCHETYPES[f.archetype].bias;
  const pool = bias && open.includes(bias) ? [...open, bias, bias] : open;
  return pool[Math.floor(Math.random() * pool.length)];
}

// Один тиждень тренувань для всіх бійчинь (замінює і відновлення втоми, і developWeekly)
export function trainWeekly(state: GameState) {
  const mine = new Set(state.clubs[state.playerClubId].fighterIds);
  const last: Record<string, TrainingReport> = {};

  for (const f of Object.values(state.fighters)) {
    if (f.retired) continue;
    const own = mine.has(f.id);
    const plan = own ? (state.training.plans[f.id] ?? DEFAULT_PLAN) : DEFAULT_PLAN;
    const i = own ? (plan.intensity ?? state.training.team) : 5;
    const before = f.fatigue;
    const gains: Partial<Record<StatKey, number>> = {};

    if (plan.focus === 'rest' || f.injury) {
      f.fatigue = clamp(f.fatigue - 22);
      moveMorale(f, 2, f.injury ? tx('Спокійно відновлюється після травми') : tx('Тиждень відпочинку'));
    } else {
        // ветеранки шліфують лише техніку, і повільніше
        const base = f.age <= 22 ? 0.5 : f.age <= 26 ? 0.3 : f.age < DECLINE_AGE ? 0.15 : 0.05;
        const tired = f.fatigue > 50 ? 1 - (f.fatigue - 50) / 100 : 1;
        const chance =
          base * (0.7 + 0.1 * f.potential) * effectsOf(f.archetype).growth * gainFactor(i) * tired
          * gymMultiplier(state, f.id) * trainingBoost(state, f);

        if (Math.random() < chance) {
          let points = Math.random() < doubleChance(i) ? 2 : 1;
          while (points > 0) {
            const key = pickStat(f, plan.focus, focusAccuracy(i));
            if (!key) break;
            f.stats[key]!++;
            gains[key] = (gains[key] ?? 0) + 1;
            points--;
          }
          // нові характеристики й навички ростуть додатково, щоб не сповільнювати базові
          for (const group of [EXTRA_STATS, SKILL_STATS]) {
            const extra = group.filter((k) => canGrow(f, k));
            if (!extra.length || Math.random() >= 0.6) continue;
            const key = extra[Math.floor(Math.random() * extra.length)];
            f.stats[key]!++;
            gains[key] = (gains[key] ?? 0) + 1;
          }
        }
    const load = Math.round(
        fatigueGain(i) * effectsOf(f.archetype).fatigue * rehabFactor(state, f.id),
      );
      f.fatigue = clamp(f.fatigue - 10 + load);
    }

    fitStyle(f);          // спільні активності могли порушити порядок характеристик
    if (own) last[f.id] = { gains, fatigue: f.fatigue - before };
  }

  state.training.last = last;
}