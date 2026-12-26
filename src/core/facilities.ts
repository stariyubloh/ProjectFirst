import type { GameState } from './types';
import { FACILITIES, MAX_LEVEL, type FacilityId } from '../data/facilities';

// Множник шансу приросту характеристик (1.0 = без бонусу)
export const gymMultiplier = (state: GameState) =>
  1 + FACILITIES.gym.effects[state.facilities.gym];

// Множник втоми, яку отримують бійчині (1.0 = без знижки)
export const rehabFactor = (state: GameState) =>
  1 - FACILITIES.rehab.effects[state.facilities.rehab];

export type UpgradeResult = { ok: true; message: string } | { ok: false; reason: string };

export function upgradeFacility(state: GameState, id: FacilityId): UpgradeResult {
  const def = FACILITIES[id];
  const level = state.facilities[id];
  if (level >= MAX_LEVEL) return { ok: false, reason: `${def.name}: вже максимальний рівень.` };

  const cost = def.costs[level];
  const club = state.clubs[state.playerClubId];
  if (club.money < cost) return { ok: false, reason: `Не вистачає грошей: потрібно $${cost}.` };

  club.money -= cost;
  state.facilities[id] = level + 1;
  return { ok: true, message: `${def.name} покращено до рівня ${level + 1}. Витрати: $${cost}.` };
}