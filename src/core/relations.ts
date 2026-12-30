import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import type { Fighter, GameState, Relation, RelationKind } from './types';
import type { FightResult } from './fight';
import type { Archetype } from '../data/archtypes';

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

type Delta = { bond: number; rivalry: number; romance: number };
const delta = (d: Partial<Delta> = {}): Delta => ({ bond: 0, rivalry: 0, romance: 0, ...d });

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Вид відносин за трьома числами ----------
export function kindOf(r: { bond: number; rivalry: number; romance: number }): RelationKind | null {
  if (r.romance >= 60 && r.bond >= 40) return 'lovers';
  if (r.rivalry >= 70 && r.bond <= -15) return 'enemies';
  if (r.rivalry >= 40) return r.bond >= 35 ? 'friendlyRivals' : 'rivals';
  if (r.bond >= 70) return 'bestFriends';
  if (r.bond >= 35) return 'friends';
  if (r.bond <= -35) return 'dislike';
  if (Math.abs(r.bond) >= 8 || r.rivalry >= 10 || r.romance >= 15) return 'acquaintances';
  return null;
}

export const intensity = (r: Relation) => Math.max(Math.abs(r.bond), r.rivalry, r.romance);

export function getRelation(state: GameState, a: string, b: string): Relation | undefined {
  return state.relations[pairKey(a, b)];
}

export function kindBetween(state: GameState, a: string, b: string): RelationKind | null {
  return getRelation(state, a, b)?.kind ?? null;
}

function ensure(state: GameState, a: string, b: string): Relation {
  const key = pairKey(a, b);
  if (!state.relations[key]) {
    state.relations[key] = { bond: 0, rivalry: 0, romance: 0, kind: null, notes: [] };
  }
  return state.relations[key];
}

// ---------- Вплив на бій ----------
// Більше значення: нокаут стає важчим (стримуються), менше: легшим (б'ються жорсткіше)
const KO_SHIFT: Record<RelationKind, number> = {
  acquaintances: 0, friends: 4, bestFriends: 7, lovers: 9,
  rivals: -3, friendlyRivals: -1, enemies: -6, dislike: -2,
};
export const koShift = (kind: RelationKind | null) => (kind ? KO_SHIFT[kind] : 0);

// ---------- Хімія архетипів ----------
const FRIENDLY: [Archetype, Archetype][] = [
  ['iceQueen', 'strategist'], ['iceQueen', 'technician'], ['alpha', 'underdog'], ['alpha', 'veteran'],
  ['showboat', 'wildcard'], ['showboat', 'prodigy'], ['strategist', 'technician'], ['veteran', 'prodigy'],
  ['ironWall', 'brawler'], ['ironWall', 'underdog'], ['rebel', 'wildcard'],
  ['berserker', 'glassCannon'], ['berserker', 'brawler'],
];
const CLASH: [Archetype, Archetype][] = [
  ['alpha', 'alpha'], ['alpha', 'rebel'], ['alpha', 'showboat'], ['iceQueen', 'showboat'],
  ['iceQueen', 'brawler'], ['iceQueen', 'berserker'], ['rebel', 'veteran'], ['rebel', 'strategist'],
  ['technician', 'berserker'], ['technician', 'brawler'], ['underdog', 'prodigy'], ['wildcard', 'strategist'],
];
const pairSet = (list: [Archetype, Archetype][]) =>
  new Set(list.flatMap(([x, y]) => [`${x}|${y}`, `${y}|${x}`]));
const FRIENDLY_SET = pairSet(FRIENDLY);
const CLASH_SET = pairSet(CLASH);

export function chemistry(a: Fighter, b: Fighter): number {
  const k = `${a.archetype}|${b.archetype}`;
  return FRIENDLY_SET.has(k) ? 2 : CLASH_SET.has(k) ? -2 : 0;
}

// ---------- Зміни й новини ----------
function describeChange(from: RelationKind | null, to: RelationKind | null, na: string, nb: string): string | null {
  if (from === 'lovers' && to !== 'lovers') return tx('{0} і {1} більше не пара.', na, nb);
  switch (to) {
    case 'friends': return tx('{0} і {1} здружилися.', na, nb);
    case 'bestFriends': return tx('{0} і {1} стали найкращими подругами.', na, nb);
    case 'lovers': return tx('Між {0} і {1} спалахнуло кохання: тепер вони пара.', na, nb);
    case 'rivals': return tx('{0} і {1} стали суперницями.', na, nb);
    case 'friendlyRivals': return tx('{0} і {1} стали дружніми суперницями: сперечаються, але поважають одна одну.', na, nb);
    case 'enemies': return tx('Суперництво {0} і {1} переросло у відверту ворожнечу.', na, nb);
    case 'dislike': return tx('{0} і {1} не терплять одна одну.', na, nb);
    default: return null;
  }
}

