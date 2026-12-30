import { t as tx } from '../i18n.svelte';
// Спонсори: єдине регулярне джерело грошей твого клубу. Контракт на 2 сезони.
import type { GameState } from './types';

export const SPONSOR_SEASONS = 2;
export type Sponsor = {
  id: string; name: string; tag: string; level: 1 | 2 | 3;
  sign: number; weekly: number; top8: number; champion: number; solo: number; team: number;
};
// Три рівні: вищі відкриваються результатами й назавжди
export const LEVELS = [
  { level: 1, title: tx('Стартові'), unlock: tx('Доступні одразу.') },
  { level: 2, title: tx('Національні'), unlock: tx('Виграй лігу або будь-який турнір.') },
  { level: 3, title: tx('Світові'), unlock: tx('Виграй за один сезон усе: лігу та всі його турніри.') },
] as const;

export const SPONSORS: Sponsor[] = [
  { id: 'nova',  level: 1, name: 'Nova Bank',  tag: tx('Збалансований'),  sign: 6000,  weekly: 4000, top8: 6000,  champion: 8000,  solo: 4000,  team: 6000 },
  { id: 'iron',  level: 1, name: 'Iron Gym',   tag: tx('Щедрий щотижня'), sign: 3000,  weekly: 4250, top8: 4000,  champion: 4000,  solo: 2000,  team: 3000 },
  { id: 'fuel',  level: 2, name: 'FitFuel',    tag: tx('Великий аванс'),  sign: 50000, weekly: 5500, top8: 10000, champion: 15000, solo: 8000,  team: 12000 },
  { id: 'titan', level: 2, name: 'Titan Wear', tag: tx('За чемпіонство'), sign: 15000, weekly: 5400, top8: 12000, champion: 40000, solo: 10000, team: 14000 },
  { id: 'arena', level: 3, name: 'Arena TV',   tag: tx('За турніри'),     sign: 60000, weekly: 8000, top8: 20000, champion: 40000, solo: 60000, team: 80000 },
  { id: 'apex',  level: 3, name: 'Apex Global', tag: tx('Щедрий щотижня'), sign: 80000, weekly: 9500, top8: 20000, champion: 50000, solo: 30000, team: 40000 },
];

// Відкритий рівень рахується з історії перемог, тому працює й зі старими збереженнями
export function sponsorLevel(state: GameState): 1 | 2 | 3 {
  const me = state.clubs[state.playerClubId].name;
  const league = state.hallOfFame.filter((h) => h.championClub === me).map((h) => h.season);
  const cups = (state.cups?.past ?? []).filter((c) => c.club === me);
  const won = (season: number, kind: 'solo' | 'team') => cups.some((c) => c.season === season && c.kind === kind);
  // командний турнір є лише в парні сезони
  if (league.some((s) => won(s, 'solo') && (s % 2 === 1 || won(s, 'team')))) return 3;
  return league.length || cups.length ? 2 : 1;
}

export const sponsorOf = (state: GameState) => SPONSORS.find((s) => s.id === state.sponsor?.id);
const pay = (state: GameState, sum: number) => { state.clubs[state.playerClubId].money += sum; };

export function signSponsor(state: GameState, id: string): string {
  const s = SPONSORS.find((x) => x.id === id);
  if (!s || state.sponsor || s.level > sponsorLevel(state)) return tx('Зараз не можна підписати спонсора.');
  state.sponsor = { id, until: state.league.season + SPONSOR_SEASONS - 1 };
  pay(state, s.sign);
  return tx('Підписано контракт зі спонсором {0}: +${1}.', s.name, s.sign);
}

export function sponsorWeekly(state: GameState) {
  pay(state, sponsorOf(state)?.weekly ?? 0);
}

export function sponsorCup(state: GameState, kind: 'solo' | 'team') {
  pay(state, sponsorOf(state)?.[kind] ?? 0);
}

// Кінець сезону: премії за місце, а потім перевірка, чи не закінчився контракт
export function sponsorSeason(state: GameState, place: number): string[] {
  const s = sponsorOf(state);
  if (!s) return [];
  const news: string[] = [];
  const sum = (place <= 8 ? s.top8 : 0) + (place === 1 ? s.champion : 0);
  if (sum) { pay(state, sum); news.push(tx('{0} платить за підсумки сезону: +${1}.', s.name, sum)); }
  if (state.league.season > state.sponsor!.until) {
    delete state.sponsor;
    news.push(tx('Контракт зі спонсором {0} закінчився. Обери нового.', s.name));
  }
  return news;
}
