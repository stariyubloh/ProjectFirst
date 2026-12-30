<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import Appearance from './Appearance.svelte';
  import Motives from './Motives.svelte';
  import { seasonSalary } from '../core/transfers';
  import { fansOf } from '../core/press';
  import { stressOf, masteryOf } from '../core/staff';
  import type { Fighter } from '../core/types';
  import { styleLabels } from '../data/styles';
  import Stars from './Stars.svelte';
  import { ceilingFor } from '../core/rating';
  import { ARCHETYPES } from '../data/archtypes';

  let { fighter, hidden = false, onclose }: { fighter: Fighter; hidden?: boolean; onclose: () => void } = $props();

  const labels: Record<string, string> = {
    strength: tr("Сила"), speed: tr("Швидкість"), technique: tr("Техніка"),
    stamina: tr("Витривалість"), toughness: tr("Міцність"),
  };

  let ovr = $derived(
    Math.round(Object.values(fighter.stats).reduce((a, b) => a + b, 0) / 5)
  );

  // колір заглушки залежить від id, щоб у кожної дівчини був свій
  let hue = $derived(
    [...fighter.id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 0)
  );

  let imgFailed = $state(false);
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="backdrop" onclick={onclose} role="presentation">
  <div class="card" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
    <div class="top">
      <div class="photo" style="background: hsl({hue}, 45%, 30%)">
        {#if !imgFailed}
          <img
            src={`/portraits/${fighter.portrait}`}
            alt={fighter.name}
            onerror={() => (imgFailed = true)}
          />
        {:else}
          <span>{fighter.name.slice(0, 1)}</span>
        {/if}
      </div>

      <div class="info">
        <h2>{fighter.name}</h2>
        <p>{tr("Вік:")} <b>{fighter.age}</b> · OVR: <b class="accent">{ovr}</b></p>
        <p>{tr("Потенціал:")} <Stars value={fighter.potential} size={16} {hidden} /> {tr("· стеля")} <b>{hidden ? '?' : ceilingFor(fighter)}</b></p>
        <p>{tr("Країна:")} <b>{tx(fighter.country)}</b></p>
        <p>{tr("Стиль:")} <b>{styleLabels[fighter.mainStyle]}</b></p>
        <p>{tr("Архетип:")} <b>{ARCHETYPES[fighter.archetype].label}</b></p>
        <Appearance {fighter} />
        <p>{tr("Рекорд:")} <b>{fighter.wins}/{fighter.losses}</b> {tr("· Зарплата за сезон:")} <b>${seasonSalary(fighter.salary)}</b></p>
      </div>
    </div>

    {#each fighter.cups ?? [] as c}
      <p>🏆 {tr(c.kind === 'solo' ? 'Кубок чемпіонки світу' : 'Кубок командного чемпіонату 3×3')} · {tr('Сезон')} {c.season}</p>
    {/each}
    {#each fighter.pitWins ?? [] as w}
      <p>🩸 {tr('Підпільний турнір «{0}»', tr(w.size === 8 ? 'Випробування' : 'М’ясорубка'))} · {tr('Сезон')} {w.season}</p>
    {/each}
    {#each fighter.titles ?? [] as t}
      <p>🏆 {t}</p>
    {/each}

    <h4>{tr("Характеристики")}</h4>
    {#each Object.entries(fighter.stats) as [key, value]}
      <div class="stat">
        <span class="label">{labels[key]}</span>
        <div class="bar"><div class="fill" style="width: {value}%"></div></div>
        <span class="num">{value}</span>
      </div>
    {/each}

    <Motives {fighter} />

    <h4>{tr("Стан")}</h4>
    {#if fighter.injury}<p>🩹 {fighter.injury.name}{tr(": ще")} {fighter.injury.weeks} {tr("тиж.")}</p>{/if}
    <div class="stat">
      <span class="label">{tr("Фанати")}</span>
      <div class="bar"><div class="fill good" style="width: {fansOf(fighter)}%"></div></div>
      <span class="num">{fansOf(fighter)}</span>
    </div>
    <div class="stat">
      <span class="label">{tr("Стрес")}</span>
      <div class="bar"><div class="fill bad" style="width: {stressOf(fighter)}%"></div></div>
      <span class="num">{stressOf(fighter)}</span>
    </div>
    <div class="stat">
      <span class="label">{tr("Стиль")}</span>
      <div class="bar"><div class="fill good" style="width: {masteryOf(fighter)}%"></div></div>
      <span class="num">{masteryOf(fighter)}</span>
    </div>
    <div class="stat">
      <span class="label">{tx('Мораль')}</span>
      <div class="bar"><div class="fill good" style="width: {fighter.morale}%"></div></div>
      <span class="num">{fighter.morale}</span>
    </div>
    <div class="stat">
      <span class="label">{tx('Втома')}</span>
      <div class="bar"><div class="fill bad" style="width: {fighter.fatigue}%"></div></div>
      <span class="num">{fighter.fatigue}</span>
    </div>

    <div class="actions">
      <button onclick={onclose}>{tr("Закрити")}</button>
    </div>
  </div>
</div>

<style>
  .backdrop {
    position: fixed; inset: 0; background: rgba(0, 0, 0, 0.7);
    display: flex; align-items: center; justify-content: center; z-index: 100;
  }
  .card {
    background: #1a1a22; border-top: 4px solid #e8335d; border-radius: 10px;
    padding: 24px; width: min(560px, 92vw); max-height: 90vh; overflow-y: auto;
    text-align: left;
  }
  .second { opacity: 0.65; }
  .top { display: flex; gap: 20px; margin-bottom: 12px; }
  .photo {
    width: 110px; height: 130px; border-radius: 10px; border: 2px solid #e8335d;
    display: flex; align-items: center; justify-content: center;
    overflow: hidden; flex-shrink: 0; font-size: 48px; color: #fff;
  }
  .photo img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .info h2 { margin: 0 0 8px; }
  .info p { margin: 4px 0; }
  .accent { color: #e8335d; }
  h4 { margin: 16px 0 8px; opacity: 0.7; text-transform: uppercase; font-size: 12px; }
  .stat { display: flex; align-items: center; gap: 10px; margin: 6px 0; }
  .label { width: 110px; }
  .num { width: 30px; text-align: right; }
  .bar { flex: 1; height: 8px; background: #2c2c38; border-radius: 4px; overflow: hidden; }
  .fill { height: 100%; background: #e8335d; }
  .fill.good { background: #3fb950; }
  .fill.bad { background: #d29922; }
  .actions { margin-top: 20px; text-align: right; }
</style>