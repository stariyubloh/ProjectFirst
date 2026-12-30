import { lineupIds } from './lineup';
import type { GameState, LeagueMatch, LeagueState, Standing } from './types';
import { simulateFight, applyResult, power, type FightResult } from './fight';
import { kindBetween } from './relations';
import { inductSeason } from './hall';
import { disciplineRules, botStyle, bestFor, adapt, fightIn } from './discipline';
import type { Style } from '../data/styles';
import type { HallEntry } from './types';

export const POINTS_PER_WIN = 3;

export const PRIZES = [
  206000, 165000, 132000, 105000, 84000, 67000, 54000, 43000,
  35000, 28000, 22000, 18000, 14000, 11000, 9000, 7000,
];
export const prizeFor = (place: number) => PRIZES[Math.min(place, PRIZES.length) - 1];

const emptyStanding = (): Standing => ({
  played: 0, wins: 0, losses: 0, roundsWon: 0, roundsLost: 0, points: 0,
});

const freshStandings = (ids: string[]) =>
  Object.fromEntries(ids.map((id) => [id, emptyStanding()])) as Record<string, Standing>;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const MEETINGS = 2;   



// Одне коло: кожен клуб грає з кожним по одному разу
function singleCycle(clubIds: string[]): LeagueMatch[][] {
  const ids = [...clubIds];
  const n = ids.length;
  const rounds: LeagueMatch[][] = [];
  for (let r = 0; r < n - 1; r++) {
    const round: LeagueMatch[] = [];
    for (let i = 0; i < n / 2; i++) {
      const a = ids[i];
      const b = ids[n - 1 - i];
      round.push(r % 2 === 0 ? { home: a, away: b } : { home: b, away: a });
    }
    rounds.push(round);
    ids.splice(1, 0, ids.pop()!);
  }
  return rounds;
}

// Сезон: MEETINGS кіл, у кожному колі тури перемішані, у непарних колах дім і гості міняються
export function makeSchedule(clubIds: string[]): LeagueMatch[][] {
  const base = singleCycle(clubIds);
  const all: LeagueMatch[][] = [];
  for (let c = 0; c < MEETINGS; c++) {
    const cycle = shuffle(base).map((round) =>
      round.map((m) => (c % 2 === 1 ? { home: m.away, away: m.home } : m)),
    );
    all.push(...cycle);
  }
  return all;
}

export function createLeague(clubIds: string[]): LeagueState {
  return {
    season: 1, round: 0,
    schedule: makeSchedule(shuffle(clubIds)),
    standings: freshStandings(clubIds),
    champions: [],
    myResults: {},
  };
}

// Матч клубу в поточному турі
export function currentMatchOf(state: GameState, clubId: string): LeagueMatch | null {
  const round = state.league.schedule[state.league.round] ?? [];
  return round.find((m) => m.home === clubId || m.away === clubId) ?? null;
}

// Рахунок за раундами береться з тексту результату: «рішення суддів 5:3», нокаут = 5:0
function roundsOf(res: FightResult): [number, number] {
  const m = /(\d+):(\d+)/.exec(res.method);
  return m ? [Number(m[1]), Number(m[2])] : [5, 0];
}

export function recordMatch(state: GameState, winnerClub: string, loserClub: string, res: FightResult) {
  const [w, l] = roundsOf(res);
  const W = state.league.standings[winnerClub];
  const L = state.league.standings[loserClub];
  W.played++; W.wins++; W.points += POINTS_PER_WIN; W.roundsWon += w; W.roundsLost += l;
  L.played++; L.losses++; L.roundsWon += l; L.roundsLost += w;
  const me = state.playerClubId;
  if (winnerClub === me || loserClub === me) {
    state.league.myResults[state.league.round] = winnerClub === me ? 'W' : 'L';
  }
}

