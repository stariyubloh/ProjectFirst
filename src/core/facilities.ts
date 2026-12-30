import { t as tx } from '../i18n.svelte';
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
  if (level >= MAX_LEVEL) return { ok: false, reason: tx('{0}: вже максимальний рівень.', def.name) };

  const cost = def.costs[level];
  const club = state.clubs[state.playerClubId];
  if (club.money < cost) return { ok: false, reason: tx('Не вистачає грошей: потрібно ${0}.', cost) };

  club.money -= cost;
  state.facilities[id] = level + 1;
  return { ok: true, message: tx('{0} покращено до рівня {1}. Витрати: ${2}.', def.name, level + 1, cost) };
}