// Академія: наприкінці сезону в кожному клубі з'являються 3 нові дівчата
import { t as tx } from '../i18n.svelte';
import { academyFighter } from './world';
import { ovrOf } from './rating';
import { updateContracts } from './contracts';
import { logTransfer } from './transferLog';
import { signFee, MAX_SQUAD, AI_MAX, AI_MIN, type TransferResult } from './transfers';
import { FACILITIES, MAX_LEVEL } from '../data/facilities';
import { undergroundRoster } from '../data/underground';
import type { Club, Fighter, GameState, Potential } from './types';

export const INTAKE = 3;
const PORTRAITS = 132;
const PREMIUM: Record<Potential, number> = { 1: 0, 2: 0, 3: 2000, 4: 8000, 5: 20000 };
const AI_RESERVE = 20000;   // стільки ШІ-клуб залишає на зарплати

export const academyPrice = (f: Fighter) => signFee(f.salary) + PREMIUM[f.potential];
export const academyLevel = (state: GameState) => state.facilities.academy ?? 0;
// суперники розвивають свої академії самі: +1 рівень кожні два сезони
const botLevel = (state: GameState) => Math.min(MAX_LEVEL, Math.floor((state.league.season - 1) / 2));

function rollPotential(level: number): Potential {
  if (Math.random() * 100 < FACILITIES.academy.effects[level]) return 5;
  const r = Math.random();   // решта: 2, 3 або 4 зірки
  return r < 0.35 ? 2 : r < 0.75 ? 3 : 4;
}

function portraitFor(state: GameState, others: Fighter[]): string {
  const busy = new Set([
    ...Object.values(state.fighters).filter((f) => !f.retired).map((f) => f.portrait),
    ...others.map((f) => f.portrait),
    ...undergroundRoster.map((row) => `p${row[3]}.jpg`),
  ]);
  const all = Array.from({ length: PORTRAITS }, (_, i) => `p${i + 1}.jpg`);
  const free = all.filter((p) => !busy.has(p));
  const pool = free.length ? free
    : all.filter((p) => !others.some((f) => f.portrait === p));
  return pool[Math.floor(Math.random() * pool.length)];
}

function intake(state: GameState, level: number): Fighter[] {
  const girls: Fighter[] = [];
  for (let i = 0; i < INTAKE; i++) {
    girls.push(academyFighter(state, rollPotential(level), portraitFor(state, girls), girls));
  }
  return girls;
}

function join(state: GameState, club: Club, f: Fighter, price: number) {
  club.money -= price;
  state.fighters[f.id] = f;
  club.fighterIds.push(f.id);
  f.fresh = false;
  logTransfer(state, { kind: 'signing', fighterId: f.id, fighterName: f.name, fromClubId: null, toClubId: club.id, fee: price });
}

// Викликається один раз на початку нового сезону. Повертає рядки для підсумків.
export function academyIntake(state: GameState): string[] {
  const level = botLevel(state);
  for (const club of Object.values(state.clubs)) {
    if (club.id === state.playerClubId) continue;
    const best = intake(state, level).sort((a, b) => b.potential - a.potential || ovrOf(b) - ovrOf(a))[0];
    const size = club.fighterIds.length;
    const wanted = best.potential >= 4 || size < AI_MIN;
    if (wanted && size < AI_MAX && club.money - academyPrice(best) >= AI_RESERVE) {
      join(state, club, best, academyPrice(best));
    }
  }
  // минулорічні, яких ти не взяв, ідуть з академії
  state.academy = intake(state, academyLevel(state));
  return [tx('🎓 Академія: {0} нові дівчини чекають у вкладці «Академія».', INTAKE)];
}

export function buyGraduate(state: GameState, id: string): TransferResult {
  const club = state.clubs[state.playerClubId];
  const f = state.academy?.find((x) => x.id === id);
  if (!f) return { ok: false, reason: tx('Ця дівчина вже не в академії.') };
  if (club.fighterIds.length >= MAX_SQUAD) return { ok: false, reason: tx('Склад заповнений (максимум {0}).', MAX_SQUAD) };
  const price = academyPrice(f);
  if (club.money < price) return { ok: false, reason: tx('Не вистачає грошей: потрібно ${0}.', price) };
  state.academy = state.academy!.filter((x) => x.id !== id);
  join(state, club, f, price);
  updateContracts(state);
  return { ok: true, message: tx('{0} підписала контракт. Витрати: ${1}.', f.name, price) };
}
