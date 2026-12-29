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
  { id: 'humble', title: 'Скромна', quote: '«Суперниця сильна, я просто зроблю свою роботу».', effect: 'Стрес −10, фанати +2' },
  { id: 'bold', title: 'Зухвала', quote: '«Я закінчу це швидко».', effect: 'Мораль +10, фанати +8. Поразка: мораль −10, фанати −8' },
  { id: 'provoke', title: 'Провокація', quote: '«Вона сама знає, що мені не рівня».', effect: 'Суперниця нервує в бою, фанати +5, стрес +10, суперництво росте' },
];

const FAVORITE_MIN = 30; // з такої кількості фанатів можна стати улюбленицею
const clamp = (n: number) => Math.max(0, Math.min(100, n));
export const fansOf = (f: Fighter) => f.fans ?? 10;

// Викликається з applyResult після кожного бою
export function fansAfterFight(w: Fighter, l: Fighter, method: string) {
  w.fans = clamp(fansOf(w) + (/нокаут/i.test(method) ? 7 : 4));
  l.fans = clamp(fansOf(l) - 3);
}

export type Reason = { icon: string; title: string; question: string };

const LEADER_FROM_ROUND = 5;   // раніше таблиця ще нічого не означає

// Журналісти приходять лише на гарячі бої. null = звичайний бій без інтерв'ю
export function interviewReason(state: GameState, me: Fighter, opp: Fighter): Reason | null {
  const kind = kindBetween(state, me.id, opp.id);
  if (kind === 'enemies') {
    return { icon: '💢', title: 'Запеклі вороги',
      question: `Між ${me.name} і ${opp.name} відкрита ворожнеча. Журналісти чекають, що вона скаже.` };
  }
  if (kind === 'rivals') {
    return { icon: '⚔️', title: 'Бій суперниць',
      question: `${me.name} та ${opp.name} давно міряються силами. Що цього разу?` };
  }

  // землячка запеклої суперниці
  const enemy = Object.values(state.fighters).find((x) =>
    x.id !== me.id && x.id !== opp.id && !x.retired && x.country === opp.country &&
    state.relations[pairKey(me.id, x.id)]?.kind === 'enemies');
  if (enemy) {
    return { icon: '🌍', title: 'Землячка ворогині',
      question: `${opp.name} з тієї ж країни, що й ${enemy.name}, з якою у ${me.name} ворожнеча. Чи це особисте?` };
  }

  // реванш: минулий бій із нею програно
  const last = [...(state.myFights ?? [])].reverse().find((f) => f.meId === me.id && f.oppId === opp.id);
  if (last && !last.won) {
    return { icon: '🔁', title: 'Реванш',
      question: `Минулого разу ${opp.name} перемогла (${last.method}). Чи готова ${me.name} відігратися?` };
  }

  // бій із клубом, що очолює таблицю
  const leader = tableOf(state.league)[0];
  if (state.league.round >= LEADER_FROM_ROUND && leader.clubId !== state.playerClubId &&
      state.clubs[leader.clubId].fighterIds.includes(opp.id)) {
    return { icon: '🏆', title: 'Бій із лідером ліги',
      question: `${state.clubs[leader.clubId].name} очолює таблицю. Чи зможе ${me.name} зупинити лідера?` };
  }
  return null;
}

// Відповідь перед боєм. Повертає суперницю такою, якою вона вийде на бій.
export function interview(state: GameState, me: Fighter, opp: Fighter, answer: Answer): Fighter {
  if (answer === 'humble') {
    me.stress = clamp(stressOf(me) - 10);
    me.fans = clamp(fansOf(me) + 2);
  } else if (answer === 'bold') {
    moveMorale(me, 10, `Зухвала заява перед боєм з ${opp.name}`);
    me.fans = clamp(fansOf(me) + 8);
  } else {
    me.fans = clamp(fansOf(me) + 5);
    me.stress = clamp(stressOf(me) + 10);
    nudge(state, me.id, opp.id, { bond: -5, rivalry: 20, romance: 0 }, `${me.name} спровокувала ${opp.name}.`);
    // копія: нервозність діє лише на цей бій
    return { ...opp, stress: 80 };
  }
  return opp;
}

// Зухвала обіцянка і поразка: б'є удвічі
export function afterInterview(me: Fighter, answer: Answer, res: FightResult) {
  if (answer !== 'bold' || res.winnerId === me.id) return;
  moveMorale(me, -10, 'Пообіцяла перемогу й програла: публіка сміється');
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
    moveMorale(fav, 3, 'Улюблениця публіки');
    changeAuthority(fav, 1);
    const alpha = state.fighters[hierarchyOf(state, club.id).alphaId];
    if (alpha.id !== fav.id) moveMorale(alpha, -2, `Ревнує до популярності: ${fav.name}`);
  }
}
