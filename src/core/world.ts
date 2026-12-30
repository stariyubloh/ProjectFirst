import type { GameState, Fighter } from './types';
import { countries, type Country } from '../data/names';
import { roster, type RosterRow } from '../data/roster';
import { allStyles, type Style } from '../data/styles';
import { initMax, minStarsFor, ovrExact, ceilingOf } from './rating';
import type { Potential } from './types';
import { ARCHETYPES, pickArchetype } from '../data/archtypes';
import { createLeague } from './league';
import { seedRelations } from './relations';
import { updateContracts } from './contracts';

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const TOTAL_FIGHTERS = 146;

const FIRST_AGENT_PORTRAIT = 97;
const LAST_PORTRAIT = 121;

const PORTRAIT_COUNT = 121;

const salaryOf = (s: number[]) => Math.round((s.reduce((a, b) => a + b, 0) / s.length) * 10);

function fixedFighter(id: string, country: string, row: RosterRow): Fighter {
  const [name, age, strength, speed, technique, stamina, toughness, portrait, mainStyle, potential, forced] = row;
  const stats = { strength, speed, technique, stamina, toughness };
  const pot = Math.max(potential, minStarsFor(ovrExact(stats))) as Potential;
  const archetype = forced ?? pickArchetype({ name, age, stats, potential: pot });
  return {
    id, name, country,
    portrait: `p${portrait}.jpg`,
    age,
    mainStyle, archetype,
    potential: pot,
    stats,
    morale: 70, fatigue: 0, wins: 0, losses: 0,
    salary: Math.round(salaryOf(Object.values(stats)) * ARCHETYPES[archetype].fx.salary),
  };
}

const POTENTIAL_ODDS: [Potential, number][] = [[1, 50], [2, 20], [3, 15], [4, 10], [5, 5]];

function rollPotential(): Potential {
  let r = Math.random() * 100;
  for (const [stars, chance] of POTENTIAL_ODDS) {
    r -= chance;
    if (r < 0) return stars;
  }
  return 1;
}

function randomFighter(id: string, name: string, country: string, portrait: string): Fighter {
  const potential = rollPotential();
  const stats = {
    strength: rand(30, 80), speed: rand(30, 80), technique: rand(30, 80),
    stamina: rand(30, 80), toughness: rand(30, 80),
  };
  // якщо вона вийшла сильнішою за стелю своїх зірок, зменшуємо характеристики
  const over = Math.ceil(ovrExact(stats) - ceilingOf(potential));
  if (over > 0) {
    for (const k of Object.keys(stats) as (keyof typeof stats)[]) {
      stats[k] = Math.max(25, stats[k] - over);
    }
  }
  const age = rand(18, 32);
  const mainStyle: Style = allStyles[rand(0, allStyles.length - 1)];
  const archetype = pickArchetype({ name, age, stats, potential });
  return {
    id, name, country, portrait,
    age,
    mainStyle, archetype,
    potential,
    stats,
    fresh: true,
    morale: 70, fatigue: 0, wins: 0, losses: 0,
    salary: Math.round(salaryOf(Object.values(stats)) * ARCHETYPES[archetype].fx.salary),
  };
}

function pickName(country: Country, used: Set<string>): string {
  const key = (n: string) => `${country.code}:${n}`;
  const free = country.names.filter((n) => !used.has(key(n)));
  if (free.length > 0) return free[rand(0, free.length - 1)];
  let name: string;
  do {
    const base = country.names[rand(0, country.names.length - 1)];
    name = `${base} ${String.fromCharCode(65 + rand(0, 25))}.`;
  } while (used.has(key(name)));
  return name;
}

