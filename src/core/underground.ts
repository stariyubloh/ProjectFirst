import { injureAfterFight } from './injuries';
import type { GameState, Fighter } from './types';
import { undergroundRoster } from '../data/underground';
import { simulateFight, type FightResult } from './fight';
import { changeAuthority } from './authority';
import { ovrOf, initMax } from './rating';
import { signFee, MAX_SQUAD, type TransferResult } from './transfers';
import { logTransfer } from './transferLog';

export const REACH = 6;   // на скільки місць вище можна кинути виклик

export type UndergroundState = {
  lastWeek: number | null;          // тиждень останнього бою
  beaten: number[];                 // місця переможених
  signed: number[];                 // місця тих, хто вже підписав контракт
  best: Record<string, number>;     // найвище місце, яке здобула твоя дівчина
};

const empty = (): UndergroundState => ({ lastWeek: null, beaten: [], signed: [], best: {} });
// лише читання: безпечно для $derived
export const undergroundOf = (state: GameState) => state.underground ?? empty();

export function ladderFighter(place: number): Fighter & { code: string } {
  const [name, code, age, portrait, mainStyle, archetype, potential,
    strength, speed, technique, stamina, toughness] = undergroundRoster[place - 1];
  const f = {
    id: `ug${place}`, name, code,
    country: new Intl.DisplayNames(['uk'], { type: 'region' }).of(code.toUpperCase()) ?? code,
    portrait: `p${portrait}.jpg`, age, mainStyle, archetype, potential,
    stats: { strength, speed, technique, stamina, toughness },
    morale: 70, fatigue: 0, wins: 0, losses: 0, salary: 0,
  };
  f.salary = Math.round(ovrOf(f) ** 2 / 50) * 10;
  return f;
}

// Найвище місце (найменше число), яке може викликати дівчина
export const reachOf = (state: GameState, fighterId: string) =>
  Math.max(1, (undergroundOf(state).best[fighterId] ?? undergroundRoster.length + 1) - REACH);

export function challengeBlock(state: GameState, fighterId: string, place: number): string | null {
  const u = undergroundOf(state);
  if (state.fighters[fighterId]?.injury) return 'Вона травмована.';
  if (u.lastWeek === state.week) return 'Цього тижня бій уже був.';
  if (u.signed.includes(place)) return 'Вона вже підписала контракт.';
  if (place < reachOf(state, fighterId)) return 'Зависоко: спершу піднімись у рейтингу.';
  return null;
}

// Бій одразу зараховується, тому перезавантаження сторінки не дає переграти
export function fightUnderground(state: GameState, fighterId: string, place: number) {
  if (challengeBlock(state, fighterId, place)) return null;
  const me = state.fighters[fighterId];
  const opp = ladderFighter(place);
  const res: FightResult = simulateFight(me, opp);
  const won = res.winnerId === me.id;
  const u = (state.underground ??= empty());
  u.lastWeek = state.week;
  // травмуватися може лише твоя: суперниця з підпілля не зберігається
  injureAfterFight(won ? opp : me, won ? { ...opp } : me, res.method);
  if (won) {
    me.wins++;
    if (!u.beaten.includes(place)) u.beaten.push(place);
    u.best[me.id] = Math.min(place, u.best[me.id] ?? place);
  } else me.losses++;
  me.fatigue = Math.min(100, me.fatigue + (won ? 20 : 30));
  me.morale = Math.max(0, Math.min(100, me.morale + (won ? 8 : -10)));
  changeAuthority(me, won ? 3 : -3);
  return { me, opp, res, won };
}

export function signBeaten(state: GameState, place: number): TransferResult {
  const u = undergroundOf(state);
  const club = state.clubs[state.playerClubId];
  const { code, ...f } = ladderFighter(place);
  const fee = signFee(f.salary);
  if (!u.beaten.includes(place) || u.signed.includes(place)) return { ok: false, reason: 'Контракт недоступний.' };
  if (club.fighterIds.length >= MAX_SQUAD) return { ok: false, reason: 'Склад заповнений.' };
  if (club.money < fee) return { ok: false, reason: 'Не вистачає грошей.' };
  club.money -= fee;
  initMax(f);
  state.fighters[f.id] = f;
  club.fighterIds.push(f.id);
  state.underground!.signed.push(place);
  logTransfer(state, { kind: 'signing', fighterId: f.id, fighterName: f.name, fromClubId: null, toClubId: club.id, fee });
  return { ok: true, message: `${f.name} підписала контракт за $${fee}.` };
}
