import { t as tx } from '../i18n.svelte';
// Підпільні турніри на вибування: на 8 (одна твоя) і на 16 (дві твої)
import type { GameState, Fighter } from './types';
import { undergroundRoster } from '../data/underground';
import { ladderFighter, undergroundOf, dieInPit } from './underground';
import { simulateFight, type FightResult } from './fight';
import { injureAfterFight } from './injuries';
import { moveMorale } from './morale';
import { changeAuthority } from './authority';
import { enterPit, climbPit } from './pitRank';

export type PitSize = 8 | 16;
export const PIT_CUPS: Record<PitSize, { name: string; mine: number; prize: number }> = {
  8: { name: tx('Випробування'), mine: 1, prize: 100000 },
  16: { name: tx('М’ясорубка'), mine: 2, prize: 300000 },
};
export const PIT_CUP_DEATH = 1 / 10;   // для переможеної: і твоєї, і суперниці

export type PitEntry = { me: string; name: string } | { place: number; name: string };
export type PitCup = {
  size: PitSize; season: number;
  entries: PitEntry[];
  rounds: { a: number; b: number; winner?: number }[][];
  champion?: number;
};
export type PitFight = { a: Fighter; b: Fighter; res: FightResult };

const shuffle = <T>(x: T[]) => [...x].sort(() => Math.random() - 0.5);
export const running = (state: GameState) => !!state.pitCup && state.pitCup.champion === undefined;

// вільні суперниці рейтингу: живі, не підписані, не травмовані
function available(state: GameState) {
  const u = undergroundOf(state);
  return undergroundRoster.map((_, i) => i + 1).filter((p) =>
    !u.signed.includes(p) && !u.marks?.[p]?.dead && !ladderFighter(p, state).injury);
}

export function pitBlock(state: GameState, size: PitSize): string | null {
  const u = undergroundOf(state);
  if (running(state)) return tx('Спершу дограй поточний турнір.');
  if (u.pending) return tx('Спершу виріши долю переможеної.');
  if (u.lastWeek === state.week) return tx('Цього тижня бій уже був.');
  if (u.cupSeason?.[size] === state.league.season) return tx('Цього сезону турнір уже проведено.');
  if (available(state).length < size - PIT_CUPS[size].mine) return tx('Не вистачає суперниць.');
  return null;
}

export function startPitCup(state: GameState, size: PitSize, ids: string[]): boolean {
  const { mine } = PIT_CUPS[size];
  const squad = state.clubs[state.playerClubId].fighterIds;
  if (pitBlock(state, size) || new Set(ids).size !== mine) return false;
  if (!ids.every((id) => squad.includes(id) && !state.fighters[id].injury)) return false;

  const others: PitEntry[] = shuffle(available(state)).slice(0, size - mine)
    .map((place) => ({ place, name: ladderFighter(place, state).name }));
  const entries = shuffle(others);
  // твої в різних половинах сітки: зустрітися можуть лише у фіналі
  ids.forEach((id, i) => entries.splice(i * (size / 2), 0, { me: id, name: state.fighters[id].name }));
  const first = Array.from({ length: size / 2 }, (_, i) => ({ a: i * 2, b: i * 2 + 1 }));

  state.pitCup = { size, season: state.league.season, entries, rounds: [first] };
  if (!state.underground) state.underground = undergroundOf(state);
  const u = state.underground;
  u.lastWeek = state.week;
  (u.cupSeason ??= {})[size] = state.league.season;
  return true;
}

// твоя бійчиня вибуває, якщо пішла з клубу або травмована
const present = (state: GameState, e: PitEntry) =>
  !('me' in e) || (state.clubs[state.playerClubId].fighterIds.includes(e.me) && !state.fighters[e.me].injury);

const fighterOf = (state: GameState, e: PitEntry): Fighter =>
  'me' in e ? { ...state.fighters[e.me], fatigue: 0 } : ladderFighter(e.place, state);

