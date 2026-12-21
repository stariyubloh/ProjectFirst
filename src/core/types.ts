import type { Style } from '../data/styles';

export type Fighter = {
  id: string;
  name: string;
  country: string;
  portrait: string;
  age: number;
  mainStyle: Style;     // основний стиль
  secondStyle: Style;   // другорядний стиль
  stats: { strength: number; speed: number; technique: number; stamina: number; toughness: number };
  morale: number;
  fatigue: number;
  wins: number;
  losses: number;
  salary: number;
};

export type Club = {
  id: string;
  code: string;
  name: string;
  money: number;
  fighterIds: string[];
};

export type GameState = {
  week: number;
  clubs: Record<string, Club>;
  fighters: Record<string, Fighter>;
  playerClubId: string;
  freeAgents: string[];
};