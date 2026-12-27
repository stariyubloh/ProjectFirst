import type { GameState, Fighter, StatKey } from './types';
import { ceilingOf } from './rating';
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
const all = (c: Ctx, key: 'morale' | 'fatigue', d: number) => c.squad.forEach((f) => (f[key] = clamp(f[key] + d)));

// +1 до характеристики кільком випадковим, але не вище стелі потенціалу
function train(c: Ctx, keys: StatKey[], count: number) {
  const can = c.squad.filter((f) =>
    Object.values(f.stats).reduce((a, b) => a + b, 0) + keys.length <= ceilingOf(f.potential) * 5);
  for (const f of shuffle(can).slice(0, count)) {
    for (const k of keys) f.stats[k]++;
    c.out.push(`${f.name} стала сильнішою.`);
  }
}
function quarrel(c: Ctx, chance: number) {
  const [a, b] = shuffle(c.squad);
  if (!b || Math.random() >= chance) return;
  nudge(c.state, a.id, b.id, { bond: -15, rivalry: 30, romance: 0 }, `${a.name} і ${b.name} посварилися.`);
  c.out.push(`${a.name} і ${b.name} посварилися.`);
}

export const activities: Activity[] = [
  { id: 'spa', icon: '🛁', name: 'СПА-день', color: '#ff80ab', cost: 4000,
    bonus: 'Втома −25, мораль +5 усім', debuff: 'Одна розслабиться: сила −1',
    run: (c) => {
      all(c, 'fatigue', -25); all(c, 'morale', 5);
      const f = shuffle(c.squad)[0]; f.stats.strength = Math.max(1, f.stats.strength - 1);
      c.out.push(`${f.name} занадто розслабилась.`);
    } },
  { id: 'sparring', icon: '🥊', name: 'Жорсткий спаринг', color: '#ff4d1a', cost: 2500,
    bonus: 'Сила й техніка +1 двом дівчатам', debuff: 'Втома +20, мораль −5, можлива сварка',
    run: (c) => { train(c, ['strength', 'technique'], 2); all(c, 'fatigue', 20); all(c, 'morale', -5); quarrel(c, 0.6); } },
  { id: 'hike', icon: '🏕️', name: 'Похід у гори', color: '#f59e0b', cost: 3000,
    bonus: 'Витривалість +1 трьом, мораль +10', debuff: 'Втома +15',
    run: (c) => { train(c, ['stamina'], 3); all(c, 'morale', 10); all(c, 'fatigue', 15); } },
  { id: 'ice', icon: '🧊', name: 'Крижане загартування', color: '#38bdf8', cost: 2000,
    bonus: 'Міцність +1 трьом', debuff: 'Мораль −10',
    run: (c) => { train(c, ['toughness'], 3); all(c, 'morale', -10); } },
  { id: 'dance', icon: '💃', name: 'Танці', color: '#ec4899', cost: 2000,
    bonus: 'Швидкість +1 трьом, мораль +5', debuff: 'Втома +12',
    run: (c) => { train(c, ['speed'], 3); all(c, 'morale', 5); all(c, 'fatigue', 12); } },
  { id: 'master', icon: '🥋', name: 'Майстер-клас чемпіонки', color: '#a855f7', cost: 6000,
    bonus: 'Техніка +1 чотирьом', debuff: 'Альфа ображена: мораль −12',
    run: (c) => {
      train(c, ['technique'], 4);
      const alpha = c.state.fighters[hierarchyOf(c.state, c.state.playerClubId).alphaId];
      alpha.morale = clamp(alpha.morale - 12);
      c.out.push(`${alpha.name} вважає, що вчити мала вона.`);
    } },
  { id: 'photo', icon: '📸', name: 'Рекламна зйомка', color: '#eab308', cost: 0,
    bonus: 'Клуб заробляє $2500', debuff: 'Втома +10, можливі ревнощі',
    run: (c) => {
      c.state.clubs[c.state.playerClubId].money += 2500;
      all(c, 'fatigue', 10); quarrel(c, 0.4);
      c.out.push('Клуб заробив $2500.');
    } },
  { id: 'talk', icon: '💬', name: 'Відверта розмова', color: '#10b981', cost: 1000,
    bonus: 'Дружба в команді росте, суперництво слабшає', debuff: 'Авторитет альфи −5',
    run: (c) => {
      for (const [a, b] of pairsOf(c.squad)) nudge(c.state, a.id, b.id, { bond: 12, rivalry: -15, romance: 0 });
      const alpha = c.state.fighters[hierarchyOf(c.state, c.state.playerClubId).alphaId];
      changeAuthority(alpha, -5);
      c.out.push('Команда виговорилась.');
    } },
];

export function doActivity(state: GameState, id: string): { ok: boolean; text: string } {
  const a = activities.find((x) => x.id === id)!;
  const club = state.clubs[state.playerClubId];
  if (state.activityWeek === state.week) return { ok: false, text: 'Цього тижня активність уже була.' };
  if (club.money < a.cost) return { ok: false, text: 'Не вистачає грошей.' };
  club.money -= a.cost;
  state.activityWeek = state.week;
  const out: Out = [];
  a.run({ state, squad: club.fighterIds.map((i) => state.fighters[i]), out });
  return { ok: true, text: `${a.name}: ${out.join(' ') || 'команда задоволена.'}` };
}