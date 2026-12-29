<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import type { Verdict } from '../core/underground';

  let { winner, loser, onchoose }: {
    winner: string; loser: string; onchoose: (v: Verdict) => void;
  } = $props();

  const options: { id: Verdict; title: string; text: string; color: string }[] = [
    { id: 'leave', title: tr("🚶 Просто піти"), text: tr("Нічого не відбувається."), color: '#2e7d32' },
    { id: 'injure', title: tr("🩹 Травмувати"), text: tr("Суперниця отримує легку травму за стилем твоєї бійчині."), color: '#b3541e' },
    { id: 'humiliate', title: tr("👑 Принизити"), text: tr("Їй мінус мораль і стрес, твоїй плюс мораль і менше стресу."), color: '#6a1b9a' },
    { id: 'destroy', title: tr("💀 Знищити"), text: tr("Травма, а ще шанс 1 з 40, що суперниця загине."), color: '#8b1a1a' },
  ];
</script>

<div class="backdrop" role="dialog" aria-modal="true">
  <div class="card">
    <h2>{winner} {tr("перемогла")}</h2>
    <p>{loser} {tr("лежить на арені. Що далі?")}</p>
    {#each options as o}
      <button style="background: {o.color}" onclick={() => onchoose(o.id)}>
        <b>{o.title}</b><small>{o.text}</small>
      </button>
    {/each}
  </div>
</div>

<style>
  .backdrop {
    position: fixed; inset: 0; z-index: 900; display: flex; align-items: center; justify-content: center;
    padding: 16px; background: rgba(0, 0, 0, 0.8);
  }
  .card {
    display: flex; flex-direction: column; gap: 10px; width: min(460px, 100%); max-height: 100%; overflow-y: auto;
    padding: 24px; background: #14141b; border-top: 3px solid #ff5050; border-radius: 10px; text-align: center;
  }
  h2, p { margin: 0; }
  button {
    display: flex; flex-direction: column; gap: 2px; padding: 12px 16px; text-align: left;
    color: #fff; font: inherit; border: none; border-radius: 8px; cursor: pointer;
  }
  button:hover { filter: brightness(1.2); }
  small { opacity: 0.85; }
</style>
