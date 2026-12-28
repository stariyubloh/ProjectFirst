import { loyaltyOf, ASK_BELOW } from './loyalty';
import { hasDrive } from './motives';
// Контракти: тривалість у сезонах, зарплата за тур, сума відступних.
import type { GameState, Fighter } from './types';
import { ovrOf } from './rating';
import { ARCHETYPES } from '../data/archtypes';
import { mainOf } from './lineup';
import { MIN_SQUAD, seasonSalary } from './transfers';

export type Contract = { until: number; release: number };   // until: останній сезон дії
export type Terms = { salary: number; years: number; release: number };
export const YEARS = [1, 2, 3];
export const START_YEARS = 3;

const round100 = (n: number) => Math.round(n / 100) * 100;
export const defaultRelease = (salary: number) => round100(salary * 60);
export const minRelease = (salary: number) => round100(salary * 20);

const marketSalary = (f: Fighter) =>
  Math.max(f.salary, Math.round(ovrOf(f) * 10 * ARCHETYPES[f.archetype].fx.salary));

// Скільки вона просить за тур і чому
export function demandOf(state: GameState, f: Fighter, years: number, release: number) {
  const me = state.clubs[state.playerClubId];
  const mine = me.fighterIds.includes(f.id);
  const squad = me.fighterIds.map((id) => state.fighters[id]);
  const avg = squad.reduce((s, x) => s + ovrOf(x), 0) / squad.length;
  const base = marketSalary(f);
  const reasons: { good: boolean; text: string }[] = [];
  let k = 1;
  const add = (delta: number, text: string) => { k += delta; reasons.push({ good: delta < 0, text }); };

  const main = mainOf(state, me.id, f.mainStyle);
  if (main && main.id !== f.id && ovrOf(main) >= ovrOf(f)) add(0.1, `У її стилі основною буде ${main.name}.`);
  if (avg > ovrOf(f) + 2) add(-0.08, 'Твій склад для неї крок уперед.');
  if (avg < ovrOf(f) - 5) add(0.12, 'Вона значно сильніша за твій склад.');
  if (mine && f.morale < 50) add(0.15, 'Вона незадоволена в клубі.');
  if (mine && f.morale >= 75) add(-0.05, 'Їй добре в клубі.');
  if (hasDrive(f, 'money')) add(0.15, 'Гроші для неї понад усе.');
  // прихована лояльність змінює вимоги без пояснення гравцеві
  if (mine && loyaltyOf(f) < ASK_BELOW) k += 0.15;
  if (mine && loyaltyOf(f) >= 75) k -= 0.1;
  if (years === 1) add(0.05, 'Короткий контракт не дає впевненості.');
  if (years === 3) add(-0.05, 'Довгий контракт дає впевненість.');
  const ratio = release / defaultRelease(base);
  if (ratio > 1.2) add(Math.min(0.3, (ratio - 1) * 0.1), 'Великі відступні триматимуть її в клубі.');

  return { salary: Math.round((base * k) / 10) * 10, worth: base, reasons };
}

// null = згодна, інакше причина відмови
export function refusal(state: GameState, f: Fighter, t: Terms): string | null {
  if (!YEARS.includes(t.years)) return 'Термін: від 1 до 3 років.';
  if (!(t.salary > 0)) return 'Вкажи зарплату.';
  const min = minRelease(marketSalary(f));
  if (!(t.release >= min)) return `Відступні щонайменше $${min}.`;
  const need = demandOf(state, f, t.years, t.release).salary;
  return t.salary >= need ? null : `Агент: «Цього замало. Нам потрібно щонайменше $${seasonSalary(need)} за сезон».`;
}

export function applyContract(state: GameState, f: Fighter, t: Terms) {
  f.salary = t.salary;
  f.contract = { until: state.league.season + t.years - 1, release: t.release };
}

// Закінчує прострочені контракти й видає 3-річні тим, хто в клубі без контракту.
// Боти продовжують свої контракти автоматично.
export function updateContracts(state: GameState): string[] {
  const news: string[] = [];
  const season = state.league.season;
  for (const club of Object.values(state.clubs)) {
    const mine = club.id === state.playerClubId;
    for (const id of [...club.fighterIds]) {
      const f = state.fighters[id];
      if (f.contract && f.contract.until < season) {
        if (mine && club.fighterIds.length > MIN_SQUAD) {
          club.fighterIds = club.fighterIds.filter((x) => x !== id);
          state.freeAgents.push(id);
          f.releasedWeek = state.week;
          delete f.contract;
          delete state.training.plans[id];
          delete state.training.last[id];
          delete state.transfers?.listed?.[id];
          news.push(`Контракт ${f.name} закінчився: тепер вона вільна агентка.`);
          continue;
        }
        if (mine) news.push(`${f.name} залишається ще на рік, бо склад замалий.`);
        f.contract.until = season + (mine ? 0 : START_YEARS - 1);
      }
      f.contract ??= { until: season + START_YEARS - 1, release: defaultRelease(f.salary) };
      if (mine && f.contract.until === season && state.league.round === 0) {
        news.push(`${f.name}: останній сезон контракту. Продовж його у «Складі».`);
      }
    }
  }
  return news;
}
