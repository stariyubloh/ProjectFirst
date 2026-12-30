import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import { kindBetween } from './relations';
import type { GameState, Fighter } from './types';
import { simulateFight, type FightResult } from './fight';
import { changeAuthority } from './authority';
import { cupPool } from './lineup';
import { sponsorCup } from './sponsors';
import { rewardCup } from './trophies';

export type CupKind = 'solo' | 'team';
export type CupMatch = { a: number; b: number; winner?: number; score?: string }; // індекси учасників
export type Bracket = {
  kind: CupKind; season: number;
  entries: { clubId: string; ids: string[] }[];
  rounds: CupMatch[][];
  champion?: number;
};
export type CupState = {
  pending: { kind: CupKind; season: number }[];
  active: Bracket | null;
  past: { kind: CupKind; season: number; club: string; names: string }[];
};
export type CupFight = { a: Fighter; b: Fighter; res: FightResult; codes: [string, string]; title: string };

export const CUP_NAMES: Record<CupKind, string> = { solo: tx('Чемпіонат світу'), team: tx('Командний чемпіонат 3×3') };
export const SIZE: Record<CupKind, number> = { solo: 1, team: 3 };
export const CUP_MORALE = 15;   // мораль усієї команди-переможниці

const empty = (): CupState => ({ pending: [], active: null, past: [] });
export const cupsOf = (s: GameState) => s.cups ?? empty();
const shuffle = <T>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

export const roundName = (matches: number) =>
  matches === 1 ? tx('Фінал') : matches === 2 ? tx('Півфінал') : tx('1/{0} фіналу', matches);

// Кінець сезону: особистий турнір щоразу, командний кожен другий
export function scheduleCups(state: GameState, season: number) {
  const c = (state.cups ??= empty());
  const kinds: CupKind[] = season % 2 === 0 ? ['solo', 'team'] : ['solo'];
  c.pending = [...c.pending.filter((p) => !kinds.includes(p.kind)), ...kinds.map((kind) => ({ kind, season }))];
}

export function startCup(state: GameState, kind: CupKind, ids: string[]): boolean {
  const c = state.cups;
  const next = c?.pending.find((p) => p.kind === kind);
  const mine = state.clubs[state.playerClubId];
  if (!c || !next || (c.active && c.active.champion === undefined)) return false;
  const allowed = cupPool(state, mine.id, SIZE[kind]).map((f) => f.id);
  if (new Set(ids).size !== SIZE[kind] || !ids.every((id) => allowed.includes(id))) return false;

  // кожен суперник виставляє своїх найсильніших
  const entries = Object.values(state.clubs).map((club) => ({
    clubId: club.id,
    ids: club.id === mine.id ? ids
      : cupPool(state, club.id, SIZE[kind]).slice(0, SIZE[kind]).map((f) => f.id),
  }));
  const order = shuffle(entries.map((_, i) => i));
  const first: CupMatch[] = [];
  for (let i = 0; i + 1 < order.length; i += 2) first.push({ a: order[i], b: order[i + 1] });

  c.active = { kind, season: next.season, entries, rounds: [first] };
  c.pending = c.pending.filter((p) => p !== next);
  return true;
}

// Грає весь раунд і повертає бої твоєї команди для перегляду
// only: зіграти один матч раунду; без нього грається весь раунд
export function playCupRound(state: GameState, only?: number): CupFight[] {
  const c = state.cups;
  const b = c?.active;
  if (!c || !b || b.champion !== undefined) return [];
  const round = b.rounds[b.rounds.length - 1];
  const shown: CupFight[] = [];

  const isMine = (m: CupMatch) => [m.a, m.b].some((i) => b.entries[i].clubId === state.playerClubId);
  // коли твоїх незіграних не лишається, решта раунду дограється разом із цим матчем
  const solo = only !== undefined && round.some((m, i) => i !== only && m.winner === undefined && isMine(m));
  for (const m of solo ? [round[only!]] : round) {
    if (m.winner !== undefined) continue;
    const [ea, eb] = [b.entries[m.a], b.entries[m.b]];
    const mine = [ea, eb].some((e) => e.clubId === state.playerClubId);
    let wa = 0, wb = 0;
    ea.ids.forEach((id, i) => {
      // копії без втоми: турнір не виснажує
      const x = { ...state.fighters[id], fatigue: 0 };
      const y = { ...state.fighters[eb.ids[i]], fatigue: 0 };
      // хто вже не виступає, той програє без бою
      if (x.retired || y.retired) { if (x.retired) wb++; else wa++; return; }
      const res = simulateFight(x, y, kindBetween(state, x.id, y.id), true);
      if (res.winnerId === x.id) wa++; else wb++;
      if (mine) {
        shown.push({ a: x, b: y, res, codes: [state.clubs[ea.clubId].code, state.clubs[eb.clubId].code],
          title: `${CUP_NAMES[b.kind]} · ${roundName(round.length)}` });
      }
    });
    m.winner = wa > wb ? m.a : m.b;
    m.score = `${wa}:${wb}`;
  }

  if (round.some((m) => m.winner === undefined)) return shown;
  if (round.length === 1) finishCup(state, c, b, round[0].winner!);
  else {
    const next: CupMatch[] = [];
    for (let i = 0; i + 1 < round.length; i += 2) next.push({ a: round[i].winner!, b: round[i + 1].winner! });
    b.rounds.push(next);
  }
  return shown;
}

function finishCup(state: GameState, c: CupState, b: Bracket, winner: number) {
  b.champion = winner;
  const entry = b.entries[winner];
  for (const id of state.clubs[entry.clubId].fighterIds) {
    const f = state.fighters[id];
    moveMorale(f, CUP_MORALE, tx('Клуб виграв турнір'));
  }
  if (entry.clubId === state.playerClubId) sponsorCup(state, b.kind);
  entry.ids.forEach((id) => changeAuthority(state.fighters[id], 10));
  rewardCup(state, b.kind, b.season, entry.clubId, entry.ids);
  c.past.push({ kind: b.kind, season: b.season, club: state.clubs[entry.clubId].name,
    names: entry.ids.map((id) => state.fighters[id].name).join(', ') });
}