// Грає один раунд. Результати зараховуються одразу, тому переграти не вийде
export function playPitRound(state: GameState, only?: number): { fights: PitFight[]; news: string[]; deaths: string[] } {
  const fights: PitFight[] = [], news: string[] = [], deaths: string[] = [];
  const cup = state.pitCup;
  if (!cup || cup.champion !== undefined) return { fights, news, deaths };
  const round = cup.rounds[cup.rounds.length - 1];

  const isMine = (m: { a: number; b: number }) => 'me' in cup.entries[m.a] || 'me' in cup.entries[m.b];
  const solo = only !== undefined && round.some((m, i) => i !== only && m.winner === undefined && isMine(m));
  for (const m of solo ? [round[only!]] : round) {
    if (m.winner !== undefined) continue;
    const ea = cup.entries[m.a], eb = cup.entries[m.b];
    const hasMine = 'me' in ea || 'me' in eb;
    if (!present(state, ea) || !present(state, eb)) { m.winner = present(state, ea) ? m.a : m.b; continue; }

    const a = fighterOf(state, ea), b = fighterOf(state, eb);
    const res = simulateFight(a, b, null, true);
    res.method = res.method.replace(tx('рішення суддів'), tx('за раундами'));
    const aWon = res.winnerId === a.id;
    m.winner = aWon ? m.a : m.b;
    if (!hasMine) continue;
    fights.push({ a, b, res });
    const won = 'me' in (aWon ? ea : eb);
    (state.underground!.log ??= []).push({ season: state.league.season, week: state.week, won,
      text: tx('{0}: {1} перемогла {2}', PIT_CUPS[cup.size].name, (aWon ? ea : eb).name, (aWon ? eb : ea).name) });

    const [win, lose] = aWon ? [ea, eb] : [eb, ea];
    // рейтинг: обидві твої учасниці потрапляють у нього, переможниця піднімається
    const idOf = (e: PitEntry) => ('me' in e ? e.me : `ug${e.place}`);
    for (const e of [ea, eb]) if ('me' in e) enterPit(state, e.me);
    if ('me' in win) climbPit(state, win.me, idOf(lose));
    const friendly = 'me' in ea && 'me' in eb;   // свої між собою не гинуть
    if ('me' in win) {
      const f = state.fighters[win.me];
      f.wins++;
      changeAuthority(f, 3);
      moveMorale(f, 8, tx('Перемога в підпільному турнірі над {0}', lose.name));
    }
    if ('me' in lose) {
      const f = state.fighters[lose.me];
      f.losses++;
      f.fatigue = Math.min(100, f.fatigue + 30);
      if (!friendly && Math.random() < PIT_CUP_DEATH) deaths.push(dieInPit(state, f, win.name));
      else {
        moveMorale(f, -10, tx('Поразка в підпільному турнірі від {0}', win.name));
        injureAfterFight({ ...(aWon ? a : b) }, f, res.method);
      }
    } else if (Math.random() < PIT_CUP_DEATH) {
      ((state.underground!.marks ??= {})[lose.place] ??= {}).dead = true;
      news.push(tx('{0} не пережила бою з {1}.', lose.name, win.name));
    }
  }

  if (round.some((m) => m.winner === undefined)) return { fights, news, deaths };
  if (round.length === 1) finish(state, cup, round[0].winner!, news);
  else {
    cup.rounds.push(Array.from({ length: round.length / 2 }, (_, i) =>
      ({ a: round[i * 2].winner!, b: round[i * 2 + 1].winner! })));
  }
  return { fights, news, deaths };
}

function finish(state: GameState, cup: PitCup, winner: number, news: string[]) {
  cup.champion = winner;
  const e = cup.entries[winner];
  const info = PIT_CUPS[cup.size];
  if ('me' in e) {
    state.clubs[state.playerClubId].money += info.prize;
    const f = state.fighters[e.me];
    // новий масив, а не push: у $state перший запис у щойно створений масив губиться
    f.pitWins = [...(f.pitWins ?? []), { size: cup.size, season: cup.season }];
    news.push(tx('{0} виграла «{1}»: клуб отримує ${2}.', e.name, info.name, info.prize));
  } else news.push(tx('«{0}» виграла {1}.', info.name, e.name));
}
