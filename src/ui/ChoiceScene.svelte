<script lang="ts">
  import type { Scene } from '../core/scenes';
  import Portrait from './Portrait.svelte';
  import type { Fighter } from '../core/types';

  let { scene, pair, onchoose }: { scene: Scene; pair: [Fighter, Fighter]; onchoose: (id: string) => void } = $props();
</script>

<div class="overlay">
  <div class="modal" role="dialog" aria-modal="true" aria-label={scene.title}>
    <h3>{scene.icon} {scene.title}</h3>
    <div class="pair">
      {#each pair as f (f.id)}
        <div><Portrait portrait={f.portrait} name={f.name} width={90} height={110} /><b>{f.name}</b></div>
      {/each}
    </div>
    <p>{scene.text}</p>
    {#each scene.options as o (o.id)}
      <button onclick={() => onchoose(o.id)}>
        <b>{o.label}</b><span>{o.quote}</span><small>{o.effect}</small>
      </button>
    {/each}
  </div>
</div>

<style>
  .overlay { position: fixed; inset: 0; background: #000c; display: grid; place-items: center; z-index: 94; padding: 16px; overflow-y: auto; }
  .modal { width: min(500px, 100%); box-sizing: border-box; padding: 22px; background: #14141b; color: #e8e8ee;
    border-top: 4px solid #e8335d; border-radius: 12px; text-align: left; }
  h3 { margin: 0 0 12px; }
  .pair { display: flex; justify-content: center; gap: 48px; margin-bottom: 8px; }
  .pair div { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  button { display: flex; flex-direction: column; gap: 4px; width: 100%; text-align: left; margin-top: 8px; padding: 10px 12px;
    background: #1a1a22; color: inherit; font: inherit; border: 1px solid #363644; border-radius: 8px; cursor: pointer; }
  button:hover { border-color: #e8335d; }
  small { opacity: 0.65; }
</style>
