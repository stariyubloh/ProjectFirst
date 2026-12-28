export type Archetype =
  | 'iceQueen' | 'rebel' | 'alpha' | 'underdog' | 'showboat' | 'strategist' | 'technician'
  | 'brawler' | 'veteran' | 'prodigy' | 'ironWall' | 'berserker' | 'glassCannon' | 'wildcard';

type StatKey = 'strength' | 'speed' | 'technique' | 'stamina' | 'toughness';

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
    label: 'Крижана королева', tagline: 'Холодна голова, жодних емоцій',
    perks: ['Низька мораль не послаблює її в бою', 'Поразки б\'ють по моралі вдвічі слабше'],
    flaws: ['Перемоги дають менше моралі (×0.6)', 'Рідше нокаутує'],
    fx: fx({ moraleWin: 0.6, moraleLoss: 0.5, ko: -2 }),
  },
  rebel: {
    label: 'Бунтарка', tagline: 'Грає за своїми правилами',
    perks: ['+4% у бою при моралі нижче 50', 'Штраф від невигідного стилю вдвічі менший'],
    flaws: ['Росте повільніше (×0.85)', 'Поразки б\'ють по моралі сильніше (×1.4)'],
    fx: fx({ styleDown: 0.5, growth: 0.85, moraleLoss: 1.4 }),
  },
  alpha: {
    label: 'Альфа', tagline: 'Лідерка роздягальні',
    perks: ['+3% до сили в бою', 'Перемоги дають на 15% більше моралі'],
    flaws: ['Зарплата на 25% вища', 'Поразки б\'ють по моралі на 30% сильніше'],
    fx: fx({ power: 0.03, moraleWin: 1.15, salary: 1.25, moraleLoss: 1.3 }),
  },
  underdog: {
    label: 'Аутсайдерка', tagline: 'Голодна й уперта',
    perks: ['+8% проти сильнішої суперниці (OVR вище на 5+)', 'Росте швидше (×1.15)', 'Зарплата на 15% нижча'],
    flaws: ['−4% проти слабшої суперниці (OVR нижче на 5+)'],
    fx: fx({ growth: 1.15, salary: 0.85 }),
  },
  showboat: {
    label: 'Шоумен', tagline: 'Живе для публіки',
    perks: ['+4% у бою при моралі 70+', 'Перемоги дають на 60% більше моралі'],
    flaws: ['−5% у бою при моралі нижче 45', 'Втомлюється на 20% швидше'],
    fx: fx({ moraleWin: 1.6, fatigue: 1.2 }),
  },
  strategist: {
    label: 'Стратег', tagline: 'Готується до кожної суперниці',
    perks: ['Вигідний стиль діє на 50% сильніше', 'Невигідний стиль діє на 25% слабше'],
    flaws: ['Втомлюється на 15% швидше', 'Зарплата на 10% вища'],
    fx: fx({ styleUp: 1.5, styleDown: 0.75, fatigue: 1.15, salary: 1.1 }),
  },
  technician: {
    label: 'Технік', tagline: 'Точність понад усе',
    perks: ['+2% до сили в бою', 'Росте швидше (×1.15), частіше саме техніка'],
    flaws: ['Рідше нокаутує', '−4% у бою при втомі 50+'],
    fx: fx({ power: 0.02, ko: -4, growth: 1.15 }), bias: 'technique',
  },
  brawler: {
    label: 'Забіяка', tagline: 'Любить жорсткі обміни',
    perks: ['Частіше нокаутує', 'Перемоги дають на 20% більше моралі', 'Частіше росте сила'],
    flaws: ['Втомлюється на 20% швидше', 'Росте повільніше (×0.9)'],
    fx: fx({ ko: 6, moraleWin: 1.2, fatigue: 1.2, growth: 0.9 }), bias: 'strength',
  },
  veteran: {
    label: 'Ветеранка', tagline: 'Бачила все',
    perks: ['+3% до сили в бою', 'Поразки б\'ють по моралі на 40% слабше', 'Спад форми з віком на 40% повільніший'],
    flaws: ['Росте вдвічі повільніше', 'Втомлюється на 25% швидше'],
    fx: fx({ power: 0.03, moraleLoss: 0.6, growth: 0.5, fatigue: 1.25 }),
  },
  prodigy: {
    label: 'Вундеркінд', tagline: 'Молодий талант',
    perks: ['Росте на 50% швидше'],
    flaws: ['Поразки б\'ють по моралі на 50% сильніше', '−3% проти суперниць від 27 років'],
    fx: fx({ growth: 1.5, moraleLoss: 1.5 }),
  },
  ironWall: {
    label: 'Залізна стіна', tagline: 'Не падає',
    perks: ['Її важко нокаутувати', 'Втомлюється на 20% повільніше', 'Частіше росте міцність'],
    flaws: ['Сама рідше нокаутує', 'Росте повільніше (×0.9)'],
    fx: fx({ chin: 6, ko: -3, fatigue: 0.8, growth: 0.9 }), bias: 'toughness',
  },
  berserker: {
    label: 'Берсерк', tagline: 'Іде напролом',
    perks: ['Дуже часто нокаутує', '+3% до сили в бою'],
    flaws: ['Втомлюється на 40% швидше', '−6% у бою при втомі 60+'],
    fx: fx({ power: 0.03, ko: 8, fatigue: 1.4 }),
  },
  glassCannon: {
    label: 'Скляна гармата', tagline: 'Б\'є сильно, але крихка',
    perks: ['+5% до сили в бою', 'Частіше нокаутує', 'Частіше росте швидкість'],
    flaws: ['Її легко нокаутувати', 'Втомлюється на 10% швидше'],
    fx: fx({ power: 0.05, ko: 4, chin: -6, fatigue: 1.1 }), bias: 'speed',
  },
  wildcard: {
    label: 'Непередбачувана', tagline: 'Ніколи не знаєш, що буде',
    perks: ['Перемоги дають на 20% більше моралі', 'У бою можливий бонус до +10%'],
    flaws: ['У бою можливий штраф до −8%'],
    fx: fx({ moraleWin: 1.2 }),
  },
};

export const effectsOf = (a: Archetype) => ARCHETYPES[a].fx;

const ovr = (f: { stats: Record<StatKey, number> }) =>
  Object.values(f.stats).reduce((a, b) => a + b, 0) / 5;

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