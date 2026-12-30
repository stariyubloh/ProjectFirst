import { t as tx } from '../i18n.svelte';
import type { RelationKind } from '../core/types';

export type KindInfo = {
  label: string;
  icon: string;
  color: string;
  fight: string;   // що змінюється в бою між ними
  club: string;    // що змінюється, якщо вони в одному клубі
};

export const KIND_INFO: Record<RelationKind, KindInfo> = {
  acquaintances: {
    label: tx('Знайомі'), icon: "·", color: "#8b8b99",
    fight: tx('Без наслідків.'), club: tx('Без наслідків.'),
  },
  friends: {
    label: tx('Подруги'), icon: "🤝", color: "#3fb950",
    fight: tx('Стримуються: нокаут рідший. Переможниця втрачає 3 моралі.'),
    club: tx('+1 мораль щотижня кожній.'),
  },
  bestFriends: {
    label: tx('Найкращі подруги'), icon: "💚", color: "#2ea043",
    fight: tx('Сильно стримуються: нокаут дуже рідкий. Переможниця втрачає 3 моралі.'),
    club: tx('+1 мораль щотижня кожній.'),
  },
  lovers: {
    label: tx('Кохані'), icon: "❤", color: "#ff5c8a",
    fight: tx('Майже не можуть бити одна одну: нокаут дуже рідкий, бій псує стосунки.'),
    club: tx('+1 мораль щотижня кожній.'),
  },
  rivals: {
    label: tx('Суперниці'), icon: "⚔", color: "#d29922",
    fight: tx('Б\'ються запекліше: нокаутів трохи більше, мораль ±3.'),
    club: tx('Без наслідків.'),
  },
  friendlyRivals: {
    label: tx('Дружні суперниці'), icon: "🔥", color: "#58a6ff",
    fight: tx('Азартні, але чесні бої: мораль ±3.'),
    club: tx('Без наслідків.'),
  },
  enemies: {
    label: tx('Запеклі вороги'), icon: "💢", color: "#e5534b",
    fight: tx('Б\'ються без жалю: нокаутів помітно більше, мораль ±5.'),
    club: tx('−1 мораль щотижня кожній.'),
  },
  dislike: {
    label: tx('Неприязнь'), icon: "😒", color: "#a371f7",
    fight: tx('Трохи більше нокаутів.'),
    club: tx('−1 мораль щотижня кожній.'),
  },
};

export const KIND_ORDER: RelationKind[] = [
  'lovers', 'bestFriends', 'friends', 'friendlyRivals', 'rivals', 'enemies', 'dislike', 'acquaintances',
];