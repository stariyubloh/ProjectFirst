import { t as tx } from '../i18n.svelte';
export type Archetype =
  | 'iceQueen' | 'rebel' | 'alpha' | 'underdog' | 'showboat' | 'strategist' | 'technician'
  | 'brawler' | 'veteran' | 'prodigy' | 'ironWall' | 'berserker' | 'glassCannon' | 'wildcard';

type StatKey = 'strength' | 'speed' | 'technique' | 'stamina' | 'toughness';
const BASE_STATS = ['strength', 'speed', 'technique', 'stamina', 'toughness'] as const;

// Мінімум, який потрібен від бійчині (Fighter підходить)
type F = {
  name: string; age: number; morale: number; fatigue: number; potential: number;
  archetype: Archetype;
  stats: Record<StatKey, number>;
};

export type Effects = {
  power: number;       // постійний бонус до сили в бою (0.03 = +3%)
  styleUp: number;     // множник її ВЛАСНОГО бонусу від вигідного стилю
  styleDown: number;   // множник її ВЛАСНОГО штрафу від невигідного стилю
  ko: number;          // легше нокаутує суперницю (більше = частіше)
  chin: number;        // важче нокаутувати саму її
  moraleWin: number;   // множник приросту моралі за перемогу
  moraleLoss: number;  // множник втрати моралі за поразку
  fatigue: number;     // множник набору втоми після бою
  growth: number;      // множник шансу росту
  salary: number;      // множник зарплати
};

const BASE: Effects = {
  power: 0, styleUp: 1, styleDown: 1, ko: 0, chin: 0,
  moraleWin: 1, moraleLoss: 1, fatigue: 1, growth: 1, salary: 1,
};
const fx = (o: Partial<Effects>): Effects => ({ ...BASE, ...o });

export type ArchetypeInfo = {
  label: string;
  tagline: string;
  perks: string[];
  flaws: string[];
  fx: Effects;
  bias?: StatKey;   // яка характеристика росте частіше
};

