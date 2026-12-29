<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import type { Fighter } from '../core/types';
  import { DRIVES, BEHAVIORS } from '../data/motives';
  import { motivesOf } from '../core/motives';

  let { fighter }: { fighter: Fighter } = $props();
  let m = $derived(motivesOf(fighter));
</script>

{#snippet term(label: string, effect: string)}
  <button type="button" class="term" aria-label="{label}: {effect}">
    {label}<span class="tip" aria-hidden="true">{effect}</span>
  </button>
{/snippet}

{#if m}
  <section>
    <h3>{tr("Психологія та характер")}</h3>
    <p><b>{tr("Рушії:")}</b> {@render term(DRIVES[m[0]].label, DRIVES[m[0]].effect)}, {@render term(DRIVES[m[1]].label, DRIVES[m[1]].effect)}</p>
    <p><b>{tr("Стиль суперництва:")}</b> {@render term(BEHAVIORS[m[2]].label, BEHAVIORS[m[2]].effect)}</p>
  </section>
{/if}

<style>
  section { border-top: 1px solid #2c2c38; margin-top: 20px; padding-top: 6px; text-align: left; }
  h3 { margin: 12px 0; }
  p { margin: 4px 0; }
  .term { position: relative; background: none; border: none; padding: 0; color: inherit; font: inherit; cursor: help;
    text-decoration: underline dotted; text-underline-offset: 4px; }
  .tip { display: none; position: absolute; bottom: calc(100% + 8px); left: 0; z-index: 20; width: max-content; max-width: 260px;
    padding: 10px 12px; background: #0d0d12; border: 1px solid #e8335d; border-radius: 6px; font-size: 13px; line-height: 1.4;
    text-align: left; box-shadow: 0 6px 18px #000a; }
  .term:hover .tip, .term:focus .tip { display: block; }
</style>
