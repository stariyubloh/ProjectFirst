<script lang="ts">
  import { roster } from '../data/roster';
  import Flag from './Flag.svelte';
  import { OBJECTIVES, TIERS } from '../data/board';
  import { loadGame } from '../core/save';

  let { onstart, oncontinue }: { onstart: (code: string) => void; oncontinue: () => void } = $props();
  const hasSave = loadGame() !== null;

  function newGame() {
    if (hasSave && !confirm('Почати нову гру? Поточне збереження буде замінено.')) return;
    step = 'select';
  }
  let step = $state<'title' | 'select'>('title');
</script>

<div class="menu">
  {#if step === 'title'}
    <h1>Fight Manager</h1>
    <p class="sub">Керуй жіночим бойовим клубом</p>
    {#if hasSave}<button class="big" onclick={oncontinue}>Продовжити</button>{/if}
    <button class="big" onclick={newGame}>Нова гра</button>
  {:else}
    <h2>Обери клуб</h2>
    <div class="grid">
      {#each roster as c}
        <button class="card" onclick={() => onstart(c.code)}>
          <Flag code={c.code} size={96} />
          <span>{c.club}</span>
          <small>{TIERS[OBJECTIVES[c.code].tier].label}</small>
          <small>Топ-{OBJECTIVES[c.code].place} · шанс {OBJECTIVES[c.code].chance}%</small>
          <small><i>«{OBJECTIVES[c.code].quote}»</i></small>
        </button>
      {/each}
    </div>
    <button class="back" onclick={() => (step = 'title')}>← Назад</button>
  {/if}
</div>

<style>
  .menu {
    min-height: 90vh; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 20px;
  }
  h1 { font-size: 56px; margin: 0; }
  h2 { margin: 0; }
  .sub { opacity: 0.7; margin: 0 0 20px; }
  .big {
    font-size: 22px; padding: 14px 48px; background: #e8335d; color: #fff;
    border: none; border-radius: 8px; cursor: pointer;
  }
  .big:hover { background: #ff4a75; }
  .grid {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;
    width: min(760px, 92vw);
  }
  .card {
    display: flex; flex-direction: column; align-items: center; gap: 12px;
    padding: 20px 10px; background: #1a1a22; color: inherit;
    border: 2px solid #2c2c38; border-radius: 10px; cursor: pointer; font-size: 16px;
  }
  .card:hover { border-color: #e8335d; transform: translateY(-3px); }
  .back { background: none; border: none; color: #e8335d; cursor: pointer; font-size: 16px; }

  @media (max-width: 640px) {
    .grid { grid-template-columns: repeat(2, 1fr); }
  }
</style>