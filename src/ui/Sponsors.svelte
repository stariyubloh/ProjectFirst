<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { GameState } from '../core/types';
  import { SPONSORS, SPONSOR_SEASONS, LEVELS, sponsorLevel } from '../core/sponsors';
  let { game, onsign }: { game: GameState; onsign: (id: string) => void } = $props();
  let open = $derived(sponsorLevel(game));
  const rows = [['sign', tr("За підписання")], ['weekly', tr("Щотижня")], ['top8', tr("Топ-8 у лізі")],
    ['champion', tr("Перемога в лізі (додатково)")], ['solo', tr("Перемога в турнірі")], ['team', tr("Командний турнір")]] as const;
</script>

<h3>{tx('Спонсори')}</h3>
<p class="hint">{tr("Контракт на")} {SPONSOR_SEASONS} {tr("сезони, розірвати достроково не можна.")}</p>
{#each LEVELS as l (l.level)}
  <h4>{'★'.repeat(l.level)} {l.title} {l.level > open ? '🔒' : ''}</h4>
  <p class="hint">{l.unlock}</p>
<div class="grid">
  {#each SPONSORS.filter((x) => x.level === l.level) as s (s.id)}
    <div class={['card', { mine: game.sponsor?.id === s.id }]}>
      <b>{s.name}</b><small>{s.tag}</small>
      {#each rows as [key, label]}<p><span>{label}</span><b>${s[key]}</b></p>{/each}
      {#if game.sponsor?.id === s.id}
        <small>{tr("Твій спонсор до кінця сезону")} {game.sponsor.until}</small>
      {:else if l.level > open}
        <button disabled>{tr("🔒 Закрито")}</button>
      {:else}
        <button disabled={!!game.sponsor} onclick={() => onsign(s.id)}>{tr("Підписати")}</button>
      {/if}
    </div>
  {/each}
</div>
{/each}

<style>
  .hint { opacity: 0.7; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
  .card { display: flex; flex-direction: column; gap: 6px; padding: 14px; background: #14141b; border: 1px solid #262632; border-radius: 10px; }
  .card.mine { border-color: #3fb950; }
  p { display: flex; justify-content: space-between; gap: 8px; margin: 0; font-size: 14px; }
  button { background: #e8335d; color: #fff; border: none; border-radius: 6px; padding: 8px; font: inherit; cursor: pointer; }
  button:disabled { opacity: 0.35; cursor: default; }
</style>
