<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  let { text, good, onclose }: { text: string; good: boolean; onclose: () => void } = $props();

  // перший символ тексту: значок події
  let icon = $derived(text.split(' ')[0]);
  let body = $derived(text.slice(icon.length + 1));
</script>

<div class="overlay">
  <div class={['modal', { good }]} role="dialog" aria-modal="true" aria-label={tr("Подія")}>
    <div class="icon">{icon}</div>
    <h3>{good ? tr("Гарна новина") : tr("Неприємність")}</h3>
    <p>{body}</p>
    <button onclick={onclose}>{tr("Зрозуміло")}</button>
  </div>
</div>

<style>
  .overlay { position: fixed; inset: 0; background: #000b; display: grid; place-items: center; z-index: 100; padding: 16px; }
  .modal { width: min(380px, 100%); box-sizing: border-box; text-align: center; padding: 28px 24px;
    background: #14141b; border: 1px solid #262632; border-top: 4px solid #e5534b; border-radius: 12px; }
  .modal.good { border-top-color: #3fb950; }
  .icon { font-size: 48px; }
  h3 { margin: 8px 0; color: #e5534b; }
  .good h3 { color: #3fb950; }
  button { margin-top: 18px; background: #e8335d; color: #fff; border: none; border-radius: 6px; padding: 10px 24px; font: inherit; cursor: pointer; }
</style>