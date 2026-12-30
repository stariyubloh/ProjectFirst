import { t as tx } from '../i18n.svelte';
import type { GameState, Fighter } from './types';
import type { Style } from '../data/styles';

export type Injury = { name: string; weeks: number; fresh: boolean };

// за стилем переможниці: легка, середня, важка
const BY_STYLE: Record<Style, [string, string, string]> = {
  boxing: [tx('Розсічена брова'), tx('Зламаний ніс'), tx('Струс мозку')],
  taekwondo: [tx('Забите стегно'), tx('Тріщина ребра'), tx('Перелом ключиці')],
  muaitai: [tx('Забита гомілка'), tx('Зламане ребро'), tx('Перелом щелепи')],
  karate: [tx('Забиті пальці'), tx('Тріщина в передпліччі'), tx('Перелом руки')],
  wrestling: [tx('Розтягнута шия'), tx('Вивихнуте плече'), tx('Травма спини')],
  jiujitsu: [tx('Розтягнутий лікоть'), tx('Вивихнута рука'), tx('Розрив зв’язок коліна')],
  judo: [tx('Забитий куприк'), tx('Вивихнута ключиця'), tx('Пошкоджений меніск')],
};
const OVERWORK: [string, number][] = [[tx('Судома'), 1], [tx('Розтягнення паха'), 2], [tx('Розрив ахіллового сухожилля'), 10]];
const WEEKS: [number, number][] = [[1, 2], [3, 5], [6, 10]];

const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
// легка 65%, середня 28%, важка 7%
const severity = () => { const r = Math.random(); return r < 0.65 ? 0 : r < 0.93 ? 1 : 2; };
// міцність зменшує шанс
const toughFactor = (f: Fighter) => Math.max(0.5, Math.min(1.3, 1 - (f.stats.toughness - 60) / 100));

const hurt = (f: Fighter, name: string, weeks: number) => {
  if (!f.injury) f.injury = { name, weeks, fresh: true };
};

// Легка травма за стилем тієї, хто її завдала
export const lightInjury = (style: Style) => ({ name: BY_STYLE[style][0], weeks: rand(...WEEKS[0]) });

// Викликати ДО нарахування втоми за бій
export function injureAfterFight(winner: Fighter, loser: Fighter, method: string, brawl = false) {
  const knockout = /нокаут|knockout/i.test(method);
  const rout = /5:0|0:5/.test(method);
  const chance = (knockout ? 0.25 : rout ? 0.15 : 0.03) * toughFactor(loser) * (brawl ? 2 : 1);
  // у бійці дістається й переможниці
  if (brawl && Math.random() < 0.1) hurt(winner, BY_STYLE[loser.mainStyle][0], 1);
  if (Math.random() < chance) {
    const s = severity();
    hurt(loser, BY_STYLE[winner.mainStyle][s], rand(...WEEKS[s]));
  }
  for (const f of [winner, loser]) {
    if (f.fatigue >= 70 && Math.random() < 0.08 * toughFactor(f)) hurt(f, ...OVERWORK[severity()]);
  }
}

// На початку переходу тижня. Свіжа травма ще не відраховується.
export function healWeekly(state: GameState) {
  for (const f of Object.values(state.fighters)) {
    if (!f.injury) continue;
    if (f.injury.fresh) f.injury.fresh = false;
    else if (--f.injury.weeks <= 0) delete f.injury;
  }
}

// Здорові бійчині клубу; якщо травмовані всі, повертає всіх, щоб матч відбувся
export function availableIds(state: GameState, clubId: string): string[] {
  const all = state.clubs[clubId].fighterIds;
  const ok = all.filter((id) => !state.fighters[id].injury);
  return ok.length ? ok : all;
}
