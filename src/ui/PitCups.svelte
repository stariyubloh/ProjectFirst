<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import Bracket, { type Match, type Side } from './Bracket.svelte';
  import { ladderFighter } from '../core/underground';
  import type { GameState, Fighter } from '../core/types';
  import { PIT_CUPS, pitBlock, running, type PitSize } from '../core/pitCups';
  import { ovrOf } from '../core/rating';

  let { game, squad, size, onstart, onround }: {
    game: GameState; squad: Fighter[]; size: PitSize;
    onstart: (size: PitSize, ids: string[]) => void; onround: (index?: number) => void;
  } = $props();

  let picked = $state<string[]>([]);
  let info = $derived(PIT_CUPS[size]);
  let ids = $derived(picked.filter((id) => squad.some((f) => f.id === id && !f.injury)));
  let cup = $derived(game.pitCup?.size === size ? game.pitCup : null);
  let active = $derived(!!cup && cup.champion === undefined);
  let block = $derived(pitBlock(game, size));
  const toggle = (id: string) => {
    picked = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].slice(-info.mine);
  };

  const side = (i: number): Side => {
    const e = cup!.entries[i];
    const mine = 'me' in e;
    const f = 'me' in e ? game.fighters[e.me] : ladderFighter(e.place, game);
    return { mine, people: [{ name: e.name, portrait: f.portrait, info: tx('OVR {0} · {1}', ovrOf(f), mine ? tr("твоя") : `№${(e as { place: number }).place}`) }] };
  };
  let rounds = $derived((cup?.rounds ?? []).map((round) => round.map((m): Match => ({
    a: side(m.a), b: side(m.b),
    winner: m.winner === undefined ? undefined : m.winner === m.a ? 'a' : 'b',
  }))));
</script>

{#if !active}
  <h4>{tr("Обери учасниць (максимум")} {info.mine})</h4>
  <p class="muted">{size} {tr("учасниць, приз $")}{info.prize}{tr(". Переможена гине з шансом 1 з 10. Раз на сезон.")}</p>
  <div class="split">
    <div class="list">
      {#each squad as f (f.id)}
        <button class={['pick', { on: ids.includes(f.id) }]} disabled={!!f.injury} onclick={() => toggle(f.id)}>
          <b>{f.name}</b>
          <small>OVR {ovrOf(f)} {tr("· Втома")} {f.fatigue}{f.injury ? tr(" · 🩹 травма") : ''}</small>
        </button>
      {/each}
    </div>
    <div class="side">
      {#if block}<p>{block}</p>
      {:else if ids.length < info.mine}<p class="muted">{tr("Обери бійчинь:")} {ids.length} {tr("з")} {info.mine}.</p>
      {:else}<button class="go" onclick={() => onstart(size, [...ids])}>{tr("Увійти в турнір")}</button>{/if}
    </div>
  </div>
{/if}

{#if cup}
  {#if !active}
    <p>{tr("🏆 Переможниця:")} <b>{cup.entries[cup.champion!].name}</b></p>
  {/if}
  <Bracket {rounds} onfight={active ? onround : undefined} onsim={active ? () => onround() : undefined} />
{:else if running(game)}
  <p>{tr("Зараз триває інший турнір.")}</p>
{/if}

<style>
  h4 { color: #ff5050; margin: 0 0 4px; font-size: 18px; }
  .muted { opacity: 0.6; }
  .split { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; }
  .list { display: flex; flex-direction: column; gap: 10px; }
  .side { display: grid; place-content: center; text-align: center; }
  .pick { display: flex; flex-direction: column; text-align: left; background: #09090c; color: inherit; font: inherit;
    border: 1px solid #2a1518; border-radius: 10px; padding: 10px 12px; cursor: pointer; }
  .pick.on { border-color: #ff5050; background: #2a1216; }
  .pick:disabled { opacity: 0.4; cursor: default; }
  .pick small { opacity: 0.6; }
  .go { background: #ff5050; color: #fff; border: none; border-radius: 8px; padding: 10px 20px; font: inherit; font-weight: bold; cursor: pointer; }
</style>
