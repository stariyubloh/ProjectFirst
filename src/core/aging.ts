import { t as tx } from '../i18n.svelte';
import { hasDrive } from './motives';
// Старіння: щосезону +1 рік, після піку спад форми, потім прощальний сезон і завершення кар'єри.
import type { Fighter, GameState, StatKey } from './types';
import { countries } from '../data/names';
import { fitStyle, ovrOf, maxStatsOf, ceilingFor, minStarsFor } from './rating';
import { BASE_STATS } from '../data/stats';
import { rookieFighter } from './world';
import { MIN_SQUAD } from './transfers';
import { DECLINE_AGE, FINAL_AGE } from './ages';

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Скільки очок характеристик забирає один сезон (5 очок = 1 OVR)
function declinePoints(f: Fighter): number {
  if (f.age < DECLINE_AGE) return 0;
  const [min, max] = f.age <= 35 ? [3, 6] : f.age <= 38 ? [8, 12] : f.age <= 41 ? [13, 17] : [18, 22];
  return Math.round(rand(min, max) * (f.archetype === 'veteran' ? 0.6 : 1));
}

function decline(f: Fighter) {
  let points = declinePoints(f);
  if (!points) return;
  const max = maxStatsOf(f);
  // першими здають швидкість і витривалість; техніка тримається майже до 39
  const weights: [(typeof BASE_STATS)[number], number][] = [
    ['speed', 3], ['stamina', 3], ['strength', 2], ['toughness', 1.5], ['technique', f.age < 39 ? 0.3 : 1],
  ];
  while (points > 0) {
    const open = weights.filter(([k]) => f.stats[k] > 25);
    if (!open.length) break;
    let r = Math.random() * open.reduce((s, [, w]) => s + w, 0);
    const [key] = open.find(([, w]) => (r -= w) < 0) ?? open[open.length - 1];
    f.stats[key]--;
    max[key] = Math.max(f.stats[key], max[key] - 1);   // втраченого тренуванням не повернути
    points--;
  }
  f.maxStats = max;
  fitStyle(f);          // після спаду основний стиль лишається найкращим
  f.potential = minStarsFor(ceilingFor(f));
}

// Шанс, що сезон, який починається, стане для неї останнім
export function farewellChance(f: Fighter): number {
  if (f.age >= FINAL_AGE) return 1;
  const base = f.age >= 42 ? 0.7 : f.age >= 40 ? 0.45 : f.age >= 38 ? 0.25 : f.age >= 36 ? 0.12 : f.age >= 34 ? 0.05 : 0;
  return base > 0 && ovrOf(f) < 50 ? base + 0.2 : base;
}

// Молода дівчина на заміну: того ж стилю і, якщо можна, з тієї ж країни
function rookieFor(state: GameState, old: Fighter, portraits: string[]): Fighter {
  const country = countries.find((c) => c.name === old.country)
    ?? countries[rand(0, countries.length - 1)];
  const portrait = portraits.splice(rand(0, portraits.length - 1), 1)[0] ?? `p${rand(1, 96)}.jpg`;
  return rookieFighter(state, country, old.mainStyle, portrait);
}

export function retire(state: GameState, f: Fighter) {
  f.retired = state.league.season - 1;
  delete f.farewell;
  delete f.contract;
  delete f.injury;
  delete state.training.plans[f.id];
  delete state.training.last[f.id];
  delete state.transfers?.listed?.[f.id];
  if (state.transfers) state.transfers.offers = state.transfers.offers.filter((o) => o.fighterId !== f.id);
  if (state.underground?.pending?.fighterId === f.id) delete state.underground.pending;
  state.freeAgents = state.freeAgents.filter((id) => id !== f.id);
  for (const key of Object.keys(state.relations)) {
    if (key.split('|').includes(f.id)) delete state.relations[key];
  }
}

