export type FacilityId = 'gym' | 'rehab';

export const MAX_LEVEL = 5;

export type FacilityDef = {
  name: string;
  icon: string;
  color: string;
  description: string;
  effects: number[];   // індекс = рівень 0..5
  costs: number[];     // індекс = рівень-1: ціна переходу на цей рівень
  effectLabel: (value: number) => string;
};

export const FACILITIES: Record<FacilityId, FacilityDef> = {
  gym: {
    name: 'Тренажерний зал',
    icon: '🏋️',
    color: '#f2c230',
    description: 'Краще обладнання й тренери: характеристики ростуть частіше.',
    effects: [0, 0.1, 0.3, 0.5, 0.7, 1.0],
    costs: [6000, 12000, 20000, 32000, 50000],
    effectLabel: (v) => (v === 0 ? 'без бонусу' : `+${Math.round(v * 100)}% до приросту характеристик`),
  },
  rehab: {
    name: 'Центр реабілітації',
    icon: '💆',
    color: '#58a6ff',
    description: 'Масаж, фізіотерапія й відновлення: бійчині менше втомлюються.',
    effects: [0, 0.1, 0.2, 0.4, 0.6, 0.75],
    costs: [5000, 10000, 18000, 28000, 45000],
    effectLabel: (v) => (v === 0 ? 'без бонусу' : `−${Math.round(v * 100)}% втоми від тренувань і боїв`),
  },
};