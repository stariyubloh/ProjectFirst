import { t as tx } from '../i18n.svelte';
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
  (s) => { money(s, 6000); return tx('🤝 Місцевий спонсор виділив клубу $6000.'); },
  (_s, _q, f) => {
    moveMorale(f, 15, tx('Про неї зняли телесюжет')); changeAuthority(f, 8);
    return tx('📺 Про {0} зняли сюжет: мораль +15, авторитет +8.', f.name);
  },
  (_s, _q, f) => {
    const keys = (['technique', 'speed'] as const).filter((k) => canGrow(f, k));
    if (!keys.length) return null;
    keys.forEach((k) => f.stats[k]++);
    return tx('✨ У {0} прорив на тренуваннях: техніка й швидкість +1.', f.name);
  },
  (_s, q) => {
    q.forEach((f) => moveMorale(f, 8, tx('Фанати влаштували команді свято')));
    return tx('🎉 Фанати влаштували команді свято: мораль +8 усім.');
  },
  (s, q, a) => {
    const b = pick(q.filter((x) => x.id !== a.id));
    if (!b) return null;
    nudge(s, a.id, b.id, { bond: 30, rivalry: -20, romance: 0 }, tx('{0} і {1} зблизилися.', a.name, b.name));
    return tx('🫂 {0} допомогла {1} у скрутну хвилину: вони зблизилися.', a.name, b.name);
  },
  // негативні
  (_s, _q, f) => {
    f.fatigue = clamp(f.fatigue + 45);
    return tx('🤕 {0} потягнула м’яз на тренуванні: втома +45.', f.name);
  },
  (_s, q) => {
    q.forEach((f) => (f.fatigue = clamp(f.fatigue + 15)));
    return tx('🤒 У залі застуда: втома +15 усім.');
  },
  (s) => { money(s, -4000); return tx('🚿 У клубі прорвало трубу: ремонт коштував $4000.'); },
  (_s, _q, f) => {
    moveMorale(f, -20, tx('Скандальна стаття в пресі')); changeAuthority(f, -6);
    return tx('📰 Скандальна стаття про {0}: мораль −20, авторитет −6.', f.name);
  },
  (s, q, a) => {
    const b = pick(q.filter((x) => x.id !== a.id));
    if (!b) return null;
    nudge(s, a.id, b.id, { bond: -20, rivalry: 35, romance: 0 }, tx('{0} і {1} посварилися.', a.name, b.name));
    return tx('💢 {0} і {1} посварилися в роздягальні.', a.name, b.name);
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
