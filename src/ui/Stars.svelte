<script lang="ts">
  import { t as tx } from '../i18n.svelte';

  let { value, size = 16, hidden = false }: { value: number; size?: number; hidden?: boolean } = $props();
</script>

{#if hidden}
  <span class="stars unknown" style="font-size: {size}px" title={tx('Потенціал невідомий: вона не з твого клубу')}>?????</span>
{:else}
  <span class="stars" style="font-size: {size}px" title="{tx('Потенціал:')} {value} {tx('з 5')}">
    {#each [1, 2, 3, 4, 5] as i}<span class:on={i <= value}>★</span>{/each}
  </span>
{/if}

<style>
  .stars { letter-spacing: 2px; white-space: nowrap; }
  .stars > span { color: #3a3a48; }
  .unknown { color: #6a6a7a; }
  .stars > span.on { color: #f2c230; }
</style>