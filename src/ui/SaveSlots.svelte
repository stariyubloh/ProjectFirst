<script lang="ts">
  import { t as tr, i18n } from '../i18n.svelte';
  import { SLOTS, slotInfo, type Slot } from '../core/save';
  import Flag from './Flag.svelte';

  let { mode, onpick, onclose }: {
    mode: 'save' | 'load'; onpick: (slot: Slot) => void; onclose: () => void;
  } = $props();

  const slots = SLOTS.map((slot) => ({ slot, info: slotInfo(slot) }));
  const date = (ms: number) =>
    new Date(ms).toLocaleString(i18n.lang === 'en' ? 'en-GB' : 'uk-UA', { dateStyle: 'short', timeStyle: 'short' });

  function pick(slot: Slot, busy: boolean) {
    if (mode === 'save' && busy && !confirm(tr('Перезаписати слот {0}?', slot))) return;
    onpick(slot);
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="backdrop" onclick={onclose} role="presentation">
  <div class="box" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" tabindex="-1">
    <h3>{mode === 'save' ? tr('Зберегти гру') : tr('Завантажити гру')}</h3>
    {#each slots as { slot, info } (slot)}
      <button class="slot" disabled={mode === 'load' && !info} onclick={() => pick(slot, !!info)}>
        <b>{tr('Слот {0}', slot)}</b>
        {#if info}
          <span><Flag code={info.code} size={22} /> {tr(info.club)} · {tr('Сезон {0}, тиждень {1}', info.season, info.week)}</span>
          {#if info.savedAt}<small>{date(info.savedAt)}</small>{/if}
        {:else}
          <span class="empty">{tr('Порожньо')}</span>
        {/if}
      </button>
    {/each}
    <button class="cancel" onclick={onclose}>{tr('Скасувати')}</button>
  </div>
</div>

<style>
  .backdrop { position: fixed; inset: 0; z-index: 900; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.75); }
  .box { display: flex; flex-direction: column; gap: 12px; width: min(380px, 92vw); max-height: 92svh; overflow-y: auto; box-sizing: border-box; padding: 20px; background: #14141b; color: #e8e8ee; border: 1px solid #2c2c38; border-radius: 12px; }
  h3 { margin: 0; }
  .slot { flex-shrink: 0; display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; text-align: left; font: inherit; color: inherit; background: #1a1a22; border: 2px solid #2c2c38; border-radius: 10px; cursor: pointer; }
  .slot:hover:not(:disabled) { border-color: #e8335d; }
  .slot:disabled { opacity: 0.5; cursor: default; }
  .slot span { display: flex; align-items: center; gap: 8px; }
  small, .empty { opacity: 0.6; }
  .cancel { background: none; border: none; color: #e8335d; font: inherit; cursor: pointer; }
</style>
