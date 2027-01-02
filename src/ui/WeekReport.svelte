<script lang="ts" module>
  import type { StatKey } from '../core/types';

  export type ReportRow = {
    name: string;
    gains: { key: StatKey; delta: number; value: number }[];
  };
</script>

<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  let { week, rows, news = [], social = [], highlights = [], onclose }: {
    week: number;
    rows: ReportRow[];
    news?: string[];
    social?: string[];
    highlights?: string[];
    onclose: () => void;
  } = $props();

  const labels: Record<StatKey, string> = {
    strength: tr("сила"), speed: tr("швидкість"), technique: tr("техніка"),
    stamina: tr("витривалість"), toughness: tr("міцність"),
    control: tr("контроль"), aggression: tr("агресивність"), composure: tr("холоднокровність"),
    clinch: tr("клінч"), flexibility: tr("гнучкість"), submission: tr("больові"),
  };

  let total = $derived(rows.reduce((s, r) => s + r.gains.reduce((a, g) => a + g.delta, 0), 0));
</script>

<svelte:window onkeydown={(e) => (e.key === 'Escape' || e.key === 'Enter') && onclose()} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="backdrop" onclick={onclose} role="presentation">
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
  <div class="card" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
    <div class="head">
      <h2>{tx('Тиждень')} {week}{tr(": звіт")}</h2>
      <button class="x" onclick={onclose} aria-label={tr("Закрити")}>×</button>
    </div>

    <div class="body">
      <p class="sub">{tx('Тиждень')} {week} {tr("завершено")}</p>
            {#if highlights.length}
        <h3>{tr("🏆 Підсумки сезону")}</h3>
        <ul>
          {#each highlights as h}<li class="news">{h}</li>{/each}
        </ul>
      {/if}
      <h3>{tr("💪 Результати тренувань")}</h3>
      {#if rows.length === 0}
        <p class="empty">{tr("Цього тижня ніхто не покращився.")}</p>
      {:else}
        <ul>
          {#each rows as r}
            <li>
              <span class="name">{r.name}:</span>
              <span class="gains">
                {#each r.gains as g, i}
                  <span class="gain">+{g.delta} {labels[g.key]}</span>
                  <small>({g.value - g.delta} → {g.value})</small>{#if i < r.gains.length - 1}, {/if}
                {/each}
              </span>
            </li>
          {/each}
        </ul>
        <p class="total">{tr("Усього покращень:")} <b>{total}</b></p>
      {/if}
        {#if news.length}
        <h3 class="market">{tr("📰 Ринок трансферів")}</h3>
        <ul>
          {#each news as n}<li class="news">{n}</li>{/each}
        </ul>
      {/if}
        {#if social.length}
        <h3 class="market">{tr("💞 Відносини")}</h3>
        <ul>
          {#each social as n}<li class="news">{n}</li>{/each}
        </ul>
      {/if}
    </div>

    <div class="foot">
      <button class="close" onclick={onclose}>{tr("ЗАКРИТИ")}</button>
    </div>
  </div>
</div>

<style>
  .backdrop {
    position: fixed; inset: 0; background: rgba(0, 0, 0, 0.75);
    display: flex; align-items: center; justify-content: center; z-index: 100;
  }
  .card {
    background: #1a1a22; border-top: 4px solid #e8335d; border-radius: 10px;
    width: min(540px, 92vw); max-height: 88vh; overflow-y: auto; text-align: left;
  }
  .head {
    display: flex; justify-content: space-between; align-items: center;
    padding: 20px 24px; border-bottom: 1px solid #2c2c38;
  }
  h2 { margin: 0; font-size: 24px; }
  .x {
    background: #14141b; color: inherit; border: 1px solid #363644; border-radius: 6px;
    width: 34px; height: 34px; font-size: 20px; cursor: pointer; line-height: 1;
  }
  .body { padding: 16px 24px 4px; }
  .sub { text-align: center; opacity: 0.7; margin: 0 0 16px; }
  h3 { margin: 0 0 8px; font-size: 17px; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { padding: 10px 0; border-bottom: 1px solid #2c2c38; }
  .name { font-weight: bold; margin-right: 6px; }
  .gain { color: #e8335d; font-weight: bold; }
  small { opacity: 0.55; margin-left: 2px; }
  .empty { opacity: 0.7; padding: 10px 0; }
  .total { margin: 12px 0 0; opacity: 0.8; }
  .foot { text-align: center; padding: 20px 24px 24px; }
  .close {
    background: #e8335d; color: #fff; border: none; border-radius: 6px;
    padding: 12px 38px; font-weight: bold; letter-spacing: 0.1em; cursor: pointer;
  }
  .close:hover { background: #ff4a75; }
  .market { margin-top: 18px; }
  .news { font-size: 14px; opacity: 0.9; }
</style>