import type { Fighter, GameState } from './types';

export type FightResult = {
  winnerId: string;
  loserId: string;
  method: string;
  log: string[];
};

export const power = (f: Fighter) =>
  f.stats.strength * 0.25 + f.stats.speed * 0.2 + f.stats.technique * 0.3 +
  f.stats.stamina * 0.15 + f.stats.toughness * 0.1 -
  f.fatigue * 0.3 + (f.morale - 50) * 0.1;

export function simulateFight(a: Fighter, b: Fighter): FightResult {
  const log: string[] = [];
  let scoreA = 0, scoreB = 0;

  for (let r = 1; r <= 3; r++) {
    const pa = power(a) + (Math.random() - 0.5) * 30;
    const pb = power(b) + (Math.random() - 0.5) * 30;
    const roundWinner = pa > pb ? a : b;
    const gap = Math.abs(pa - pb);

    if (gap > 28) {
      const loser = roundWinner === a ? b : a;
      log.push(`Раунд ${r}: ${roundWinner.name} нокаутує ${loser.name}!`);
      return { winnerId: roundWinner.id, loserId: loser.id, method: `нокаут у раунді ${r}`, log };
    }

    if (pa > pb) scoreA++; else scoreB++;
    log.push(`Раунд ${r}: перемагає ${roundWinner.name}`);
  }

  const winner = scoreA > scoreB ? a : b;
  const loser = winner === a ? b : a;
  return {
    winnerId: winner.id, loserId: loser.id,
    method: `рішення суддів ${Math.max(scoreA, scoreB)}:${Math.min(scoreA, scoreB)}`, log,
  };
}

export function applyResult(state: GameState, res: FightResult) {
  const w = state.fighters[res.winnerId];
  const l = state.fighters[res.loserId];
  w.wins++; l.losses++;
  w.fatigue = Math.min(100, w.fatigue + 15);
  l.fatigue = Math.min(100, l.fatigue + 25);
  w.morale = Math.min(100, w.morale + 8);
  l.morale = Math.max(0, l.morale - 10);
}