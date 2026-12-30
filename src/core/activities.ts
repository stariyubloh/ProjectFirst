import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import type { GameState, Fighter, StatKey } from './types';
import { canGrow } from './rating';
import { changeAuthority } from './authority';
import { nudge } from './relations';
import { hierarchyOf } from './hierarchy';

type Out = string[];
type Ctx = { state: GameState; squad: Fighter[]; out: Out };

export type Activity = {
  id: string; icon: string; name: string; color: string; cost: number;
  bonus: string; debuff: string; run: (c: Ctx) => void;
};

const clamp = (n: number) => Math.max(0, Math.min(100, n));
const shuffle = <T>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const pairsOf = (s: Fighter[]) => s.flatMap((a, i) => s.slice(i + 1).map((b) => [a, b] as const));
const tire = (c: Ctx, d: number) => c.squad.forEach((f) => (f.fatigue = clamp(f.fatigue + d)));
const mood = (c: Ctx, d: number, why: string) => c.squad.forEach((f) => moveMorale(f, d, why));

// +1 до характеристики кільком випадковим, але не вище стелі потенціалу
function train(c: Ctx, keys: StatKey[], count: number) {
  const can = c.squad.filter((f) => keys.some((k) => canGrow(f, k)));
  for (const f of shuffle(can).slice(0, count)) {
    for (const k of keys) if (canGrow(f, k)) f.stats[k]++;
    c.out.push(tx('{0} стала сильнішою.', f.name));
  }
}
function quarrel(c: Ctx, chance: number) {
  const [a, b] = shuffle(c.squad);
  if (!b || Math.random() >= chance) return;
  nudge(c.state, a.id, b.id, { bond: -15, rivalry: 30, romance: 0 }, tx('{0} і {1} посварилися.', a.name, b.name));
  c.out.push(tx('{0} і {1} посварилися.', a.name, b.name));
}

export const activities: Activity[] = [
  { id: 'spa', icon: '🛁', name: tx('СПА-день'), color: '#ff80ab', cost: 4000,
    bonus: tx('Втома −25, мораль +5 усім'), debuff: tx('Одна розслабиться: сила −1'),
    run: (c) => {
      tire(c, -25); mood(c, 5, tx('СПА-день'));
      const f = shuffle(c.squad)[0]; f.stats.strength = Math.max(1, f.stats.strength - 1);
      c.out.push(tx('{0} занадто розслабилась.', f.name));
    } },
  { id: 'sparring', icon: '🥊', name: tx('Жорсткий спаринг'), color: '#ff4d1a', cost: 2500,
    bonus: tx('Сила й техніка +1 двом дівчатам'), debuff: tx('Втома +20, мораль −5, можлива сварка'),
    run: (c) => { train(c, ['strength', 'technique'], 2); tire(c, 20); mood(c, -5, tx('Жорсткий спаринг')); quarrel(c, 0.6); } },
  { id: 'hike', icon: '🏕️', name: tx('Похід у гори'), color: '#f59e0b', cost: 3000,
    bonus: tx('Витривалість +1 трьом, мораль +10'), debuff: tx('Втома +15'),
    run: (c) => { train(c, ['stamina'], 3); mood(c, 10, tx('Похід у гори')); tire(c, 15); } },
  { id: 'ice', icon: '🧊', name: tx('Крижане загартування'), color: '#38bdf8', cost: 2000,
    bonus: tx('Міцність +1 трьом'), debuff: tx('Мораль −10'),
    run: (c) => { train(c, ['toughness'], 3); mood(c, -10, tx('Крижане загартування')); } },
  { id: 'dance', icon: '💃', name: tx('Танці'), color: '#ec4899', cost: 2000,
    bonus: tx('Швидкість +1 трьом, мораль +5'), debuff: tx('Втома +12'),
    run: (c) => { train(c, ['speed'], 3); mood(c, 5, tx('Танці')); tire(c, 12); } },
  { id: 'master', icon: '🥋', name: tx('Майстер-клас чемпіонки'), color: '#a855f7', cost: 6000,
    bonus: tx('Техніка +1 чотирьом'), debuff: tx('Альфа ображена: мораль −12'),
    run: (c) => {
      train(c, ['technique'], 4);
      const alpha = c.state.fighters[hierarchyOf(c.state, c.state.playerClubId).alphaId];
      moveMorale(alpha, -12, tx('Майстер-клас запрошеної чемпіонки: вчити мала вона'));
      c.out.push(tx('{0} вважає, що вчити мала вона.', alpha.name));
    } },
  { id: 'talk', icon: '💬', name: tx('Відверта розмова'), color: '#10b981', cost: 1000,
    bonus: tx('Дружба в команді росте, суперництво слабшає'), debuff: tx('Авторитет альфи −5'),
    run: (c) => {
      for (const [a, b] of pairsOf(c.squad)) nudge(c.state, a.id, b.id, { bond: 12, rivalry: -15, romance: 0 });
      const alpha = c.state.fighters[hierarchyOf(c.state, c.state.playerClubId).alphaId];
      changeAuthority(alpha, -5);
      c.out.push(tx('Команда виговорилась.'));
    } },
];

export function doActivity(state: GameState, id: string): { ok: boolean; text: string } {
  const a = activities.find((x) => x.id === id)!;
  const club = state.clubs[state.playerClubId];
  if (state.activityWeek === state.week) return { ok: false, text: tx('Цього тижня активність уже була.') };
  if (club.money < a.cost) return { ok: false, text: tx('Не вистачає грошей.') };
  club.money -= a.cost;
  state.activityWeek = state.week;
  const out: Out = [];
  a.run({ state, squad: club.fighterIds.map((i) => state.fighters[i]), out });
  return { ok: true, text: tx('{0}: {1}', a.name, out.join(' ') || tx('команда задоволена.')) };
}
