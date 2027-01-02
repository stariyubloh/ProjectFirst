// Нагороди за перемоги: кубок ліги дістається клубу, кубок турніру кожній переможниці
import { t as tx } from '../i18n.svelte';
import { en } from '../i18n.en';
import { moveMorale } from './morale';
import { fansOf } from './press';
import { maxStat } from './rating';
import type { Fighter, GameState } from './types';
import type { CupKind } from './cups';

export const LEAGUE_REWARD = { money: 30000, fans: 5, morale: 10 };
export const CUP_REWARD: Record<CupKind, { money: number; fans: number; stat: number }> = {
  solo: { money: 15000, fans: 15, stat: 2 },
  team: { money: 24000, fans: 8, stat: 1 },
};

const addFans = (f: Fighter, by: number) => { f.fans = Math.min(100, fansOf(f) + by); };

// Твій клуб отримує гроші, а дівчата фанатів і мораль. ШІ-клуби вже мають свої призові за місце.
export function rewardLeague(state: GameState, championClubId: string): string | null {
  if (championClubId !== state.playerClubId) return null;
  const club = state.clubs[championClubId];
  club.money += LEAGUE_REWARD.money;
  for (const id of club.fighterIds) {
    const f = state.fighters[id];
    addFans(f, LEAGUE_REWARD.fans);
    moveMorale(f, LEAGUE_REWARD.morale, tx('Клуб виграв лігу'));
  }
  return tx('🏆 Кубок ліги твій! +${0}, дівчатам фанати +{1} і мораль +{2}.',
    LEAGUE_REWARD.money, LEAGUE_REWARD.fans, LEAGUE_REWARD.morale);
}

// Переможниці турніру: особистий кубок, фанати та досвід (характеристики в межах стелі)
export function rewardCup(state: GameState, kind: CupKind, season: number, clubId: string, ids: string[]) {
  const reward = CUP_REWARD[kind];
  const club = state.clubs[clubId];
  for (const id of ids) {
    const f = state.fighters[id];
    // новий масив, а не push: у $state перший запис у щойно створений масив губиться
    f.cups = [...(f.cups ?? []), { kind, season, club: club.name }];
    addFans(f, reward.fans);
    for (const key of Object.keys(f.stats) as (keyof Fighter['stats'])[]) {
      f.stats[key] = Math.max(f.stats[key]!, Math.min(maxStat(f, key), f.stats[key]! + reward.stat));
    }
  }
  if (clubId === state.playerClubId) club.money += reward.money;
}

// Повертає кубки, які попередня версія не записала: історія турнірів їх пам'ятає
export function restoreCups(state: GameState) {
  restorePitWins(state);
  for (const { kind, season, club, names } of state.cups?.past ?? []) {
    const squad = Object.values(state.clubs).find((c) => c.name === club)?.fighterIds ?? [];
    for (const name of names.split(', ')) {
      const same = Object.values(state.fighters).filter((f) => f.name === name);
      const f = same.find((x) => squad.includes(x.id)) ?? same[0];
      if (!f || f.cups?.some((c) => c.kind === kind && c.season === season)) continue;
      f.cups = [...(f.cups ?? []), { kind, season, club }];
    }
  }
}

// Підпільні перемоги зі старих збережень: чемпіонка виграла в турнірі всі свої раунди
function restorePitWins(state: GameState) {
  const sizes = [[8, 'Випробування'], [16, 'М’ясорубка']] as const;
  const squad = state.clubs[state.playerClubId].fighterIds;
  const wins: Record<string, number> = {};
  for (const { season, won, text } of state.underground?.log ?? []) {
    const m = won && text.match(/^(.+?): (.+?) (?:перемогла|beat) /);
    if (!m) continue;
    // запис міг бути зроблений будь-якою з двох мов
    const size = sizes.find(([, name]) => m[1] === name || m[1] === en[name])?.[0];
    if (!size) continue;
    const key = `${season}|${size}|${m[2]}`;
    wins[key] = (wins[key] ?? 0) + 1;
  }
  for (const [key, count] of Object.entries(wins)) {
    const [season, size, name] = key.split('|');
    if (count < Math.log2(+size)) continue;
    const same = Object.values(state.fighters).filter((f) => f.name === name && !f.id.startsWith('ug'));
    const f = same.find((x) => squad.includes(x.id)) ?? same[0];
    if (!f || f.pitWins?.some((w) => w.size === +size && w.season === +season)) continue;
    f.pitWins = [...(f.pitWins ?? []), { size: +size as 8 | 16, season: +season }];
  }
}

// Кубки ліги клубу: сезони, які він виграв
export const leagueCups = (state: GameState, clubId: string) =>
  state.league.champions.filter((c) => c.clubId === clubId).map((c) => c.season);

// Дівчата, які здобули кубки за цей клуб (навіть якщо вже пішли)
export const cupWinners = (state: GameState, clubId: string) => {
  const name = state.clubs[clubId].name;
  return Object.values(state.fighters)
    .map((f) => ({ fighter: f, cups: (f.cups ?? []).filter((c) => c.club === name) }))
    .filter((w) => w.cups.length > 0);
};
