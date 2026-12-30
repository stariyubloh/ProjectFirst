import { t as tx } from '../i18n.svelte';
export type FacilityId = 'gym' | 'rehab' | 'academy';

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
    name: tx('Тренажерний зал'),
    icon: '🏋️',
    color: '#f2c230',
    description: tx('Краще обладнання й тренери: характеристики ростуть частіше.'),
    effects: [0, 0.1, 0.3, 0.5, 0.7, 1.0],
    costs: [6000, 12000, 20000, 32000, 50000],
    effectLabel: (v) => (v === 0 ? tx('без бонусу') : tx('+{0}% до приросту характеристик', Math.round(v * 100))),
  },
  academy: {
    name: tx('Академія'),
    icon: '🎓',
    color: '#3fb950',
    description: tx('Наприкінці кожного сезону приводить 3 нових дівчат. Що вищий рівень, то частіше трапляються таланти.'),
    effects: [5, 10, 15, 22, 30, 40],   // шанс потенціалу 5 у кожної новенької, %
    costs: [8000, 15000, 25000, 40000, 60000],
    effectLabel: (v) => tx('{0}% шанс на потенціал 5★', v),
  },
  rehab: {
    name: tx('Центр реабілітації'),
    icon: '💆',
    color: '#58a6ff',
    description: tx('Масаж, фізіотерапія й відновлення: бійчині менше втомлюються.'),
    effects: [0, 0.1, 0.2, 0.4, 0.6, 0.75],
    costs: [5000, 10000, 18000, 28000, 45000],
    effectLabel: (v) => (v === 0 ? tx('без бонусу') : tx('−{0}% втоми від тренувань і боїв', Math.round(v * 100))),
  },
};