// Якщо міняєш числа в fx, онови й тексти perks/flaws
export const ARCHETYPES: Record<Archetype, ArchetypeInfo> = {
  iceQueen: {
    label: tx('Крижана королева'), tagline: tx('Холодна голова, жодних емоцій'),
    perks: [tx('Низька мораль не послаблює її в бою'), tx('Поразки б\'ють по моралі вдвічі слабше')],
    flaws: [tx('Перемоги дають менше моралі (×0.6)'), tx('Рідше нокаутує')],
    fx: fx({ moraleWin: 0.6, moraleLoss: 0.5, ko: -2 }),
  },
  rebel: {
    label: tx('Бунтарка'), tagline: tx('Грає за своїми правилами'),
    perks: [tx('+4% у бою при моралі нижче 50'), tx('Штраф від невигідного стилю вдвічі менший')],
    flaws: [tx('Росте повільніше (×0.85)'), tx('Поразки б\'ють по моралі сильніше (×1.4)')],
    fx: fx({ styleDown: 0.5, growth: 0.85, moraleLoss: 1.4 }),
  },
  alpha: {
    label: tx('Альфа'), tagline: tx('Лідерка роздягальні'),
    perks: [tx('+3% до сили в бою'), tx('Перемоги дають на 15% більше моралі')],
    flaws: [tx('Зарплата на 25% вища'), tx('Поразки б\'ють по моралі на 30% сильніше')],
    fx: fx({ power: 0.03, moraleWin: 1.15, salary: 1.25, moraleLoss: 1.3 }),
  },
  underdog: {
    label: tx('Аутсайдерка'), tagline: tx('Голодна й уперта'),
    perks: [tx('+8% проти сильнішої суперниці (OVR вище на 5+)'), tx('Росте швидше (×1.15)'), tx('Зарплата на 15% нижча')],
    flaws: [tx('−4% проти слабшої суперниці (OVR нижче на 5+)')],
    fx: fx({ growth: 1.15, salary: 0.85 }),
  },
  showboat: {
    label: tx('Шоумен'), tagline: tx('Живе для публіки'),
    perks: [tx('+4% у бою при моралі 70+'), tx('Перемоги дають на 60% більше моралі')],
    flaws: [tx('−5% у бою при моралі нижче 45'), tx('Втомлюється на 20% швидше')],
    fx: fx({ moraleWin: 1.6, fatigue: 1.2 }),
  },
  strategist: {
    label: tx('Стратег'), tagline: tx('Готується до кожної суперниці'),
    perks: [tx('Вигідний стиль діє на 50% сильніше'), tx('Невигідний стиль діє на 25% слабше')],
    flaws: [tx('Втомлюється на 15% швидше'), tx('Зарплата на 10% вища')],
    fx: fx({ styleUp: 1.5, styleDown: 0.75, fatigue: 1.15, salary: 1.1 }),
  },
  technician: {
    label: tx('Технік'), tagline: tx('Точність понад усе'),
    perks: [tx('+2% до сили в бою'), tx('Росте швидше (×1.15), частіше саме техніка')],
    flaws: [tx('Рідше нокаутує'), tx('−4% у бою при втомі 50+')],
    fx: fx({ power: 0.02, ko: -4, growth: 1.15 }), bias: 'technique',
  },
  brawler: {
    label: tx('Забіяка'), tagline: tx('Любить жорсткі обміни'),
    perks: [tx('Частіше нокаутує'), tx('Перемоги дають на 20% більше моралі'), tx('Частіше росте сила')],
    flaws: [tx('Втомлюється на 20% швидше'), tx('Росте повільніше (×0.9)')],
    fx: fx({ ko: 6, moraleWin: 1.2, fatigue: 1.2, growth: 0.9 }), bias: 'strength',
  },
  veteran: {
    label: tx('Ветеранка'), tagline: tx('Бачила все'),
    perks: [tx('+3% до сили в бою'), tx('Поразки б\'ють по моралі на 40% слабше'), tx('Спад форми з віком на 40% повільніший')],
    flaws: [tx('Росте вдвічі повільніше'), tx('Втомлюється на 25% швидше')],
    fx: fx({ power: 0.03, moraleLoss: 0.6, growth: 0.5, fatigue: 1.25 }),
  },
  prodigy: {
    label: tx('Вундеркінд'), tagline: tx('Молодий талант'),
    perks: [tx('Росте на 50% швидше')],
    flaws: [tx('Поразки б\'ють по моралі на 50% сильніше'), tx('−3% проти суперниць від 27 років')],
    fx: fx({ growth: 1.5, moraleLoss: 1.5 }),
  },
  ironWall: {
    label: tx('Залізна стіна'), tagline: tx('Не падає'),
    perks: [tx('Її важко нокаутувати'), tx('Втомлюється на 20% повільніше'), tx('Частіше росте міцність')],
    flaws: [tx('Сама рідше нокаутує'), tx('Росте повільніше (×0.9)')],
    fx: fx({ chin: 6, ko: -3, fatigue: 0.8, growth: 0.9 }), bias: 'toughness',
  },
  berserker: {
    label: tx('Берсерк'), tagline: tx('Іде напролом'),
    perks: [tx('Дуже часто нокаутує'), tx('+3% до сили в бою')],
    flaws: [tx('Втомлюється на 40% швидше'), tx('−6% у бою при втомі 60+')],
    fx: fx({ power: 0.03, ko: 8, fatigue: 1.4 }),
  },
  glassCannon: {
    label: tx('Скляна гармата'), tagline: tx('Б\'є сильно, але крихка'),
    perks: [tx('+5% до сили в бою'), tx('Частіше нокаутує'), tx('Частіше росте швидкість')],
    flaws: [tx('Її легко нокаутувати'), tx('Втомлюється на 10% швидше')],
    fx: fx({ power: 0.05, ko: 4, chin: -6, fatigue: 1.1 }), bias: 'speed',
  },
  wildcard: {
    label: tx('Непередбачувана'), tagline: tx('Ніколи не знаєш, що буде'),
    perks: [tx('Перемоги дають на 20% більше моралі'), tx('У бою можливий бонус до +10%')],
    flaws: [tx('У бою можливий штраф до −8%')],
    fx: fx({ moraleWin: 1.2 }),
  },
};

