<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import { activities } from '../core/activities';

  let { used, money, onrun }: { used: boolean; money: number; onrun: (id: string) => void } = $props();
</script>

<p class="hint">{used ? tr("Цього тижня активність уже проведена.") : tr("Можна провести одну активність на тиждень.")}</p>
<div class="grid">
  {#each activities as a (a.id)}
    <div class="card" style="border-top-color: {a.color}">
      <div class="icon">{a.icon}</div>
      <b style="color: {a.color}">{a.name}</b>
      <p class="plus">+ {a.bonus}</p>
      <p class="minus">− {a.debuff}</p>
      <button style="background: {a.color}" disabled={used || money < a.cost} onclick={() => onrun(a.id)}>{tr("Провести · $")}{a.cost}</button>
    </div>
  {/each}
</div>

<style>
  .hint { opacity: 0.7; margin: 12px 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 16px; }
  .card { display: flex; flex-direction: column; gap: 10px; text-align: center; padding: 20px 16px;
    background: #101015; border: 1px solid #262632; border-top: 3px solid; border-radius: 12px; }
  .icon { font-size: 32px; }
  p { margin: 0; font-size: 14px; text-align: left; padding: 6px 10px; border-left: 3px solid; background: #16161d; }
  .plus { border-color: #3fb950; }
  .minus { border-color: #e5534b; }
  button { margin-top: auto; border: none; border-radius: 6px; padding: 10px; font: inherit; font-weight: bold; color: #111; cursor: pointer; }
  button:disabled { opacity: 0.35; cursor: default; }
</style>
