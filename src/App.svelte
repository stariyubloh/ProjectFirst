<script lang="ts">
  import MainMenu from './ui/MainMenu.svelte';
  import Game from './ui/Game.svelte';
  import { loadGame, takeStash, type SaveData, type Slot } from './core/save';

  let session = $state.raw<{ code: string; save: SaveData | null; unsaved: boolean } | null>(null);

  function load(slot: Slot) {
    const save = loadGame(slot);
    if (save) session = { code: '', save, unsaved: false };
  }

  // щойно перемкнули мову з гри
  const resumed = takeStash();
  if (resumed) session = { code: '', ...resumed };
</script>

{#if session}
  <Game playerCode={session.code} save={session.save} unsaved={session.unsaved} onexit={() => (session = null)} />
{:else}
  <MainMenu onstart={(code) => (session = { code, save: null, unsaved: true })} onload={load} />
{/if}
