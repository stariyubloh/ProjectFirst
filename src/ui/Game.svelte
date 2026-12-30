<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import LoyaltyRequest from './LoyaltyRequest.svelte';
  import { weeklyLoyalty, answerRequest } from '../core/loyalty';
  import { weeklyMotives } from '../core/motives';
  import { stampMorale } from '../core/morale';
  import { weeklyConflict, pendingConflict, conflictScene, resolveConflict, findPlea, pleaScene, resolvePlea, afterPlea } from '../core/scenes';
  import ChoiceScene from './ChoiceScene.svelte';
  import { createNewGame } from '../core/world';
  import { hierarchyOf, appointAlpha, resetAlpha, weeklyHierarchy, pendingChallenge, simulateChallenge, resolveChallenge } from '../core/hierarchy';
  import { saveGame, stashGame, type SaveData, type Slot } from '../core/save';
  import SaveSlots from './SaveSlots.svelte';
  import { disciplineRules, botStyle, bestFor, adapt, fightIn, DISCIPLINE_FROM } from '../core/discipline';
  import type { Style } from '../data/styles';
  import Academy from './Academy.svelte';
  import { academyIntake, buyGraduate } from '../core/academy';
  import type { Fighter, TrainingFocus, StatKey } from '../core/types';
  import { simulateFight, applyResult, type FightResult } from '../core/fight';
  import { buildTimeline, type Frame } from '../core/timeline';
  import Dashboard, { type Fixture, type MatchRecord } from './Dashboard.svelte';
  import FightWindow from './FightWindow.svelte';
  import FighterProfile from './FighterProfile.svelte';
  import { potentialHidden } from '../core/scouting';
  import { rewardLeague, CUP_REWARD } from '../core/trophies';
  import Flag from './Flag.svelte';
  import { styleLabels } from '../data/styles';
  import { matchupLines, STYLE_BONUS } from '../data/styles';
  import Roster from './Roster.svelte';
  import { developWeekly } from '../core/growth';
  import Underground from './Underground.svelte';
  import { fightUnderground, signBeaten, applyVerdict, settleUnderground, ladderFighter, type Verdict } from '../core/underground';
  import Mercy from './Mercy.svelte';
  import { startPitCup, playPitRound, type PitSize } from '../core/pitCups';
  import { trainWeekly } from '../core/training';
  import Training from './Training.svelte';
  import WeekReport, { type ReportRow } from './WeekReport.svelte';
  import League from './League.svelte';
  import { resolveMatch, recordMatch, playOtherMatches, finishRound, currentMatchOf } from '../core/league';
  import { hireFighter, aiTransfers, weeklyIncome, accrueSalaries, payDueSalaries, payBotSalaries, payrollOf, seasonSalary, PAY_EVERY, MIN_SQUAD, MAX_SQUAD } from '../core/transfers';
  import { ovrOf } from '../core/rating';
  import Activities from './Activities.svelte';
  import { weeklyEvent } from '../core/events';
  import EventWindow from './EventWindow.svelte';
  import Cups from './Cups.svelte';
  import Staff from './Staff.svelte';
  import Sponsors from './Sponsors.svelte';
  import { signSponsor, sponsorWeekly, sponsorSeason } from '../core/sponsors';
  import { healWeekly } from '../core/injuries';
  import { ageSeason } from '../core/aging';
  import ContractOffer from './ContractOffer.svelte';
  import { refusal, applyContract, updateContracts, type Terms } from '../core/contracts';
  import { priceFor } from '../core/transferMarket';
  import { signFee } from '../core/transfers';
  import { lineupIds, mainIds, cupPool, setMain, lockMains } from '../core/lineup';
  import { weeklyLineupFights, pendingLineupFight, simulateLineupFight, resolveLineupFight, refuseLineupFight, wantsMain } from '../core/lineupFights';
  import Interview from './Interview.svelte';
  import { interview, interviewReason, afterInterview, weeklyPress, favoriteOf, fansOf, type Answer } from '../core/press';
  import { hireCoach, fireCoach, weeklyStaff } from '../core/staff';
  import { cupsOf, scheduleCups, startCup, playCupRound, type CupKind, type CupFight } from '../core/cups';
  import { doActivity } from '../core/activities';
  import Relationships from './Relationships.svelte';
  import { weeklyRelations, kindBetween, relationsOf } from '../core/relations';
  import { KIND_INFO } from '../data/relationKinds';
  import Facilities from './Facilities.svelte';
  import { upgradeFacility } from '../core/facilities';
  import Transfers from './Transfers.svelte';
  import { poachFighter, acceptOffer, rejectOffer, weeklyTransferMarket, listFighter, unlistFighter, askingPrice, maxListPrice } from '../core/transferMarket';
  import type { FacilityId } from '../data/facilities';
  import HallOfFame from './HallOfFame.svelte';
  import History from './History.svelte';
  import { objectiveOf, judgeSeason, MAX_FAILS } from '../core/board';
  import { t, i18n, setLang } from '../i18n.svelte';
  import Calendar from './Calendar.svelte';

  let { playerCode, save, unsaved, onexit }: { playerCode: string; save: SaveData | null; unsaved: boolean; onexit: () => void } = $props();

  // svelte-ignore state_referenced_locally
  let game = $state(save?.game ?? createNewGame(playerCode));
  let club = $derived(game.clubs[game.playerClubId]);
  // svelte-ignore state_referenced_locally
  lockMains(game, game.playerClubId);
  // svelte-ignore state_referenced_locally
  let selectedId = $state(save?.selectedId ?? game.clubs[game.playerClubId].fighterIds[0]);

  let objective = $derived(objectiveOf(game));
  let squad = $derived(club.fighterIds.map((id) => game.fighters[id]));

  let tab = $state<'home' | 'squad' | 'training' | 'facilities' | 'relations' | 'transfers' | 'league' | 'history' | 'underground' | 'cups' | 'staff' | 'sponsors' | 'academy'>('home');
  let leagueTab = $state<'table' | 'calendar'>('table');
  let historyTab = $state<'matches' | 'hall'>('matches');
  const groups = [
    { title: '', tabs: [{ id: 'home', label: tx('Головна') }] },
    { title: tx('Клуб'), tabs: [
      { id: 'squad', label: tx('Склад') },
      { id: 'training', label: tx('Тренування') },
      { id: 'facilities', label: tr("Об'єкти") },
      { id: 'academy', label: tx('Академія') },
      { id: 'staff', label: tx('Персонал') },
      { id: 'sponsors', label: tx('Спонсори') },
    ] },
    { title: tx('Люди'), tabs: [
      { id: 'relations', label: tx('Відносини') },
      { id: 'transfers', label: tx('Трансфери') },
      { id: 'underground', label: tx('Підпільні бої') },
    ] },
    { title: tx('Змагання'), tabs: [
      { id: 'league', label: tx('Ліга') },
      { id: 'cups', label: tx('Турніри') },
      { id: 'history', label: tx('Історія') },
    ] },
  ] as const;

  function newFixture(): Fixture {
    const m = currentMatchOf(game, game.playerClubId)!;
    const oppClubId = m.home === game.playerClubId ? m.away : m.home;
    const healthy = lineupIds(game, oppClubId);
    const home = m.home === game.playerClubId;
    const next: Fixture = {
      oppClubId,
      oppId: healthy[Math.floor(Math.random() * healthy.length)],
      home,
      played: false,
    };
    // на виїзді дисципліну обирає суперник; вдома — ти, вже на головному екрані
    if (!home && disciplineRules(game)) {
      next.style = botStyle(game, oppClubId, game.playerClubId);
      next.oppId = bestFor(game, oppClubId, next.style).id;
    }
    return next;
  }

  function chooseStyle(style: Style | null) {
    if (fixture.played || fixture.plea || !fixture.home) return;
    fixture.style = style ?? undefined;
    if (!style) return;
    fixture.oppId = bestFor(game, fixture.oppClubId, style).id;
    selectedId = bestFor(game, game.playerClubId, style).id;
  }
  // svelte-ignore state_referenced_locally
  let fixture = $state(save?.fixture ?? newFixture());
  // збереження, зроблене до появи дисциплін: на виїзді суперник обирає зараз
  // svelte-ignore state_referenced_locally
  if (disciplineRules(game) && !fixture.home && !fixture.style && !fixture.played) {
    fixture.style = botStyle(game, fixture.oppClubId, game.playerClubId);
    fixture.oppId = bestFor(game, fixture.oppClubId, fixture.style).id;
  }

  let rules = $derived(disciplineRules(game));
  let choosingStyle = $derived(rules && !fixture.played && !fixture.style);
  // svelte-ignore state_referenced_locally
  let history = $state<MatchRecord[]>(save?.history ?? []);

  $effect(() => {
    stampMorale(game);
  });

  // збереження лише вручну: стежимо, чи є незбережені зміни
  const current = () => ({ game, fixture, history, selectedId });
  // svelte-ignore state_referenced_locally
  let savedCopy = unsaved ? '' : JSON.stringify(current());
  let saving = $state(false);
  let reloading = false;
  const dirty = () => JSON.stringify(current()) !== savedCopy;

  function saveTo(slot: Slot) {
    stampMorale(game);
    const ok = saveGame(slot, current());
    if (ok) savedCopy = JSON.stringify(current());
    notice = { text: ok ? t('Гру збережено в слот {0}.', slot) : t('Не вдалося зберегти гру'), ok };
    saving = false;
  }

  function exit() {
    if (dirty() && !confirm(t('Є незбережений прогрес. Вийти без збереження?'))) return;
    onexit();
  }

  function toggleLang() {
    stashGame(current(), dirty());
    reloading = true;
    setLang(i18n.lang === 'uk' ? 'en' : 'uk');
  }

  let report = $state.raw<{
    week: number; rows: ReportRow[]; news: string[]; social: string[]; highlights: string[];
  } | null>(null);
  let matchKind = $derived(kindBetween(game, selectedId, fixture.oppId));
  let profileId = $state<string | null>(null);
  let profile = $derived(profileId ? game.fighters[profileId] : null);

  // поки вікно бою відкрите, результат ще не застосовано (без спойлерів у таблиці)
  let match = $state.raw<{
    a: Fighter; b: Fighter; codes: [string, string];
    res: FightResult; frames: Frame[];
    title?: boolean;   // бій за титул альфи, а не матч ліги
    lineup?: boolean;  // бій за основу
    pit?: string;      // заголовок бою, результат якого вже зараховано
    cup?: boolean;     // турнірний бій
    answer?: Answer;   // відповідь на інтерв'ю перед матчем ліги
  } | null>(null);

  let challenge = $derived(pendingChallenge(game));

  function fightChallenge() {
    if (!challenge) return;
    const a = game.fighters[challenge.challengerId];
    const b = game.fighters[challenge.alphaId];
    const res = simulateChallenge(game, a.id, b.id);
    match = { a, b, res, codes: [club.code, club.code], frames: buildTimeline(a, b, res), title: true };
  }

  let lineupFight = $derived(pendingLineupFight(game));

  function fightLineup() {
    if (!lineupFight) return;
    const a = game.fighters[lineupFight.challengerId];
    const b = game.fighters[lineupFight.mainId];
    const res = simulateLineupFight(game, a.id, b.id);
    match = { a, b, res, codes: [club.code, club.code], frames: buildTimeline(a, b, res), lineup: true };
  }
  function refuseLineup() {
    notice = { text: refuseLineupFight(game), ok: false };
  }

  // якщо сторінку закрили під час підпільного бою, його підсумок застосовується тут
  // svelte-ignore state_referenced_locally
  const carried = settleUnderground(game);
  let death = $state(carried?.dead ? carried.text : '');
  // загибель у турнірі показуємо після всіх боїв раунду
  let pitDeaths = $state<string[]>([]);
  $effect(() => {
    if (!match && !death && pitDeaths.length) [death, ...pitDeaths] = pitDeaths;
  });
  function beginPit(size: PitSize, ids: string[]) {
    startPitCup(game, size, ids);
  }
  function playPit(index?: number) {
    const r = playPitRound(game, index);
    pitDeaths = r.deaths;
    if (r.news.length) notice = { text: r.news.join(' '), ok: true };
    cupQueue = r.fights.map((f) => ({ ...f, codes: [club.code, club.code] as [string, string], title: tr("Підпільний турнір") }));
    nextCupFight();
  }

  let asking = $state(false);
  let favorite = $derived(favoriteOf(game, game.playerClubId));

  // інтерв'ю буває лише перед гарячими боями
  let hype = $derived(fixture.played || choosingStyle ? null
    : interviewReason(game, game.fighters[selectedId], game.fighters[fixture.oppId]));

  function fight() {
    if (fixture.played || choosingStyle) return;
    if (pleading) return;
    if (!fixture.plea) {
      const plea = findPlea(game, selectedId);
      if (plea) { fixture.plea = plea; return; }
    }
    if (hype) asking = true;
    else startMatch();
  }

  // після прохання перед боєм виходить саме та, кого ти обрав
  function fightersAllowed(): string[] {
    const p = fixture.plea;
    if (p?.choice && !fixture.played) {
      const id = p.choice === 'reserve' ? p.reserveId : p.mainId;
      if (club.fighterIds.includes(id) && !game.fighters[id].injury) return [id];
    }
    return lineupIds(game, game.playerClubId);
  }
  let pleading = $derived(fixture.plea && !fixture.plea.choice && !fixture.played
    && [fixture.plea.reserveId, fixture.plea.mainId].every((id) => club.fighterIds.includes(id) && !game.fighters[id].injury)
    ? fixture.plea : null);

  function choosePlea(choice: string) {
    const p = fixture.plea!;
    notice = { text: resolvePlea(game, p, choice as 'reserve' | 'main'), ok: true };
    fixture.plea = p;
    selectedId = choice === 'reserve' ? p.reserveId : p.mainId;
  }

  // на матч виходить лише основна (або заміна травмованої)
  $effect(() => {
    const ok = fightersAllowed();
    if (!ok.includes(selectedId)) selectedId = ok[0];
  });

  function startMatch(answer?: Answer) {
    asking = false;
    if (fixture.played) return;
    const opp = game.clubs[fixture.oppClubId];
    const a = game.fighters[selectedId];
    const b = game.fighters[fixture.oppId];
    const nervous = answer ? interview(game, a, b, answer) : b;
    const kind = kindBetween(game, a.id, b.id);
    const style = fixture.style;
    // у чужій дисципліні на бій іде ослаблена копія
    const x = style ? adapt(a, style) : a;
    const y = style ? adapt(nervous, style) : nervous;
    const res = style ? fightIn(a, b, x, y, style, kind) : simulateFight(x, y, kind);
    match = { a: x, b: y, res, codes: [club.code, opp.code], frames: buildTimeline(x, y, res), answer };
  }
  
  let notice = $state<{ text: string; ok: boolean } | null>(null);
  $effect(() => {
    tab;
    notice = null;   // повідомлення зникає при зміні вкладки
  });

  function takeGraduate(id: string) {
    const r = buyGraduate(game, id);
    notice = { text: r.ok ? r.message : r.reason, ok: r.ok };
  }

  function upgrade(id: FacilityId) {
    const r = upgradeFacility(game, id);
    notice = { text: r.ok ? r.message : r.reason, ok: r.ok };
  }

  function fightPit(fighterId: string, place: number) {
    const r = fightUnderground(game, fighterId, place);
    if (!r) return;
    const { me, opp, res } = r;
    match = { a: me, b: opp, res, codes: [club.code, opp.code], frames: buildTimeline(me, opp, res), pit: tr("Підпільний бій") };
  }
  function choose(verdict: Verdict) {
    notice = { text: applyVerdict(game, verdict), ok: true };
  }
  let trainTab = $state<'plan' | 'team'>('plan');
  function runActivity(id: string) {
    const r = doActivity(game, id);
    notice = { text: r.text, ok: r.ok };
  }

  let event = $state<{ text: string; good: boolean } | null>(null);

  let cupQueue = $state.raw<CupFight[]>([]);
  function nextCupFight() {
    const [f, ...rest] = cupQueue;
    cupQueue = rest;
    match = f ? { a: f.a, b: f.b, res: f.res, codes: f.codes, frames: buildTimeline(f.a, f.b, f.res), pit: f.title, cup: true } : null;
  }
  function beginCup(kind: CupKind, ids: string[]) {
    startCup(game, kind, ids);
  }
  function playRound(index?: number) {
    const open = game.cups?.active?.champion === undefined;
    cupQueue = playCupRound(game, index);
    const b = game.cups?.active;
    if (open && b && b.champion !== undefined && b.entries[b.champion].clubId === game.playerClubId) {
      const names = b.entries[b.champion].ids.map((id) => game.fighters[id].name).join(', ');
      notice = { text: tx('🏆 {0}: кубок здобуто! Клуб отримує ${1}.', names, CUP_REWARD[b.kind].money), ok: true };
    }
    nextCupFight();
  }

  function hireStaff(id: string) {
    const r = hireCoach(game, id);
    notice = { text: r.text, ok: r.ok };
  }

  function list(id: string, price: number) {
    const r = listFighter(game, id, price);
    notice = { text: r.ok ? r.message : r.reason, ok: r.ok };
  }

  // після трансферу прибираємо посилання на бійчиню, яка змінила клуб
  function syncAfterTransfer() {
    if (!club.fighterIds.includes(selectedId)) selectedId = club.fighterIds[0];
    if (!fixture.played && !game.clubs[fixture.oppClubId].fighterIds.includes(fixture.oppId)) {
      const style = fixture.style;
      fixture = newFixture();
      // трансфер не переобирає вже визначену дисципліну
      if (style) { fixture.style = style; fixture.oppId = bestFor(game, fixture.oppClubId, style).id; }
    }
  }
  function accept(offerId: number) {
    const r = acceptOffer(game, offerId);
    notice = { text: r.ok ? r.message : r.reason, ok: r.ok };
    if (r.ok) syncAfterTransfer();
  }
  function reject(offerId: number) {
    const r = rejectOffer(game, offerId);
    notice = { text: r.ok ? r.message : r.reason, ok: r.ok };
  }

  // переговори про контракт
  type Deal = { kind: 'free'; id: string } | { kind: 'poach'; id: string } | { kind: 'renew'; id: string } | { kind: 'pit'; place: number };
  let deal = $state<Deal | null>(null);
  let dealFighter = $derived(!deal ? null : deal.kind === 'pit' ? ladderFighter(deal.place, game) : game.fighters[deal.id]);
  let dealCost = $derived(!deal || !dealFighter || deal.kind === 'renew' ? 0
    : deal.kind === 'poach' ? priceFor(game, dealFighter) : signFee(dealFighter.salary));

  function submitDeal(terms: Terms): string | null {
    const d = deal!;
    const no = refusal(game, dealFighter!, terms);
    if (no) return no;
    let text = tx('{0} продовжила контракт.', dealFighter!.name);
    if (d.kind !== 'renew') {
      const r = d.kind === 'free' ? hireFighter(game, d.id)
        : d.kind === 'poach' ? poachFighter(game, d.id) : signBeaten(game, d.place);
      if (!r.ok) return r.reason;
      text = r.message;
    }
    applyContract(game, game.fighters[d.kind === 'pit' ? `ug${d.place}` : d.id], terms);
    notice = { text, ok: true };
    deal = null;
    syncAfterTransfer();
    return null;
  }

  function makeAlpha(id: string) {
    notice = { text: appointAlpha(game, id), ok: true };
  }

  function setTeamIntensity(value: number) {
    game.training.team = value;
  }
  function setFocus(id: string, focus: TrainingFocus) {
    const p = game.training.plans[id] ?? { focus: 'general', intensity: null };
    game.training.plans[id] = { ...p, focus };
  }
  function setFighterIntensity(id: string, intensity: number | null) {
    const p = game.training.plans[id] ?? { focus: 'general', intensity: null };
    game.training.plans[id] = { ...p, intensity };
  }

  function finishFight() {
    if (!match) return;
    const { a, b, res, codes } = match;
    if (match.cup) {
      nextCupFight();
      return;
    }
    if (match.pit) {
      const won = res.winnerId === a.id;
      const end = match.cup ? null : settleUnderground(game);
      if (end?.dead) death = end.text;
      else if (end) notice = { text: end.text, ok: true };
      else if (!won) notice = { text: tx('{0} програла {1}.', a.name, b.name), ok: false };
      match = null;
      return;
    }
    if (match.title) {
      notice = { text: resolveChallenge(game, game.playerClubId, a.id, b.id, res), ok: true };
      match = null;
      return;
    }
    if (match.lineup) {
      notice = { text: resolveLineupFight(game, game.playerClubId, a.id, b.id, res), ok: true };
      match = null;
      return;
    }
    applyResult(game, res);
    if (fixture.plea?.choice) afterPlea(game, fixture.plea, res);
    if (match.answer) afterInterview(game.fighters[a.id], match.answer, res);
    const winnerClub = res.winnerId === a.id ? game.playerClubId : fixture.oppClubId;
    const loserClub = winnerClub === game.playerClubId ? fixture.oppClubId : game.playerClubId;
    recordMatch(game, winnerClub, loserClub, res);
    history.unshift({
      week: game.week, me: a.name, opp: b.name, oppCode: codes[1],
      won: res.winnerId === a.id, method: res.method, log: res.log,
    });
    fixture.played = true;
    match = null;
  }

    function nextWeek() {
    const done = game.week;
    const ready = lineupIds(game, game.playerClubId);
    if (!ready.includes(selectedId)) selectedId = ready[0];
    healWeekly(game);

    if (!fixture.played) {
      resolveMatch(game, game.playerClubId, selectedId, fixture.oppClubId, fixture.oppId, fixture.style);
    }
    playOtherMatches(game, game.playerClubId);
    accrueSalaries(game);

    stampMorale(game);   // поки сезон і тиждень ще старі
    const hallBefore = game.hallOfFame.length;
    if (game.league.round === game.league.schedule.length - 1) sponsorWeekly(game);   // останній тиждень сезону
    const payouts = finishRound(game);   // один виклик
    if (payouts) scheduleCups(game, game.league.season - 1);
    const inducted = game.hallOfFame.length > hallBefore
      ? game.hallOfFame[game.hallOfFame.length - 1]
      : null;

    const careers = payouts ? [...ageSeason(game), ...academyIntake(game)] : [];   // до відносин і трансферів нового сезону

    weeklyRelations(game);
    event = weeklyEvent(game);
    const news = [...weeklyHierarchy(game), ...weeklyLineupFights(game), ...weeklyTransferMarket(game), ...aiTransfers(game), ];
      if (payouts) {
      const mine = payouts.find((p) => p.clubId === game.playerClubId)!;
      const champion = game.clubs[payouts[0].clubId].name;
      const leagueCup = rewardLeague(game, payouts[0].clubId);
      news.unshift(
        tx('Сезон завершено! Чемпіон: {0}.', tx(champion)),
        ...(leagueCup ? [leagueCup] : []),
        tx('Твій клуб посів {0}-те місце.', mine.place),
        ...sponsorSeason(game, mine.place),
        ...judgeSeason(game, mine.place),
      );
    }
    news.push(...updateContracts(game));
    const social = game.relNews.splice(0);
    if (!payouts) sponsorWeekly(game);
    weeklyIncome(game);
    payBotSalaries(game);
    if (game.league.round % PAY_EVERY === 0) news.push(...payDueSalaries(game));   // після 30-го туру round = 0

    stampMorale(game);
    game.week++;
    trainWeekly(game);
    weeklyPress(game);
    weeklyMotives(game);
    weeklyLoyalty(game);
    const staffNews = weeklyStaff(game);
    if (staffNews.length) notice = { text: staffNews.join(' '), ok: false };
    if (!club.fighterIds.includes(selectedId)) selectedId = club.fighterIds[0];
    weeklyConflict(game);
    fixture = newFixture();
    if (fixture.style) selectedId = bestFor(game, game.playerClubId, fixture.style).id;

    const rows: ReportRow[] = [];
    for (const f of squad) {
      const gains = Object.entries(game.training.last[f.id]?.gains ?? {}).map(([key, delta]) => ({
        key: key as StatKey,
        delta: delta as number,
        value: f.stats[key as StatKey],
      }));
      if (gains.length) rows.push({ name: f.name, gains });
    }
        const highlights: string[] = [];
    if (inducted) {
      highlights.push(tx('Сезон {0} завершено.{1}', inducted.season, inducted.championClub ? tx(' Чемпіон ліги: {0}.', tx(inducted.championClub)) : ''));
      highlights.push(tx('У Зал слави вводиться {0} ({1}): {2} балів.', inducted.name, tx(inducted.clubName), inducted.score));
    }
    highlights.push(...careers);
    if (payouts && game.league.season === DISCIPLINE_FROM) {
      highlights.push(tx('⚖️ Нові правила ліги: вдома дисципліну бою обираєш ти, на виїзді — суперник.'));
    }
    report = { week: done, rows, news, social,highlights };
  }
  
