import { t as tx } from '../i18n.svelte';
// Сцени, де тренер мусить стати на чийсь бік: конфлікт на спарингу і запасна, що проситься в бій замість основної.
import type { GameState, Fighter } from './types';
import type { FightResult } from './fight';
import { moveMorale } from './morale';
import { loyaltyOf } from './loyalty';
import { changeAuthority } from './authority';
import { nudge, kindBetween } from './relations';
import { hasDrive, behaviorOf, isRival } from './motives';
import { lightInjury } from './injuries';
import { mainOf } from './lineup';
import { claimOf } from './lineupFights';

const CONFLICT_CHANCE = 0.12;   // щотижневий шанс конфлікту на спарингу
const CONFLICT_PAUSE = 4;       // мінімум тижнів між ними
const INJURY_CHANCE = 0.35;     // шанс, що постраждала отримає легку травму
const PLEA_CHANCE = 0.5;        // шанс, що охоча запасна вийде з проханням перед боєм
const PLEA_PAUSE = 4;

export type Conflict = { aggressorId: string; victimId: string; hurt?: string };
export type Plea = { reserveId: string; mainId: string; choice?: 'reserve' | 'main' };
export type Option = { id: string; label: string; quote: string; effect: string };
export type Scene = { icon: string; title: string; text: string; options: Option[] };

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const loyalty = (f: Fighter, d: number) => { f.loyalty = clamp(loyaltyOf(f) + d); };
const proud = (f: Fighter) => f.archetype === 'alpha' || f.archetype === 'rebel' || hasDrive(f, 'dominance');
const calm = (f: Fighter) => f.archetype === 'iceQueen' || f.archetype === 'veteran';
// гордим образа дається важче, холоднокровним легше
const sting = (f: Fighter, n: number) => Math.round(n * (proud(f) ? 1.4 : calm(f) ? 0.6 : 1));

// ---------- Спаринг ----------
function pickWeighted<T>(items: T[], weight: (x: T) => number): T {
  let r = Math.random() * items.reduce((s, x) => s + weight(x), 0);
  for (const x of items) if ((r -= weight(x)) <= 0) return x;
  return items[items.length - 1];
}

export function weeklyConflict(state: GameState) {
  if (state.conflict || state.week < (state.conflictAfter ?? 0) || Math.random() >= CONFLICT_CHANCE) return;
  const squad = state.clubs[state.playerClubId].fighterIds.map((id) => state.fighters[id]).filter((f) => !f.injury);
  if (squad.length < 2) return;
  // частіше зриваються гарячі й ті, хто вже має суперницю
  const pairs = squad.flatMap((a) => squad.filter((v) => v.id !== a.id).map((v) => [a, v] as const));
  const [a, v] = pickWeighted(pairs, ([a, v]) => {
    const kind = kindBetween(state, a.id, v.id);
    let w = 1;
    if (a.archetype === 'berserker' || a.archetype === 'brawler') w += 3;
    if (a.archetype === 'rebel' || a.archetype === 'alpha') w += 2;
    if (isRival(kind)) w += behaviorOf(a, kind) === 'fury' ? 6 : 3;
    if (kind === 'friends' || kind === 'bestFriends' || kind === 'lovers') w *= 0.2;
    return w;
  });
  state.conflict = { aggressorId: a.id, victimId: v.id };
  if (Math.random() < INJURY_CHANCE) {
    const hurt = lightInjury(a.mainStyle);
    v.injury = { name: hurt.name, weeks: hurt.weeks, fresh: true };
    state.conflict.hurt = hurt.name;
  }
  state.conflictAfter = state.week + CONFLICT_PAUSE;
}

export function pendingConflict(state: GameState): Conflict | null {
  const c = state.conflict;
  const squad = state.clubs[state.playerClubId].fighterIds;
  return c && squad.includes(c.aggressorId) && squad.includes(c.victimId) ? c : null;
}

export function conflictScene(state: GameState, c: Conflict): Scene {
  const a = state.fighters[c.aggressorId];
  const v = state.fighters[c.victimId];
  return {
    icon: '🥊', title: tx('Спаринг зайшов за межі'),
    text: tx('{0} не зупинилася після сигналу й далі била {1}.', a.name, v.name)
      + (c.hurt ? tx(' {0} травмована: {1}.', v.name, c.hurt.toLowerCase()) : '') + tx(' Обидві дивляться на тебе.'),
    options: [
      {
        id: 'victim', label: tx('Стати на бік {0}', v.name),
        quote: calm(v) ? tx('«Спаринг є спаринг. Але правила для всіх».') : tx('«Вона навмисно! Ви самі все бачили».'),
        effect: tx('{0}: мораль і лояльність ростуть. {1}: падають, авторитет теж.', v.name, a.name),
      },
      {
        id: 'aggressor', label: tx('Стати на бік {0}', a.name),
        quote: proud(a) ? tx('«Це бойовий клуб. Хай вчиться тримати удар».') : tx('«Я не почула сигналу. Вона теж не стримувалась».'),
        effect: tx('{0}: мораль і авторитет ростуть. {1}: сильно падають мораль і лояльність.', a.name, v.name),
      },
    ],
  };
}

