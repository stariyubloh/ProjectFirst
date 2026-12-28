// Спонсори: єдине регулярне джерело грошей твого клубу. Контракт на 2 сезони.
import type { GameState } from './types';

export const SPONSOR_SEASONS = 2;
export type Sponsor = {
  id: string; name: string; tag: string;
  sign: number; weekly: number; top8: number; champion: number; solo: number; team: number;
};
// Розраховано так, щоб навіть за ідеальної гри повна прокачка об’єктів ($226 000)
// після зарплат збиралась не раніше 4-го сезону (сезон = 45 тижнів).
export const SPONSORS: Sponsor[] = [
  { id: 'nova',  name: 'Nova Bank',  tag: 'Збалансований',  sign: 6000, weekly: 4000, top8: 6000, champion: 8000, solo: 4000, team: 6000 },
  { id: 'fuel',  name: 'FitFuel',    tag: 'Великий аванс',  sign: 25000, weekly: 3800, top8: 6000, champion: 6000, solo: 3000, team: 5000 },
  { id: 'iron',  name: 'Iron Gym',   tag: 'Щедрий щотижня', sign: 3000, weekly: 4250, top8: 4000, champion: 4000, solo: 2000, team: 3000 },
  { id: 'titan', name: 'Titan Wear', tag: 'За чемпіонство', sign: 5000, weekly: 3800, top8: 6000, champion: 20000, solo: 4000, team: 5000 },
  { id: 'arena', name: 'Arena TV',   tag: 'За турніри',     sign: 5000, weekly: 3800, top8: 5000, champion: 6000, solo: 18000, team: 20000 },
];

export const sponsorOf = (state: GameState) => SPONSORS.find((s) => s.id === state.sponsor?.id);
const pay = (state: GameState, sum: number) => { state.clubs[state.playerClubId].money += sum; };

export function signSponsor(state: GameState, id: string): string {
  const s = SPONSORS.find((x) => x.id === id);
  if (!s || state.sponsor) return 'Зараз не можна підписати спонсора.';
  state.sponsor = { id, until: state.league.season + SPONSOR_SEASONS - 1 };
  pay(state, s.sign);
  return `Підписано контракт зі спонсором ${s.name}: +$${s.sign}.`;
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
  if (sum) { pay(state, sum); news.push(`${s.name} платить за підсумки сезону: +$${sum}.`); }
  if (state.league.season > state.sponsor!.until) {
    delete state.sponsor;
    news.push(`Контракт зі спонсором ${s.name} закінчився. Обери нового.`);
  }
  return news;
}
