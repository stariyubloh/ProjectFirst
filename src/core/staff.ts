import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import { hasDrive } from './motives';
import type { GameState, Fighter, StatKey } from './types';
import { coaches, ROLES, STRIKING, GRAPPLING, type Role } from '../data/staff';
import { canGrow } from './rating';

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export const DEFAULT_STRESS = 20;
export const stressOf = (f: Fighter) => f.stress ?? DEFAULT_STRESS;
export const masteryOf = (f: Fighter) => f.mastery ?? 0;

export const coachOf = (state: GameState, role: Role) =>
  coaches.find((c) => c.id === state.staff?.[role]);

export function hireCoach(state: GameState, id: string): { ok: boolean; text: string } {
  const c = coaches.find((x) => x.id === id)!;
  const club = state.clubs[state.playerClubId];
  if (club.money < c.salary) return { ok: false, text: tx('Не вистачає грошей на першу зарплату.') };
  (state.staff ??= {})[c.role] = c.id;
  return { ok: true, text: tx('{0} тепер у штабі. Зарплата ${1} щотижня.', c.name, c.salary) };
}
export function fireCoach(state: GameState, role: Role) {
  delete state.staff?.[role];
}

function grow(f: Fighter, key: StatKey, chance: number) {
  if (canGrow(f, key) && Math.random() < chance) f.stats[key]++;
}

// Щотижня: зарплати й ефекти тренерів. Повертає новини.
export function weeklyStaff(state: GameState): string[] {
  const news: string[] = [];
  const club = state.clubs[state.playerClubId];
  const squad = club.fighterIds.map((id) => state.fighters[id]);

  // стрес спадає в усіх, інакше в ботів він лише накопичувався б
  for (const f of Object.values(state.fighters)) f.stress = clamp(stressOf(f) - 3 + (f.fatigue >= 60 ? 8 : 0));

  for (const role of Object.keys(ROLES) as Role[]) {
    const c = coachOf(state, role);
    if (!c) continue;
    if (club.money < c.salary) {
      fireCoach(state, role);
      news.push(tx('{0} залишає штаб: немає грошей на зарплату.', c.name));
      continue;
    }
    club.money -= c.salary;

    for (const f of squad) {
      // волелюбна не слухається суворих тренерів
      if ((role === 'head' || role === 'fitness') && c.level === 3 && hasDrive(f, 'freedom')) {
        moveMorale(f, -3, tx('Не терпить суворого тренера: {0}', c.name));
        continue;
      }
      if (role === 'head') {
        const keys = Object.keys(f.stats) as StatKey[];
        grow(f, keys[Math.floor(Math.random() * keys.length)], 0.1 * c.level);
        moveMorale(f, [-3, 2, 5][c.level - 1], tx('Робота головного тренера: {0}', c.name));
      } else if (role === 'striking' || role === 'grappling') {
        const group = role === 'striking' ? STRIKING : GRAPPLING;
        if (!group.includes(f.mainStyle)) continue;
        // свій стиль тренера росте вдвічі швидше
        f.mastery = clamp(masteryOf(f) + c.level * (f.mainStyle === c.spec ? 2 : 1));
        grow(f, role === 'striking' ? 'technique' : 'strength', 0.07 * c.level);
      } else if (role === 'fitness') {
        f.fatigue = clamp(f.fatigue - 6 * c.level);
        grow(f, 'toughness', 0.07 * c.level);
      } else {
        moveMorale(f, 2 * c.level, tx('Заняття з психологом: {0}', c.name));
        f.stress = clamp(stressOf(f) - 5 * c.level);
      }
    }
  }
  return news;
}
