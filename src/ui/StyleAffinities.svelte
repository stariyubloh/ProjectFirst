<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import { affinities, STYLE_STATS, STAT_LABELS } from '../data/stats';
  import { styleLabels, type Style } from '../data/styles';
  import { maxStatsOf } from '../core/rating';
  import type { Fighter } from '../core/types';

  let { fighter }: { fighter: Fighter } = $props();

  const NEAR = 10;   // наскільки стиль може відставати від основного, щоб лишатися прийнятним

  // три найкращі стилі; четвертий показуємо, лише якщо він теж близький до основного
  let rows = $derived.by(() => {
    const all = affinities(fighter.stats, maxStatsOf(fighter), fighter.mainStyle);
    return all.slice(0, all[0].now - all[3].now <= NEAR ? 4 : 3);
  });

  function grade(style: Style, now: number, index: number) {
    if (style === fighter.mainStyle) return { id: 'main', label: tr('Спеціалістка') };
    if (index === 1) return { id: 'second', label: tr('Другорядний') };
    return rows[0].now - now <= NEAR
      ? { id: 'fair', label: tr('Прийнятно') }
      : { id: 'none', label: tr('Немає хисту') };
  }
</script>

<ul>
  {#each rows as a, i (a.style)}
    {@const g = grade(a.style, a.now, i)}
    {@const [main, second] = STYLE_STATS[a.style]}
    <li>
      <span>
        <span class="name" title="{STAT_LABELS[main]} + {STAT_LABELS[second]}">{styleLabels[a.style]}</span>
        <small class="grade {g.id}">{g.label}</small>
      </span>
      <span class="value">
        <b>{a.now}</b>
        {#if a.now >= a.max}<small class="max">MAX</small>{:else}<small>/{a.max}</small>{/if}
      </span>
    </li>
  {/each}
</ul>

<style>
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; justify-content: space-between; align-items: center; gap: 12px;
    padding: 9px 4px; border-bottom: 1px solid #262632; }
  .name { font-weight: 600; border-bottom: 1px dotted #777; cursor: help; }
  small { font-size: 12px; }
  .grade { margin-left: 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
  .main { color: #d4af37; font-weight: 700; }
  .second { color: #7cc35c; font-weight: 700; }
  .fair { color: #8b8b99; }
  .none { color: #66666f; }
  .value { white-space: nowrap; }
  .value b { color: #ff3d6e; margin-right: 4px; }
  .value small { opacity: 0.55; }
  .value .max { color: #d4af37; opacity: 1; font-weight: 700; }
</style>