export function createNewGame(playerCode: string): GameState {
  const known = roster.some((c) => c.code === playerCode);
  const state: GameState = {
    week: 1, clubs: {}, fighters: {},
    playerClubId: `c_${known ? playerCode : roster[0].code}`,
    facilities: { gym: 0, rehab: 0, academy: 0 },
    freeAgents: [],
    nextAgentId: 0,
    training: { team: 5, plans: {}, last: {} },
    relations: {},
    seasonStats: {},
    hallOfFame: [],
    relNews: [],
    league: { season: 1, round: 0, schedule: [], standings: {}, champions: [], myResults: {} },
  };

  const used = new Set<string>();

  // 1. Клуби з фіксованими дівчатами
  for (const c of roster) {
    const club = {
      id: `c_${c.code}`, code: c.code, name: c.club,
      money: 50000, fighterIds: [] as string[],
    };
    c.fighters.forEach((row, i) => {
      const f = fixedFighter(`${c.code}${i + 1}`, c.country, row);
      state.fighters[f.id] = f;
      club.fighterIds.push(f.id);
      used.add(`${c.code}:${f.name}`);
    });
    state.clubs[club.id] = club;
  }

  state.league = createLeague(Object.keys(state.clubs));
  seedRelations(state); 

  // Вільні агентки з'являються лише після звільнень зі стартових складів

  Object.values(state.fighters).forEach(initMax);
  updateContracts(state);   // стартові склади: контракти на 3 роки
  return state;
}

// Молода дівчина, яка приходить на зміну ветеранці
export function rookieFighter(
  state: GameState, country: Country, mainStyle: Style, portrait: string,
): Fighter {
  const used = new Set<string>();
  for (const f of Object.values(state.fighters)) {
    const c = countries.find((x) => x.name === f.country);
    if (c) used.add(`${c.code}:${f.name}`);
  }
  const name = pickName(country, used);
  const roll = Math.random();
  const potential: Potential = roll < 0.3 ? 2 : roll < 0.65 ? 3 : roll < 0.9 ? 4 : 5;
  const level = rand(48, 60);
  const stat = () => level + rand(-6, 6);
  const stats = { strength: stat(), speed: stat(), technique: stat(), stamina: stat(), toughness: stat() };
  const age = rand(18, 21);
  const archetype = pickArchetype({ name, age, stats, potential });
  const f: Fighter = {
    id: `fa${state.nextAgentId++}`, name, country: country.name, portrait,
    age, mainStyle, archetype, potential, stats,
    fresh: true, morale: 70, fatigue: 0, wins: 0, losses: 0,
    salary: Math.round(salaryOf(Object.values(stats)) * ARCHETYPES[archetype].fx.salary),
  };
  initMax(f);
  state.fighters[f.id] = f;
  return f;
}

// Повністю випадкова випускниця академії; до складу й state.fighters її ще не додано
export function academyFighter(
  state: GameState, potential: Potential, portrait: string, others: Fighter[],
): Fighter {
  const used = new Set<string>();
  for (const f of [...Object.values(state.fighters), ...others]) {
    const c = countries.find((x) => x.name === f.country);
    if (c) used.add(`${c.code}:${f.name}`);
  }
  const country = countries[rand(0, countries.length - 1)];
  const name = pickName(country, used);
  const level = rand(46, 60);
  const stat = () => level + rand(-8, 8);
  const stats = { strength: stat(), speed: stat(), technique: stat(), stamina: stat(), toughness: stat() };
  const age = rand(17, 20);
  const mainStyle: Style = allStyles[rand(0, allStyles.length - 1)];
  const archetype = pickArchetype({ name, age, stats, potential });
  const f: Fighter = {
    id: `fa${state.nextAgentId++}`, name, country: country.name, portrait,
    age, mainStyle, archetype, potential, stats,
    fresh: true, morale: 70, fatigue: 0, wins: 0, losses: 0,
    salary: Math.round(salaryOf(Object.values(stats)) * ARCHETYPES[archetype].fx.salary),
  };
  initMax(f);
  return f;
}

// Нова вільна агентка (для щотижневого оновлення ринку)
export function spawnAgent(state: GameState): Fighter {
  const used = new Set<string>();
  for (const f of Object.values(state.fighters)) {
    const c = countries.find((x) => x.name === f.country);
    if (c) used.add(`${c.code}:${f.name}`);
  }
  const country = countries[rand(0, countries.length - 1)];
  const name = pickName(country, used);

  // портрет: серед нових, бажано ще не зайнятий іншою агенткою
  const taken = new Set(state.freeAgents.map((id) => state.fighters[id].portrait));
  const open: number[] = [];
  for (let p = 49; p <= 93; p++) {
    if (!taken.has(`p${p}.jpg`)) open.push(p);
  }
  const num = open.length ? open[rand(0, open.length - 1)] : rand(49, 93);

  const id = `fa${state.nextAgentId++}`;
  const f = randomFighter(id, name, country.name, `p${num}.jpg`);
  state.fighters[id] = f;
  state.freeAgents.push(id);
  return f;
}