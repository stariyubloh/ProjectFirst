import { t as tx } from '../i18n.svelte';
import type { Fighter, GameState, HallEntry, SeasonStat } from './types';
import type { FightResult } from './fight';
import { ovrOf } from './rating';

export const MIN_FIGHTS = 3;   // мінімум боїв, щоб претендувати на Зал слави

export const POINTS = { win: 10, knockout: 5, roundWon: 1, roundLost: -1, loss: -2 } as const;

export const emptyStat = (): SeasonStat => ({
  fights: 0, wins: 0, losses: 0, knockouts: 0, roundsWon: 0, roundsLost: 0,
});

export const scoreOf = (s: SeasonStat) =>
  s.wins * POINTS.win + s.knockouts * POINTS.knockout +
  s.roundsWon * POINTS.roundWon + s.roundsLost * POINTS.roundLost +
  s.losses * POINTS.loss;

function statOf(state: GameState, id: string): SeasonStat {
  if (!state.seasonStats[id]) state.seasonStats[id] = emptyStat();
  return state.seasonStats[id];
}

// Статистика за всю гру; ім'я й портрет зберігаємо, щоб не губити тих, хто пішов
function careerOf(state: GameState, id: string) {
  const all = (state.career ??= {});
  const f = state.fighters[id];
  return (all[id] ??= { ...emptyStat(), name: f.name, portrait: f.portrait });
}

// У старих збереженнях відомі лише перемоги й поразки кожної дівчини
export function seedCareer(state: GameState) {
  if (state.career) return;
  state.career = {};
  for (const f of Object.values(state.fighters)) {
    if (f.wins + f.losses === 0) continue;
    Object.assign(careerOf(state, f.id), { fights: f.wins + f.losses, wins: f.wins, losses: f.losses });
  }
}

// Викликається після кожного бою в applyResult
export function recordSeasonStats(state: GameState, res: FightResult) {
  const knockout = /нокаут|knockout/i.test(res.method);
  const m = /(\d+):(\d+)/.exec(res.method);
  const won = knockout || !m ? 5 : Number(m[1]);    // нокаут вважається рахунком 5:0
  const lost = knockout || !m ? 0 : Number(m[2]);

  // той самий бій іде і в сезонну, і в загальну статистику
  for (const w of [statOf(state, res.winnerId), careerOf(state, res.winnerId)]) {
    w.fights++; w.wins++; w.roundsWon += won; w.roundsLost += lost;
    if (knockout) w.knockouts++;
  }
  for (const l of [statOf(state, res.loserId), careerOf(state, res.loserId)]) {
    l.fights++; l.losses++; l.roundsWon += lost; l.roundsLost += won;
  }
}

export type SeasonRow = SeasonStat & { id: string; score: number };

export function seasonTable(
  stats: Record<string, SeasonStat>, fighters: Record<string, Fighter>,
): SeasonRow[] {
  return Object.entries(stats)
    .filter(([id, s]) => s.fights > 0 && !!fighters[id])
    .map(([id, s]) => ({ ...s, id, score: scoreOf(s) }))
    .sort((a, b) =>
      b.score - a.score || b.wins - a.wins || b.knockouts - a.knockouts || a.id.localeCompare(b.id));
}

// Кінець сезону: найкраща бійчиня потрапляє в Зал слави
export function inductSeason(
  state: GameState, season: number, championClubId: string | null,
): HallEntry | null {
  const table = seasonTable(state.seasonStats, state.fighters);
  const eligible = table.filter((r) => r.fights >= MIN_FIGHTS);
  const pool = eligible.length ? eligible : table;
  const best = pool[0];
  if (!best) return null;

  const f = state.fighters[best.id];
  const club = Object.values(state.clubs).find((c) => c.fighterIds.includes(f.id));

  const entry: HallEntry = {
    season,
    fighterId: f.id, name: f.name, country: f.country, portrait: f.portrait,
    clubName: club?.name ?? tx('Вільна агентка'),
    clubCode: club?.code ?? null,
    championClub: championClubId ? (state.clubs[championClubId]?.name ?? null) : null,
    age: f.age, ovr: ovrOf(f), potential: f.potential, archetype: f.archetype,
    stat: {
      fights: best.fights, wins: best.wins, losses: best.losses,
      knockouts: best.knockouts, roundsWon: best.roundsWon, roundsLost: best.roundsLost,
    },
    score: best.score,
    runnersUp: pool.slice(1, 3).map((r) => ({ name: state.fighters[r.id].name, score: r.score })),
  };
  state.hallOfFame.push(entry);
  return entry;
}