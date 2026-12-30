import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import type { GameState, Fighter } from './types';
import { nudge, kindBetween, pairKey } from './relations';
import { tableOf } from './league';
import { changeAuthority } from './authority';
import { hierarchyOf } from './hierarchy';
import { stressOf } from './staff';
import type { FightResult } from './fight';

export type Answer = 'humble' | 'bold' | 'provoke';
export const ANSWERS: { id: Answer; title: string; quote: string; effect: string }[] = [
  { id: 'humble', title: tx('Скромна'), quote: tx('«Суперниця сильна, я просто зроблю свою роботу».'), effect: tx('Стрес −10, фанати +2') },
  { id: 'bold', title: tx('Зухвала'), quote: tx('«Я закінчу це швидко».'), effect: tx('Мораль +10, фанати +8. Поразка: мораль −10, фанати −8') },
  { id: 'provoke', title: tx('Провокація'), quote: tx('«Вона сама знає, що мені не рівня».'), effect: tx('Суперниця нервує в бою, фанати +5, стрес +10, суперництво росте') },
];

const FAVORITE_MIN = 30; // з такої кількості фанатів можна стати улюбленицею
const clamp = (n: number) => Math.max(0, Math.min(100, n));
export const fansOf = (f: Fighter) => f.fans ?? 10;

// Викликається з applyResult після кожного бою
export function fansAfterFight(w: Fighter, l: Fighter, method: string) {
  w.fans = clamp(fansOf(w) + (/нокаут|knockout/i.test(method) ? 7 : 4));
  l.fans = clamp(fansOf(l) - 3);
}

export type Reason = { icon: string; title: string; question: string };

const LEADER_FROM_ROUND = 5;   // раніше таблиця ще нічого не означає

// Журналісти приходять лише на гарячі бої. null = звичайний бій без інтерв'ю
export function interviewReason(state: GameState, me: Fighter, opp: Fighter): Reason | null {
  const kind = kindBetween(state, me.id, opp.id);
  if (kind === 'enemies') {
    return { icon: '💢', title: tx('Запеклі вороги'),
      question: tx('Між {0} і {1} відкрита ворожнеча. Журналісти чекають, що вона скаже.', me.name, opp.name) };
  }
  if (kind === 'rivals') {
    return { icon: '⚔️', title: tx('Бій суперниць'),
      question: tx('{0} та {1} давно міряються силами. Що цього разу?', me.name, opp.name) };
  }

  // землячка запеклої суперниці
  const enemy = Object.values(state.fighters).find((x) =>
    x.id !== me.id && x.id !== opp.id && !x.retired && x.country === opp.country &&
    state.relations[pairKey(me.id, x.id)]?.kind === 'enemies');
  if (enemy) {
    return { icon: '🌍', title: tx('Землячка ворогині'),
      question: tx('{0} з тієї ж країни, що й {1}, з якою у {2} ворожнеча. Чи це особисте?', opp.name, enemy.name, me.name) };
  }

  // реванш: минулий бій із нею програно
  const last = [...(state.myFights ?? [])].reverse().find((f) => f.meId === me.id && f.oppId === opp.id);
  if (last && !last.won) {
    return { icon: '🔁', title: tx('Реванш'),
      question: tx('Минулого разу {0} перемогла ({1}). Чи готова {2} відігратися?', opp.name, last.method, me.name) };
  }

  // бій із клубом, що очолює таблицю
  const leader = tableOf(state.league)[0];
  if (state.league.round >= LEADER_FROM_ROUND && leader.clubId !== state.playerClubId &&
      state.clubs[leader.clubId].fighterIds.includes(opp.id)) {
    return { icon: '🏆', title: tx('Бій із лідером ліги'),
      question: tx('{0} очолює таблицю. Чи зможе {1} зупинити лідера?', tx(state.clubs[leader.clubId].name), me.name) };
  }
  return null;
}

// Відповідь перед боєм. Повертає суперницю такою, якою вона вийде на бій.
export function interview(state: GameState, me: Fighter, opp: Fighter, answer: Answer): Fighter {
  if (answer === 'humble') {
    me.stress = clamp(stressOf(me) - 10);
    me.fans = clamp(fansOf(me) + 2);
  } else if (answer === 'bold') {
    moveMorale(me, 10, tx('Зухвала заява перед боєм з {0}', opp.name));
    me.fans = clamp(fansOf(me) + 8);
  } else {
    me.fans = clamp(fansOf(me) + 5);
    me.stress = clamp(stressOf(me) + 10);
    nudge(state, me.id, opp.id, { bond: -5, rivalry: 20, romance: 0 }, tx('{0} спровокувала {1}.', me.name, opp.name));
    // копія: нервозність діє лише на цей бій
    return { ...opp, stress: 80 };
  }
  return opp;
}

// Зухвала обіцянка і поразка: б'є удвічі
export function afterInterview(me: Fighter, answer: Answer, res: FightResult) {
  if (answer !== 'bold' || res.winnerId === me.id) return;
  moveMorale(me, -10, tx('Пообіцяла перемогу й програла: публіка сміється'));
  me.fans = clamp(fansOf(me) - 8);
}

export function favoriteOf(state: GameState, clubId: string): Fighter | null {
  const top = state.clubs[clubId].fighterIds.map((id) => state.fighters[id])
    .sort((a, b) => fansOf(b) - fansOf(a))[0];
  return top && fansOf(top) >= FAVORITE_MIN ? top : null;
}

// Щотижня: улюблениця росте в авторитеті, альфа ревнує
export function weeklyPress(state: GameState) {
  for (const club of Object.values(state.clubs)) {
    const fav = favoriteOf(state, club.id);
    if (!fav) continue;
    moveMorale(fav, 3, tx('Улюблениця публіки'));
    changeAuthority(fav, 1);
    const alpha = state.fighters[hierarchyOf(state, club.id).alphaId];
    if (alpha.id !== fav.id) moveMorale(alpha, -2, tx('Ревнує до популярності: {0}', fav.name));
  }
}
