<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import { ANSWERS, type Answer, type Reason } from '../core/press';

  let { reason, onanswer, oncancel }: {
    reason: Reason; onanswer: (a: Answer) => void; oncancel: () => void;
  } = $props();
</script>

<div class="overlay">
  <div class="modal" role="dialog" aria-modal="true" aria-label={tr("Інтерв’ю")}>
    <h3>{tr("🎤 Інтерв’ю перед боєм")}</h3>
    <p class="reason">{reason.icon} {reason.title}</p>
    <p>{reason.question}</p>
    {#each ANSWERS as a (a.id)}
      <button class="answer" onclick={() => onanswer(a.id)}>
        <b>{a.title}</b><span>{a.quote}</span><small>{a.effect}</small>
      </button>
    {/each}
    <button class="cancel" onclick={oncancel}>{tr("Назад")}</button>
  </div>
</div>

<style>
  .overlay { position: fixed; inset: 0; background: #000b; display: grid; place-items: center; z-index: 90; padding: 16px; overflow-y: auto; }
  .modal { width: min(460px, 100%); box-sizing: border-box; padding: 22px; background: #14141b; border: 1px solid #262632; border-top: 4px solid #e8335d; border-radius: 12px; }
  h3 { margin: 0 0 8px; }
  .reason { margin: 0; color: #f2c230; font-weight: bold; }
  .answer { display: flex; flex-direction: column; gap: 4px; width: 100%; text-align: left; margin-bottom: 8px; padding: 10px 12px;
    background: #1a1a22; color: inherit; font: inherit; border: 1px solid #363644; border-radius: 8px; cursor: pointer; }
  .answer:hover { border-color: #e8335d; }
  small { opacity: 0.65; }
  .cancel { background: none; border: none; color: #e8335d; font: inherit; cursor: pointer; }
</style>
