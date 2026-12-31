<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import { ARCHETYPES } from '../data/archtypes';
  import { answer, moodOf, opening, startTopic, topicsFor, trustLabel, trustOf, type Reply, type Scene } from '../core/talk';
  import type { Fighter, GameState } from '../core/types';
  import Portrait from './Portrait.svelte';

  let { game, fighter, onclose }: { game: GameState; fighter: Fighter; onclose: () => void } = $props();

  let scene = $state.raw<Scene | null>(null);
  let result = $state.raw<ReturnType<typeof answer> | null>(null);
  let mood = $derived(moodOf(fighter));
  let topics = $derived(topicsFor(game, fighter));

  const choose = (reply: Reply) => { result = answer(fighter, reply); };
  const back = () => { scene = null; result = null; };
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="overlay">
  <div class="modal" role="dialog" aria-modal="true" aria-label={tr('Розмова')}>
    <header>
      <div class="who">
        <Portrait portrait={fighter.portrait} name={fighter.name} width={60} height={80} />
        <div>
          <h3>{fighter.name}</h3>
          <small>{ARCHETYPES[fighter.archetype].label} · {ARCHETYPES[fighter.archetype].tagline}</small>
        </div>
      </div>
      <div class="mood"><small>{tr('Зараз вона')}</small><b style="color: {mood.color}">{mood.label}</b></div>
    </header>

    <div class="trust">
      <div><span>{tr('Довіра до тебе')}</span><span>{trustLabel(trustOf(fighter))} · {trustOf(fighter)}</span></div>
      <div class="bar"><div style="width: {trustOf(fighter)}%"></div></div>
    </div>

    <p class="line">{result ? result.text : scene ? scene.line : opening(fighter)}</p>

    {#if result}
      {#if result.changes.length}
        <p class="changes">{result.changes.map((c) => `${c.label} ${c.d > 0 ? '+' : ''}${c.d}`).join(' · ')}</p>
      {/if}
      <button class="choice" onclick={back}>{tr('Далі')}</button>
    {:else if scene}
      {#each scene.replies as r}
        <button class="choice" onclick={() => choose(r)}>{r.label}</button>
      {/each}
    {:else}
      {#each topics as t (t.id)}
        <button class="choice" onclick={() => (scene = startTopic(game, fighter, t.id))}>{t.label}</button>
      {:else}
        <p class="done">{tr('Цього тижня ви вже наговорилися.')}</p>
      {/each}
    {/if}

    <button class="end" onclick={onclose}>{tr('Завершити розмову')}</button>
  </div>
</div>

<style>
  .overlay { position: fixed; inset: 0; background: #000b; display: grid; place-items: center; z-index: 96; padding: 16px; }
  .modal { display: flex; flex-direction: column; gap: 10px; width: min(520px, 100%); max-height: 90svh; overflow-y: auto;
    box-sizing: border-box; padding: 22px; background: #14141b; border-top: 4px solid #e8335d; border-radius: 12px;
    text-align: left; color: #e8e8ee; }
  header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
  .who { display: flex; gap: 12px; align-items: center; }
  h3, p { margin: 0; }
  h3 { color: #fff; }
  small { opacity: 0.6; display: block; }
  .mood { text-align: right; }
  .trust > div:first-child { display: flex; justify-content: space-between; font-size: 13px; opacity: 0.8; margin-bottom: 4px; }
  .bar { height: 6px; background: #2c2c38; border-radius: 3px; overflow: hidden; }
  .bar div { height: 100%; background: #3fb950; }
  .line { padding: 14px; background: #0f0f14; border-left: 3px solid #3fb950; border-radius: 8px; line-height: 1.5; }
  .changes { font-size: 13px; opacity: 0.75; }
  .done { opacity: 0.6; font-style: italic; }
  button { font: inherit; color: inherit; border: none; border-radius: 8px; cursor: pointer; }
  .choice { background: #1f1f28; border-left: 3px solid #e8335d; padding: 11px 14px; text-align: left; font-weight: 600; }
  .choice:hover { background: #2a2a36; }
  .end { align-self: flex-end; background: #2c2c38; padding: 8px 16px; }
</style>
