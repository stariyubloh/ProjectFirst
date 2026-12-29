<script lang="ts">
  import type { Fighter } from '../core/types';
  import { APPEARANCE } from '../data/appearance';

  let { fighter }: { fighter: Fighter } = $props();
  let a = $derived(APPEARANCE[fighter.portrait]);
  let facts = $derived(a ? [a.height, a.weight, a.build, a.hair].filter(Boolean) : []);
</script>

{#if facts.length || a?.note}
  <p class="look">
    {facts.join(' · ')}{#if facts.length && a?.note}{' · '}{/if}{#if a?.note}<i>{a.note}</i>{/if}
  </p>
{/if}

<style>
  .look { margin: 4px 0; font-size: 14px; line-height: 1.4; opacity: 0.75; }
</style>
