<script lang="ts">
  import type { GameState } from '../core/types';
  import { SPONSORS, SPONSOR_SEASONS } from '../core/sponsors';
  let { game, onsign }: { game: GameState; onsign: (id: string) => void } = $props();
  const rows = [['sign', 'За підписання'], ['weekly', 'Щотижня'], ['top8', 'Топ-8 у лізі'],
    ['champion', 'Перемога в лізі (додатково)'], ['solo', 'Перемога в турнірі'], ['team', 'Командний турнір']] as const;
</script>

<h3>Спонсори</h3>
<p class="hint">Контракт на {SPONSOR_SEASONS} сезони, розірвати достроково не можна.</p>
<div class="grid">
  {#each SPONSORS as s (s.id)}
    <div class={['card', { mine: game.sponsor?.id === s.id }]}>
      <b>{s.name}</b><small>{s.tag}</small>
      {#each rows as [key, label]}<p><span>{label}</span><b>${s[key]}</b></p>{/each}
      {#if game.sponsor?.id === s.id}
        <small>Твій спонсор до кінця сезону {game.sponsor.until}</small>
      {:else}
        <button disabled={!!game.sponsor} onclick={() => onsign(s.id)}>Підписати</button>
      {/if}
    </div>
  {/each}
</div>

<style>
  .hint { opacity: 0.7; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
  .card { display: flex; flex-direction: column; gap: 6px; padding: 14px; background: #14141b; border: 1px solid #262632; border-radius: 10px; }
  .card.mine { border-color: #3fb950; }
  p { display: flex; justify-content: space-between; gap: 8px; margin: 0; font-size: 14px; }
  button { background: #e8335d; color: #fff; border: none; border-radius: 6px; padding: 8px; font: inherit; cursor: pointer; }
  button:disabled { opacity: 0.35; cursor: default; }
</style>
