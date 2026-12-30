import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import type { GameState, Fighter, RelationKind } from './types';
import { MOTIVES, type Drive, type Behavior } from '../data/motives';
import { isStarter } from './starters';
import { ovrOf } from './rating';
import { authorityOf, changeAuthority } from './authority';
import { nudge, kindBetween } from './relations';
import { currentMatchOf } from './league';

export const motivesOf = (f: Fighter) => (isStarter(f.id) ? MOTIVES[`${f.country}|${f.name}`] : undefined);
export const hasDrive = (f: Fighter, d: Drive) => { const m = motivesOf(f); return !!m && (m[0] === d || m[1] === d); };

const RIVAL: (RelationKind | null)[] = ['rivals', 'enemies', 'dislike', 'friendlyRivals'];
export const isRival = (kind: RelationKind | null) => RIVAL.includes(kind);
// поведінка вмикається лише проти суперниці
export const behaviorOf = (f: Fighter, kind: RelationKind | null): Behavior | null =>
  isRival(kind) ? motivesOf(f)?.[2] ?? null : null;
export const furious = (a: Fighter, b: Fighter, kind: RelationKind | null) =>
  behaviorOf(a, kind) === 'fury' || behaviorOf(b, kind) === 'fury';

// Множник сили f у бою проти o
export function motiveBonus(f: Fighter, o: Fighter, kind: RelationKind | null, big: boolean): number {
  let k = 0;
  if (hasDrive(f, 'fame') && (big || ovrOf(o) >= ovrOf(f) + 3)) k += 0.05;
  if (hasDrive(f, 'revenge') && isRival(kind)) k += 0.06;
  if (hasDrive(f, 'dominance')) {
    if (Math.abs(ovrOf(f) - ovrOf(o)) <= 3) k += 0.04;
    if (authorityOf(f) >= authorityOf(o) + 15) k += 0.03;
  }
  const b = behaviorOf(f, kind);
  if (b === 'fury') k += 0.07;
  else if (b === 'domination') k += ['wrestling', 'jiujitsu', 'judo'].includes(f.mainStyle) ? 0.05 : 0.03;
  else if (b) k += 0.03;
  return k;
}

const clamp = (n: number) => Math.max(0, Math.min(100, n));

// Наслідки бою для характерів
export function motivesAfterFight(state: GameState, w: Fighter, l: Fighter) {
  const kind = kindBetween(state, w.id, l.id);
  const b = behaviorOf(w, kind);
  if (b === 'domination') {
    moveMorale(l, -10, tx('{0} зламала її психологічно', w.name));
    l.stress = clamp((l.stress ?? 20) + 12);
  } else if (b === 'humiliate') {
    moveMorale(l, -12, tx('{0} принизила її після бою', w.name));
    changeAuthority(l, -3);
    w.fans = clamp((w.fans ?? 10) + 4);
  } else if (b === 'surpass') changeAuthority(w, 3);
  if (hasDrive(l, 'revenge') && isRival(kind)) moveMorale(l, -20, tx('Не змогла помститися: {0}', w.name));
  for (const [f, o] of [[w, l], [l, w]]) {
    if (hasDrive(f, 'mastery') && ovrOf(o) >= ovrOf(f)) {
      nudge(state, f.id, o.id, { bond: 8, rivalry: -8, romance: 0 });
    }
  }
}

// Множник шансу росту на тренуванні
export function trainingBoost(state: GameState, f: Fighter): number {
  let k = hasDrive(f, 'mastery') ? 1.2 : 1;
  if (motivesOf(f)?.[2] === 'surpass') {
    const club = Object.values(state.clubs).find((c) => c.fighterIds.includes(f.id));
    const m = club && currentMatchOf(state, club.id);
    const opp = m && state.clubs[m.home === club!.id ? m.away : m.home];
    if (opp?.fighterIds.some((id) => isRival(kindBetween(state, f.id, id)))) k *= 1.3;
  }
  return k;
}

// Щотижня: «гроші» рахують чужі зарплати
export function weeklyMotives(state: GameState) {
  for (const club of Object.values(state.clubs)) {
    const squad = club.fighterIds.map((id) => state.fighters[id]);
    const top = Math.max(...squad.map((f) => f.salary));
    for (const f of squad) {
      if (hasDrive(f, 'money')) {
        moveMorale(f, f.salary >= top ? 2 : -2, f.salary >= top ? tx('Найвища зарплата в клубі') : tx('Інші в клубі заробляють більше'));
      }
    }
  }
}
