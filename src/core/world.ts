import type { GameState, Fighter } from './types';

const names = ['Аня', 'Марта', 'Оля', 'Влада', 'Софія', 'Ліза', 'Катя', 'Дана'];
const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function makeFighter(id: string): Fighter {
  return {
    id,
    name: names[rand(0, names.length - 1)] + ' ' + id,
    age: rand(18, 32),
    stats: {
      strength: rand(30, 80), speed: rand(30, 80), technique: rand(30, 80),
      stamina: rand(30, 80), toughness: rand(30, 80),
    },
    morale: 70, fatigue: 0, wins: 0, losses: 0,
  };
}

export function createNewGame(): GameState {
  const state: GameState = { week: 1, clubs: {}, fighters: {}, playerClubId: 'c0' };
  for (let c = 0; c < 8; c++) {
    const club = { id: `c${c}`, name: `Клуб ${c + 1}`, money: 50000, fighterIds: [] as string[] };
    for (let f = 0; f < 6; f++) {
      const fighter = makeFighter(`f${c}_${f}`);
      state.fighters[fighter.id] = fighter;
      club.fighterIds.push(fighter.id);
    }
    state.clubs[club.id] = club;
  }
  return state;
}