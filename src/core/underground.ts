import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import { injureAfterFight, lightInjury } from './injuries';
import { stressOf } from './staff';
import type { GameState, Fighter } from './types';
import { undergroundRoster } from '../data/underground';
import { simulateFight, type FightResult } from './fight';
import { changeAuthority } from './authority';
import { ovrOf, initMax, fillStats } from './rating';
import { signFee, MAX_SQUAD, MIN_SQUAD, type TransferResult } from './transfers';
import { retire, addAcademyRookie } from './aging';
import { kindBetween } from './relations';
import { logTransfer } from './transferLog';
import { pitPosition, enterPit, climbPit } from './pitRank';

export const REACH = 6;   // на скільки місць вище можна кинути виклик

export type UndergroundState = {
  lastWeek: number | null;          // тиждень останнього бою
  beaten: number[];                 // місця переможених
  signed: number[];                 // місця тих, хто вже підписав контракт
  best: Record<string, number>;     // старі збереження: найвище місце, яке здобула твоя дівчина
  rank?: string[];                  // порядок рейтингу: суперниці (ug1…) і твої бійчині
  fought?: string[];                // твої бійчині, які вже билися в підпіллі
  cupSeason?: Partial<Record<8 | 16, number>>; // коли востаннє брав участь у турнірі
  log?: { season: number; week: number; text: string; won: boolean }[]; // історія боїв
  marks?: Record<number, Mark>;     // наслідки для суперниць, за місцем
  pending?: { place: number; fighterId: string }; // перемога, після якої ще не зроблено вибір
  aftermath?: { fighterId: string; oppName: string; prize: number; dead: boolean }; // ще не показано гравцю
};

export type Mark = {
  dead?: boolean;
  injury?: { name: string; until: number };                 // until: тиждень одужання
  shame?: { morale: number; stress: number; week: number }; // дебаф після приниження
};

export type Verdict = 'leave' | 'injure' | 'humiliate' | 'destroy';

export const DEATH_CHANCE = 1 / 40;   // однакова для обох: твоєї після поразки і суперниці після «Знищити»
const PRIZE_MIN = 500;     // за останнє місце рейтингу
const PRIZE_MAX = 5000;    // за перше
const REPEAT_SHARE = 0.3;  // повторна перемога над тією ж суперницею
const DEATH_FINE = 3000;   // штраф керівництва за загибель бійчині
const SHAME_MORALE = 20;   // скільки моралі втрачає принижена
const SHAME_STRESS = 30;   // скільки стресу отримує
const SHAME_FADE = 3;      // на стільки дебаф слабшає щотижня

const empty = (): UndergroundState => ({ lastWeek: null, beaten: [], signed: [], best: {} });
// лише читання: безпечно для $derived
export const undergroundOf = (state: GameState) => state.underground ?? empty();

export function ladderFighter(place: number, state?: GameState): Fighter & { code: string } {
  const [name, code, age, portrait, mainStyle, archetype, potential,
    strength, speed, technique, stamina, toughness] = undergroundRoster[place - 1];
  const f = {
    id: `ug${place}`, name, code,
    country: new Intl.DisplayNames(['uk'], { type: 'region' }).of(code.toUpperCase()) ?? code,
    portrait: `p${portrait}.jpg`, age, mainStyle, archetype, potential,
    stats: { strength, speed, technique, stamina, toughness },
    morale: 70, fatigue: 0, wins: 0, losses: 0, salary: 0,
  } as Fighter & { code: string };
  const mark = state?.underground?.marks?.[place];
  if (mark?.injury && state!.week < mark.injury.until) {
    f.injury = { name: mark.injury.name, weeks: mark.injury.until - state!.week, fresh: false };
  }
  if (mark?.shame) {
    const faded = (state!.week - mark.shame.week) * SHAME_FADE;
    f.morale -= Math.max(0, mark.shame.morale - faded);
    f.stress = Math.max(0, mark.shame.stress - faded);
  }
  fillStats(f);
  f.salary = Math.round(ovrOf(f) ** 2 / 50) * 10;
  return f;
}

