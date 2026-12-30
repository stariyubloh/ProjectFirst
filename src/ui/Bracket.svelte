<script lang="ts" module>
  export type Person = { name: string; portrait: string; info: string };
  export type Side = { label?: string; people: Person[]; mine: boolean };
  export type Match = { a: Side; b: Side; winner?: 'a' | 'b'; score?: string };
</script>

<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  let { rounds, onfight, onsim }: {
    rounds: Match[][];
    onfight?: (index: number) => void;   // відсутні, коли турнір завершено
    onsim?: () => void;
  } = $props();

  let current = $derived(rounds[rounds.length - 1]);
  let waiting = $derived(current.some((m) => !m.winner && (m.a.mine || m.b.mine)));
  const roundName = (n: number) => (n === 1 ? tr("ФІНАЛ") : n === 2 ? tr("ПІВФІНАЛ") : tx('1/{0} ФІНАЛУ', n));
</script>

{#snippet side(s: Side, right: boolean, lost: boolean)}
  <div class={['side', { right, lost }]}>
    <div class="faces">
      {#each s.people as p}<img src={`/portraits/${p.portrait}`} alt={p.name} />{/each}
    </div>
    <div class="names">
      {#if s.label}<b>{s.label}</b>{/if}
      {#each s.people as p}
        <span><b>{p.name}</b> <small>{p.info}</small></span>
      {/each}
    </div>
  </div>
{/snippet}

{#snippet cards(list: Match[], live: boolean)}
  <div class="grid">
    {#each list as m, i}
      {@const my = m.a.mine || m.b.mine}
      <div class={['match', { my }]}>
        <div class="row">
          {@render side(m.a, false, m.winner === 'b')}
          <span class="vs">{m.score ?? 'VS'}</span>
          {@render side(m.b, true, m.winner === 'a')}
        </div>
        {#if m.winner}
          <p class="result">🏆 {(m.winner === 'a' ? m.a : m.b).label ?? (m.winner === 'a' ? m.a : m.b).people[0].name}</p>
        {:else if live && my && onfight}
          <button class="fight" onclick={() => onfight(i)}>{tr("БИТИСЯ")}</button>
        {:else}
          <p class="pending">{tr("Очікує симуляції…")}</p>
        {/if}
      </div>
    {/each}
  </div>
{/snippet}

<h3>{roundName(current.length)}</h3>
{@render cards(current, true)}
{#if onsim && !waiting}
  <button class="fight sim" onclick={onsim}>{tr("Симулювати раунд")}</button>
{/if}

{#each rounds.slice(0, -1).reverse() as round}
  <h4>{roundName(round.length)}</h4>
  {@render cards(round, false)}
{/each}

<style>
  h3 { color: #ff5050; margin: 16px 0 10px; font-size: 22px; }
  h4 { margin: 24px 0 8px; opacity: 0.6; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); gap: 16px; }
  .match { border: 1px solid #3a3a46; border-radius: 10px; padding: 14px; background: #0b0b0f; display: flex; flex-direction: column; gap: 10px; }
  .match.my { border-color: #ff5050; background: #220e12; }
  .row { display: flex; align-items: center; gap: 10px; }
  .side { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; }
  .side.right { flex-direction: row-reverse; text-align: right; }
  .side.lost { opacity: 0.35; }
  .faces { display: flex; flex-direction: column; gap: 4px; }
  .names { display: flex; flex-direction: column; min-width: 0; }
  small { opacity: 0.6; }
  img { width: 40px; height: 40px; object-fit: cover; object-position: top; border-radius: 6px; }
  .vs { color: #ff5050; font-weight: bold; font-size: 20px; }
  .pending, .result { margin: auto 0 0; text-align: center; font-style: italic; opacity: 0.5; }
  .result { font-style: normal; opacity: 0.8; }
  .fight { background: #ff5050; color: #fff; border: none; border-radius: 6px; padding: 10px; font: inherit; font-weight: bold; cursor: pointer; }
  .sim { margin-top: 14px; padding: 10px 24px; }
</style>
