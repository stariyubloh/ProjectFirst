import type { Style } from '../data/styles';
import type { FacilityId } from '../data/facilities';
import type { Archetype } from '../data/archtypes';
export type Potential = 1 | 2 | 3 | 4 | 5;


export type Fighter = {
  id: string;
  name: string;
  country: string;
  portrait: string;
  age: number;
  mainStyle: Style;     
  potential: Potential;
  stats: { strength: number; speed: number; technique: number; stamina: number; toughness: number };
  morale: number;
  fatigue: number;
  wins: number;
  losses: number;
  salary: number;
  archetype: Archetype;
  fresh?: boolean; 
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
  training: TrainingState;
  league: LeagueState;
  nextAgentId: number;
  relations: Record<string, Relation>;
  relNews: string[];
  facilities: Record<FacilityId, number>;
};


export type StatKey = 'strength' | 'speed' | 'technique' | 'stamina' | 'toughness';
export type TrainingFocus = 'general' | StatKey | 'rest';
export type TrainingPlan = { focus: TrainingFocus; intensity: number | null }; // null = як у команди
export type TrainingReport = { gains: Partial<Record<StatKey, number>>; fatigue: number };
export type TrainingState = {
  team: number;                              // командна інтенсивність 1-10
  plans: Record<string, TrainingPlan>;       // індивідуальні налаштування
  last: Record<string, TrainingReport>;      // результат минулого тижня
};


export type Standing = {
  played: number; wins: number; losses: number;
  roundsWon: number; roundsLost: number; points: number;
};
export type LeagueMatch = { home: string; away: string };
export type LeagueState = {
  season: number;
  round: number;                                   // поточний тур, з 0
  schedule: LeagueMatch[][];
  standings: Record<string, Standing>;
  champions: { season: number; clubId: string }[]; // переможці минулих сезонів
};

export type RelationKind =
  | 'acquaintances' | 'friends' | 'bestFriends' | 'lovers'
  | 'rivals' | 'friendlyRivals' | 'enemies' | 'dislike';

export type Relation = {
  bond: number;       // дружба, −100…100
  rivalry: number;    // суперництво, 0…100
  romance: number;    // романтика, 0…100
  kind: RelationKind | null;
  notes: string[];    // останні події пари
};