// Приз за перемогу: що вище місце, то більше
export function prizeOf(state: GameState, place: number): number {
  const last = undergroundRoster.length;
  const pos = Math.min(last, pitPosition(state, `ug${place}`));
  const full = PRIZE_MIN + (PRIZE_MAX - PRIZE_MIN) * (last - pos) / (last - 1);
  const share = undergroundOf(state).beaten.includes(place) ? REPEAT_SHARE : 1;
  return Math.round((full * share) / 50) * 50;
}

// Найвище місце (найменше число), яке може викликати дівчина
export const reachOf = (state: GameState, fighterId: string) =>
  Math.max(1, pitPosition(state, fighterId) - REACH);

export function challengeBlock(state: GameState, fighterId: string, place: number): string | null {
  const u = undergroundOf(state);
  if (state.fighters[fighterId]?.injury) return tx('Вона травмована.');
  if (u.lastWeek === state.week) return tx('Цього тижня бій уже був.');
  if (u.signed.includes(place)) return tx('Вона вже підписала контракт.');
  if (u.marks?.[place]?.dead) return tx('Вона загинула.');
  if (ladderFighter(place, state).injury) return tx('Суперниця травмована.');
  if (u.pending) return tx('Спершу виріши долю переможеної.');
  if (pitPosition(state, `ug${place}`) < reachOf(state, fighterId)) return tx('Зависоко: спершу піднімись у рейтингу.');
  return null;
}

// Бій одразу зараховується, тому перезавантаження сторінки не дає переграти
export function fightUnderground(state: GameState, fighterId: string, place: number) {
  if (challengeBlock(state, fighterId, place)) return null;
  const me = state.fighters[fighterId];
  const opp = ladderFighter(place, state);
  const res: FightResult = simulateFight(me, opp);
  const won = res.winnerId === me.id;
  res.method = res.method.replace(tx('рішення суддів'), tx('за раундами'));   // суддів тут немає
  // не `??=`: у $state перші записи в щойно створений об'єкт губляться
  if (!state.underground) state.underground = empty();
  const u = state.underground;
  // гроші та загибель застосовуються після перегляду бою, але зберігаються одразу
  u.aftermath = {
    fighterId: me.id, oppName: opp.name,
    prize: won ? prizeOf(state, place) : 0,
    dead: !won && Math.random() < DEATH_CHANCE,
  };
  u.lastWeek = state.week;
  u.log = [...(u.log ?? []), { season: state.league.season, week: state.week, won,
    text: tx('{0} {1} {2}', me.name, won ? tx('перемогла') : tx('програла'), opp.name) }];
  enterPit(state, me.id);
  // випадкова травма зачіпає лише твою: долю суперниці вирішуєш ти після бою
  injureAfterFight(won ? me : opp, won ? { ...opp } : me, res.method);
  if (won) {
    me.wins++;
    if (!u.beaten.includes(place)) u.beaten.push(place);
    climbPit(state, me.id, opp.id);
    u.pending = { place, fighterId: me.id };
  } else me.losses++;
  me.fatigue = Math.min(100, me.fatigue + (won ? 20 : 30));
  moveMorale(me, won ? 8 : -10, won ? tx('Перемога в підпіллі над {0}', opp.name) : tx('Поразка в підпіллі від {0}', opp.name));
  changeAuthority(me, won ? 3 : -3);
  return { me, opp, res, won };
}

const clamp = (n: number) => Math.max(0, Math.min(100, n));

// Підсумок бою: приз або загибель. null = нічого не сталося
export function settleUnderground(state: GameState): { text: string; dead: boolean } | null {
  const u = state.underground;
  const a = u?.aftermath;
  if (!u || !a) return null;
  delete u.aftermath;
  const club = state.clubs[state.playerClubId];
  const f = state.fighters[a.fighterId];
  if (a.prize) {
    club.money += a.prize;
    return { text: tx('{0} перемогла {1} і принесла ${2}.', f.name, a.oppName, a.prize), dead: false };
  }
  return a.dead ? { text: die(state, f, a.oppName), dead: true } : null;
}

