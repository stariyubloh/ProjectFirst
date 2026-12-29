import { moveMorale } from './morale';
import type { GameState, Fighter } from './types';
import { canGrow } from './rating';
import { changeAuthority } from './authority';
import { nudge } from './relations';

const EVENT_CHANCE = 0.1;

const clamp = (n: number) => Math.max(0, Math.min(100, n));
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const money = (s: GameState, d: number) => {
  const c = s.clubs[s.playerClubId];
  c.money = Math.max(0, c.money + d);
};

type Event = (state: GameState, squad: Fighter[], f: Fighter) => string | null; // null = зараз неможлива

const events: Event[] = [
  // позитивні
  (s) => { money(s, 6000); return '🤝 Місцевий спонсор виділив клубу $6000.'; },
  (_s, _q, f) => {
    moveMorale(f, 15, 'Про неї зняли телесюжет'); changeAuthority(f, 8);
    return `📺 Про ${f.name} зняли сюжет: мораль +15, авторитет +8.`;
  },
  (_s, _q, f) => {
    const keys = (['technique', 'speed'] as const).filter((k) => canGrow(f, k));
    if (!keys.length) return null;
    keys.forEach((k) => f.stats[k]++);
    return `✨ У ${f.name} прорив на тренуваннях: техніка й швидкість +1.`;
  },
  (_s, q) => {
    q.forEach((f) => moveMorale(f, 8, 'Фанати влаштували команді свято'));
    return '🎉 Фанати влаштували команді свято: мораль +8 усім.';
  },
  (s, q, a) => {
    const b = pick(q.filter((x) => x.id !== a.id));
    if (!b) return null;
    nudge(s, a.id, b.id, { bond: 30, rivalry: -20, romance: 0 }, `${a.name} і ${b.name} зблизилися.`);
    return `🫂 ${a.name} допомогла ${b.name} у скрутну хвилину: вони зблизилися.`;
  },
  // негативні
  (_s, _q, f) => {
    f.fatigue = clamp(f.fatigue + 45);
    return `🤕 ${f.name} потягнула м’яз на тренуванні: втома +45.`;
  },
  (_s, q) => {
    q.forEach((f) => (f.fatigue = clamp(f.fatigue + 15)));
    return '🤒 У залі застуда: втома +15 усім.';
  },
  (s) => { money(s, -4000); return '🚿 У клубі прорвало трубу: ремонт коштував $4000.'; },
  (_s, _q, f) => {
    moveMorale(f, -20, 'Скандальна стаття в пресі'); changeAuthority(f, -6);
    return `📰 Скандальна стаття про ${f.name}: мораль −20, авторитет −6.`;
  },
  (s, q, a) => {
    const b = pick(q.filter((x) => x.id !== a.id));
    if (!b) return null;
    nudge(s, a.id, b.id, { bond: -20, rivalry: 35, romance: 0 }, `${a.name} і ${b.name} посварилися.`);
    return `💢 ${a.name} і ${b.name} посварилися в роздягальні.`;
  },
];

const GOOD_COUNT = 5; // перші в списку події — позитивні

// Викликається раз на тиждень. Повертає подію для окремого вікна або null.
export function weeklyEvent(state: GameState): { text: string; good: boolean } | null {
  if (Math.random() >= EVENT_CHANCE) return null;
  const squad = state.clubs[state.playerClubId].fighterIds.map((id) => state.fighters[id]);
  const event = pick(events);
  const text = event(state, squad, pick(squad));
  return text ? { text, good: events.indexOf(event) < GOOD_COUNT } : null;
}
