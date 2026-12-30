// Живий рейтинг підпілля: суперниці зі списку та твої бійчині, які вже там билися
import { countries } from '../data/names';
import { undergroundRoster } from '../data/underground';
import { ladderFighter, undergroundOf, type UndergroundState } from './underground';
import type { Fighter, GameState } from './types';

export type PitRow = {
  id: string;
  mine: boolean;            // твоя бійчиня
  place?: number;           // номер у списку суперниць (лише для них)
  f: Fighter & { code: string };
};

const ROSTER = () => undergroundRoster.map((_, i) => `ug${i + 1}`);

// У старих збереженнях є тільки найвище здобуте місце: ставимо дівчину на нього
function initial(u: UndergroundState) {
  const rank = ROSTER();
  const fought = Object.entries(u.best ?? {}).sort((a, b) => a[1] - b[1]);
  for (const [id, best] of fought) {
    const old = rank.indexOf(id);
    if (old >= 0) rank.splice(old, 1);
    rank.splice(best - 1, 0, id);
  }
  return { rank, fought: fought.map(([id]) => id) };
}

const stateOf = (u: UndergroundState) =>
  u.rank ? { rank: u.rank, fought: u.fought ?? [] } : initial(u);

// Живі учасниці за порядком: перша тримає яму
export function pitLadder(state: GameState): PitRow[] {
  const u = undergroundOf(state);
  const { rank, fought } = stateOf(u);
  const club = state.clubs[state.playerClubId];
  const rows: PitRow[] = [];
  for (const id of rank) {
    const place = id.startsWith('ug') ? Number(id.slice(2)) : undefined;
    if (fought.includes(id)) {
      if (!club.fighterIds.includes(id)) continue;   // пішла з клубу або загинула
      const f = state.fighters[id];
      const code = place ? undergroundRoster[place - 1][1]
        : countries.find((c) => c.name === f.country)?.code ?? club.code;
      rows.push({ id, mine: true, f: { ...f, code } });
    } else if (place && !u.signed.includes(place) && !u.marks?.[place]?.dead) {
      rows.push({ id, mine: false, place, f: ladderFighter(place, state) });
    }
  }
  return rows;
}

// Місце в рейтингу; хто ще не бився, стоїть після останньої
export function pitPosition(state: GameState, id: string): number {
  const rows = pitLadder(state);
  const i = rows.findIndex((r) => r.id === id);
  return i < 0 ? rows.length + 1 : i + 1;
}

// Твоя дівчина вийшла на підпільний бій: новенька стає в кінець рейтингу
export function enterPit(state: GameState, id: string) {
  const u = state.underground!;
  const { rank, fought } = stateOf(u);
  if (fought.includes(id)) return;
  u.rank = [...rank.filter((x) => x !== id), id];
  u.fought = [...fought, id];
}

// Перемогла ту, що вище: забирає її місце, а та й усі нижче зсуваються на одне
export function climbPit(state: GameState, winnerId: string, loserId: string) {
  const u = state.underground!;
  const rank = [...stateOf(u).rank];
  const from = rank.indexOf(winnerId);
  const to = rank.indexOf(loserId);
  if (from < 0 || to < 0 || to > from) return;
  rank.splice(from, 1);
  rank.splice(to, 0, winnerId);
  u.rank = rank;
}
