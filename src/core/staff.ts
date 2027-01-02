import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import { hasDrive } from './motives';
import type { GameState, Fighter, StatKey } from './types';
import { coaches, ROLES, STRIKING, GRAPPLING, type Coach, type Role } from '../data/staff';
import { canGrow, raiseMax } from './rating';
import { mainSkill, STAT_ORDER } from '../data/stats';

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export const DEFAULT_STRESS = 20;
export const stressOf = (f: Fighter) => f.stress ?? DEFAULT_STRESS;
export const masteryOf = (f: Fighter) => f.mastery ?? 0;

const roles = Object.keys(ROLES) as Role[];
const byId = (id?: string) => coaches.find((c) => c.id === id);

export const coachOf = (state: GameState, role: Role) => byId(state.staff?.[role]);
export const payOf = (state: GameState, role: Role) =>
  coachOf(state, role) ? state.staffPay?.[role] ?? coachOf(state, role)!.salary : 0;
export const buyoutOf = (c: Coach) => c.salary * 10;

// У чиєму штабі тренер; null — вільний агент
export function ownerOf(state: GameState, c: Coach): string | null {
  if (state.staff?.[c.role] === c.id) return state.playerClubId;
  const moved = state.coachClubs?.[c.id];
  if (moved !== undefined) return moved;
  const home = c.home && `c_${c.home}`;
  // тренери твоєї країни на старті вільні: штаб набираєш сам
  return home && home !== state.playerClubId && state.clubs[home] ? home : null;
}

const staffOf = (state: GameState, clubId: string): Coach[] =>
  coaches.filter((c) => ownerOf(state, c) === clubId);

// ---------- Бонуси: чим вищий рейтинг, тим більші цифри ----------
export function bonusesOf(c: Coach) {
  const n = c.rating >= 81 ? 3 : c.rating >= 69 ? 2 : 1;
  const coach = c.role === 'head' || c.role === 'striking' || c.role === 'grappling';
  const style = c.role === 'striking' || c.role === 'grappling';
  const t = c.trait;
  const match = (coach ? n * 0.4 : 0) + (t === 'analyst' ? n * 0.4 : 0);     // у відсотках сили
  return {
    train: (coach || c.role === 'psych' ? n : 0) + (t === 'disciplinarian' ? 1 : 0),   // очок за тиждень на команду
    style: style ? n * 2 : 0,
    composureMatch: match,
    initiative: match,
    injury: (c.role !== 'psych' ? n * 0.15 : 0) + (t === 'rehab' ? 0.25 : 0),          // шанс на зайвий тиждень лікування
    fatigue: (coach ? n * 2 : c.role === 'fitness' ? n * 5 : 0) + (t === 'rehab' ? 3 : 0) - (t === 'disciplinarian' ? 3 : 0),
    morale: (style ? n : 0) + (t === 'motivator' ? 2 : 0),
    ceiling: (c.role !== 'psych' ? (n === 3 ? 2 : 1) : 0) + (t === 'motivator' ? 1 : 0),
    toughness: c.role === 'fitness' ? n : 0,
    composure: c.role === 'psych' ? n : 0,
    stress: c.role === 'psych' ? n * 4 : 0,
    moraleCap: c.role === 'psych' ? n * 5 : 0,
  };
}

const groupOf = (state: GameState, clubId: string, role: Role): Fighter[] => {
  const squad = state.clubs[clubId].fighterIds.map((id) => state.fighters[id]);
  const styles = role === 'striking' ? STRIKING : role === 'grappling' ? GRAPPLING : null;
  return styles ? squad.filter((f) => styles.includes(f.mainStyle)) : squad;
};

// Постійні ефекти штабу: бонус у матчі, стеля моралі та характеристик
export function refreshCoaches(state: GameState) {
  const edge = new Map<string, number>();
  const cap = new Map<string, number>();
  for (const clubId of Object.keys(state.clubs)) {
    for (const c of staffOf(state, clubId)) {
      const b = bonusesOf(c);
      for (const f of groupOf(state, clubId, c.role)) {
        edge.set(f.id, (edge.get(f.id) ?? 0) + (b.composureMatch + b.initiative) / 100);
        if (b.moraleCap) cap.set(f.id, 100 + b.moraleCap);
        // стеля піднімається один раз: повторний найм нічого не додає
        const had = f.coachBoost?.[c.role] ?? 0;
        if (b.ceiling > had) {
          raiseMax(f, b.ceiling - had);
          f.coachBoost = { ...f.coachBoost, [c.role]: b.ceiling };
        }
      }
    }
  }
  for (const f of Object.values(state.fighters)) {
    if (edge.has(f.id)) f.coachEdge = edge.get(f.id);
    else if (f.coachEdge) delete f.coachEdge;
    if (cap.has(f.id)) f.moraleCap = cap.get(f.id);
    else if (f.moraleCap) { delete f.moraleCap; f.morale = Math.min(100, f.morale); }
  }
}

