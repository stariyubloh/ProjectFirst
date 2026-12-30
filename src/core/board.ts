import { t as tx } from '../i18n.svelte';
import { OBJECTIVES, TIERS } from '../data/board';
import type { GameState } from './types';

export const MAX_FAILS = 2;   // після стількох провалів тренера звільняють

export type BoardState = { fails: number; fired: boolean };

export function objectiveOf(state: GameState) {
  const obj = OBJECTIVES[state.clubs[state.playerClubId].code];
  return { ...obj, ...TIERS[obj.tier] };
}

// Викликається один раз наприкінці сезону з підсумковим місцем твого клубу
export function judgeSeason(state: GameState, place: number): string[] {
  const obj = objectiveOf(state);
  const club = state.clubs[state.playerClubId];
  const board = (state.board ??= { fails: 0, fired: false });

  if (place <= obj.place) {
    club.money += obj.bonus;
    return [tx('Задачу керівництва виконано (топ-{0}). Премія ${1}.', obj.place, obj.bonus)];
  }

  board.fails++;
  if (board.fails >= MAX_FAILS) {
    board.fired = true;
    return [tx('Задачу знову провалено (потрібен був топ-{0}). Керівництво тебе звільняє.', obj.place)];
  }
  const paid = Math.min(obj.fine, club.money);
  club.money -= paid;
  return [tx('Задачу провалено (потрібен був топ-{0}). Штраф ${1}. Ще один провал означає звільнення.', obj.place, paid)];
}
