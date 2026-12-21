import type { Fighter, GameState } from './types';
import { styleLabels, styleModifier, type Style } from '../data/styles';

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
  const modA = styleModifier(styleA, styleB);
  const modB = styleModifier(styleB, styleA);
  log.push(styleLine(a, styleA, modA));
  log.push(styleLine(b, styleB, modB));

  let scoreA = 0, scoreB = 0;
  const styles: [Style, Style] = [styleA, styleB];
  const rounds: RoundResult[] = [];

  for (let r = 1; r <= 3; r++) {
    const pa = power(a) * (1 + modA) + (Math.random() - 0.5) * 30;
    const pb = power(b) * (1 + modB) + (Math.random() - 0.5) * 30;
    const roundWinner = pa > pb ? a : b;
    const gap = Math.abs(pa - pb);
    rounds.push({ winner: pa > pb ? 0 : 1, gap, ko: gap > 28 });

    if (gap > 28) {
      const loser = roundWinner === a ? b : a;
      log.push(`Раунд ${r}: ${roundWinner.name} нокаутує ${loser.name}!`);
      return { winnerId: roundWinner.id, loserId: loser.id, method: `нокаут у раунді ${r}`, log, styles, rounds };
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
  w.wins++; l.losses++;
  w.fatigue = Math.min(100, w.fatigue + 15);
  l.fatigue = Math.min(100, l.fatigue + 25);
  w.morale = Math.min(100, w.morale + 8);
  l.morale = Math.max(0, l.morale - 10);
}