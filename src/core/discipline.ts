// З 4-го сезону господарка обирає дисципліну матчу; чужий стиль дає великий штраф
import { t as tx } from '../i18n.svelte';
import { lineupIds } from './lineup';
import { power, simulateFight, type FightResult } from './fight';
import { allStyles, styleLabels, type Style } from '../data/styles';
import type { Fighter, GameState, RelationKind } from './types';

export const DISCIPLINE_FROM = 4;
export const PENALTY_MIN = 30;
export const PENALTY_MAX = 40;

export const disciplineRules = (state: GameState) => state.league.season >= DISCIPLINE_FROM;

const lineupOf = (state: GameState, clubId: string) => lineupIds(state, clubId).map((id) => state.fighters[id]);
const strongest = (list: Fighter[]) => [...list].sort((a, b) => power(b) - power(a))[0];

// Хто найкраще підходить: володарка стилю, а якщо такої немає, то найсильніша (зі штрафом)
export function bestFor(state: GameState, clubId: string, style: Style): Fighter {
  const list = lineupOf(state, clubId);
  return strongest(list.filter((f) => f.mainStyle === style)) ?? strongest(list);
}

export const hasStyle = (state: GameState, clubId: string, style: Style) =>
  lineupOf(state, clubId).some((f) => f.mainStyle === style);

// Копія на один бій: чужа дисципліна знімає 30–40 з кожної характеристики
export function adapt(f: Fighter, style: Style): Fighter {
  if (f.mainStyle === style) return f;
  const penalty = PENALTY_MIN + Math.floor(Math.random() * (PENALTY_MAX - PENALTY_MIN + 1));
  const stats = { ...f.stats };
  for (const key of Object.keys(stats) as (keyof typeof stats)[]) stats[key] = Math.max(1, stats[key]! - penalty);
  return { ...f, mainStyle: style, stats };
}

// a і b уже пропущені через adapt
export function fightIn(
  realA: Fighter, realB: Fighter, a: Fighter, b: Fighter, style: Style, kind: RelationKind | null,
): FightResult {
  const res = simulateFight(a, b, kind);
  const off = [realA, realB].filter((f) => f.mainStyle !== style);
  res.log.unshift(tx('Дисципліна: {0}', styleLabels[style]),
    ...off.map((f) => tx('{0} не володіє цим стилем: усі характеристики різко нижчі.', f.name)));
  return res;
}

// Вибір бота-господаря: частіше та дисципліна, де його перевага над гостями найбільша
export function botStyle(state: GameState, homeId: string, awayId: string): Style {
  const own = allStyles.filter((s) => hasStyle(state, homeId, s));
  const weights = own.map((s) => {
    const theirs = bestFor(state, awayId, s);
    const reply = power(theirs) - (theirs.mainStyle === s ? 0 : (PENALTY_MIN + PENALTY_MAX) / 2);
    return Math.exp((power(bestFor(state, homeId, s)) - reply) / 12);
  });
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  return own.find((_, i) => (r -= weights[i]) < 0) ?? own[own.length - 1];
}
