import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
// Бої за основу: запасна може вимагати бій в основної свого стилю. Переможниця стає основною.
import type { GameState, Fighter } from './types';
import type { Style } from '../data/styles';
import type { Archetype } from '../data/archtypes';
import { ovrOf } from './rating';
import { changeAuthority } from './authority';
import { simulateFight, type FightResult } from './fight';
import { recordFight, kindBetween } from './relations';
import { hasDrive, isRival, furious, motivesAfterFight } from './motives';
import { injureAfterFight } from './injuries';
import { loyaltyOf } from './loyalty';
import { mainOf, lockMains } from './lineup';

const PLAYER_CHANCE = 0.4;   // щотижневий шанс, що незадоволена запасна вимагатиме бій
const BOT_CHANCE = 0.25;
const COOLDOWN = 8;          // тижнів спокою в стилі після бою
const REFUSE_COOLDOWN = 4;   // тижнів спокою після відмови

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const key = (clubId: string, style: Style) => `${clubId}|${style}`;
const onCooldown = (state: GameState, clubId: string, style: Style) =>
  (state.lineupCooldown?.[key(clubId, style)] ?? 0) > state.week;
const setCooldown = (state: GameState, clubId: string, style: Style, weeks: number) => {
  (state.lineupCooldown ??= {})[key(clubId, style)] = state.week + weeks;
};

// На скільки архетип зменшує (−) чи збільшує (+) потрібну перевагу в OVR
const BOLD: Partial<Record<Archetype, [number, string]>> = {
  alpha: [-4, tx('лідерка не сидить у запасі')],
  rebel: [-4, tx('бунтарка не визнає рішень тренера')],
  underdog: [-4, tx('аутсайдерка хоче довести, що чогось варта')],
  prodigy: [-3, tx('юний талант не хоче чекати')],
  showboat: [-3, tx('їй потрібна публіка')],
  brawler: [-2, tx('їй просто кортить побитися')],
  berserker: [-2, tx('їй просто кортить побитися')],
  wildcard: [-2, tx('їй так захотілося')],
  iceQueen: [2, ''],
  veteran: [2, ''],
};

export type Claim = { need: number; gap: number; reason: string };

// Чи вважає reserve, що має право на місце main. null: вона не піде проти неї.
export function claimOf(state: GameState, reserve: Fighter, main: Fighter): Claim {
  const kind = kindBetween(state, reserve.id, main.id);
  const gap = ovrOf(reserve) - ovrOf(main);
  const causes: [number, string][] = [];
  const bold = BOLD[reserve.archetype];
  if (bold) causes.push(bold);
  if (hasDrive(reserve, 'dominance')) causes.push([-3, tx('хоче домінувати')]);
  if (hasDrive(reserve, 'fame')) causes.push([-2, tx('прагне слави, а славу дає основа')]);
  if (hasDrive(reserve, 'legacy')) causes.push([-1, tx('із запасу в історію не потрапиш')]);
  if (hasDrive(reserve, 'money')) causes.push([-1, tx('вважає, що основні заробляють більше')]);
  if (hasDrive(reserve, 'mastery')) causes.push([-1, tx('хоче перевірити себе')]);
  if (isRival(kind)) causes.push([hasDrive(reserve, 'revenge') ? -5 : -2, tx('особисті рахунки з {0}', main.name)]);

  let need = 2 + causes.reduce((sum, c) => sum + c[0], 0);
  if (kind === 'friends') need += 4;
  if (kind === 'bestFriends' || kind === 'lovers') need = 99;   // проти подруги не піде
  need = Math.max(-6, need);

  const top = causes.filter((c) => c[0] < 0).sort((a, b) => a[0] - b[0])[0];
  return { need, gap, reason: gap >= 2 || !top ? tx('вона сильніша за основну') : top[1] };
}

// Запасні клубу, готові вимагати бій, найбільш обурені перші
function claimants(state: GameState, clubId: string) {
  return state.clubs[clubId].fighterIds
    .map((id) => state.fighters[id])
    .flatMap((f) => {
      const main = mainOf(state, clubId, f.mainStyle)!;
      if (main.id === f.id || f.injury || main.injury || onCooldown(state, clubId, f.mainStyle)) return [];
      const c = claimOf(state, f, main);
      return c.gap >= c.need ? [{ f, main, ...c }] : [];
    })
    .sort((a, b) => (b.gap - b.need) - (a.gap - a.need));
}

// Бій, що чекає на твоє рішення (null, якщо щось змінилося і він втратив сенс)
export function pendingLineupFight(state: GameState) {
  const p = state.lineupFight;
  if (!p) return null;
  const club = state.clubs[state.playerClubId];
  const ok = [p.challengerId, p.mainId].every((id) => club.fighterIds.includes(id) && !state.fighters[id].injury);
  return ok && mainOf(state, club.id, state.fighters[p.mainId].mainStyle)?.id === p.mainId ? p : null;
}

