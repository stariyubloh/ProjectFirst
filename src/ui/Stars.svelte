<script lang="ts">
  let { value, size = 16 }: { value: number; size?: number } = $props();
</script>

<span class="stars" style="font-size: {size}px" title="Потенціал: {value} з 5">
  {#each [1, 2, 3, 4, 5] as i}<span class:on={i <= value}>★</span>{/each}
</span>

<style>
  .stars { letter-spacing: 2px; white-space: nowrap; }
  .stars > span { color: #3a3a48; }
  .stars > span.on { color: #f2c230; }
</style>