import type { GameState, Fighter } from './types';
import { countries, type Country } from '../data/names';
import { roster, type RosterRow } from '../data/roster';
import { allStyles, type Style } from '../data/styles';
import { minStarsFor, ovrExact } from './rating';
import type { Potential } from './types';
import { ARCHETYPES, pickArchetype } from '../data/archtypes';
import { createLeague } from './league';

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const TOTAL_FIGHTERS = 100;

const PORTRAIT_COUNT = 48;

const salaryOf = (s: number[]) => Math.round((s.reduce((a, b) => a + b, 0) / s.length) * 10);

function fixedFighter(id: string, country: string, row: RosterRow): Fighter {
  const [name, age, strength, speed, technique, stamina, toughness, portrait, mainStyle, secondStyle, potential, forced] = row;
  const stats = { strength, speed, technique, stamina, toughness };
  const pot = Math.max(potential, minStarsFor(ovrExact(stats))) as Potential;
  const archetype = forced ?? pickArchetype({ name, age, stats, potential: pot });
  return {
    id, name, country,
    portrait: `p${portrait}.jpg`,
    age,
    mainStyle, secondStyle, archetype,
    potential: pot,
    stats,
    morale: 70, fatigue: 0, wins: 0, losses: 0,
    salary: Math.round(salaryOf(Object.values(stats)) * ARCHETYPES[archetype].fx.salary),
  };
}



function randomFighter(id: string, name: string, country: string): Fighter {
  const stats = {
    strength: rand(30, 80), speed: rand(30, 80), technique: rand(30, 80),
    stamina: rand(30, 80), toughness: rand(30, 80),
  };
  const age = rand(18, 32);
  const mainStyle: Style = allStyles[rand(0, allStyles.length - 1)];
  const others = allStyles.filter((s) => s !== mainStyle);
  const secondStyle: Style = others[rand(0, others.length - 1)];
  const roll = [1, 2, 2, 3, 3, 3, 4, 4, 5][rand(0, 8)];
  const potential = Math.max(roll, minStarsFor(ovrExact(stats))) as Potential;
  const archetype = pickArchetype({ name, age, stats, potential });
  return {
    id, name, country,
    portrait: `p${rand(1, PORTRAIT_COUNT)}.jpg`,
    age,
    mainStyle, secondStyle, archetype,
    potential,
    stats,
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
    freeAgents: [],
    training: { team: 5, plans: {}, last: {} },
    league: { season: 1, round: 0, schedule: [], standings: {}, champions: [] },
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

  state.league = createLeague(Object.keys(state.clubs));   // ← НОВИЙ РЯДОК ТУТ
  // 2. Випадкові вільні агентки до 100 осіб
  let n = 0;
  while (Object.keys(state.fighters).length < TOTAL_FIGHTERS) {
    const country = countries[n % countries.length];
    const name = pickName(country, used);
    used.add(`${country.code}:${name}`);
    const f = randomFighter(`fa${n}`, name, country.name);
    state.fighters[f.id] = f;
    state.freeAgents.push(f.id);
    n++;
  }

  return state;
}