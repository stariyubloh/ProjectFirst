import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import { kindBetween } from './relations';
import { motiveBonus, furious, motivesAfterFight } from './motives';
import { injureAfterFight } from './injuries';
import { fansAfterFight } from './press';
import { masteryOf, stressOf } from './staff';
import { recordMyFight } from './history';
import type { Fighter, GameState, RelationKind } from './types';
import { recordFight, koShift } from './relations';
import { styleLabels, styleModifier, type Style } from '../data/styles';
import { fightBonus, koThreshold, effectsOf } from '../data/archtypes';
import { rehabFactor } from './facilities';
import { changeAuthority } from './authority';
import { recordSeasonStats } from './hall';


export type FightResult = {
  winnerId: string;
  loserId: string;
  method: string;
  log: string[];
  styles: [Style, Style];   // стилі, обрані на бій: [a, b]
  rounds: RoundResult[];    // перебіг по раундах, для вікна бою
};

export type RoundResult = { winner: 0 | 1; gap: number; ko: boolean };

export const WIN_ROUNDS = 5;   // бій триває до нокауту або до стількох виграних раундів

export const power = (f: Fighter) =>
  f.stats.strength * 0.25 + f.stats.speed * 0.2 + f.stats.technique * 0.3 +
  f.stats.stamina * 0.15 + f.stats.toughness * 0.1 -
  f.fatigue * 0.3 + (f.morale - 50) * 0.1
  + masteryOf(f) * 0.06 - Math.max(0, stressOf(f) - 50) * 0.15;


const pct = (m: number) => `${m > 0 ? '+' : ''}${Math.round(m * 100)}%`;

function styleLine(f: Fighter, style: Style, mod: number): string {
  return tx('{0}: {1}, вплив стилю {2}', f.name, styleLabels[style], pct(mod));
}

export function simulateFight(a: Fighter, b: Fighter, kind: RelationKind | null = null, big = false): FightResult {
  const log: string[] = [];

  const brawl = furious(a, b, kind);   // лють: стилі не важать
  const styleA = a.mainStyle;
  const styleB = b.mainStyle;
  const styleModA = styleModifier(styleA, styleB);
  const styleModB = styleModifier(styleB, styleA);
  log.push(styleLine(a, styleA, styleModA));
  log.push(styleLine(b, styleB, styleModB));
  const modA = fightBonus(a, b, styleModA);
  const modB = fightBonus(b, a, styleModB);

  let scoreA = 0, scoreB = 0;
  const styles: [Style, Style] = [styleA, styleB];
  const rounds: RoundResult[] = [];

for (let r = 1; scoreA < WIN_ROUNDS && scoreB < WIN_ROUNDS; r++) {
  const pa = power(a) * (1 + (brawl ? 0 : modA) + motiveBonus(a, b, kind, big)) + (Math.random() - 0.5) * 30;
  const pb = power(b) * (1 + (brawl ? 0 : modB) + motiveBonus(b, a, kind, big)) + (Math.random() - 0.5) * 30;
  const roundWinner = pa > pb ? a : b;
  const roundLoser = roundWinner === a ? b : a;
  const gap = Math.abs(pa - pb);
  const ko = gap > koThreshold(roundWinner, roundLoser, 28 + koShift(kind));
  rounds.push({ winner: pa > pb ? 0 : 1, gap, ko });

  if (ko) {
    log.push(tx('Раунд {0}: {1} нокаутує {2}!', r, roundWinner.name, roundLoser.name));
    return { winnerId: roundWinner.id, loserId: roundLoser.id, method: tx('нокаут у раунді {0}', r), log, styles, rounds };
  }

  if (pa > pb) scoreA++; else scoreB++;
  log.push(tx('Раунд {0}: перемагає {1}', r, roundWinner.name));
}

  const winner = scoreA > scoreB ? a : b;
  const loser = winner === a ? b : a;
  return {
    winnerId: winner.id, loserId: loser.id,
    method: tx('рішення суддів {0}:{1}', Math.max(scoreA, scoreB), Math.min(scoreA, scoreB)), log,
    styles, rounds,
  };
}


export function applyResult(state: GameState, res: FightResult) {
  const w = state.fighters[res.winnerId];
  const l = state.fighters[res.loserId];

  injureAfterFight(w, l, res.method, furious(w, l, kindBetween(state, w.id, l.id)));
  motivesAfterFight(state, w, l);
  w.wins++;
  l.losses++;
  fansAfterFight(w, l, res.method);
  w.stress = Math.min(100, stressOf(w) + 4);
  l.stress = Math.min(100, stressOf(l) + 12);
  changeAuthority(w, 3);
  changeAuthority(l, -3);

  const fw = effectsOf(w.archetype);
  const fl = effectsOf(l.archetype);
  const mine = new Set(state.clubs[state.playerClubId].fighterIds);
  const rw = mine.has(w.id) ? rehabFactor(state) : 1;
  const rl = mine.has(l.id) ? rehabFactor(state) : 1;
  w.fatigue = Math.min(100, w.fatigue + Math.round(15 * fw.fatigue * rw));
  l.fatigue = Math.min(100, l.fatigue + Math.round(25 * fl.fatigue * rl));
  moveMorale(w, Math.round(8 * fw.moraleWin), tx('Перемога над {0} ({1})', l.name, res.method));
  moveMorale(l, -Math.round(10 * fl.moraleLoss), tx('Поразка від {0} ({1})', w.name, res.method));
  recordFight(state, res);
  recordSeasonStats(state, res);
  recordMyFight(state, res);
}