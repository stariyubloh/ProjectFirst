<script lang="ts">
  import { createNewGame } from '../core/world';
  import { hierarchyOf, appointAlpha, resetAlpha, weeklyHierarchy, pendingChallenge, simulateChallenge, resolveChallenge } from '../core/hierarchy';
  import { saveGame, type SaveData } from '../core/save';
  import type { Fighter, TrainingFocus, StatKey } from '../core/types';
  import { simulateFight, applyResult, type FightResult } from '../core/fight';
  import { buildTimeline, type Frame } from '../core/timeline';
  import Dashboard, { type Fixture, type MatchRecord } from './Dashboard.svelte';
  import FightWindow from './FightWindow.svelte';
  import FighterProfile from './FighterProfile.svelte';
  import Flag from './Flag.svelte';
  import { styleLabels } from '../data/styles';
  import { matchupLines, STYLE_BONUS } from '../data/styles';
  import Roster from './Roster.svelte';
  import { developWeekly } from '../core/growth';
  import Stars from './Stars.svelte';
  import { trainWeekly } from '../core/training';
  import Training from './Training.svelte';
  import WeekReport, { type ReportRow } from './WeekReport.svelte';
  import League from './League.svelte';
  import { resolveMatch, recordMatch, playOtherMatches, finishRound, currentMatchOf } from '../core/league';
  import { hireFighter, signFee, aiTransfers, weeklyIncome, MIN_SQUAD, MAX_SQUAD } from '../core/transfers';
  import { ovrOf } from '../core/rating';
  import { refreshAgents } from '../core/market';
  import Relationships from './Relationships.svelte';
  import { weeklyRelations, kindBetween, relationsOf } from '../core/relations';
  import { KIND_INFO } from '../data/relationKinds';
  import Facilities from './Facilities.svelte';
  import { upgradeFacility } from '../core/facilities';
  import Transfers from './Transfers.svelte';
  import { poachFighter, acceptOffer, rejectOffer, weeklyTransferMarket, listFighter, unlistFighter, askingPrice, maxListPrice } from '../core/transferMarket';
  import type { FacilityId } from '../data/facilities';
  import HallOfFame from './HallOfFame.svelte';
  import Calendar from './Calendar.svelte';

  let { playerCode, save, onexit }: { playerCode: string; save: SaveData | null; onexit: () => void } = $props();

  // svelte-ignore state_referenced_locally
  let game = $state(save?.game ?? createNewGame(playerCode));
  let club = $derived(game.clubs[game.playerClubId]);
  // svelte-ignore state_referenced_locally
  let selectedId = $state(save?.selectedId ?? game.clubs[game.playerClubId].fighterIds[0]);

      type SortKey = 'name' | 'age' | 'ovr' | 'potential' | 'salary';
  let sortKey = $state<SortKey>('ovr');
  let sortDir = $state<1 | -1>(-1);   // 1: за зростанням, -1: за спаданням

  function sortBy(key: SortKey) {
    if (sortKey === key) sortDir = sortDir === 1 ? -1 : 1;
    else {
      sortKey = key;
      sortDir = key === 'name' ? 1 : -1;   // ім'я від А до Я, решта від більшого до меншого
    }
  }
  const arrow = (key: SortKey) => (sortKey === key ? (sortDir === 1 ? '▲' : '▼') : '');

  let agents = $derived.by(() => {
    const value = (f: Fighter) =>
      sortKey === 'age' ? f.age
      : sortKey === 'ovr' ? ovrOf(f)
      : sortKey === 'potential' ? f.potential
      : f.salary;
    return game.freeAgents
      .map((id) => game.fighters[id])
      .sort((a, b) => {
        if (sortKey === 'name') return a.name.localeCompare(b.name, 'uk') * sortDir;
        return (value(a) - value(b)) * sortDir || a.name.localeCompare(b.name, 'uk');
      });
  });
  
  let squad = $derived(club.fighterIds.map((id) => game.fighters[id]));

  let tab = $state<'home' | 'squad' | 'training' | 'facilities' | 'relations' | 'transfers' | 'calendar' | 'league' | 'hall' | 'agents'>('home');
  const tabs = [
    { id: 'home', label: 'Головна' },
    { id: 'squad', label: 'Склад' },
    { id: 'training', label: 'Тренування' },
    { id: 'facilities', label: "Об'єкти" },
    { id: 'relations', label: 'Відносини' },
    { id: 'transfers', label: 'Трансфери' },
    { id: 'league', label: 'Ліга' },
    { id: 'hall', label: 'Зал слави' },
    { id: 'agents', label: 'Вільні агентки' },
    { id: 'calendar', label: 'Календар' },
  ] as const;

  function newFixture(): Fixture {
    const m = currentMatchOf(game, game.playerClubId)!;
    const oppClubId = m.home === game.playerClubId ? m.away : m.home;
    const opp = game.clubs[oppClubId];
    return {
      oppClubId,
      oppId: opp.fighterIds[Math.floor(Math.random() * opp.fighterIds.length)],
      home: m.home === game.playerClubId,
      played: false,
    };
  }
  // svelte-ignore state_referenced_locally
  let fixture = $state(save?.fixture ?? newFixture());
  // svelte-ignore state_referenced_locally
  let history = $state<MatchRecord[]>(save?.history ?? []);

  // автозбереження після кожної зміни
  $effect(() => {
    saveGame({ game, fixture, history, selectedId });
  });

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
  } | null>(null);

  let challenge = $derived(pendingChallenge(game));

  function fightChallenge() {
    if (!challenge) return;
    const a = game.fighters[challenge.challengerId];
    const b = game.fighters[challenge.alphaId];
    const res = simulateChallenge(game, a.id, b.id);
    match = { a, b, res, codes: [club.code, club.code], frames: buildTimeline(a, b, res), title: true };
  }

  function fight() {
    if (fixture.played) return;
    const opp = game.clubs[fixture.oppClubId];
    const a = game.fighters[selectedId];
    const b = game.fighters[fixture.oppId];
    const res = simulateFight(a, b, kindBetween(game, a.id, b.id));
    match = { a, b, res, codes: [club.code, opp.code], frames: buildTimeline(a, b, res) };
  }
  
  let notice = $state<{ text: string; ok: boolean } | null>(null);
  $effect(() => {
    tab;
    notice = null;   // повідомлення зникає при зміні вкладки
  });

  function upgrade(id: FacilityId) {
    const r = upgradeFacility(game, id);
    notice = { text: r.ok ? r.message : r.reason, ok: r.ok };
  }

  function hire(id: string) {
    const r = hireFighter(game, id);
    notice = { text: r.ok ? r.message : r.reason, ok: r.ok };
  }

  function list(id: string, price: number) {
    const r = listFighter(game, id, price);
    notice = { text: r.ok ? r.message : r.reason, ok: r.ok };
  }

  // після трансферу прибираємо посилання на бійчиню, яка змінила клуб
  function syncAfterTransfer() {
    if (!club.fighterIds.includes(selectedId)) selectedId = club.fighterIds[0];
    if (!fixture.played && !game.clubs[fixture.oppClubId].fighterIds.includes(fixture.oppId)) {
      fixture = newFixture();
    }
  }
  function poach(id: string) {
    const r = poachFighter(game, id);
    notice = { text: r.ok ? r.message : r.reason, ok: r.ok };
    if (r.ok) syncAfterTransfer();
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
    if (match.title) {
      notice = { text: resolveChallenge(game, game.playerClubId, a.id, b.id, res), ok: true };
      match = null;
      return;
    }
    applyResult(game, res);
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

    if (!fixture.played) {
      resolveMatch(game, game.playerClubId, selectedId, fixture.oppClubId, fixture.oppId);
    }
    playOtherMatches(game, game.playerClubId);

    const hallBefore = game.hallOfFame.length;
    const payouts = finishRound(game);   // один виклик
    const inducted = game.hallOfFame.length > hallBefore
      ? game.hallOfFame[game.hallOfFame.length - 1]
      : null;

    weeklyRelations(game);
    const news = [...weeklyHierarchy(game), ...weeklyTransferMarket(game), ...aiTransfers(game), ...refreshAgents(game)];
      if (payouts) {
      const mine = payouts.find((p) => p.clubId === game.playerClubId)!;
      const champion = game.clubs[payouts[0].clubId].name;
      news.unshift(
        `Сезон завершено! Чемпіон: ${champion}.`,
        `Твій клуб посів ${mine.place}-те місце й отримав призові $${mine.prize}.`,
      );
    }
    const social = game.relNews.splice(0);
    weeklyIncome(game);

    game.week++;
    trainWeekly(game);
    if (!club.fighterIds.includes(selectedId)) selectedId = club.fighterIds[0];
    fixture = newFixture();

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
      highlights.push(`Сезон ${inducted.season} завершено.${inducted.championClub ? ` Чемпіон ліги: ${inducted.championClub}.` : ''}`);
      highlights.push(`У Зал слави вводиться ${inducted.name} (${inducted.clubName}): ${inducted.score} балів.`);
    }
    report = { week: done, rows, news, social,highlights };
  }
  
