<script lang="ts">
  import { t } from '../i18n.svelte';
  import type { Fighter } from '../core/types';
  import { ovrOf } from '../core/rating';
  import { allStyles, styleLabels, type Style } from '../data/styles';
  import { PENALTY_MIN, PENALTY_MAX } from '../core/discipline';

  let { mine, rivals, opponentName, onpick }: {
    mine: Fighter[]; rivals: Fighter[]; opponentName: string; onpick: (style: Style) => void;
  } = $props();

  const looks: Record<Style, [string, string]> = {
    boxing: ['🥊', '#4fc3f7'], wrestling: ['💪', '#ff8a65'], taekwondo: ['🦶', '#ffd54f'],
    jiujitsu: ['🥋', '#b39ddb'], muaitai: ['🔥', '#ef5350'], karate: ['✊', '#81c784'], judo: ['🤼', '#4db6ac'],
  };
  const PENALTY = (PENALTY_MIN + PENALTY_MAX) / 2;

  // OVR у цій дисципліні: чужий стиль іде зі штрафом
  const rating = (f: Fighter, s: Style) => Math.max(1, ovrOf(f) - (f.mainStyle === s ? 0 : PENALTY));
  const bestIn = (list: Fighter[], s: Style) =>
    [...list].filter((f) => !f.injury).sort((a, b) => rating(b, s) - rating(a, s))[0];

  let cards = $derived(allStyles.map((s) => {
    const me = bestIn(mine, s);
    const them = bestIn(rivals, s);
    const healthy = mine.filter((f) => !f.injury);
    const avg = healthy.length ? Math.round(healthy.reduce((sum, f) => sum + rating(f, s), 0) / healthy.length) : 0;
    return { s, me, them, avg, edge: (me ? rating(me, s) : 0) - (them ? rating(them, s) : 0) };
  }));
  let bestEdge = $derived(Math.max(...cards.map((c) => c.edge)));
</script>

<div class="arena">
  <h2>{t('Обери арену')}</h2>
  <p class="sub">{t('Матч удома проти: {0}. Правила задаєш ти.', t(opponentName))}</p>

  <div class="grid">
    {#each cards as c (c.s)}
      <button class="pick" class:best={c.edge === bestEdge} style="--accent: {looks[c.s][1]}" onclick={() => onpick(c.s)}>
        <span class="icon">{looks[c.s][0]}</span>
        <b class="name">{t(styleLabels[c.s])}</b>
        <span class="badge">{c.edge === bestEdge ? t('НАЙБІЛЬША ПЕРЕВАГА') : ''}</span>
        <span class="bar"><span style="width: {Math.min(100, c.avg)}%"></span></span>
        <small>{t('Середній OVR складу: {0}', c.avg)}</small>
        {#if c.me}
          <span>{t('Найкраща:')} <b>{c.me.name}</b> ({rating(c.me, c.s)}){c.me.mainStyle !== c.s ? ' ⚠' : ''}</span>
        {/if}
        <small>{t('Суперниця:')} {c.them ? `${c.them.name} (${rating(c.them, c.s)})${c.them.mainStyle !== c.s ? ' ⚠' : ''}` : t('немає')}</small>
      </button>
    {/each}
  </div>
  <p class="sub">{t('⚠ чужий стиль: OVR уже показано зі штрафом.')}</p>
</div>

<style>
  .arena { text-align: left; margin-top: 16px; }
  h2 { margin: 0; font-size: 26px; }
  .sub { opacity: 0.6; margin: 6px 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin: 20px 0 10px; }
  .pick {
    display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 28px 18px;
    background: #121217; border: 2px solid #1e1e28; border-radius: 14px; color: inherit; font: inherit; cursor: pointer;
  }
  .pick:hover, .pick.best { border-color: var(--accent); }
  .icon { font-size: 40px; line-height: 1; }
  .name { color: var(--accent); font-size: 18px; }
  .badge { color: #c9a227; font-size: 12px; font-weight: 700; min-height: 1.3em; }
  .bar { width: 100%; height: 5px; background: #2c2c38; border-radius: 3px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--accent); }
</style>
