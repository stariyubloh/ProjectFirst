<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { FACILITIES, MAX_LEVEL, type FacilityId } from '../data/facilities';
  import type { GameState } from '../core/types';

  let { game }: { game: GameState } = $props();
  const ids = Object.keys(FACILITIES) as FacilityId[];
  let clubs = $derived(Object.values(game.clubs).filter((c) => c.id !== game.playerClubId));
</script>

<details>
  <summary>{tx('Об’єкти суперників')}</summary>
  <div class="wrap">
    <table>
      <thead>
        <tr><th>{tx('Клуб')}</th>{#each ids as id}<th>{FACILITIES[id].icon} {FACILITIES[id].name}</th>{/each}</tr>
      </thead>
      <tbody>
        {#each clubs as c (c.id)}
          <tr>
            <td>{tx(c.name)}</td>
            {#each ids as id}<td>{c.facilities?.[id] ?? 0}/{MAX_LEVEL}</td>{/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</details>

<style>
  details { margin-top: 18px; text-align: left; }
  summary { cursor: pointer; font-weight: bold; }
  .wrap { overflow-x: auto; }
  table { border-collapse: collapse; margin-top: 8px; }
  th, td { text-align: left; padding: 6px 16px 6px 0; border-bottom: 1px solid #22222c; }
</style>
