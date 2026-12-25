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
    news.push(`Ринок агенток: ${arrivals.length} нових, ${leaving.length} залишили ринок.`);
  }
  for (const f of arrivals.filter((a) => a.potential >= 4).slice(0, 3)) {
    news.push(`На ринку з'явився талант: ${f.name} (${f.country}), OVR ${ovrOf(f)}, ${'★'.repeat(f.potential)}.`);
  }
  return news;
}