function pushNote(r: Relation, week: number, text: string) {
  r.notes.unshift(tx('Тиждень {0}: {1}', week, text));
  if (r.notes.length > 4) r.notes.length = 4;
}

function bump(state: GameState, a: string, b: string, d: Delta, note?: string) {
  const r = ensure(state, a, b);
  const before = r.kind;
  r.bond = clamp(r.bond + d.bond, -100, 100);
  r.rivalry = clamp(r.rivalry + d.rivalry, 0, 100);
  r.romance = clamp(r.romance + d.romance, 0, 100);
  r.kind = kindOf(r);

  if (note) pushNote(r, state.week, note);

  if (r.kind !== before) {
    const text = describeChange(
      before, r.kind, state.fighters[a]?.name ?? '???', state.fighters[b]?.name ?? '???',
    );
    if (text) {
      pushNote(r, state.week, text);
      const mine = state.clubs[state.playerClubId].fighterIds;
      const mineInvolved = mine.includes(a) || mine.includes(b);
      // про чужі клуби повідомляємо лише про кохання
      if (mineInvolved || r.kind === 'lovers' || before === 'lovers') state.relNews.push(text);
    }
  }
}

// Зміна стосунків ззовні (спільні активності)
export const nudge = bump;

// ---------- Переворот стосунків після бою ----------
const ROUT_CHANGE_CHANCE = 0.85;    // після розгрому (нокаут або 3:0)
const OTHER_CHANGE_CHANCE = 0.1;    // після звичайного бою

const FEUD_BOND = 10;               // скільки дружби забирає розгром між суперницями
const FEUD_RIVALRY = 10;            // скільки суперництва він додає

// Числа, за яких kindOf дає потрібний вид відносин
const AFTER_FIGHT: Partial<Record<RelationKind, Delta>> = {
  friends:        { bond: 50, rivalry: 0,  romance: 0 },
  friendlyRivals: { bond: 45, rivalry: 55, romance: 0 },
  rivals:         { bond: 0,  rivalry: 55, romance: 0 },
};

// ---------- Наслідки бою (викликається з applyResult) ----------
export function recordFight(state: GameState, res: FightResult) {
  const w = state.fighters[res.winnerId];
  const l = state.fighters[res.loserId];
  if (!w || !l) return;

  const knockout = /нокаут|knockout/i.test(res.method);
  const score = /(\d+):(\d+)/.exec(res.method);
  const close = !knockout && !!score && Math.abs(Number(score[1]) - Number(score[2])) <= 1;

  const rel = getRelation(state, w.id, l.id);
  const kind = rel?.kind ?? null;
  const d = delta();
  let note: string;

  if (knockout) {
    d.bond = -12; d.rivalry = 12;
    note = tx('{0} нокаутувала {1}.', w.name, l.name);
  } else if (close) {
    if (Math.random() < 0.35 && (rel?.bond ?? 0) >= -15) {
      d.bond = 12; d.rivalry = 6; d.romance = 20;
      note = tx('Після рівного бою між {0} і {1} пробігла іскра.', w.name, l.name);
    } else {
      d.bond = 3; d.rivalry = 14;
      note = tx('{0} ледь здолала {1} у рівному бою.', w.name, l.name);
    }
  } else {
    d.bond = -2; d.rivalry = 5;
    note = tx('{0} впевнено перемогла {1}.', w.name, l.name);
  }

  // що вони означали одна для одної до бою
  switch (kind) {
    case 'friends': case 'bestFriends': d.bond -= 6; d.rivalry += 4; break;
    case 'lovers': d.bond -= 5; d.romance -= 5; d.rivalry += 2; break;
    case 'rivals': case 'friendlyRivals': case 'enemies': d.rivalry += 4; break;
  }

  // ставки в моралі
  const stakes = kind === 'enemies' ? 5 : kind === 'rivals' || kind === 'friendlyRivals' ? 3 : 0;
  if (stakes) {
    moveMorale(w, stakes, tx('Взяла гору над {0} у принциповому бою', l.name));
    moveMorale(l, -stakes, tx('Поступилася {0} у принциповому бою', w.name));
  }
  if (kind === 'friends' || kind === 'bestFriends' || kind === 'lovers') {
    moveMorale(w, -3, tx('Довелося битися з близькою людиною: {0}', l.name));
  }

  // розгром часто круто міняє стосунки; кохані лишаються парою
  const rout = knockout || (!!score && Number(score[2]) === 0);
  const feud = kind === 'rivals' || kind === 'enemies';
  if (rout && feud) {
    // розгром не мирить суперниць, а загострює конфлікт
    d.bond -= FEUD_BOND;
    d.rivalry += FEUD_RIVALRY;
  } else if (!feud && kind !== 'lovers' && Math.random() < (rout ? ROUT_CHANGE_CHANCE : OTHER_CHANGE_CHANCE)) {
    const options = (Object.keys(AFTER_FIGHT) as RelationKind[]).filter((k) => k !== kind);
    const target = AFTER_FIGHT[options[rand(0, options.length - 1)]]!;
    d.bond = target.bond - (rel?.bond ?? 0);
    d.rivalry = target.rivalry - (rel?.rivalry ?? 0);
    d.romance = target.romance - (rel?.romance ?? 0);
    note = tx('Бій між {0} і {1} змінив їхні стосунки.', w.name, l.name);
  }

  bump(state, w.id, l.id, d, note);
}

