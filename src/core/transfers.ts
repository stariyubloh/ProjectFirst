import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import { isStarter } from './starters';
import type { GameState, Fighter, Club } from './types';
import { ovrOf } from './rating';
import { logTransfer } from './transferLog';

export const MIN_SQUAD = 4;
export const MAX_SQUAD = 12;

// f.salary зберігається як ставка за тур, а гравцю показується за сезон, а списується кожні PAY_EVERY турів
export const SEASON_TOURS = 30;
export const PAY_EVERY = 3;   // 30 турів = 10 виплат
export const seasonSalary = (salary: number) => Math.round(salary * SEASON_TOURS);

export const signFee = (salary: number) => salary * 8;
export const severance = (salary: number) => salary * 2;

export type TransferResult = { ok: true; message: string } | { ok: false; reason: string };

export function hireFighter(state: GameState, fighterId: string): TransferResult {
  const club = state.clubs[state.playerClubId];
  const f = state.fighters[fighterId];
  if (!f || !state.freeAgents.includes(fighterId)) {
    return { ok: false, reason: tx('Ця бійчиня вже не є вільною агенткою.') };
  }
  if (club.fighterIds.length >= MAX_SQUAD) {
    return { ok: false, reason: tx('Склад заповнений (максимум {0}).', MAX_SQUAD) };
  }
  const fee = signFee(f.salary);
  if (club.money < fee) {
    return { ok: false, reason: tx('Не вистачає грошей: потрібно ${0}.', fee) };
  }
  club.money -= fee;
  state.freeAgents = state.freeAgents.filter((id) => id !== fighterId);
  club.fighterIds.push(fighterId);
  f.fresh = false;
  logTransfer(state, { kind: 'signing', fighterId: f.id, fighterName: f.name, fromClubId: null, toClubId: club.id, fee: fee });
  return { ok: true, message: tx('{0} підписала контракт. Витрати: ${1}.', f.name, fee) };
}

export function releaseFighter(state: GameState, fighterId: string): TransferResult {
  const club = state.clubs[state.playerClubId];
  const f = state.fighters[fighterId];
  if (!f || !club.fighterIds.includes(fighterId)) {
    return { ok: false, reason: tx('Цієї бійчині немає у твоєму складі.') };
  }
  if (club.fighterIds.length <= MIN_SQUAD) {
    return { ok: false, reason: tx('У складі має бути щонайменше {0} бійчини.', MIN_SQUAD) };
  }
  const cost = severance(f.salary);
  if (club.money < cost) {
    return { ok: false, reason: tx('Не вистачає грошей на компенсацію: ${0}.', cost) };
  }
  club.money -= cost;
  club.fighterIds = club.fighterIds.filter((id) => id !== fighterId);
  state.freeAgents.push(fighterId);
  delete state.training.plans[fighterId];
  delete state.training.last[fighterId];
  logTransfer(state, { kind: 'release', fighterId: f.id, fighterName: f.name, fromClubId: club.id, toClubId: null, fee: cost });
  return { ok: true, message: tx('{0} звільнена. Компенсація: ${1}.', f.name, cost) };
}

export const AI_MIN = 5;
export const AI_MAX = 11;
export const WEEKLY_INCOME = 3000;   // спонсорські для кожного клубу на тиждень
const AI_ACTION_CHANCE = 0.4;        // шанс, що клуб щось зробить цього тижня
const AI_RESERVE = 3000;             // скільки грошей ШІ залишає про запас

const value = (f: Fighter) => ovrOf(f) + f.potential * 1.5 - Math.max(0, f.age - 28);

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function signTo(state: GameState, club: Club, f: Fighter) {
  f.fresh = false;
  club.money -= signFee(f.salary);
  state.freeAgents = state.freeAgents.filter((id) => id !== f.id);
  club.fighterIds.push(f.id);
  logTransfer(state, { kind: 'signing', fighterId: f.id, fighterName: f.name, fromClubId: null, toClubId: club.id, fee: signFee(f.salary) });
}

function releaseFrom(state: GameState, club: Club, f: Fighter) {
  club.money -= severance(f.salary);
  club.fighterIds = club.fighterIds.filter((id) => id !== f.id);
  if (isStarter(f.id)) {
    state.freeAgents.push(f.id);
    f.releasedWeek = state.week;
  }
  delete state.transfers?.listed?.[f.id];
  delete f.contract;
  logTransfer(state, { kind: 'release', fighterId: f.id, fighterName: f.name, fromClubId: club.id, toClubId: null, fee: severance(f.salary) });
}

export function weeklyIncome(state: GameState) {
  for (const club of Object.values(state.clubs)) if (club.id !== state.playerClubId) club.money += WEEKLY_INCOME;
}