// ---------- Найм ----------
function sign(state: GameState, c: Coach, salary: number) {
  const old = coachOf(state, c.role);
  if (!state.coachClubs) state.coachClubs = {};
  if (old) state.coachClubs[old.id] = null;
  state.coachClubs[c.id] = null;      // щоб після звільнення не повертався до колишнього клубу
  if (!state.staff) state.staff = {};
  state.staff[c.role] = c.id;
  if (!state.staffPay) state.staffPay = {};
  state.staffPay[c.role] = salary;
  refreshCoaches(state);
}

// share — яку частку зарплати пропонуємо вільному агенту
export const OFFERS = [{ share: 0.9, chance: 0.5 }, { share: 1, chance: 0.85 }, { share: 1.2, chance: 1 }];
export const refusedThisWeek = (state: GameState, c: Coach) =>
  state.coachRefused?.[c.id] === `${state.league.season}:${state.week}`;

export function hireCoach(state: GameState, id: string, share = 1): { ok: boolean; text: string } {
  const c = byId(id)!;
  const club = state.clubs[state.playerClubId];
  const owner = ownerOf(state, c);
  const salary = Math.round(c.salary * (owner ? 1 : share));
  const price = owner ? buyoutOf(c) : 0;
  if (club.money < price + salary) return { ok: false, text: tx('Не вистачає грошей.') };
  if (!owner) {
    if (refusedThisWeek(state, c)) return { ok: false, text: tx('{0} цього тижня вже відмовився розмовляти.', c.name) };
    const offer = OFFERS.find((o) => o.share === share) ?? OFFERS[1];
    if (Math.random() >= offer.chance) {
      if (!state.coachRefused) state.coachRefused = {};
      state.coachRefused[c.id] = `${state.league.season}:${state.week}`;
      return { ok: false, text: tx('{0} відхиляє пропозицію. Спробуй наступного тижня.', c.name) };
    }
  } else {
    club.money -= price;
    state.clubs[owner].money += price;
  }
  sign(state, c, salary);
  return { ok: true, text: tx('{0} тепер у штабі. Зарплата ${1} щотижня.', c.name, salary) };
}

export function fireCoach(state: GameState, role: Role) {
  const old = coachOf(state, role);
  if (old) {
    if (!state.coachClubs) state.coachClubs = {};
    state.coachClubs[old.id] = null;
  }
  delete state.staff?.[role];
  delete state.staffPay?.[role];
  refreshCoaches(state);
}

function grow(state: GameState, f: Fighter, key: StatKey) {
  if (!canGrow(f, key)) return false;
  f.stats[key]!++;
  const row = state.training.last[f.id];       // щоб приріст потрапив у тижневий звіт
  if (row) row.gains[key] = (row.gains[key] ?? 0) + 1;
  return true;
}

// Щотижня: зарплати й ефекти тренерів (у всіх клубів). Повертає новини.
export function weeklyStaff(state: GameState): string[] {
  const news: string[] = [];
  const club = state.clubs[state.playerClubId];

  // стрес спадає в усіх, інакше в ботів він лише накопичувався б
  for (const f of Object.values(state.fighters)) f.stress = clamp(stressOf(f) - 3 + (f.fatigue >= 60 ? 8 : 0));

  for (const role of roles) {
    const c = coachOf(state, role);
    if (!c) continue;
    const salary = payOf(state, role);
    if (club.money < salary) {
      fireCoach(state, role);
      news.push(tx('{0} залишає штаб: немає грошей на зарплату.', c.name));
      continue;
    }
    club.money -= salary;
  }
  refreshCoaches(state);

  for (const clubId of Object.keys(state.clubs)) {
    for (const c of staffOf(state, clubId)) {
      const b = bonusesOf(c);
      const group = groupOf(state, clubId, c.role);
      for (const f of group) {
        // волелюбна не слухається суворих тренерів
        if (c.trait === 'disciplinarian' && hasDrive(f, 'freedom')) moveMorale(f, -3, tx('Не терпить суворого тренера: {0}', c.name));
        if (b.fatigue) f.fatigue = clamp(f.fatigue - b.fatigue);
        if (b.morale) moveMorale(f, b.morale, tx('Робота тренера: {0}', c.name));
        if (b.stress) f.stress = clamp(stressOf(f) - b.stress);
        if (b.style) {
          f.mastery = clamp(masteryOf(f) + b.style);
          if (Math.random() < 0.035 * b.style) grow(state, f, mainSkill(f.mainStyle));
        }
        if (b.toughness && Math.random() < 0.1 * b.toughness) grow(state, f, 'toughness');
        if (b.composure && Math.random() < 0.1 * b.composure) grow(state, f, 'composure');
        if (f.injury && !f.injury.fresh && f.injury.weeks > 1 && Math.random() < b.injury) f.injury.weeks--;
      }
      // очки тренувань на всю групу
      for (let i = 0; i < b.train; i++) {
        const open = group.flatMap((f) => STAT_ORDER.filter((k) => canGrow(f, k)).map((k) => [f, k] as const));
        if (!open.length) break;
        const [f, k] = open[Math.floor(Math.random() * open.length)];
        grow(state, f, k);
      }
    }
  }
  return news;
}
