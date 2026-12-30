import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import { hasDrive, furious, motivesAfterFight } from './motives';
import { injureAfterFight } from './injuries';
import type { GameState, Fighter } from './types';
import { authorityOf, changeAuthority } from './authority';
import { ovrOf } from './rating';
import { simulateFight, type FightResult } from './fight';
import { recordFight, kindBetween } from './relations';

const CHALLENGE_CHANCE = 0.35;   // щотижневий шанс, що претендентка кине виклик
const WEAK_GAP = 5;              // на скільки OVR треба перевершити альфу, щоб вважати її слабкою
const LOW_AUTHORITY = 40;        // з такою альфою роздягальня втрачає мораль

const clamp = (n: number) => Math.max(0, Math.min(100, n));

export type Hierarchy = {
  alphaId: string;
  challengerId: string | null;
  appointed: boolean;                                     // титул видано вручну чи виграно
  rows: { id: string; name: string; authority: number }[]; // альфа перша, далі за авторитетом
};

// Лише читає стан, тому безпечно викликати з $derived
export function hierarchyOf(state: GameState, clubId: string): Hierarchy {
  const club = state.clubs[clubId];
  const squad = club.fighterIds.map((id) => state.fighters[id]);
  const appointed = squad.find((f) => f.id === club.alphaId);
  // без призначення титул має найсильніша
  const alpha = appointed ?? [...squad].sort((a, b) => ovrOf(b) - ovrOf(a) || authorityOf(b) - authorityOf(a))[0];

  const others = squad.filter((f) => f.id !== alpha.id).sort((a, b) => authorityOf(b) - authorityOf(a));
  const challenger = others.find(
    (f) =>
      !f.injury && !alpha.injury &&
      (f.archetype === 'alpha' || f.archetype === 'rebel' || hasDrive(f, 'dominance')) &&
      (authorityOf(f) > authorityOf(alpha) || ovrOf(f) - ovrOf(alpha) >= WEAK_GAP),
  );

  return {
    alphaId: alpha.id,
    challengerId: challenger?.id ?? null,
    appointed: !!appointed,
    rows: [alpha, ...others].map((f) => ({ id: f.id, name: f.name, authority: authorityOf(f) })),
  };
}

export function appointAlpha(state: GameState, fighterId: string): string {
  if (pendingChallenge(state)) return tx('Спершу має відбутися бій за титул.');
  const club = state.clubs[state.playerClubId];
  const old: Fighter = state.fighters[hierarchyOf(state, club.id).alphaId];
  const f = state.fighters[fighterId];
  club.alphaId = fighterId;
  if (old.id !== f.id) {
    moveMorale(old, -10, tx('Титул альфи віддали без бою: {0}', f.name));
    moveMorale(f, 5, tx('Призначена альфою роздягальні'));
  }
  return tx('{0} тепер альфа роздягальні.{1}', f.name, old.id !== f.id ? tx(' {0} цим незадоволена.', old.name) : '');
}

export function resetAlpha(state: GameState) {
  if (pendingChallenge(state)) return;
  delete state.clubs[state.playerClubId].alphaId;
}

// Бій, що чекає на проведення (null, якщо учасниця вже не в твоєму клубі)
export function pendingChallenge(state: GameState) {
  const c = state.challenge;
  const squad = state.clubs[state.playerClubId].fighterIds;
  return c && [c.challengerId, c.alphaId].every((id) => squad.includes(id) && !state.fighters[id].injury) ? c : null;
}

export function simulateChallenge(state: GameState, challengerId: string, alphaId: string): FightResult {
  return simulateFight(
    state.fighters[challengerId], state.fighters[alphaId], kindBetween(state, challengerId, alphaId), true,
  );
}

// Наслідки бою за титул. Повертає новину.
export function resolveChallenge(
  state: GameState, clubId: string, challengerId: string, alphaId: string, res: FightResult,
): string {
  const challenger = state.fighters[challengerId];
  const alpha = state.fighters[alphaId];
  const won = res.winnerId === challengerId;
  const winner = won ? challenger : alpha;
  const loser = won ? alpha : challenger;

  injureAfterFight(winner, loser, res.method, furious(winner, loser, kindBetween(state, winner.id, loser.id)));
  motivesAfterFight(state, winner, loser);
  state.clubs[clubId].alphaId = winner.id;
  changeAuthority(winner, 12);
  changeAuthority(loser, -12);
  moveMorale(winner, 8, tx('Виграла бій за титул альфи в {0}', loser.name));
  moveMorale(loser, -12, tx('Програла бій за титул альфи: {0}', winner.name));
  for (const f of [winner, loser]) f.fatigue = clamp(f.fatigue + 10);
  recordFight(state, res);
  if (clubId === state.playerClubId) delete state.challenge;

  return won
    ? tx('{0} відібрала титул альфи в {1} ({2}).', challenger.name, alpha.name, res.method)
    : tx('{0} відстояла титул альфи проти {1} ({2}).', alpha.name, challenger.name, res.method);
}

// Щотижня: тиск слабкої альфи та виклики за титул. Повертає новини твого клубу.
export function weeklyHierarchy(state: GameState): string[] {
  const news: string[] = [];
  for (const club of Object.values(state.clubs)) {
    const mine = club.id === state.playerClubId;

    // непроведений бій відбувається сам
    const waiting = mine ? pendingChallenge(state) : null;
    if (waiting) {
      const res = simulateChallenge(state, waiting.challengerId, waiting.alphaId);
      news.push(resolveChallenge(state, club.id, waiting.challengerId, waiting.alphaId, res));
    }
    if (mine) delete state.challenge;

    const h = hierarchyOf(state, club.id);
    const alpha = state.fighters[h.alphaId];
    if (authorityOf(alpha) < LOW_AUTHORITY) {
      for (const id of club.fighterIds) {
        if (id !== alpha.id) moveMorale(state.fighters[id], -2, tx('Не поважає альфу роздягальні: {0}', alpha.name));
      }
      if (mine) news.push(tx('Роздягальня не поважає {0}: мораль команди падає.', alpha.name));
    }

    if (waiting || !h.challengerId || Math.random() >= CHALLENGE_CHANCE) continue;
    if (mine) {
      state.challenge = { challengerId: h.challengerId, alphaId: alpha.id };
      news.push(tx('{0} кинула виклик {1} за титул альфи!', state.fighters[h.challengerId].name, alpha.name));
    } else {
      const res = simulateChallenge(state, h.challengerId, alpha.id);
      resolveChallenge(state, club.id, h.challengerId, alpha.id, res);
    }
  }
  return news;
}