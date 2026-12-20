<script lang="ts">
  import { createNewGame } from './core/world';
  import { simulateFight, applyResult } from './core/fight';

  let game = $state(createNewGame());
  let club = $derived(game.clubs[game.playerClubId]);
  let fightLog = $state<string[]>([]);
  let selectedId = $state(game.clubs['c0'].fighterIds[0]);

  function fight() {
    const opponentClub = game.clubs['c1'];
    const oppId = opponentClub.fighterIds[Math.floor(Math.random() * opponentClub.fighterIds.length)];
    const a = game.fighters[selectedId];
    const b = game.fighters[oppId];
    const res = simulateFight(a, b);
    applyResult(game, res);
    fightLog = [`${a.name} vs ${b.name}`, ...res.log,
      `Переможниця: ${game.fighters[res.winnerId].name} (${res.method})`];
  }

  function nextWeek() {
    game.week++;
    for (const id of club.fighterIds) {
      const f = game.fighters[id];
      f.fatigue = Math.max(0, f.fatigue - 10);
    }
  }
</script>

<main>
  <h1>{club.name} · тиждень {game.week} · ${club.money}</h1>

  <table>
    <thead>
      <tr><th></th><th>Ім'я</th><th>Вік</th><th>Сила</th><th>Швидк.</th><th>Техніка</th><th>Мораль</th><th>Втома</th><th>В/П</th></tr>
    </thead>
    <tbody>
      {#each club.fighterIds as id}
        {@const f = game.fighters[id]}
        <tr>
          <td><input type="radio" bind:group={selectedId} value={id} /></td>
          <td>{f.name}</td><td>{f.age}</td>
          <td>{f.stats.strength}</td><td>{f.stats.speed}</td><td>{f.stats.technique}</td>
          <td>{f.morale}</td><td>{f.fatigue}</td><td>{f.wins}/{f.losses}</td>
        </tr>
      {/each}
    </tbody>
  </table>

  <button onclick={fight}>Провести бій обраної бійчині</button>
  <button onclick={nextWeek}>Наступний тиждень</button>

  {#if fightLog.length}
    <h3>Результат</h3>
    {#each fightLog as line}<p>{line}</p>{/each}
  {/if}
</main>