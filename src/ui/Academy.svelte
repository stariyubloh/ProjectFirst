<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import type { GameState } from '../core/types';
  import { academyLevel, academyPrice, INTAKE } from '../core/academy';
  import { FACILITIES, MAX_LEVEL } from '../data/facilities';
  import { ARCHETYPES } from '../data/archtypes';
  import { styleLabels } from '../data/styles';
  import { ovrOf, ceilingFor } from '../core/rating';
  import { MAX_SQUAD } from '../core/transfers';
  import Portrait from './Portrait.svelte';
  import Stars from './Stars.svelte';
  import Appearance from './Appearance.svelte';

  let { game, onbuy, onupgrade }: {
    game: GameState; onbuy: (id: string) => void; onupgrade: () => void;
  } = $props();

  let club = $derived(game.clubs[game.playerClubId]);
  let level = $derived(academyLevel(game));
  let girls = $derived(game.academy ?? []);
  let cost = $derived(level < MAX_LEVEL ? FACILITIES.academy.costs[level] : 0);
  let full = $derived(club.fighterIds.length >= MAX_SQUAD);
</script>

<h2>{tr('Академія')}</h2>
<p class="sub">{tr('Наприкінці кожного сезону тут з’являються {0} нові дівчини. Кого не візьмеш до наступного набору, та піде.', INTAKE)}</p>

<div class="level">
  <span>{tr('Рівень')} <b>{level}/{MAX_LEVEL}</b> · {FACILITIES.academy.effectLabel(FACILITIES.academy.effects[level])}</span>
  {#if level < MAX_LEVEL}
    <button class="up" disabled={club.money < cost} onclick={onupgrade}>
      {tr('Покращити до рівня')} {level + 1} · ${cost} → {FACILITIES.academy.effects[level + 1]}%
    </button>
  {/if}
</div>

{#if girls.length}
  <div class="grid">
    {#each girls as f (f.id)}
      {@const price = academyPrice(f)}
      <div class="card">
        <Portrait portrait={f.portrait} name={f.name} width={110} height={130} />
        <h3>{f.name}</h3>
        <p>{tr(f.country)} · {tr('Вік')} {f.age}</p>
        <p>{styleLabels[f.mainStyle]} · {ARCHETYPES[f.archetype].label}</p>
        <p>OVR <b>{ovrOf(f)}</b> {tr('· стеля')} <b>{ceilingFor(f)}</b></p>
        <Stars value={f.potential} size={18} />
        <Appearance fighter={f} />
        <button class="buy" disabled={full || club.money < price} onclick={() => onbuy(f.id)}
          title={full ? tr('Склад заповнений (максимум {0}).', MAX_SQUAD) : ''}>{tr('Взяти')} · ${price}</button>
      </div>
    {/each}
  </div>
{:else}
  <p class="sub">{game.academy ? tr('Усіх цьогорічних дівчат уже забрано.') : tr('Перший набір буде після закінчення сезону.')}</p>
{/if}

<style>
  h2 { margin: 0; color: #fff; }
  .sub { opacity: 0.7; margin: 4px 0 16px; }
  .level { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-bottom: 16px; padding: 12px 16px;
    background: #14141b; border: 1px solid #2c2c38; border-top: 3px solid #3fb950; border-radius: 10px; }
  .up, .buy { background: #3fb950; color: #111; font: inherit; font-weight: bold; border: none; border-radius: 6px; padding: 8px 14px; cursor: pointer; }
  .up:disabled, .buy:disabled { background: #2c2c38; color: inherit; opacity: 0.6; cursor: default; }
  .grid { display: flex; flex-wrap: wrap; gap: 14px; }
  .card { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 220px; padding: 16px; text-align: center;
    background: #14141b; border: 1px solid #2c2c38; border-radius: 10px; }
  .card h3, .card p { margin: 0; }
  .card p { font-size: 14px; }
  .buy { margin-top: auto; }
</style>
