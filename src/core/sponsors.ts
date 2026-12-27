// Спонсори: єдине регулярне джерело грошей твого клубу. Контракт на 2 сезони.
import type { GameState } from './types';

export const SPONSOR_SEASONS = 2;
export type Sponsor = {
  id: string; name: string; tag: string;
  sign: number; weekly: number; top8: number; champion: number; solo: number; team: number;
};
// Якщо виграти все, кожен дає $800 000 за контракт:
// sign + weekly×90 + 2×(top8 + champion + solo) + team
export const SPONSORS: Sponsor[] = [
  { id: 'nova',  name: 'Nova Bank',  tag: 'Збалансований',  sign: 40000,  weekly: 5000, top8: 60000, champion: 50000,  solo: 25000,  team: 40000 },
  { id: 'fuel',  name: 'FitFuel',    tag: 'Великий аванс',  sign: 200000, weekly: 3800, top8: 50000, champion: 40000,  solo: 20000,  team: 38000 },
  { id: 'iron',  name: 'Iron Gym',   tag: 'Щедрий щотижня', sign: 20000,  weekly: 6500, top8: 40000, champion: 30000,  solo: 15000,  team: 25000 },
  { id: 'titan', name: 'Titan Wear', tag: 'За чемпіонство', sign: 30000,  weekly: 3000, top8: 50000, champion: 150000, solo: 30000,  team: 40000 },
  { id: 'arena', name: 'Arena TV',   tag: 'За турніри',     sign: 40000,  weekly: 3200, top8: 40000, champion: 40000,  solo: 100000, team: 112000 },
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
