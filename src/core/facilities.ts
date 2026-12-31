import { t as tx } from '../i18n.svelte';
import type { GameState } from './types';
import { FACILITIES, MAX_LEVEL, type FacilityId } from '../data/facilities';

export const BOT_FACILITY_GRANT = 2500;   // щотижневі гроші суперника на прокачку

// Об'єкти будь-якого клубу. Для суперників зі старих збережень академія стартує з колишнього рівня
export function facilitiesOf(state: GameState, clubId: string): Record<FacilityId, number> {
  if (clubId === state.playerClubId) return state.facilities;
  const club = state.clubs[clubId];
  return (club.facilities ??= {
    gym: 0, rehab: 0, academy: Math.min(MAX_LEVEL, Math.floor((state.league.season - 1) / 2)),
  });
}

function levelFor(state: GameState, fighterId: string, id: FacilityId): number {
  const club = Object.values(state.clubs).find((c) => c.fighterIds.includes(fighterId));
  return club ? facilitiesOf(state, club.id)[id] ?? 0 : 0;
}

// Щотижня: суперники відкладають гроші й купують найдешевше наступне покращення
export function upgradeBotFacilities(state: GameState) {
  for (const club of Object.values(state.clubs)) {
    if (club.id === state.playerClubId) continue;
    const levels = facilitiesOf(state, club.id);
    const next = (Object.keys(FACILITIES) as FacilityId[])
      .filter((id) => levels[id] < MAX_LEVEL)
      .sort((a, b) => FACILITIES[a].costs[levels[a]] - FACILITIES[b].costs[levels[b]])[0];
    if (!next) continue;
    club.facilityFund = (club.facilityFund ?? 0) + BOT_FACILITY_GRANT;
    const cost = FACILITIES[next].costs[levels[next]];
    if (club.facilityFund >= cost) {
      club.facilityFund -= cost;
      levels[next]++;
    }
  }
}

// Множник шансу приросту характеристик (1.0 = без бонусу)
export const gymMultiplier = (state: GameState, fighterId: string) =>
  1 + FACILITIES.gym.effects[levelFor(state, fighterId, 'gym')];

// Множник втоми, яку отримують бійчині (1.0 = без знижки)
export const rehabFactor = (state: GameState, fighterId: string) =>
  1 - FACILITIES.rehab.effects[levelFor(state, fighterId, 'rehab')];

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