</script>
<main>
  <div class="header">
    <Flag code={club.code} size={48} />
    <div>
      <h1>{club.name}</h1>
      <p>Тиждень {game.week} · бійчинь: {squad.length}/{MAX_SQUAD} · бюджет ${club.money}</p>
    </div>
    <button class="exit" onclick={onexit}>Вийти</button>
  </div>

  <nav>
    {#each tabs as t}
      <button class:active={tab === t.id} onclick={() => (tab = t.id)}>{t.label}</button>
    {/each}
  </nav>
  
  {#if notice}
    <div class="notice" class:bad={!notice.ok}>
      <span>{notice.text}</span>
      <button onclick={() => (notice = null)} aria-label="Закрити">×</button>
    </div>
  {/if}

  {#if challenge}
    <div class="relbanner" style="border-color: #f2c230">
      <b>👑 Бій за титул альфи: {game.fighters[challenge.challengerId].name} проти {game.fighters[challenge.alphaId].name}</b>
      <span>Якщо перейти до наступного тижня, бій пройде без тебе.</span>
      <button class="hire" onclick={fightChallenge}>Провести бій</button>
    </div>
  {/if}

  {#if tab === 'home'}
      {#if matchKind && matchKind !== 'acquaintances'}
      <div class="relbanner" style="border-color: {KIND_INFO[matchKind].color}">
        <b>{KIND_INFO[matchKind].icon} {game.fighters[selectedId].name} і {game.fighters[fixture.oppId].name}: {KIND_INFO[matchKind].label}</b>
        <span>{KIND_INFO[matchKind].fight}</span>
      </div>
    {/if}
    <Dashboard
      {club} week={game.week} fighters={squad}
      opponentClub={game.clubs[fixture.oppClubId]} opponent={game.fighters[fixture.oppId]}
      {fixture} {history} bind:selectedId
      onfight={fight} onnextweek={nextWeek} onprofile={(id) => (profileId = id)}
    />
  {:else if tab === 'squad'}
    <Roster fighters={squad} fightingId={selectedId}
      onpick={(id) => (selectedId = id)} onlist={list} onunlist={(id) => unlistFighter(game, id)}
      listed={game.transfers?.listed ?? {}}
      marketPrice={(id) => askingPrice(game, game.fighters[id])}
      maxPrice={(id) => maxListPrice(game, game.fighters[id])}
      minSquad={MIN_SQUAD}
      hierarchy={hierarchyOf(game, game.playerClubId)}
      onalpha={makeAlpha} onresetalpha={() => resetAlpha(game)}
      relationsFor={(id) => relationsOf(game, id)} />
  {:else if tab === 'training'}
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
      <summary>Переваги стилів (±{Math.round(STYLE_BONUS * 100)}%)</summary>
      {#each matchupLines as line}<p>{line}</p>{/each}
    </details>
      {:else if tab === 'facilities'}
    <Facilities levels={game.facilities} money={club.money} onupgrade={upgrade} />
  {:else if tab === 'relations'}
    <Relationships
      fighters={game.fighters}
      clubs={game.clubs}
      relations={game.relations}
      myClubId={game.playerClubId}
    />
  {:else if tab === 'calendar'}
    <Calendar league={game.league} clubs={game.clubs} playerClubId={game.playerClubId} />
  {:else if tab === 'league'}
    <League league={game.league} clubs={game.clubs} playerClubId={game.playerClubId}
      fighters={game.fighters} onprofile={(id) => (profileId = id)} />
  {:else if tab === 'hall'}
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
  {:else if tab === 'transfers'}
    <Transfers {game} minSquad={MIN_SQUAD} onpoach={poach} onaccept={accept} onreject={reject}
      onunlist={(id) => unlistFighter(game, id)}
      onprofile={(id) => (profileId = id)} />
  {:else}
  <h3>Вільні агентки ({agents.length})</h3>
  <p class="hint">Склад: {squad.length}/{MAX_SQUAD} · бюджет ${club.money}. Найм коштує вісім зарплат.</p>
  <table>
    <thead>
      <tr>
        <th><button class="sort" onclick={() => sortBy('name')}>Ім'я {arrow('name')}</button></th>
        <th>Країна</th>
        <th><button class="sort" onclick={() => sortBy('age')}>Вік {arrow('age')}</button></th>
        <th>Стиль</th>
        <th><button class="sort" onclick={() => sortBy('ovr')}>OVR {arrow('ovr')}</button></th>
        <th><button class="sort" onclick={() => sortBy('potential')}>Потенціал {arrow('potential')}</button></th>
        <th>Сила</th><th>Швидк.</th><th>Техніка</th><th>Вит.</th><th>Міцн.</th>
        <th><button class="sort" onclick={() => sortBy('salary')}>Зарплата {arrow('salary')}</button></th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      {#each agents as f (f.id)}
        {@const fee = signFee(f.salary)}
        {@const full = squad.length >= MAX_SQUAD}
        {@const poor = club.money < fee}
        <tr>
          <td><button class="link" onclick={() => (profileId = f.id)}>{f.name}</button></td>
          <td>{f.country}</td><td>{f.age}</td>
          <td>{styleLabels[f.mainStyle]}</td>
          <td>{ovrOf(f)}</td>
          <td><Stars value={f.potential} size={14} /></td>
          <td>{f.stats.strength}</td><td>{f.stats.speed}</td><td>{f.stats.technique}</td>
          <td>{f.stats.stamina}</td><td>{f.stats.toughness}</td><td>${f.salary}</td>
          <td>
            <button class="hire" disabled={full || poor} onclick={() => hire(f.id)}
              title={full ? 'Склад заповнений' : poor ? 'Не вистачає грошей' : ''}>
              Найняти · ${fee}
            </button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  {/if}

  {#if match}
    <FightWindow
      a={match.a} b={match.b} codes={match.codes}
      result={match.res} frames={match.frames}
      title={match.title ? '👑 Бій за титул альфи' : ''}
      onclose={finishFight}
    />
  {/if}

  {#if profile}
    <FighterProfile fighter={profile} onclose={() => (profileId = null)} />
  {/if}

  {#if report}
    <WeekReport week={report.week} rows={report.rows} news={report.news}
      social={report.social} highlights={report.highlights} onclose={() => (report = null)} />
  {/if}

</main>

<style>
  main {
    min-height: 100svh; box-sizing: border-box; padding: 16px;
    background: #09090c; color: #e8e8ee; text-align: left;
  }
  .header { display: flex; align-items: center; gap: 16px; }
  h1 { margin: 0; font-size: 32px; color: #fff; }
  .header p { opacity: 0.6; }
  nav { display: flex; gap: 8px; margin-top: 16px; border-bottom: 1px solid #262632; }
  nav button, .exit {
    background: none; border: none; color: inherit; font: inherit; cursor: pointer; padding: 8px 12px;
  }
  nav button.active { color: #e8335d; border-bottom: 2px solid #e8335d; }
  .exit { margin-left: auto; border: 1px solid #363644; border-radius: 6px; }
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
  .sort {
    background: none; border: none; color: inherit; font: inherit; font-weight: bold;
    cursor: pointer; padding: 0; white-space: nowrap;
  }
  .sort:hover { color: #e8335d; }
</style>