</script>

<svelte:window onbeforeunload={(e) => { if (!reloading && !game.board?.fired && dirty()) e.preventDefault(); }} />

<main>
  <aside>
    <div class="header">
      <Flag code={club.code} size={32} />
      <h1>{tx(club.name)}</h1>
    </div>
    <div class="stats">
      <p><span>{t('Тиждень')}</span><b>{game.week}</b></p>
      <p><span>{t('Бюджет')}</span><b>${club.money}</b></p>
      <p><span>{t('Зарплати за сезон')}</span><b>${seasonSalary(payrollOf(game, club))}</b></p>
      <p><span>{t('До виплати (через {0} т.)', PAY_EVERY - game.league.round % PAY_EVERY)}</span><b>${Math.round(club.salaryDue ?? 0)}</b></p>
      <p><span>{t('Бійчинь')}</span><b>{squad.length}/{MAX_SQUAD}</b></p>
    </div>
    <div class="stats">
      <p><span>{t('⭐ Улюблениця')}</span><b>{favorite ? `${favorite.name} (${fansOf(favorite)})` : '—'}</b></p>
    </div>

    <div class="stats">
      <p><span>{t('🎯 Задача')}</span><b>{t('Топ-{0}', objective.place)}</b></p>
      <p><span>{t('Провали')}</span><b>{game.board?.fails ?? 0}/{MAX_FAILS}</b></p>
      <p><span>{t('Премія / штраф')}</span><b>${objective.bonus} / ${objective.fine}</b></p>
    </div>

    <nav>
      {#each groups as g}
        {#if g.title}<h4>{t(g.title)}</h4>{/if}
        {#each g.tabs as item}
          <button class={{ active: tab === item.id }} onclick={() => (tab = item.id)}>{t(item.label)}</button>
        {/each}
      {/each}
    </nav>

    <button class="exit save" onclick={() => (saving = true)}>💾 {t('Зберегти')}</button>
    <button class="exit second" onclick={toggleLang}>{i18n.lang === 'uk' ? 'English' : 'Українська'}</button>
    <button class="exit second" onclick={exit}>{t('Вийти')}</button>
  </aside>

  <div class="content">
  {#key i18n.lang}
  {#if notice}
    <div class="notice" class:bad={!notice.ok}>
      <span>{notice.text}</span>
      <button onclick={() => (notice = null)} aria-label={tr("Закрити")}>×</button>
    </div>
  {/if}

  {#if game.interest?.length && !match}
    <div class="relbanner" style="border-color: #f2c230">
      <b>{tr("👁 За твоїми відстежуваними полюють")}</b>
      {#each game.interest as d (d.fighterId)}
        <span>«{tx(game.clubs[d.buyerId].name)}{tr("» хоче підписати")} {game.fighters[d.fighterId].name}.</span>
      {/each}
      <button class="hire" onclick={() => (tab = 'transfers')}>{tr("До трансферів")}</button>
    </div>
  {/if}

  {#if challenge}
    <div class="relbanner" style="border-color: #f2c230">
      <b>{tr("👑 Бій за титул альфи:")} {game.fighters[challenge.challengerId].name} {tr("проти")} {game.fighters[challenge.alphaId].name}</b>
      <span>{tr("Якщо перейти до наступного тижня, бій пройде без тебе.")}</span>
      <button class="hire" onclick={fightChallenge}>{tr("Провести бій")}</button>
    </div>
  {/if}

  {#if lineupFight}
    <div class="relbanner" style="border-color: #e5534b">
      <b>{tr("🥊 Бій за основу:")} {game.fighters[lineupFight.challengerId].name} {tr("проти")} {game.fighters[lineupFight.mainId].name}</b>
      <span>{styleLabels[game.fighters[lineupFight.mainId].mainStyle]}{tr(". Причина:")} {lineupFight.reason}{tr(". Переможниця стає основною.")}</span>
      <span>{tr("Якщо перейти до наступного тижня, бій пройде без тебе.")}</span>
      <button class="hire" onclick={fightLineup}>{tr("Провести бій")}</button>
      <button class="hire" onclick={refuseLineup}>{tr("Відмовити")}</button>
    </div>
  {/if}

  {#if cupsOf(game).pending.length && tab !== 'cups'}
    <div class="relbanner" style="border-color: #d29922">
      <b>{tr("🏆 Відкрито турнір")}</b>
      <button class="hire" onclick={() => (tab = 'cups')}>{tr("Перейти до турнірів")}</button>
    </div>
  {/if}

  {#if squad.some((f) => f.injury)}
    <div class="relbanner" style="border-color: #e5534b">
      <b>{tr("🩹 Травмовані")}</b>
      {#each squad.filter((f) => f.injury) as f (f.id)}
        <span>{f.name}: {f.injury!.name.toLowerCase()}{tr(", ще")} {f.injury!.weeks} {tr("тиж.")}</span>
      {/each}
    </div>
  {/if}

  {#if !game.sponsor && tab !== 'sponsors'}
    <div class="relbanner" style="border-color: #3fb950">
      <b>{tr("💰 Немає спонсора: клуб не отримує грошей")}</b>
      <button class="hire" onclick={() => (tab = 'sponsors')}>{tr("Обрати спонсора")}</button>
    </div>
  {/if}

  {#if tab === 'home'}
      {#if !choosingStyle && matchKind && matchKind !== 'acquaintances'}
      <div class="relbanner" style="border-color: {KIND_INFO[matchKind].color}">
        <b>{KIND_INFO[matchKind].icon} {game.fighters[selectedId].name} {tr("і")} {game.fighters[fixture.oppId].name}: {KIND_INFO[matchKind].label}</b>
        <span>{KIND_INFO[matchKind].fight}</span>
      </div>
    {/if}
    {#if hype}
      <div class="relbanner" style="border-color: #f2c230">
        <b>🎤 {hype.icon} {hype.title}</b>
        <span>{tr("Перед боєм на тебе чекають журналісти.")}</span>
      </div>
    {/if}
    <Dashboard
      {club} week={game.week} fighters={squad}
      opponentClub={game.clubs[fixture.oppClubId]} opponent={game.fighters[fixture.oppId]}
      {fixture} {history} bind:selectedId lineup={fightersAllowed()}
      {rules} rivals={lineupIds(game, fixture.oppClubId).map((id) => game.fighters[id])} onstyle={chooseStyle}
      onfight={fight} onnextweek={nextWeek} onprofile={(id) => (profileId = id)}
    />
  {:else if tab === 'squad'}
    <Roster fighters={squad} fightingId={selectedId}
      season={game.league.season} onrenew={(id) => (deal = { kind: 'renew', id })}
      mains={mainIds(game, club.id)} lineup={lineupIds(game, club.id)} wants={(id) => wantsMain(game, id)}
      onmain={(id) => (notice = { text: setMain(game, id), ok: true })}
      onpick={(id) => (selectedId = id)} onlist={list} onunlist={(id) => unlistFighter(game, id)}
      listed={game.transfers?.listed ?? {}}
      marketPrice={(id) => askingPrice(game, game.fighters[id])}
      maxPrice={(id) => maxListPrice(game, game.fighters[id])}
      minSquad={MIN_SQUAD}
      hierarchy={hierarchyOf(game, game.playerClubId)}
      onalpha={makeAlpha} onresetalpha={() => resetAlpha(game)}
      relationsFor={(id) => relationsOf(game, id)} />
  {:else if tab === 'training'}
    <div class="subtabs">
      <button class={{ active: trainTab === 'plan' }} onclick={() => (trainTab = 'plan')}>{tr("🏋️ План тренувань")}</button>
      <button class={{ active: trainTab === 'team' }} onclick={() => (trainTab = 'team')}>{tr("🎯 Спільні активності")}</button>
    </div>
    {#if trainTab === 'team'}
      <Activities used={game.activityWeek === game.week} money={club.money} onrun={runActivity} />
    {:else}
    <Training
      fighters={squad}
      team={game.training.team}
      plans={game.training.plans}
      last={game.training.last}
      onteam={setTeamIntensity}
      onfocus={setFocus}
      onintensity={setFighterIntensity}
    />
    <details>
      <summary>{tr("Переваги стилів (±")}{Math.round(STYLE_BONUS * 100)}%)</summary>
      {#each matchupLines as line}<p>{line}</p>{/each}
    </details>
    {/if}
      {:else if tab === 'facilities'}
    <Facilities levels={game.facilities} money={club.money} onupgrade={upgrade} />
  {:else if tab === 'academy'}
    <Academy {game} onbuy={takeGraduate} onupgrade={() => upgrade('academy')} />
  {:else if tab === 'relations'}
    <Relationships
      fighters={game.fighters}
      clubs={game.clubs}
      relations={game.relations}
      myClubId={game.playerClubId}
    />
  {:else if tab === 'league'}
    <div class="subtabs">
      <button class={{ active: leagueTab === 'table' }} onclick={() => (leagueTab = 'table')}>{tr("🏆 Таблиця")}</button>
      <button class={{ active: leagueTab === 'calendar' }} onclick={() => (leagueTab = 'calendar')}>{tr("📅 Календар")}</button>
    </div>
    {#if leagueTab === 'table'}
    <League league={game.league} clubs={game.clubs} playerClubId={game.playerClubId}
      fighters={game.fighters} onprofile={(id) => (profileId = id)} />
    {:else}
    <Calendar league={game.league} clubs={game.clubs} playerClubId={game.playerClubId} />
    {/if}
  {:else if tab === 'history'}
    <div class="subtabs">
      <button class={{ active: historyTab === 'matches' }} onclick={() => (historyTab = 'matches')}>{tr("📜 Матчі")}</button>
      <button class={{ active: historyTab === 'hall' }} onclick={() => (historyTab = 'hall')}>{tr("⭐ Зал слави")}</button>
    </div>
    {#if historyTab === 'matches'}
    <History {game} onprofile={(id) => (profileId = id)} />
    {:else}
    <HallOfFame
      fighters={game.fighters}
      clubs={game.clubs}
      seasonStats={game.seasonStats}
      hall={game.hallOfFame}
      season={game.league.season}
      round={game.league.round}
      rounds={game.league.schedule.length}
      myClubId={game.playerClubId}
      onprofile={(id) => (profileId = id)}
    />
    {/if}
  {:else if tab === 'transfers'}
    <Transfers {game} minSquad={MIN_SQUAD} onpoach={(id) => (deal = { kind: 'poach', id })} onaccept={accept} onreject={reject}
      onunlist={(id) => unlistFighter(game, id)}
      onprofile={(id) => (profileId = id)} onhire={(id) => (deal = { kind: 'free', id })} />
  {:else if tab === 'sponsors'}
    <Sponsors {game} onsign={(id) => (notice = { text: signSponsor(game, id), ok: true })} />
  {:else if tab === 'staff'}
    <Staff {game} onhire={hireStaff} onfire={(role) => fireCoach(game, role)} />
  {:else if tab === 'cups'}
    <Cups {game} squad={cupPool(game, club.id, 3)} onstart={beginCup} onround={playRound} />
  {:else if tab === 'underground'}
    <Underground {game} {squad} onfight={fightPit} onsign={(place) => (deal = { kind: 'pit', place })}
      onstart={beginPit} onround={playPit} />
  {/if}

  {#if deal && dealFighter}
    {#key deal}
      <ContractOffer {game} fighter={dealFighter} cost={dealCost} onsubmit={submitDeal} oncancel={() => (deal = null)} />
    {/key}
  {/if}

  {#if asking && hype}
    <Interview reason={hype}
      onanswer={startMatch} oncancel={() => (asking = false)} />
  {/if}

  {#if game.loyaltyRequest && !event && !match && club.fighterIds.includes(game.loyaltyRequest)}
    {@const f = game.fighters[game.loyaltyRequest]}
    <LoyaltyRequest name={f.name}
      onanswer={(a) => { const r = answerRequest(game, a); notice = { text: r.text, ok: r.ok }; }} />
  {/if}

  {#if pleading}
    <ChoiceScene scene={pleaScene(game, pleading, game.fighters[fixture.oppId].name)}
      pair={[game.fighters[pleading.reserveId], game.fighters[pleading.mainId]]} onchoose={choosePlea} />
  {/if}

  {#if pendingConflict(game) && !event && !report && !match && !game.loyaltyRequest}
    {@const c = pendingConflict(game)!}
    <ChoiceScene scene={conflictScene(game, c)} pair={[game.fighters[c.aggressorId], game.fighters[c.victimId]]}
      onchoose={(side) => (notice = { text: resolveConflict(game, side), ok: true })} />
  {/if}

  {#if event}
    <EventWindow text={event.text} good={event.good} onclose={() => (event = null)} />
  {/if}

  {#if match}
    {#key match}
    <FightWindow
      a={match.a} b={match.b} codes={match.codes}
      result={match.res} frames={match.frames}
      title={match.pit ?? (match.title ? tr("👑 Бій за титул альфи") : match.lineup ? tr("🥊 Бій за основу") : '')}
      onclose={finishFight}
    />
    {/key}
  {/if}

  {#if game.underground?.pending && !match}
    {@const p = game.underground.pending}
    <Mercy winner={game.fighters[p.fighterId]?.name ?? ''} loser={ladderFighter(p.place, game).name} onchoose={choose} />
  {/if}

  {#if death}
    <div class="fired" role="dialog" aria-modal="true">
      <h2>{tr("☠ Загибель на арені")}</h2>
      <p>{death}</p>
      <button class="hire" onclick={() => (death = '')}>{tr("Далі")}</button>
    </div>
  {/if}

  {#if game.board?.fired}
    <div class="fired" role="dialog" aria-modal="true">
      <h2>{tr("Тебе звільнено")}</h2>
      <p>{tr("Задачу керівництва провалено")} {MAX_FAILS} {tr("рази. «")}{objective.quote}»</p>
      <button class="hire" onclick={onexit}>{tr("До головного меню")}</button>
    </div>
  {/if}

  {#if saving}
    <SaveSlots mode="save" onpick={saveTo} onclose={() => (saving = false)} />
  {/if}

  {#if profile}
    <FighterProfile fighter={profile} hidden={potentialHidden(game, profile.id)} onclose={() => (profileId = null)} />
  {/if}

  {#if report}
    <WeekReport week={report.week} rows={report.rows} news={report.news}
      social={report.social} highlights={report.highlights} onclose={() => (report = null)} />
  {/if}

  {/key}
  </div>
</main>

<style>
  main {
    display: grid; grid-template-columns: 240px minmax(0, 1fr); min-height: 100svh;
    background: #09090c; color: #e8e8ee; text-align: left;
  }
  aside {
    position: sticky; top: 0; height: 100svh; box-sizing: border-box; overflow-y: auto;
    display: flex; flex-direction: column; gap: 14px; padding: 20px 14px;
    background: #101015; border-right: 1px solid #262632;
  }
  .content { padding: 24px 32px; min-width: 0; }
  .header { display: flex; align-items: center; gap: 10px; }
  h1 { margin: 0; font-size: 22px; letter-spacing: 0; color: #fff; }
  .stats { border: 1px solid #262632; border-radius: 8px; padding: 8px 12px; font-size: 14px; }
  .stats p { display: flex; justify-content: space-between; }
  .stats span { opacity: 0.6; }
  nav { display: flex; flex-direction: column; gap: 2px; }
  h4 { margin: 12px 0 4px; padding: 0 12px; font-size: 11px; text-transform: uppercase; opacity: 0.5; }
  nav button {
    background: none; border: none; border-left: 3px solid transparent; border-radius: 6px;
    color: inherit; font: inherit; font-size: 15px; text-align: left; cursor: pointer; padding: 7px 12px;
  }
  nav button:hover { background: #1a1a22; }
  nav button.active { color: #fff; background: #2a1219; border-left-color: #e8335d; }
  .exit {
    margin-top: auto; background: none; color: inherit; font: inherit; cursor: pointer;
    padding: 8px 12px; border: 1px solid #363644; border-radius: 6px;
  }
  .exit.save { background: #e8335d; border-color: #e8335d; color: #fff; }
  .exit.second { margin-top: 0; }
  @media (max-width: 760px) {
    main { grid-template-columns: 1fr; }
    aside { position: static; height: auto; }
    .content { padding: 16px; }
    nav { flex-direction: row; flex-wrap: wrap; }
    h4 { display: none; }
  }
  table { display: block; overflow-x: auto; }
  .link {
    background: none; border: none; padding: 0; cursor: pointer;
    color: #e8335d; font: inherit; text-decoration: underline;
  }
  .notice {
    display: flex; justify-content: space-between; align-items: center; gap: 12px;
    margin: 12px 0; padding: 10px 14px; border-left: 3px solid #3fb950;
    background: #14201a; border-radius: 6px;
  }
  .notice.bad { border-left-color: #e5534b; background: #241416; }
  .notice button { background: none; border: none; color: inherit; font-size: 18px; cursor: pointer; }
  .hint { opacity: 0.7; margin: 0 0 8px; }
  .fired {
    position: fixed; inset: 0; z-index: 1000; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 12px; padding: 24px;
    text-align: center; background: #09090c;
  }
  .subtabs { display: flex; gap: 8px; margin-bottom: 12px; }
  .subtabs button { background: #1a1a22; color: inherit; font: inherit; border: none; border-radius: 6px; padding: 8px 14px; cursor: pointer; }
  .subtabs button.active { background: #e8335d; color: #fff; }
  .hire {
    background: #e8335d; color: #fff; border: none; border-radius: 6px;
    padding: 6px 12px; cursor: pointer; white-space: nowrap;
  }
  .hire:disabled { background: #2c2c38; opacity: 0.6; cursor: default; }
    .relbanner {
    display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: center;
    margin: 12px 0; padding: 10px 14px; background: #14141b;
    border-left: 3px solid; border-radius: 6px;
  }
  .relbanner span { opacity: 0.75; font-size: 14px; }
</style>