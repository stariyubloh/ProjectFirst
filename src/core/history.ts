import type { GameState, SeasonStat } from './types';
import type { FightResult } from './fight';
import { emptyStat, scoreOf } from './hall';

export type MyFight = {
  season: number; week: number;
  meId: string; meName: string; oppName: string; oppClub: string;
  oppId?: string;   // у старих збереженнях немає
  won: boolean; method: string;
};

// Викликається з applyResult: запам'ятовує бої твого клубу
export function recordMyFight(state: GameState, res: FightResult) {
  const clubs = Object.values(state.clubs);
  const mine = state.clubs[state.playerClubId].fighterIds;
  const won = mine.includes(res.winnerId);
  if (!won && !mine.includes(res.loserId)) return;
  const meId = won ? res.winnerId : res.loserId;
  const oppId = won ? res.loserId : res.winnerId;
  if (!state.myFights) state.myFights = [];   // інакше перший бій губиться (проксі Svelte)
  state.myFights.push({
    season: state.league.season, week: state.week,
    meId, meName: state.fighters[meId].name,
    oppId,
    oppName: state.fighters[oppId].name,
    oppClub: clubs.find((c) => c.fighterIds.includes(oppId))?.name ?? '—',
    won, method: res.method,
  });
}

export type GirlRow = SeasonStat & { id: string; name: string; score: number };

// Підсумок по кожній дівчині за сезон; перша в списку — найкраща
export function girlsOf(fights: MyFight[]): GirlRow[] {
  const rows: Record<string, GirlRow> = {};
  for (const f of fights) {
    const r = (rows[f.meId] ??= { ...emptyStat(), id: f.meId, name: f.meName, score: 0 });
    const knockout = /нокаут|knockout/i.test(f.method);
    const m = /(\d+):(\d+)/.exec(f.method);
    const top = knockout || !m ? 5 : Number(m[1]);
    const low = knockout || !m ? 0 : Number(m[2]);
    r.fights++;
    if (f.won) r.wins++; else r.losses++;
    if (f.won && knockout) r.knockouts++;
    r.roundsWon += f.won ? top : low;
    r.roundsLost += f.won ? low : top;
  }
  return Object.values(rows)
    .map((r) => ({ ...r, score: scoreOf(r) }))
    .sort((a, b) => b.score - a.score || b.wins - a.wins);
}