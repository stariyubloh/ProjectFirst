<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import type { GameState, Fighter } from '../core/types';
  import { demandOf, defaultRelease, YEARS, type Terms } from '../core/contracts';
  import { seasonSalary, SEASON_TOURS } from '../core/transfers';
  import { ovrOf } from '../core/rating';
  import { styleLabels } from '../data/styles';

  let { game, fighter, cost, onsubmit, oncancel }: {
    game: GameState; fighter: Fighter; cost: number;
    onsubmit: (t: Terms) => string | null; oncancel: () => void;
  } = $props();

  // svelte-ignore state_referenced_locally
  const start = demandOf(game, fighter, 2, 0).salary;   // ставка за тур
  let salary = $state(seasonSalary(start));               // у полі: за сезон
  let years = $state(2);
  // svelte-ignore state_referenced_locally
  let release = $state(defaultRelease(start));
  let answer = $state('');
  let d = $derived(demandOf(game, fighter, years, release));
  const labels = { strength: tr("Сила"), speed: tr("Швидкість"), technique: tr("Техніка"), stamina: tr("Витривалість"), toughness: tr("Міцність") };
</script>

<div class="overlay">
  <div class="modal" role="dialog" aria-modal="true" aria-label={tr("Пропозиція контракту")}>
    <h3>{fighter.name} · {styleLabels[fighter.mainStyle]} · OVR {ovrOf(fighter)}</h3>
    <div class="stats">
      {#each Object.entries(fighter.stats) as [k, v]}<span>{labels[k as keyof typeof labels]}: <b>{v}</b></span>{/each}
    </div>
    <div class="box">
      {#each d.reasons as r}<p class={r.good ? 'good' : 'bad'}>{r.good ? '▲' : '▼'} {r.text}</p>{/each}
      <p>{tr("Ринкова зарплата $")}{seasonSalary(d.worth)} {tr("за сезон.")}</p>
    </div>
    <p class="box"><b>{tr("Агент:")}</b> {tr("«Ми хочемо")} <b>${seasonSalary(d.salary)}</b> {tr("за сезон на")} {years} {tr("р. з відступними $")}{release}».</p>
    <div class="fields">
      <label>{tr("Зарплата за сезон")}<input type="number" min="0" step="300" bind:value={salary} /></label>
      <label>{tr("Років")}<select bind:value={years}>{#each YEARS as y}<option value={y}>{y}</option>{/each}</select></label>
      <label>{tr("Відступні")}<input type="number" min="0" step="100" bind:value={release} /></label>
    </div>
    {#if cost}<p>{tr("Разова виплата при підписанні:")} <b>${cost}</b></p>{/if}
    {#if answer}<p class="bad">{answer}</p>{/if}
    <div class="buttons">
      <button onclick={oncancel}>{tr("Скасувати")}</button>
      <button class="go" onclick={() => (answer = onsubmit({ salary: salary / SEASON_TOURS, years, release }) ?? '')}>{tr("Запропонувати")}</button>
    </div>
  </div>
</div>

<style>
  .overlay { position: fixed; inset: 0; background: #000b; display: grid; place-items: center; z-index: 50; padding: 16px; }
  .modal { background: #14141b; border-top: 4px solid #e8335d; border-radius: 10px; padding: 20px; width: min(580px, 100%); max-height: 90svh; overflow-y: auto; box-sizing: border-box; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; font-size: 14px; }
  .box { background: #1a1a22; border-radius: 8px; padding: 10px 14px; margin: 12px 0; }
  .box p { margin: 4px 0; }
  .good { color: #3fb950; }
  .bad { color: #e5534b; }
  .fields { display: grid; grid-template-columns: 1fr 80px 1fr; gap: 10px; }
  label { font-size: 12px; text-transform: uppercase; }
  input, select { display: block; width: 100%; box-sizing: border-box; padding: 8px; background: #1a1a22; color: inherit; border: 1px solid #363644; border-radius: 6px; font: inherit; }
  .buttons { display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px; }
  button { padding: 8px 18px; border-radius: 6px; border: 1px solid #e8335d; background: none; color: inherit; font: inherit; cursor: pointer; }
  .go { background: #e8335d; color: #fff; }
</style>
