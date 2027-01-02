// Єдине місце, де змінюється мораль: кожна зміна з причиною потрапляє в історію дівчини.
import type { Fighter, GameState } from './types';

export type MoraleEntry = {
  d: number;        // на скільки змінилася
  v: number;        // якою стала
  why: string;
  s?: number;       // сезон і тиждень проставляє stampMorale
  w?: number;
};

const KEEP_MINE = 300;    // записів у дівчат твого клубу
const KEEP_OTHER = 30;    // в інших, щоб збереження не розросталося

export function moveMorale(f: Fighter, delta: number, why: string) {
  const next = Math.max(0, Math.min(f.moraleCap ?? 100, Math.round(f.morale + delta)));
  const d = next - f.morale;
  f.morale = next;
  if (!d) return;
  // не `(f.moraleLog ??= []).push`: у $state такий вираз повертає масив без проксі, і перший запис губиться
  if (!f.moraleLog) f.moraleLog = [];
  f.moraleLog.push({ d, v: next, why });
}

export function stampMorale(state: GameState) {
  const mine = new Set(state.clubs[state.playerClubId].fighterIds);
  for (const f of Object.values(state.fighters)) {
    const log = f.moraleLog;
    if (!log?.length || log[log.length - 1].w !== undefined) continue;
    for (let i = log.length - 1; i >= 0 && log[i].w === undefined; i--) {
      log[i].s = state.league.season;
      log[i].w = state.week;
    }
    const keep = mine.has(f.id) ? KEEP_MINE : KEEP_OTHER;
    if (log.length > keep) log.splice(0, log.length - keep);
  }
}
