import type { Fighter, GameState } from './types';
import { styleLabels, styleModifier, type Style } from '../data/styles';
import { fightBonus, koThreshold, effectsOf } from '../data/archtypes';

export type FightResult = {
  winnerId: string;
  loserId: string;
  method: string;
  log: string[];
  styles: [Style, Style];   // стилі, обрані на бій: [a, b]
  rounds: RoundResult[];    // перебіг по раундах, для вікна бою
};

export type RoundResult = { winner: 0 | 1; gap: number; ko: boolean };

export const power = (f: Fighter) =>
  f.stats.strength * 0.25 + f.stats.speed * 0.2 + f.stats.technique * 0.3 +
  f.stats.stamina * 0.15 + f.stats.toughness * 0.1 -
  f.fatigue * 0.3 + (f.morale - 50) * 0.1;

// Другорядний стиль обираємо лише якщо він строго кращий проти основного стилю суперниці
function chooseStyle(f: Fighter, opponent: Fighter): Style {
  const mainMod = styleModifier(f.mainStyle, opponent.mainStyle);
  const secondMod = styleModifier(f.secondStyle, opponent.mainStyle);
  return secondMod > mainMod ? f.secondStyle : f.mainStyle;
}

const pct = (m: number) => `${m > 0 ? '+' : ''}${Math.round(m * 100)}%`;

function styleLine(f: Fighter, style: Style, mod: number): string {
  const tag = style === f.mainStyle ? '' : ' (другорядний)';
  return `${f.name}: ${styleLabels[style]}${tag}, вплив стилю ${pct(mod)}`;
}

export function simulateFight(a: Fighter, b: Fighter): FightResult {
  const log: string[] = [];

  const styleA = chooseStyle(a, b);
  const styleB = chooseStyle(b, a);
  const styleModA = styleModifier(styleA, styleB);
  const styleModB = styleModifier(styleB, styleA);
  log.push(styleLine(a, styleA, styleModA));
  log.push(styleLine(b, styleB, styleModB));
  const modA = fightBonus(a, b, styleModA);
  const modB = fightBonus(b, a, styleModB);

  let scoreA = 0, scoreB = 0;
  const styles: [Style, Style] = [styleA, styleB];
  const rounds: RoundResult[] = [];

for (let r = 1; r <= 3; r++) {
  const pa = power(a) * (1 + modA) + (Math.random() - 0.5) * 30;
  const pb = power(b) * (1 + modB) + (Math.random() - 0.5) * 30;
  const roundWinner = pa > pb ? a : b;
  const roundLoser = roundWinner === a ? b : a;
  const gap = Math.abs(pa - pb);
  const ko = gap > koThreshold(roundWinner, roundLoser);
  rounds.push({ winner: pa > pb ? 0 : 1, gap, ko });

  if (ko) {
    log.push(`Раунд ${r}: ${roundWinner.name} нокаутує ${roundLoser.name}!`);
    return { winnerId: roundWinner.id, loserId: roundLoser.id, method: `нокаут у раунді ${r}`, log, styles, rounds };
  }

  if (pa > pb) scoreA++; else scoreB++;
  log.push(`Раунд ${r}: перемагає ${roundWinner.name}`);
}

  const winner = scoreA > scoreB ? a : b;
  const loser = winner === a ? b : a;
  return {
    winnerId: winner.id, loserId: loser.id,
    method: `рішення суддів ${Math.max(scoreA, scoreB)}:${Math.min(scoreA, scoreB)}`, log,
    styles, rounds,
  };
}

export function applyResult(state: GameState, res: FightResult) {
  const w = state.fighters[res.winnerId];
  const l = state.fighters[res.loserId];

  w.wins++;
  l.losses++;

  const fw = effectsOf(w.archetype);
  const fl = effectsOf(l.archetype);
  w.fatigue = Math.min(100, w.fatigue + Math.round(15 * fw.fatigue));
  l.fatigue = Math.min(100, l.fatigue + Math.round(25 * fl.fatigue));
  w.morale = Math.min(100, w.morale + Math.round(8 * fw.moraleWin));
  l.morale = Math.max(0, l.morale - Math.round(10 * fl.moraleLoss));
}