export const effectsOf = (a: Archetype) => ARCHETYPES[a].fx;

// лише базові характеристики: нові на бій поки не впливають
const ovr = (f: { stats: Record<(typeof BASE_STATS)[number], number> }) =>
  BASE_STATS.reduce((a, k) => a + f.stats[k], 0) / 5;

// Умовні бонуси й штрафи, які залежать від ситуації в бою
function situational(f: F, opp: F): number {
  const diff = ovr(opp) - ovr(f);
  switch (f.archetype) {
    case 'iceQueen': return f.morale < 50 ? (50 - f.morale) * 0.0015 : 0;
    case 'rebel': return f.morale < 50 ? 0.04 : 0;
    case 'underdog': return diff >= 5 ? 0.08 : diff <= -5 ? -0.04 : 0;
    case 'showboat': return f.morale >= 70 ? 0.04 : f.morale < 45 ? -0.05 : 0;
    case 'technician': return f.fatigue >= 50 ? -0.04 : 0;
    case 'prodigy': return opp.age >= 27 ? -0.03 : 0;
    case 'berserker': return f.fatigue >= 60 ? -0.06 : 0;
    case 'wildcard': return -0.08 + Math.random() * 0.18;
    default: return 0;
  }
}

// Підсумковий бонус до сили: стиль (з урахуванням архетипу) + архетип + ситуація
export function fightBonus(f: F, opp: F, rawStyleMod: number): number {
  const e = effectsOf(f.archetype);
  const style = rawStyleMod > 0 ? rawStyleMod * e.styleUp : rawStyleMod * e.styleDown;
  return style + e.power + situational(f, opp);
}

// Поріг різниці сил, після якого бій закінчується нокаутом (менше = частіше нокаути)
export function koThreshold(winner: F, loser: F, base = 28): number {
  return Math.max(12, base - effectsOf(winner.archetype).ko + effectsOf(loser.archetype).chin);
}

// Автоматичний вибір архетипу за характеристиками. Однакові дані дають однаковий результат.
const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

export function pickArchetype(f: {
  name: string; age: number; potential: number; stats: Record<StatKey, number>;
}): Archetype {
  const s = f.stats;
  const o = ovr(f);
  const fit: Record<Archetype, number> = {
    iceQueen: (s.technique + s.toughness) / 2,
    rebel: (s.speed + s.strength) / 2 - 2 + (f.age < 24 ? 6 : 0),
    alpha: o + 6,
    underdog: 78 - o + f.potential * 3,
    showboat: s.speed * 0.7 + s.stamina * 0.3,
    strategist: s.technique * 0.6 + s.stamina * 0.4 + (f.age >= 25 ? 4 : 0),
    technician: s.technique + 3,
    brawler: (s.strength + s.toughness) / 2,
    veteran: f.age >= 28 ? 75 + (f.age - 28) * 2 : 0,
    prodigy: f.age <= 21 && f.potential >= 4 ? 80 + f.potential * 2 : 0,
    ironWall: (s.toughness + s.stamina) / 2 + 2,
    berserker: s.strength * 0.7 + (100 - s.technique) * 0.3,
    glassCannon: (s.strength + s.speed) / 2 + (60 - s.toughness) * 0.4,
    wildcard: 55,
  };
  let best: Archetype = 'alpha';
  let bestScore = -Infinity;
  for (const k of Object.keys(fit) as Archetype[]) {
    const score = fit[k] + (hash(f.name + k) % 15);   // невеликий «шум» для різноманіття
    if (score > bestScore) { bestScore = score; best = k; }
  }
  return best;
}