export { die as dieInPit };

function die(state: GameState, f: Fighter, oppName: string): string {
  const club = state.clubs[state.playerClubId];
  // смерть б'є по всіх, а по близьких найсильніше
  for (const id of club.fighterIds) {
    if (id === f.id) continue;
    const kind = kindBetween(state, f.id, id);
    const loss = kind === 'lovers' ? 30 : kind === 'friends' || kind === 'bestFriends' ? 15 : 5;
    const mate = state.fighters[id];
    moveMorale(mate, -loss, tx('Загибель подруги по команді: {0}', f.name));
  }
  club.fighterIds = club.fighterIds.filter((id) => id !== f.id);
  if (club.alphaId === f.id) delete club.alphaId;
  if (club.starters?.[f.mainStyle] === f.id) delete club.starters[f.mainStyle];
  retire(state, f);
  f.retired = state.league.season;
  f.dead = true;

  const fine = Math.min(DEATH_FINE, club.money);
  club.money -= fine;
  let text = tx('{0} не пережила бою з {1}. Команда в жалобі, керівництво оштрафувало клуб на ${2}.', f.name, oppName, fine);
  if (club.fighterIds.length < MIN_SQUAD) {
    text += tx(' Склад замалий, тому з академії взяли {0}.', addAcademyRookie(state, f));
  }
  return text;
}

// Вибір після перемоги. Повертає текст того, що сталося.
export function applyVerdict(state: GameState, verdict: Verdict): string {
  const u = state.underground;
  if (!u?.pending) return '';
  const { place, fighterId } = u.pending;
  delete u.pending;
  const me = state.fighters[fighterId];
  const opp = ladderFighter(place, state);
  if (verdict === 'leave') return tx('{0} просто йде з арени.', me.name);

  const mark = ((u.marks ??= {})[place] ??= {});
  if (verdict === 'humiliate') {
    mark.shame = {
      morale: Math.min(50, 70 - opp.morale + SHAME_MORALE),
      stress: clamp(stressOf(opp) + SHAME_STRESS),
      week: state.week,
    };
    moveMorale(me, 10, tx('Принизила переможену {0}', opp.name));
    me.stress = clamp(stressOf(me) - 15);
    return tx('{0} принижує {1}: суперниця втрачає мораль і отримує стрес, а {2} піднесена.', me.name, opp.name, me.name);
  }

  if (verdict === 'destroy' && Math.random() < DEATH_CHANCE) {
    mark.dead = true;
    return tx('{0} не пережила цього бою.', opp.name);
  }
  const hurt = lightInjury(me.mainStyle);
  mark.injury = { name: hurt.name, until: state.week + hurt.weeks + 1 };
  return tx('{0} отримує травму: {1}.', opp.name, hurt.name.toLowerCase());
}

export function signBeaten(state: GameState, place: number): TransferResult {
  const u = undergroundOf(state);
  const club = state.clubs[state.playerClubId];
  const { code, ...f } = ladderFighter(place, state);
  const fee = signFee(f.salary);
  if (!u.beaten.includes(place) || u.signed.includes(place) || u.marks?.[place]?.dead) return { ok: false, reason: tx('Контракт недоступний.') };
  if (club.fighterIds.length >= MAX_SQUAD) return { ok: false, reason: tx('Склад заповнений.') };
  if (club.money < fee) return { ok: false, reason: tx('Не вистачає грошей.') };
  club.money -= fee;
  initMax(f);
  state.fighters[f.id] = f;
  club.fighterIds.push(f.id);
  state.underground!.signed.push(place);
  logTransfer(state, { kind: 'signing', fighterId: f.id, fighterName: f.name, fromClubId: null, toClubId: club.id, fee });
  return { ok: true, message: tx('{0} підписала контракт за ${1}.', f.name, fee) };
}
