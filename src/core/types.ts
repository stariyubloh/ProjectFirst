export type Fighter = {
  id: string;
  name: string;
  age: number;
  stats: { strength: number; speed: number; technique: number; stamina: number; toughness: number };
  morale: number;
  fatigue: number;
  wins: number;
  losses: number;
};

export type Club = { id: string; name: string; money: number; fighterIds: string[] };

export type GameState = {
  week: number;
  clubs: Record<string, Club>;
  fighters: Record<string, Fighter>;
  playerClubId: string;
};