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
    return [`Задачу керівництва виконано (топ-${obj.place}). Премія $${obj.bonus}.`];
  }

  board.fails++;
  if (board.fails >= MAX_FAILS) {
    board.fired = true;
    return [`Задачу знову провалено (потрібен був топ-${obj.place}). Керівництво тебе звільняє.`];
  }
  const paid = Math.min(obj.fine, club.money);
  club.money -= paid;
  return [`Задачу провалено (потрібен був топ-${obj.place}). Штраф $${paid}. Ще один провал означає звільнення.`];
}
