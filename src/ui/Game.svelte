<script lang="ts">
  import { createNewGame } from '../core/world';
  import type { Fighter,TrainingFocus} from '../core/types';
  import { simulateFight, applyResult, type FightResult } from '../core/fight';
  import { buildTimeline, type Frame } from '../core/timeline';
  import Dashboard, { type Fixture, type MatchRecord } from './Dashboard.svelte';
  import FightWindow from './FightWindow.svelte';
  import FighterProfile from './FighterProfile.svelte';
  import Flag from './flag.svelte';
  import { styleLabels } from '../data/styles';
  import { matchupLines, STYLE_BONUS } from '../data/styles';
  import Roster from './Roster.svelte';
  import { developWeekly } from '../core/growth';
  import Stars from './Stars.svelte';
  import { trainWeekly } from '../core/training';
  import Training from './Training.svelte';

  let { playerCode, onexit }: { playerCode: string; onexit: () => void } = $props();

  // svelte-ignore state_referenced_locally
  let game = $state(createNewGame(playerCode));
  let club = $derived(game.clubs[game.playerClubId]);
  let selectedId = $state(game.clubs[game.playerClubId].fighterIds[0]);
  let agents = $derived(game.freeAgents.map((id) => game.fighters[id]));
  let squad = $derived(club.fighterIds.map((id) => game.fighters[id]));

  let tab = $state<'home' | 'squad' | 'training' | 'agents'>('home');
  const tabs = [
    { id: 'home', label: 'Головна' },
    { id: 'squad', label: 'Склад' },
    { id: 'training', label: 'Тренування' },
    { id: 'agents', label: 'Вільні агентки' },
  ] as const;

  // суперницю тижня обираємо заздалегідь, щоб показати її на головній
  function newFixture(): Fixture {
    const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
    const opp = pick(Object.values(game.clubs).filter((c) => c.id !== game.playerClubId));
    return { oppClubId: opp.id, oppId: pick(opp.fighterIds), home: Math.random() < 0.5, played: false };
  }
  let fixture = $state(newFixture());
  let history = $state<MatchRecord[]>([]);

  let profileId = $state<string | null>(null);
  let profile = $derived(profileId ? game.fighters[profileId] : null);

  // поки вікно бою відкрите, результат ще не застосовано (без спойлерів у таблиці)
  let match = $state.raw<{
    a: Fighter; b: Fighter; codes: [string, string];
    res: FightResult; frames: Frame[];
  } | null>(null);

  function fight() {
    if (fixture.played) return;
    const opp = game.clubs[fixture.oppClubId];
    const a = game.fighters[selectedId];
    const b = game.fighters[fixture.oppId];
    const res = simulateFight(a, b);
    match = { a, b, res, codes: [club.code, opp.code], frames: buildTimeline(a, b, res) };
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
    applyResult(game, res);
    history.unshift({
      week: game.week, me: a.name, opp: b.name, oppCode: codes[1],
      won: res.winnerId === a.id, method: res.method, log: res.log,
    });
    fixture.played = true;
    match = null;
  }

  function nextWeek() {
    game.week++;
    trainWeekly(game);   // тренування й відновлення втоми
    fixture = newFixture();
  }
</script>

<main>
  <div class="header">
    <Flag code={club.code} size={48} />
    <div>
      <h1>{club.name}</h1>
      <p>Тиждень {game.week} · бійчинь: {squad.length}</p>
    </div>
    <button class="exit" onclick={onexit}>Вийти</button>
  </div>

  <nav>
    {#each tabs as t}
      <button class:active={tab === t.id} onclick={() => (tab = t.id)}>{t.label}</button>
    {/each}
  </nav>

  {#if tab === 'home'}
    <Dashboard
      {club} week={game.week} fighters={squad}
      opponentClub={game.clubs[fixture.oppClubId]} opponent={game.fighters[fixture.oppId]}
      {fixture} {history} bind:selectedId
      onfight={fight} onnextweek={nextWeek} onprofile={(id) => (profileId = id)}
    />
  {:else if tab === 'squad'}
    <Roster fighters={squad} fightingId={selectedId} onpick={(id) => (selectedId = id)} />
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
    
  {:else}
  <h3>Вільні агентки ({agents.length})</h3>
  <table>
    <thead>
      <tr><th>Ім'я</th><th>Країна</th><th>Вік</th><th>Стиль</th><th>Потенціал</th><th>Сила</th><th>Швидк.</th><th>Техніка</th><th>Вит.</th><th>Міцн.</th><th>Зарплата</th></tr>
    </thead>
    <tbody>
      {#each agents as f}
        <tr>
          <td><button class="link" onclick={() => (profileId = f.id)}>{f.name}</button></td>
          <td>{f.country}</td><td>{f.age}</td>
          <td>{styleLabels[f.mainStyle]} / {styleLabels[f.secondStyle]}</td>
          <td><Stars value={f.potential} size={14} /></td>
          <td>{f.stats.strength}</td><td>{f.stats.speed}</td><td>{f.stats.technique}</td>
          <td>{f.stats.stamina}</td><td>{f.stats.toughness}</td><td>${f.salary}</td>
        </tr>
      {/each}
    </tbody>
  </table>

  {/if}

  {#if match}
    <FightWindow
      a={match.a} b={match.b} codes={match.codes}
      result={match.res} frames={match.frames}
      onclose={finishFight}
    />
  {/if}

  {#if profile}
    <FighterProfile fighter={profile} onclose={() => (profileId = null)} />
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
</style>