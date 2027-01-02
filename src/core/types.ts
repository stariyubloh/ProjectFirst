import type { Style } from '../data/styles';
import type { TransferState } from './transferLog';
import type { FacilityId } from '../data/facilities';
import type { Archetype } from '../data/archtypes';
export type Potential = 1 | 2 | 3 | 4 | 5;


export type Fighter = {
  id: string;
  name: string;
  country: string;
  portrait: string;
  age: number;
  farewell?: boolean;   // прощальний сезон
  retired?: number;     // сезон, після якого завершила кар'єру
  dead?: boolean;       // загинула в підпільному бою
  mainStyle: Style;     
  potential: Potential;
  stats: { strength: number; speed: number; technique: number; stamina: number; toughness: number;
           control?: number; aggression?: number; composure?: number;
           clinch?: number; flexibility?: number; submission?: number };   // дописує fillStats
  morale: number;
  fatigue: number;
  wins: number;
  losses: number;
  salary: number;
  archetype: Archetype;
  contract?: import('./contracts').Contract;
  fresh?: boolean; 
  authority?: number;
  releasedWeek?: number;
  loyalty?: number;      // 0..100
  loyaltyClub?: string;
  coachEdge?: number;    // бонус штабу до сили в матчі (частка)
  moraleCap?: number;    // стеля моралі з психологом
  coachBoost?: Partial<Record<import('../data/staff').Role, number>>;   // на скільки штаб уже підняв стелю
  trust?: number;        // довіра до менеджера 0..100
  talk?: { when: string; topics: string[] };   // теми, обговорені цього тижня
  bouts?: number;
  idle?: number;         // тижнів без бою
  injury?: import('./injuries').Injury;
  maxStats?: Fighter['stats'];          // особисті максимуми; з них випливає потенціал
  fans?: number;      // 0..100
  titles?: string[];
  cups?: { kind: 'solo' | 'team'; season: number; club: string }[];   // здобуті кубки турнірів
  pitWins?: { size: 8 | 16; season: number }[];                      // виграні підпільні турніри
  stress?: number;    // 0..100
  moraleLog?: import('./morale').MoraleEntry[];   // історія змін моралі
  mastery?: number;   // володіння стилем 0..100
};

export type Club = {
  id: string;
  code: string;
  name: string;
  money: number;
  salaryDue?: number;   // нараховані за сезон, але ще не виплачені зарплати
  fighterIds: string[];
  facilities?: Record<FacilityId, number>;   // об'єкти клубу-суперника (твої — у GameState)
  facilityFund?: number;                     // гроші суперника на прокачку
  alphaId?: string;
  starters?: Partial<Record<Style, string>>;   // основна бійчиня стилю
};

export type CareerStat = SeasonStat & { name: string; portrait: string };

export type GameState = {
  week: number;
  clubs: Record<string, Club>;
  fighters: Record<string, Fighter>;
  playerClubId: string;
  sponsor?: { id: string; until: number };
  freeAgents: string[];
  training: TrainingState;
  league: LeagueState;
  nextAgentId: number;
  relations: Record<string, Relation>;
  relNews: string[];
  facilities: Record<FacilityId, number>;
  transfers?: TransferState;
  challenge?: { challengerId: string; alphaId: string }; // бій за титул, що чекає на тебе
  pitCup?: import('./pitCups').PitCup;
  lineupFight?: { challengerId: string; mainId: string; reason: string }; // бій за основу, що чекає на тебе
  lineupCooldown?: Record<string, number>;   // 'клуб|стиль' -> тиждень, з якого знову можна кидати виклик
  conflict?: import('./scenes').Conflict;    // конфлікт на спарингу, що чекає на твоє рішення
  conflictAfter?: number;                    // тиждень, з якого можливий наступний
  pleaAfter?: number;                        // те саме для прохань запасних перед боєм
  seasonStats: Record<string, SeasonStat>;
  career?: Record<string, CareerStat>;   // статистика за всю гру
  activityWeek?: number;
  loyaltyRequest?: string;
  watched?: string[];                                        // за ким стежиш
  interest?: { fighterId: string; buyerId: string; sellerId: string }[]; // угоди, що відбудуться наступного тижня
  staff?: Partial<Record<import('../data/staff').Role, string>>;
  staffPay?: Partial<Record<import('../data/staff').Role, number>>;   // узгоджена зарплата
  coachClubs?: Record<string, string | null>;    // тренери, які змінили місце роботи
  coachRefused?: Record<string, string>;         // тиждень відмови на перемовинах
  cups?: import('./cups').CupState;
  underground?: import('./underground').UndergroundState;
  hallOfFame: HallEntry[];
  academy?: Fighter[];   // випускниці твоєї академії, яких ще можна взяти
  board?: import('./board').BoardState;
  myFights?: import('./history').MyFight[];
};


export type StatKey = 'strength' | 'speed' | 'technique' | 'stamina' | 'toughness' | 'control' | 'aggression' | 'composure' | 'clinch' | 'flexibility' | 'submission';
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
  champions: { season: number; clubId: string }[];
  allTime?: Record<string, Standing>;   // сума за завершені сезони
  allTimeSeasons?: number;              // скільки сезонів у цій сумі
  myResults: Record<number, 'W' | 'L'>;   // результати матчів твого клубу за номером туру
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


export type SeasonStat = {
  fights: number; wins: number; losses: number;
  knockouts: number; roundsWon: number; roundsLost: number;
};

export type HallEntry = {
  season: number;
  fighterId: string;
  name: string; country: string; portrait: string;
  clubName: string; clubCode: string | null;
  championClub: string | null;
  age: number; ovr: number; potential: number; archetype: string;
  stat: SeasonStat;
  score: number;
  runnersUp: { name: string; score: number }[];



};