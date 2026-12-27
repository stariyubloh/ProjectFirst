<script lang="ts">
  import MainMenu from './ui/MainMenu.svelte';
  import Game from './ui/Game.svelte';
  import { loadGame, type SaveData } from './core/save';

  let session = $state.raw<{ code: string; save: SaveData | null } | null>(null);

  function continueGame() {
    const save = loadGame();
    if (save) session = { code: '', save };
  }
</script>

{#if session}
  <Game playerCode={session.code} save={session.save} onexit={() => (session = null)} />
{:else}
  <MainMenu onstart={(code) => (session = { code, save: null })} oncontinue={continueGame} />
{/if}