export const UNPAID_MORALE_LOSS = 10;

export const payrollOf = (state: GameState, club: Club) =>
  club.fighterIds.reduce((sum, id) => sum + state.fighters[id].salary, 0);

export const UNPAID_MORALE_LOSS_MINE = 10;

// Щотуру: зарплата твоїх бійчинь накопичується, гроші ще не списуються
export function accrueSalaries(state: GameState) {
  const club = state.clubs[state.playerClubId];
  club.salaryDue = (club.salaryDue ?? 0) + payrollOf(state, club);
}

// Кожні PAY_EVERY турів: виплата накопиченого. Повертає новини.
export function payDueSalaries(state: GameState): string[] {
  const club = state.clubs[state.playerClubId];
  const total = Math.round(club.salaryDue ?? 0);
  const short = total - club.money;
  club.salaryDue = 0;
  club.money = Math.max(0, club.money - total);
  if (short <= 0) return [tx('Виплачено зарплати: ${0}.', total)];
  for (const id of club.fighterIds) {
    const f = state.fighters[id];
    moveMorale(f, -UNPAID_MORALE_LOSS_MINE, tx('Клуб не виплатив зарплату повністю'));
  }
  return [tx('Не вистачило ${0} на зарплати: мораль команди −{1}.', short, UNPAID_MORALE_LOSS_MINE)];
}

// Клуби ботів і далі платять щотуру. Якщо грошей бракує, клуб віддає все, що має,
// а команда втрачає мораль.
export function payBotSalaries(state: GameState) {
  for (const club of Object.values(state.clubs)) {
    if (club.id === state.playerClubId) continue;
    const total = payrollOf(state, club);
    const short = total - club.money;
    club.money = Math.max(0, club.money - total);
    if (short <= 0) continue;
    for (const id of club.fighterIds) {
      const f = state.fighters[id];
      moveMorale(f, -UNPAID_MORALE_LOSS, tx('Клуб не виплатив зарплату повністю'));
    }
  }
}

// Один раунд трансферів для всіх ШІ-клубів. Повертає новини для звіту.
const AI_RELEASE_CHANCE = 0.04;   // щотижневий шанс, що клуб когось звільнить
const AI_WAIT_WEEKS = 3;          // скільки тижнів боти не наймають звільнену
const AI_POOL_LIMIT = 4;           // коли вільних уже стільки, клуби просто так не звільняють

export function aiTransfers(state: GameState): string[] {
  const news: string[] = [];
  const clubs = Object.values(state.clubs).filter((c) => c.id !== state.playerClubId);

  for (const club of shuffle(clubs)) {
    // інколи клуб просто звільняє найслабшу
    if (state.freeAgents.length < AI_POOL_LIMIT && club.fighterIds.length > AI_MIN && Math.random() < AI_RELEASE_CHANCE) {
      const weak = club.fighterIds.map((id) => state.fighters[id]).reduce((w, f) => (value(f) < value(w) ? f : w));
      if (club.money >= severance(weak.salary)) {
        releaseFrom(state, club, weak);
        news.push(tx('{0} звільнила {1}.', tx(club.name), weak.name));
        continue;
      }
    }

    const short = club.fighterIds.length < AI_MIN;
    if (!short && Math.random() > AI_ACTION_CHANCE) continue;

    // щойно звільнену боти не чіпають кілька тижнів, щоб ти встиг її найняти
    const pool = state.freeAgents.map((id) => state.fighters[id])
      .filter((f) => state.week - (f.releasedWeek ?? 0) >= AI_WAIT_WEEKS).sort((a, b) => value(b) - value(a));
    const squad = club.fighterIds.map((id) => state.fighters[id]);
    const worst = squad.reduce((w, f) => (value(f) < value(w) ? f : w));

    const reserve = short ? 0 : AI_RESERVE;
    const target = pool.find((f) => club.money - signFee(f.salary) >= reserve);
    if (!target) continue;

    const fee = signFee(target.salary);

    if (squad.length < AI_MIN || (squad.length < AI_MAX && value(target) > value(worst) + 2)) {
      // є місце: просто підписуємо
      signTo(state, club, target);
      news.push(tx('{0} підписала {1} (OVR {2}, {3}) за ${4}.', tx(club.name), target.name, ovrOf(target), tx(target.country), fee));
    } else if (
      value(target) > value(worst) + 5 &&
      club.money >= severance(worst.salary) + fee + AI_RESERVE
    ) {
      // склад повний: міняємо найслабшу на сильнішу
      releaseFrom(state, club, worst);
      signTo(state, club, target);
      news.push(tx('{0} звільнила {1} і підписала {2} (OVR {3}).', tx(club.name), worst.name, target.name, ovrOf(target)));
    }
  }
  return news;
}