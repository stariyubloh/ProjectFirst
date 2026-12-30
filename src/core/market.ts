import { t as tx } from '../i18n.svelte';
import type { GameState } from './types';
import { spawnAgent } from './world';
import { ovrOf } from './rating';

export const POOL_TARGET = 52;      // скільки вільних агенток тримає ринок
const LEAVE_CHANCE = 0.3;           // шанс, що «нова» агентка залишить ринок за тиждень

// Щотижневе оновлення вільних агенток. Повертає новини для звіту.
export function refreshAgents(state: GameState): string[] {
  // 1. Йдуть лише ті, кого жоден клуб ніколи не наймав (fresh)
  const leaving = state.freeAgents.filter(
    (id) => state.fighters[id]?.fresh && Math.random() < LEAVE_CHANCE,
  );
  const gone = new Set(leaving);
  state.freeAgents = state.freeAgents.filter((id) => !gone.has(id));
  for (const id of leaving) delete state.fighters[id];

  // 2. Ринок поповнюється до цільової кількості
  const arrivals = [];
  while (state.freeAgents.length < POOL_TARGET) arrivals.push(spawnAgent(state));

  // 3. Новини
  const news: string[] = [];
  if (leaving.length || arrivals.length) {
    news.push(tx('Ринок агенток: {0} нових, {1} залишили ринок.', arrivals.length, leaving.length));
  }
  for (const f of arrivals.filter((a) => a.potential >= 4).slice(0, 3)) {
    news.push(tx('На ринку з\'явився талант: {0} ({1}), OVR {2}, {3}.', f.name, tx(f.country), ovrOf(f), '★'.repeat(f.potential)));
  }
  return news;
}