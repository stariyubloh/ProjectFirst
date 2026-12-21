<script lang="ts">
  import { createNewGame } from '../core/world';
  import { simulateFight, applyResult } from '../core/fight';
  import FighterProfile from './FighterProfile.svelte';
  import Flag from './Flag.svelte';
  import { styleLabels } from '../data/styles';
  import { matchupLines, STYLE_BONUS } from '../data/styles';

  let { playerCode, onexit }: { playerCode: string; onexit: () => void } = $props();

  // svelte-ignore state_referenced_locally
  let game = $state(createNewGame(playerCode));
  let club = $derived(game.clubs[game.playerClubId]);
  let selectedId = $state(game.clubs[game.playerClubId].fighterIds[0]);
  let fightLog = $state<string[]>([]);
  let agents = $derived(game.freeAgents.map((id) => game.fighters[id]));

  let profileId = $state<string | null>(null);
  let profile = $derived(profileId ? game.fighters[profileId] : null);

  function fight() {
    const others = Object.values(game.clubs).filter((c) => c.id !== game.playerClubId);
    const opp = others[Math.floor(Math.random() * others.length)];
    const oppId = opp.fighterIds[Math.floor(Math.random() * opp.fighterIds.length)];
    const a = game.fighters[selectedId];
    const b = game.fighters[oppId];
    const res = simulateFight(a, b);
    applyResult(game, res);
    fightLog = [
      `${a.name} (${club.name}) vs ${b.name} (${opp.name})`,
      ...res.log,
      `Переможниця: ${game.fighters[res.winnerId].name} (${res.method})`,
    ];
  }

  function nextWeek() {
    game.week++;
    for (const f of Object.values(game.fighters)) f.fatigue = Math.max(0, f.fatigue - 10);
  }
</script>

<main>
  <div class="header">
    <Flag code={club.code} size={48} />
    <h1>{club.name} · тиждень {game.week} · ${club.money}</h1>
  </div>

  <h3>Склад</h3>
  <table>
    <thead>
      <tr><th></th><th>Ім'я</th><th>Країна</th><th>Вік</th><th>Стиль</th><th>Сила</th><th>Швидк.</th><th>Техніка</th><th>Вит.</th><th>Міцн.</th><th>Мораль</th><th>Втома</th><th>В/П</th></tr>
    </thead>
    <tbody>
      {#each club.fighterIds as id}
        {@const f = game.fighters[id]}
        <tr>
          <td><input type="radio" bind:group={selectedId} value={id} /></td>
          <td><button class="link" onclick={() => (profileId = f.id)}>{f.name}</button></td>
          <td>{f.country}</td><td>{f.age}</td>
          <td>{styleLabels[f.mainStyle]} / {styleLabels[f.secondStyle]}</td>
          <td>{f.stats.strength}</td><td>{f.stats.speed}</td><td>{f.stats.technique}</td>
          <td>{f.stats.stamina}</td><td>{f.stats.toughness}</td>
          <td>{f.morale}</td><td>{f.fatigue}</td><td>{f.wins}/{f.losses}</td>
        </tr>
      {/each}
    </tbody>
  </table>

  <button onclick={fight}>Провести бій обраної бійчині</button>
  <button onclick={nextWeek}>Наступний тиждень</button>
  <button onclick={onexit}>У головне меню</button>

   <details>
    <summary>Переваги стилів (±{Math.round(STYLE_BONUS * 100)}%)</summary>
    {#each matchupLines as line}<p>{line}</p>{/each}
  </details>

  {#if fightLog.length}
    <h3>Результат</h3>
    {#each fightLog as line}<p>{line}</p>{/each}
  {/if}

  <h3>Вільні агентки ({agents.length})</h3>
  <table>
    <thead>
      <tr><th>Ім'я</th><th>Країна</th><th>Вік</th><th>Стиль</th><th>Сила</th><th>Швидк.</th><th>Техніка</th><th>Вит.</th><th>Міцн.</th><th>Зарплата</th></tr>
    </thead>
    <tbody>
      {#each agents as f}
        <tr>
          <td><button class="link" onclick={() => (profileId = f.id)}>{f.name}</button></td>
          <td>{f.country}</td><td>{f.age}</td>
          <td>{styleLabels[f.mainStyle]} / {styleLabels[f.secondStyle]}</td>
          <td>{f.stats.strength}</td><td>{f.stats.speed}</td><td>{f.stats.technique}</td>
          <td>{f.stats.stamina}</td><td>{f.stats.toughness}</td><td>${f.salary}</td>
        </tr>
      {/each}
    </tbody>
  </table>

  {#if profile}
    <FighterProfile fighter={profile} onclose={() => (profileId = null)} />
  {/if}
</main>

<style>
  .header { display: flex; align-items: center; justify-content: center; gap: 16px; }
  .link {
    background: none; border: none; padding: 0; cursor: pointer;
    color: #e8335d; font: inherit; text-decoration: underline;
  }
</style>