export function resolveConflict(state: GameState, side: string): string {
  const c = state.conflict!;
  delete state.conflict;
  const a = state.fighters[c.aggressorId];
  const v = state.fighters[c.victimId];
  const note = tx('{0} і {1} не поділили спаринг.', a.name, v.name);

  if (side === 'victim') {
    moveMorale(v, 8, tx('Тренер захистив її після спарингу з {0}', a.name));
    loyalty(v, 6);
    moveMorale(a, -sting(a, 10), tx('Тренер став на бік {0} після спарингу', v.name));
    loyalty(a, -sting(a, 8));
    changeAuthority(a, -5);
    nudge(state, a.id, v.id, { bond: -10, rivalry: 20, romance: 0 }, note);
    return tx('Ти став на бік {0}. {1} мовчки збирає речі й виходить із зали.', v.name, a.name);
  }
  moveMorale(a, 8, tx('Тренер підтримав її в конфлікті з {0}', v.name));
  loyalty(a, 5);
  changeAuthority(a, 5);
  moveMorale(v, -sting(v, 12), tx('Тренер виправдав {0}, яка не зупинилася на спарингу', a.name));
  loyalty(v, -sting(v, 10));
  nudge(state, a.id, v.id, { bond: -20, rivalry: 30, romance: 0 }, note);
  // подруги постраждалої теж це запам'ятають
  const friends = state.clubs[state.playerClubId].fighterIds
    .filter((id) => id !== a.id && id !== v.id && ['friends', 'bestFriends', 'lovers'].includes(kindBetween(state, v.id, id) ?? ''));
  for (const id of friends) moveMorale(state.fighters[id], -4, tx('Тренер не заступився за {0}', v.name));
  return tx('Ти став на бік {0}. {1} цього не забуде.', a.name, v.name)
    + (friends.length ? tx(' Її подруги теж незадоволені: {0}.', friends.map((id) => state.fighters[id].name).join(', ')) : '');
}

// ---------- Запасна проситься в бій ----------
// Викликається, коли тренер випускає основну на матч ліги. null = усе спокійно.
export function findPlea(state: GameState, mainId: string): Plea | null {
  if (state.week < (state.pleaAfter ?? 0)) return null;
  const clubId = state.playerClubId;
  const main = state.fighters[mainId];
  if (mainOf(state, clubId, main.mainStyle)?.id !== mainId) return null;
  const eager = state.clubs[clubId].fighterIds
    .map((id) => state.fighters[id])
    .filter((f) => f.id !== mainId && f.mainStyle === main.mainStyle && !f.injury)
    .map((f) => ({ f, ...claimOf(state, f, main) }))
    .filter((c) => c.gap >= c.need - 2)   // перед боєм сміливішають і ті, кому трохи бракує
    .sort((a, b) => (b.gap - b.need) - (a.gap - a.need))[0];
  if (!eager || Math.random() >= PLEA_CHANCE) return null;
  state.pleaAfter = state.week + PLEA_PAUSE;
  return { reserveId: eager.f.id, mainId };
}

export function pleaScene(state: GameState, p: Plea, opponent: string): Scene {
  const r = state.fighters[p.reserveId];
  const m = state.fighters[p.mainId];
  return {
    icon: '🚪', title: tx('{0} проситься в бій', r.name),
    text: tx('{0} вже бинтує руки перед боєм з {1}, коли в роздягальню вривається {2}: «Пустіть мене замість неї!»', m.name, opponent, r.name),
    options: [
      {
        id: 'reserve', label: tx('Випустити {0}', r.name),
        quote: proud(r) ? tx('«Дивіться, як це робиться».') : tx('«Я вас не підведу».'),
        effect: tx('{0} виходить на цей бій. {1}: мораль і лояльність падають.', r.name, m.name),
      },
      {
        id: 'main', label: tx('Лишити {0}', m.name),
        quote: calm(m) ? tx('«Я готова. Почнімо».') : tx('«Це мій бій. Хай чекає своєї черги».'),
        effect: tx('{0}: мораль росте. {1}: мораль і лояльність падають.', m.name, r.name),
      },
    ],
  };
}

export function resolvePlea(state: GameState, p: Plea, choice: 'reserve' | 'main'): string {
  const r = state.fighters[p.reserveId];
  const m = state.fighters[p.mainId];
  p.choice = choice;
  if (choice === 'reserve') {
    moveMorale(r, 10, tx('Тренер випустив її в бій замість {0}', m.name));
    loyalty(r, 6);
    moveMorale(m, -sting(m, 12), tx('Перед самим боєм її замінили на {0}', r.name));
    loyalty(m, -sting(m, 8));
    nudge(state, r.id, m.id, { bond: -10, rivalry: 20, romance: 0 }, tx('{0} забрала бій у {1}.', r.name, m.name));
    return tx('На бій виходить {0}. {1} зриває бинти й іде на лавку.', r.name, m.name);
  }
  moveMorale(r, -sting(r, 8), tx('Тренер не пустив її в бій замість {0}', m.name));
  loyalty(r, -sting(r, 6));
  moveMorale(m, 5, tx('Тренер залишив за нею бій, хоч {0} просилася замість', r.name));
  nudge(state, r.id, m.id, { bond: -5, rivalry: 10, romance: 0 }, tx('{0} хотіла забрати бій у {1}.', r.name, m.name));
  return tx('{0} лишається. {1} гримає дверима.', m.name, r.name);
}

// Результат бою пам'ятає, хто кого просив пустити
export function afterPlea(state: GameState, p: Plea, res: FightResult) {
  const r = state.fighters[p.reserveId];
  const m = state.fighters[p.mainId];
  if (p.choice === 'reserve') {
    if (res.winnerId === r.id) moveMorale(m, -5, tx('{0} виграла бій, який мав бути її', r.name));
    else moveMorale(r, -8, tx('Сама напросилася в бій і програла'));
  } else if (p.choice === 'main' && res.loserId === m.id) {
    moveMorale(m, -6, tx('{0} каже всім: «Треба було пускати мене»', r.name));
    moveMorale(r, 4, tx('Виявилася права щодо бою {0}', m.name));
  }
}
