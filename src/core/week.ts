// Щотижнева послідовність: усе, що відбувається після кнопки «Наступний тиждень».
// Порядок кроків важливий: кожен спирається на стан, який залишили попередні.
import { t as tx } from '../i18n.svelte';
import { ageSeason } from './aging';
import { academyIntake } from './academy';
import { judgeSeason } from './board';
import { updateContracts } from './contracts';
import { scheduleCups } from './cups';
import { bestFor, DISCIPLINE_FROM } from './discipline';
import { weeklyEvent } from './events';
import { newFixture } from './fixture';
import { weeklyHierarchy } from './hierarchy';
import { healWeekly } from './injuries';
import { finishRound, playOtherMatches, resolveMatch, type SeasonPayout } from './league';
import { lineupIds } from './lineup';
import { weeklyLineupFights } from './lineupFights';
import { weeklyLoyalty } from './loyalty';
import { stampMorale } from './morale';
import { weeklyMotives } from './motives';
import { weeklyPress } from './press';
import { weeklyRelations } from './relations';
import { weeklyConflict } from './scenes';
import { sponsorSeason, sponsorWeekly } from './sponsors';
import { weeklyStaff } from './staff';
import { trainWeekly } from './training';
import { rewardLeague } from './trophies';
import { upgradeBotFacilities } from './facilities';
import { weeklyTransferMarket } from './transferMarket';
import { accrueSalaries, aiTransfers, payBotSalaries, payDueSalaries, weeklyIncome, PAY_EVERY } from './transfers';
import type { GameState, StatKey } from './types';
import type { Fixture } from '../ui/Dashboard.svelte';
import type { ReportRow } from '../ui/WeekReport.svelte';

// 1. Дограти тур: травми, бій гравця (якщо не проведений), решта матчів, зарплати
function playRound(state: GameState, fixture: Fixture, selectedId: string): string {
  const ready = lineupIds(state, state.playerClubId);
  const picked = ready.includes(selectedId) ? selectedId : ready[0];
  healWeekly(state);
  if (!fixture.played) {
    resolveMatch(state, state.playerClubId, picked, fixture.oppClubId, fixture.oppId, fixture.style);
  }
  playOtherMatches(state, state.playerClubId);
  accrueSalaries(state);
  return picked;
}

// 2. Перейти до наступного туру; після останнього підбити сезон
function closeRound(state: GameState) {
  stampMorale(state);   // поки сезон і тиждень ще старі
  const hallBefore = state.hallOfFame.length;
  if (state.league.round === state.league.schedule.length - 1) sponsorWeekly(state);   // останній тиждень сезону
  const payouts = finishRound(state);   // один виклик
  if (payouts) scheduleCups(state, state.league.season - 1);
  const inducted = state.hallOfFame.length > hallBefore
    ? state.hallOfFame[state.hallOfFame.length - 1]
    : null;
  // до відносин і трансферів нового сезону
  const careers = payouts ? [...ageSeason(state), ...academyIntake(state)] : [];
  return { payouts, inducted, careers };
}

function seasonNews(state: GameState, payouts: SeasonPayout[]): string[] {
  const mine = payouts.find((p) => p.clubId === state.playerClubId)!;
  const champion = state.clubs[payouts[0].clubId].name;
  const leagueCup = rewardLeague(state, payouts[0].clubId);
  return [
    tx('Сезон завершено! Чемпіон: {0}.', tx(champion)),
    ...(leagueCup ? [leagueCup] : []),
    tx('Твій клуб посів {0}-те місце.', mine.place),
    ...sponsorSeason(state, mine.place),
    ...judgeSeason(state, mine.place),
  ];
}

// 3. Життя клубів: відносини, події, трансфери, контракти та гроші
function clubLife(state: GameState, payouts: SeasonPayout[] | null) {
  weeklyRelations(state);
  const event = weeklyEvent(state);
  const news = [
    ...weeklyHierarchy(state), ...weeklyLineupFights(state),
    ...weeklyTransferMarket(state), ...aiTransfers(state),
  ];
  if (payouts) news.unshift(...seasonNews(state, payouts));
  news.push(...updateContracts(state));
  const social = state.relNews.splice(0);
  if (!payouts) sponsorWeekly(state);
  weeklyIncome(state);
  upgradeBotFacilities(state);
  payBotSalaries(state);
  if (state.league.round % PAY_EVERY === 0) news.push(...payDueSalaries(state));   // після 30-го туру round = 0
  return { event, news, social };
}

// 4. Почати новий тиждень: тренування, преса, мотиви, персонал
function startWeek(state: GameState): string[] {
  stampMorale(state);
  state.week++;
  trainWeekly(state);
  weeklyPress(state);
  weeklyMotives(state);
  weeklyLoyalty(state);
  return weeklyStaff(state);
}

function trainingRows(state: GameState): ReportRow[] {
  const rows: ReportRow[] = [];
  for (const id of state.clubs[state.playerClubId].fighterIds) {
    const f = state.fighters[id];
    const gains = Object.entries(state.training.last[id]?.gains ?? {}).map(([key, delta]) => ({
      key: key as StatKey,
      delta: delta as number,
      value: f.stats[key as StatKey]!,
    }));
    if (gains.length) rows.push({ name: f.name, gains });
  }
  return rows;
}

function seasonHighlights(state: GameState, { payouts, inducted, careers }: ReturnType<typeof closeRound>): string[] {
  const highlights: string[] = [];
  if (inducted) {
    highlights.push(tx('Сезон {0} завершено.{1}', inducted.season, inducted.championClub ? tx(' Чемпіон ліги: {0}.', tx(inducted.championClub)) : ''));
    highlights.push(tx('У Зал слави вводиться {0} ({1}): {2} балів.', inducted.name, tx(inducted.clubName), inducted.score));
  }
  highlights.push(...careers);
  if (payouts && state.league.season === DISCIPLINE_FROM) {
    highlights.push(tx('⚖️ Нові правила ліги: вдома дисципліну бою обираєш ти, на виїзді — суперник.'));
  }
  return highlights;
}

// Один тиждень гри. Змінює state і повертає все, що потрібно інтерфейсу.
export function advanceWeek(state: GameState, fixture: Fixture, selectedId: string) {
  const week = state.week;
  let picked = playRound(state, fixture, selectedId);
  const round = closeRound(state);
  const { event, news, social } = clubLife(state, round.payouts);
  const staffNews = startWeek(state);

  const squadIds = state.clubs[state.playerClubId].fighterIds;
  if (!squadIds.includes(picked)) picked = squadIds[0];
  weeklyConflict(state);
  const next = newFixture(state);
  if (next.style) picked = bestFor(state, state.playerClubId, next.style).id;

  return {
    fixture: next,
    selectedId: picked,
    event,
    staffNews,
    report: { week, rows: trainingRows(state), news, social, highlights: seasonHighlights(state, round) },
  };
}