// Провести бій, застосувати наслідки для бійчинь і записати в таблицю
export function resolveMatch(
  state: GameState, clubA: string, fighterA: string, clubB: string, fighterB: string, style?: Style,
): FightResult {
  const a = state.fighters[fighterA];
  const b = state.fighters[fighterB];
  const kind = kindBetween(state, fighterA, fighterB);
  const res = style ? fightIn(a, b, adapt(a, style), adapt(b, style), style, kind) : simulateFight(a, b, kind);
  applyResult(state, res);
  const aWon = res.winnerId === fighterA;
  recordMatch(state, aWon ? clubA : clubB, aWon ? clubB : clubA, res);
  return res;
}

function bestFighter(state: GameState, clubId: string): string {
  const ids = lineupIds(state, clubId);
  return ids.reduce((best, id) =>
    power(state.fighters[id]) > power(state.fighters[best]) ? id : best, ids[0]);
}

// Усі матчі поточного туру, крім матчу гравця
export function playOtherMatches(state: GameState, playerClubId: string) {
  for (const m of state.league.schedule[state.league.round] ?? []) {
    if (m.home === playerClubId || m.away === playerClubId) continue;
    if (disciplineRules(state)) {
      const style = botStyle(state, m.home, m.away);
      resolveMatch(state, m.home, bestFor(state, m.home, style).id, m.away, bestFor(state, m.away, style).id, style);
    } else {
      resolveMatch(state, m.home, bestFighter(state, m.home), m.away, bestFighter(state, m.away));
    }
  }
}

export type TableRow = Standing & { clubId: string; diff: number };

export function tableOf(league: LeagueState): TableRow[] {
  return Object.entries(league.standings)
    .map(([clubId, s]) => ({ ...s, clubId, diff: s.roundsWon - s.roundsLost }))
    .sort((a, b) =>
      b.points - a.points || b.diff - a.diff || b.roundsWon - a.roundsWon ||
      a.clubId.localeCompare(b.clubId));
}

// Топ за всі завершені сезони: очки, далі перемоги й різниця раундів
export function allTimeTableOf(league: LeagueState): TableRow[] {
  return Object.keys(league.standings)
    .map((clubId) => {
      const s = league.allTime?.[clubId] ?? emptyStanding();
      return { ...s, clubId, diff: s.roundsWon - s.roundsLost };
    })
    .sort((a, b) =>
      b.points - a.points || b.wins - a.wins || b.diff - a.diff || a.clubId.localeCompare(b.clubId));
}

// Додати підсумки сезону до загального топу
function addToAllTime(lg: LeagueState) {
  lg.allTime ??= {};
  for (const [clubId, s] of Object.entries(lg.standings)) {
    lg.allTime[clubId] ??= emptyStanding();
    const total = lg.allTime[clubId];
    for (const key of Object.keys(s) as (keyof Standing)[]) total[key] += s[key];
  }
  lg.allTimeSeasons = (lg.allTimeSeasons ?? 0) + 1;
}

export type SeasonPayout = { clubId: string; place: number; prize: number };

// Перейти до наступного туру; після останнього починається новий сезон.
// Повертає виплати за сезон, якщо він щойно завершився.
export function finishRound(state: GameState): SeasonPayout[] | null {
  const lg = state.league;
  lg.round++;
  if (lg.round < lg.schedule.length) return null;

  const table = tableOf(lg);
  const payouts = table.map((row, i) => ({
    clubId: row.clubId, place: i + 1, prize: prizeFor(i + 1),
  }));
  for (const p of payouts) if (p.clubId !== state.playerClubId) state.clubs[p.clubId].money += p.prize;   // твій клуб фінансують спонсори

   if (lg.round >= lg.schedule.length) {
  lg.champions.push({ season: lg.season, clubId: table[0].clubId });
   }
      inductSeason(state, lg.season, tableOf(lg)[0].clubId);
    state.seasonStats = {};
  addToAllTime(lg);
  lg.season++;
  lg.round = 0;
  lg.myResults = {};
  const ids = Object.keys(state.clubs);
  lg.standings = freshStandings(ids);
  lg.schedule = makeSchedule(shuffle(ids));
  return payouts;

   
}