export function simulateLineupFight(state: GameState, challengerId: string, mainId: string): FightResult {
  return simulateFight(
    state.fighters[challengerId], state.fighters[mainId], kindBetween(state, challengerId, mainId), true,
  );
}

export function resolveLineupFight(
  state: GameState, clubId: string, challengerId: string, mainId: string, res: FightResult,
): string {
  const challenger = state.fighters[challengerId];
  const main = state.fighters[mainId];
  const won = res.winnerId === challengerId;
  const winner = won ? challenger : main;
  const loser = won ? main : challenger;

  injureAfterFight(winner, loser, res.method, furious(winner, loser, kindBetween(state, winner.id, loser.id)));
  motivesAfterFight(state, winner, loser);
  changeAuthority(winner, 5);
  changeAuthority(loser, -5);
  moveMorale(winner, 8, tx('Виграла бій за основу в {0}', loser.name));
  moveMorale(loser, -10, tx('Програла бій за основу: {0}', winner.name));
  for (const f of [winner, loser]) f.fatigue = clamp(f.fatigue + 10);
  recordFight(state, res);
  (state.clubs[clubId].starters ??= {})[challenger.mainStyle] = winner.id;
  setCooldown(state, clubId, challenger.mainStyle, COOLDOWN);
  if (clubId === state.playerClubId) delete state.lineupFight;

  return won
    ? tx('{0} вибила {1} з основи ({2}).', challenger.name, main.name, res.method)
    : tx('{0} відстояла місце в основі проти {1} ({2}).', main.name, challenger.name, res.method);
}

export function refuseLineupFight(state: GameState): string {
  const p = state.lineupFight!;
  delete state.lineupFight;
  const f = state.fighters[p.challengerId];
  const main = state.fighters[p.mainId];
  const proud = f.archetype === 'rebel' || f.archetype === 'alpha' || hasDrive(f, 'dominance');
  const calm = f.archetype === 'iceQueen' || f.archetype === 'veteran';
  const [morale, loyalty] = proud ? [15, 12] : calm ? [6, 4] : [10, 8];
  const unfair = ovrOf(f) > ovrOf(main) ? 1 : 0.6;   // слабшій відмова не така образлива
  moveMorale(f, -morale * unfair, tx('Тренер відмовив у бою за основу'));
  f.loyalty = clamp(loyaltyOf(f) - loyalty * unfair);
  moveMorale(main, 3, tx('Тренер захистив її місце від {0}', f.name));
  setCooldown(state, state.clubs[state.playerClubId].id, f.mainStyle, REFUSE_COOLDOWN);
  return tx('Ти відмовив {0} у бою за основу. {1}', f.name, proud ? tx('Вона розлючена.') : tx('Вона незадоволена.'));
}

// Щотижня: незадоволення сильніших запасних і нові виклики. Повертає новини твого клубу.
export function weeklyLineupFights(state: GameState): string[] {
  const news: string[] = [];
  for (const club of Object.values(state.clubs)) {
    const mine = club.id === state.playerClubId;

    // непроведений бій відбувається сам
    const waiting = mine ? pendingLineupFight(state) : null;
    if (waiting) {
      const res = simulateLineupFight(state, waiting.challengerId, waiting.mainId);
      news.push(resolveLineupFight(state, club.id, waiting.challengerId, waiting.mainId, res));
    }
    if (mine) delete state.lineupFight;
    lockMains(state, club.id);

    const list = claimants(state, club.id);
    // сильніша за основну сидить у запасі й нервує
    if (mine) {
      for (const c of list) {
        if (c.gap < 2 || c.f.archetype === 'iceQueen') continue;
        const hot = c.f.archetype === 'alpha' || c.f.archetype === 'rebel' || hasDrive(c.f, 'dominance');
        moveMorale(c.f, hot ? -3 : -2, tx('Сидить у запасі позаду слабшої: {0}', c.main.name));
      }
    }

    const top = list[0];
    if (!top || waiting || Math.random() >= (mine ? PLAYER_CHANCE : BOT_CHANCE)) continue;
    if (mine) {
      state.lineupFight = { challengerId: top.f.id, mainId: top.main.id, reason: top.reason };
      news.push(tx('{0} вимагає бій за основу проти {1}: {2}.', top.f.name, top.main.name, top.reason));
    } else {
      const res = simulateLineupFight(state, top.f.id, top.main.id);
      resolveLineupFight(state, club.id, top.f.id, top.main.id, res);
    }
  }
  return news;
}

// Для вкладки «Склад»: чому запасна вважає, що місце має бути її (null, якщо її все влаштовує)
export function wantsMain(state: GameState, fighterId: string): string | null {
  const club = state.clubs[state.playerClubId];
  const f = state.fighters[fighterId];
  const main = mainOf(state, club.id, f.mainStyle);
  if (!main || main.id === f.id) return null;
  const c = claimOf(state, f, main);
  return c.gap >= c.need ? c.reason : null;
}
