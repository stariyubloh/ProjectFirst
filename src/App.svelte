<script lang="ts">
  import MainMenu from './ui/MainMenu.svelte';
  import Game from './ui/Game.svelte';

  let playerCode = $state<string | null>(null);
</script>

{#if playerCode}
  <Game {playerCode} onexit={() => (playerCode = null)} />
{:else}
  <MainMenu onstart={(code) => (playerCode = code)} />
{/if}