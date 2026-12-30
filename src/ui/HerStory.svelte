<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { Fighter } from '../core/types';
  import { ARCHETYPES } from '../data/archtypes';

  let { fighter, onclose }: { fighter: Fighter; onclose: () => void } = $props();

  let filter = $state<'all' | 'up' | 'down'>('all');
  let entries = $derived([...(fighter.moraleLog ?? [])].reverse()
    .filter((e) => filter === 'all' || (filter === 'up' ? e.d > 0 : e.d < 0)));
  const filters = [['all', tr("Усе")], ['up', tr("▲ Піднялася")], ['down', tr("▼ Впала")]] as const;
</script>

<div class="overlay">
  <div class="modal" role="dialog" aria-modal="true" aria-label={tr("Історія бійчині")}>
    <header>
      <h3>{tr("Історія:")} {fighter.name}</h3>
      <button onclick={onclose} aria-label={tr("Закрити")}>×</button>
    </header>
    <p class="intro">
      {tr("Виступає за:")} {tx(fighter.country)}{tr(". Рекорд")} {fighter.wins}–{fighter.losses}.
      {ARCHETYPES[fighter.archetype].tagline}{tr(". Зараз мораль")} <b>{fighter.morale}%</b>.
    </p>
    <div class="filters">
      {#each filters as [id, label]}
        <button class={{ active: filter === id }} onclick={() => (filter = id)}>{label}</button>
      {/each}
    </div>
    <ul>
      {#each entries as e}
        <li>
          <b class={e.d > 0 ? 'up' : 'down'}>{e.d > 0 ? '+' : ''}{e.d}</b>
          <span>{e.why}</span>
          <small>{e.w === undefined ? '' : tx('С{0} · Т{1}', e.s ?? 0, e.w)} · {e.v}%</small>
        </li>
      {:else}
        <li class="empty">{tr("Поки що нічого не зачепило її за живе.")}</li>
      {/each}
    </ul>
  </div>
</div>

<style>
  .overlay { position: fixed; inset: 0; background: #000b; display: grid; place-items: center; z-index: 96; padding: 16px; }
  .modal { display: flex; flex-direction: column; gap: 10px; width: min(560px, 100%); max-height: 85svh;
    box-sizing: border-box; padding: 22px; background: #14141b; border-top: 4px solid #e8335d; border-radius: 12px;
    text-align: left; color: #e8e8ee; }
  header { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  h3, p { margin: 0; }
  .intro { opacity: 0.8; }
  button { background: #2c2c38; color: inherit; font: inherit; border: none; border-radius: 6px; padding: 6px 12px; cursor: pointer; }
  .filters { display: flex; gap: 6px; flex-wrap: wrap; }
  .filters button.active { background: #e8335d; color: #fff; }
  ul { list-style: none; margin: 0; padding: 0; overflow-y: auto; }
  li { display: grid; grid-template-columns: 44px 1fr auto; gap: 10px; align-items: baseline;
    padding: 7px 0; border-bottom: 1px solid #262632; }
  li.empty { display: block; opacity: 0.6; font-style: italic; }
  small { opacity: 0.55; white-space: nowrap; }
  .up { color: #3fb950; }
  .down { color: #e5534b; }
</style>
