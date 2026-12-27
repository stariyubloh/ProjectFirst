// Основні та запасні: на кожен стиль у клубі одна основна, решта з тим самим стилем — запасні.
import type { GameState, Fighter } from './types';
import type { Style } from '../data/styles';
import { ovrOf } from './rating';

const squadOf = (state: GameState, clubId: string): Fighter[] =>
  state.clubs[clubId].fighterIds.map((id) => state.fighters[id]);

const byOvr = (a: Fighter, b: Fighter) => ovrOf(b) - ovrOf(a);

// Основна стилю: призначена вручну, інакше найсильніша
export function mainOf(state: GameState, clubId: string, style: Style): Fighter | null {
  const same = squadOf(state, clubId).filter((f) => f.mainStyle === style);
  const chosen = same.find((f) => f.id === state.clubs[clubId].starters?.[style]);
  return chosen ?? same.sort(byOvr)[0] ?? null;
}

export const mainIds = (state: GameState, clubId: string): string[] =>
  [...new Set(squadOf(state, clubId).map((f) => f.mainStyle))]
    .map((s) => mainOf(state, clubId, s)!.id);

// Хто може вийти на матч ліги. Травмовану основну замінює найсильніша здорова запасна.
// Якщо травмовані всі, повертає всіх, щоб матч відбувся.
export function lineupIds(state: GameState, clubId: string): string[] {
  const squad = squadOf(state, clubId);
  const ids = mainIds(state, clubId).flatMap((id) => {
    const main = state.fighters[id];
    if (!main.injury) return [id];
    const sub = squad.filter((f) => f.mainStyle === main.mainStyle && !f.injury).sort(byOvr)[0];
    return sub ? [sub.id] : [];
  });
  return ids.length ? ids : state.clubs[clubId].fighterIds;
}

// Учасниці турніру: основні; запасні додаються, лише якщо стилів менше, ніж треба бійчинь
export function cupPool(state: GameState, clubId: string, size: number): Fighter[] {
  const mains = mainIds(state, clubId).map((id) => state.fighters[id]).sort(byOvr);
  if (mains.length >= size) return mains;
  const reserves = squadOf(state, clubId).filter((f) => !mains.includes(f)).sort(byOvr);
  return [...mains, ...reserves.slice(0, size - mains.length)];
}

export function setMain(state: GameState, fighterId: string): string {
  const f = state.fighters[fighterId];
  (state.clubs[state.playerClubId].starters ??= {})[f.mainStyle] = fighterId;
  return `${f.name} тепер основна у своєму стилі.`;
}