// ---------- Щотижневе оновлення ----------
export function weeklyRelations(state: GameState) {
  const teammates = new Set<string>();

  // 1. Товаришки по клубу
  for (const club of Object.values(state.clubs)) {
    const ids = club.fighterIds;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = state.fighters[ids[i]];
        const b = state.fighters[ids[j]];
        if (!a || !b) continue;
        teammates.add(pairKey(a.id, b.id));
        const r = ensure(state, a.id, b.id);
        const d = delta({ rivalry: -1 });
        if (Math.random() < 0.4) d.bond += rand(0, 2) + chemistry(a, b);
        if (r.romance > 0) d.romance += r.bond >= 40 ? 4 : -3;
        else if (r.bond >= 45 && Math.random() < 0.05) d.romance += 15;
        bump(state, a.id, b.id, d);
      }
    }
  }

  // 2. Решта пар охолоджується (кохані не охолоджуються)
  for (const [key, r] of Object.entries(state.relations)) {
    if (teammates.has(key)) continue;
    const [a, b] = key.split('|');
    if (!state.fighters[a] || !state.fighters[b]) { delete state.relations[key]; continue; }
    // вороги не забувають, а суперництво між клубами згасає повільно
    const cools = r.kind !== 'lovers' && r.kind !== 'enemies' &&
      (r.kind !== 'rivals' || Math.random() < 0.4);
    if (cools) {
      bump(state, a, b, delta({
        bond: r.bond > 0 ? -1 : r.bond < 0 ? 1 : 0,
        rivalry: r.rivalry > 0 ? -1 : 0,
        romance: r.romance > 0 ? -1 : 0,
      }));
    }
    const cur = state.relations[key];
    if (cur && cur.bond === 0 && cur.rivalry === 0 && cur.romance === 0) delete state.relations[key];
  }

  // 3. Мораль від друзів і ворогів у клубі
  for (const club of Object.values(state.clubs)) {
    for (const id of club.fighterIds) {
      const f = state.fighters[id];
      if (!f) continue;
      const close: string[] = [];
      const foes: string[] = [];
      for (const other of club.fighterIds) {
        if (other === id) continue;
        const k = kindBetween(state, id, other);
        if (k === 'friends' || k === 'bestFriends' || k === 'lovers') close.push(state.fighters[other].name);
        else if (k === 'enemies' || k === 'dislike') foes.push(state.fighters[other].name);
      }
      const d = clamp(close.length - foes.length, -3, 3);
      if (d) moveMorale(f, d, d > 0
        ? tx('Поруч у команді близькі: {0}', close.join(', '))
        : tx('Напружена атмосфера через: {0}', foes.join(', ')));
    }
  }
}

// ---------- Стартові стосунки ----------
export function seedRelations(state: GameState) {
  for (const club of Object.values(state.clubs)) {
    const ids = club.fighterIds;
    const pairs: [string, string][] = [];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairs.push([ids[i], ids[j]]);

    for (const [x, y] of pairs) {
      const r = ensure(state, x, y);
      r.bond = clamp(rand(-6, 24) + chemistry(state.fighters[x], state.fighters[y]) * 3, -100, 100);
      r.kind = kindOf(r);
    }

    const mixed = shuffle(pairs);
    if (mixed[0]) {
      const r = ensure(state, mixed[0][0], mixed[0][1]);
      r.bond = rand(46, 62);
      r.kind = kindOf(r);
    }
    if (mixed[1] && Math.random() < 0.5) {
      const r = ensure(state, mixed[1][0], mixed[1][1]);
      r.rivalry = rand(42, 55);
      r.bond = rand(-8, 8);
      r.kind = kindOf(r);
    }
  }
}

// ---------- Для інтерфейсу ----------
export type RelationLine = { otherId: string; name: string; kind: RelationKind; relation: Relation };

export function relationsOf(state: GameState, id: string): RelationLine[] {
  const out: RelationLine[] = [];
  for (const [key, r] of Object.entries(state.relations)) {
    if (!r.kind || r.kind === 'acquaintances') continue;
    const [a, b] = key.split('|');
    if (a !== id && b !== id) continue;
    const otherId = a === id ? b : a;
    const other = state.fighters[otherId];
    if (!other) continue;
    out.push({ otherId, name: other.name, kind: r.kind, relation: r });
  }
  return out.sort((x, y) => intensity(y.relation) - intensity(x.relation));
}