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
    label: "Знайомі", icon: "·", color: "#8b8b99",
    fight: "Без наслідків.", club: "Без наслідків.",
  },
  friends: {
    label: "Подруги", icon: "🤝", color: "#3fb950",
    fight: "Стримуються: нокаут рідший. Переможниця втрачає 3 моралі.",
    club: "+1 мораль щотижня кожній.",
  },
  bestFriends: {
    label: "Найкращі подруги", icon: "💚", color: "#2ea043",
    fight: "Сильно стримуються: нокаут дуже рідкий. Переможниця втрачає 3 моралі.",
    club: "+1 мораль щотижня кожній.",
  },
  lovers: {
    label: "Кохані", icon: "❤", color: "#ff5c8a",
    fight: "Майже не можуть бити одна одну: нокаут дуже рідкий, бій псує стосунки.",
    club: "+1 мораль щотижня кожній.",
  },
  rivals: {
    label: "Суперниці", icon: "⚔", color: "#d29922",
    fight: "Б'ються запекліше: нокаутів трохи більше, мораль ±3.",
    club: "Без наслідків.",
  },
  friendlyRivals: {
    label: "Дружні суперниці", icon: "🔥", color: "#58a6ff",
    fight: "Азартні, але чесні бої: мораль ±3.",
    club: "Без наслідків.",
  },
  enemies: {
    label: "Запеклі вороги", icon: "💢", color: "#e5534b",
    fight: "Б'ються без жалю: нокаутів помітно більше, мораль ±5.",
    club: "−1 мораль щотижня кожній.",
  },
  dislike: {
    label: "Неприязнь", icon: "😒", color: "#a371f7",
    fight: "Трохи більше нокаутів.",
    club: "−1 мораль щотижня кожній.",
  },
};

export const KIND_ORDER: RelationKind[] = [
  'lovers', 'bestFriends', 'friends', 'friendlyRivals', 'rivals', 'enemies', 'dislike', 'acquaintances',
];