// Вільні портрети: спершу тих, хто давно завершив кар'єру, інакше будь-які не з твого клубу
function portraitPool(state: GameState, leaving: Set<string>): string[] {
  const all = Object.values(state.fighters);
  const busy = new Set(all.filter((f) => !f.retired || leaving.has(f.id)).map((f) => f.portrait));
  const freed = [...new Set(all.filter((f) => f.retired).map((f) => f.portrait))].filter((p) => !busy.has(p));
  if (freed.length) return freed;
  const hidden = new Set([
    ...state.clubs[state.playerClubId].fighterIds.map((id) => state.fighters[id].portrait),
    ...all.filter((f) => leaving.has(f.id)).map((f) => f.portrait),
  ]);
  return Array.from({ length: 96 }, (_, i) => `p${i + 1}.jpg`).filter((p) => !hidden.has(p));
}

// Термінова заміна у твій клуб; повертає ім'я
export function addAcademyRookie(state: GameState, old: Fighter): string {
  const rookie = rookieFor(state, old, portraitPool(state, new Set([old.id])));
  state.clubs[state.playerClubId].fighterIds.push(rookie.id);
  return rookie.name;
}

// Викликається один раз, коли почався новий сезон. Повертає рядки для підсумків.
export function ageSeason(state: GameState): string[] {
  const me = state.clubs[state.playerClubId];
  const mine = new Set(me.fighterIds);
  const active = Object.values(state.fighters).filter((f) => !f.retired);

  // 1. хто відіграв прощальний сезон
  const leaving = active.filter((f) => f.farewell || f.age + 1 > FINAL_AGE);
  const leavingIds = new Set(leaving.map((f) => f.id));
  const portraits = portraitPool(state, leavingIds);

  const news: string[] = [];
  const clubsOfLeaving = new Map(leaving.map((f) =>
    [f.id, Object.values(state.clubs).find((c) => c.fighterIds.includes(f.id))]));

  for (const f of leaving) {
    const club = clubsOfLeaving.get(f.id);
    if (club) {
      club.fighterIds = club.fighterIds.filter((id) => id !== f.id);
      if (club.alphaId === f.id) delete club.alphaId;
      if (club.starters?.[f.mainStyle] === f.id) delete club.starters[f.mainStyle];
    }
    retire(state, f);
    if (mine.has(f.id)) news.push(tx('👋 {0} завершила кар\'єру у {1} р. ({2} перемог, {3} поразок).', f.name, f.age, f.wins, f.losses));
  }

  // 2. заміна: суперники беруть молоду одразу, тобі — лише якщо склад замалий
  for (const f of leaving) {
    const club = clubsOfLeaving.get(f.id);
    if (!club) continue;
    if (club.id !== me.id) {
      club.fighterIds.push(rookieFor(state, f, portraits).id);
    } else if (club.fighterIds.length < MIN_SQUAD) {
      const rookie = rookieFor(state, f, portraits);
      club.fighterIds.push(rookie.id);
      news.push(tx('🌱 Склад замалий: з академії одразу взяли {0} ({1} р.).', rookie.name, rookie.age));
    }
  }

  // 3. усім, хто лишився, +1 рік, спад форми і, можливо, оголошення про прощальний сезон
  for (const f of active) {
    if (f.retired) continue;
    const isMine = me.fighterIds.includes(f.id);
    const before = ovrOf(f);
    f.age++;
    decline(f);
    if (isMine && ovrOf(f) < before) news.push(tx('📉 {0} ({1} р.): OVR {2} → {3}.', f.name, f.age, before, ovrOf(f)));
    const holdsOn = hasDrive(f, 'legacy') && !state.hallOfFame.some((h) => h.fighterId === f.id);
    if (!holdsOn && Math.random() < farewellChance(f)) {
      f.farewell = true;
      if (isMine) news.push(tx('🏁 {0} ({1} р.) оголосила: цей сезон для неї останній. Шукай заміну.', f.name, f.age));
    }
  }

  const others = leaving.filter((f) => !mine.has(f.id));
  if (others.length) {
    const top = [...others].sort((a, b) => ovrOf(b) - ovrOf(a)).slice(0, 3).map((f) => f.name);
    news.push(tx('По лізі кар\'єру завершили ще {0}: {1}{2}.', others.length, top.join(', '), others.length > 3 ? tx(' та інші') : ''));
  }
  return news;
}
