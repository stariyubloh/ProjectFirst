import type { GameState, Fighter } from './types';
import { countries, type Country } from '../data/names';
import { roster, type RosterRow } from '../data/roster';
import { allStyles, type Style } from '../data/styles';

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const TOTAL_FIGHTERS = 100;
// Скільки файлів p1.jpg ... pN.jpg лежить у public/portraits
const PORTRAIT_COUNT = 48;

const salaryOf = (s: number[]) => Math.round((s.reduce((a, b) => a + b, 0) / s.length) * 10);

function fixedFighter(id: string, country: string, row: RosterRow): Fighter {
  const [name, age, strength, speed, technique, stamina, toughness, portrait, mainStyle, secondStyle] = row;
  return {
    id, name, country,
    portrait: `p${portrait}.jpg`,
    age,
    mainStyle, secondStyle,
    stats: { strength, speed, technique, stamina, toughness },
    morale: 70, fatigue: 0, wins: 0, losses: 0,
    salary: salaryOf([strength, speed, technique, stamina, toughness]),
  };
}


function randomFighter(id: string, name: string, country: string): Fighter {
  const stats = {
    strength: rand(30, 80), speed: rand(30, 80), technique: rand(30, 80),
    stamina: rand(30, 80), toughness: rand(30, 80),
  };
  const mainStyle: Style = allStyles[rand(0, allStyles.length - 1)];
  const others = allStyles.filter((s) => s !== mainStyle);
  const secondStyle: Style = others[rand(0, others.length - 1)];
  return {
    id, name, country,
    portrait: `p${rand(1, PORTRAIT_COUNT)}.jpg`,
    age: rand(18, 32),
    mainStyle, secondStyle,
    stats,
    morale: 70, fatigue: 0, wins: 0, losses: 0,
    salary: salaryOf(Object.values(stats)),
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