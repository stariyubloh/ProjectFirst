<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { GameState } from '../core/types';
  import { girlsOf } from '../core/history';

  let { game, onprofile }: { game: GameState; onprofile: (id: string) => void } = $props();

  let all = $derived(game.myFights ?? []);
  let seasons = $derived([...new Set(all.map((f) => f.season))].sort((a, b) => b - a));
  let picked = $state<number | null>(null);
  let season = $derived(picked ?? seasons[0]);
  let fights = $derived(all.filter((f) => f.season === season));
  let girls = $derived(girlsOf(fights));
  let wins = $derived(fights.filter((f) => f.won).length);
  let champion = $derived(game.hallOfFame.find((h) => h.season === season)?.championClub);
</script>

<h3>{tr("Історія сезонів")}</h3>

{#if seasons.length === 0}
  <p>{tr("Ще немає жодного записаного бою.")}</p>
{:else}
  <div class="row">
    {#each seasons as s (s)}
      <button class={{ active: s === season }} onclick={() => (picked = s)}>{tr("Сезон")} {s}</button>
    {/each}
  </div>

  <p>{tr("Перемоги:")} <b class="win">{wins}</b> {tr("· Поразки:")} <b class="loss">{fights.length - wins}</b>
    {#if champion}{tr("· Чемпіон:")} <b>{champion}</b>{/if}</p>

  <div class="best">
    {tr("👑 Найкраща в команді:")} <button class="link" onclick={() => onprofile(girls[0].id)}>{girls[0].name}</button>
    — {girls[0].wins} {tr("перем.,")} {girls[0].losses} {tr("пораз., нокаутів")} {girls[0].knockouts}{tr(", очки")} {girls[0].score}
  </div>

  <h4>{tr("Дівчата")}</h4>
  <table>
    <thead><tr><th>{tr("Ім’я")}</th><th>{tr("Бої")}</th><th>{tr("Перемоги")}</th><th>{tr("Поразки")}</th><th>{tr("Нокаути")}</th><th>{tr("Очки")}</th></tr></thead>
    <tbody>
      {#each girls as g (g.id)}
        <tr>
          <td><button class="link" onclick={() => onprofile(g.id)}>{g.name}</button></td>
          <td>{g.fights}</td><td>{g.wins}</td><td>{g.losses}</td><td>{g.knockouts}</td><td>{g.score}</td>
        </tr>
      {/each}
    </tbody>
  </table>

  <h4>{tr("Усі бої")}</h4>
  <table>
    <thead><tr><th>{tx('Тиждень')}</th><th>{tr("Моя")}</th><th>{tr("Суперниця")}</th><th>{tx('Клуб')}</th><th>{tr("Результат")}</th><th>{tr("Як")}</th></tr></thead>
    <tbody>
      {#each [...fights].reverse() as f, i (i)}
        <tr>
          <td>{f.week}</td><td>{f.meName}</td><td>{f.oppName}</td><td>{tx(f.oppClub)}</td>
          <td class={f.won ? 'win' : 'loss'}>{f.won ? tr("Перемога") : tr("Поразка")}</td><td>{f.method}</td>
        </tr>
      {/each}
    </tbody>
  </table>
{/if}

<style>
  .row { display: flex; flex-wrap: wrap; gap: 6px; }
  .row button { background: #1a1a22; color: inherit; border: 1px solid #363644; border-radius: 6px; padding: 6px 12px; cursor: pointer; }
  .row button.active { border-color: #e8335d; }
  .best { border: 1px solid #d29922; background: #2a2310; border-radius: 8px; padding: 12px; }
  .link { background: none; border: none; color: inherit; font: inherit; text-decoration: underline; cursor: pointer; padding: 0; }
  table { width: 100%; border-collapse: collapse; display: block; overflow-x: auto; }
  th, td { text-align: left; padding: 6px 12px 6px 0; border-bottom: 1px solid #2c2c38; }
  .win { color: #3fb950; }
  .loss { color: #e5534b; }
</style>