<script lang="ts">
  import type { Fighter } from '../core/types';
  import { allStyles, styleLabels, type Style } from '../data/styles';
  import { roster as rosterData } from '../data/roster';
  import Portrait from './Portrait.svelte';
  import Flag from './Flag.svelte';
  import Stars from './Stars.svelte';
  import { ceilingOf } from '../core/rating';
  import { ARCHETYPES } from '../data/archtypes';
  import { severance } from '../core/transfers';
  import { KIND_INFO } from '../data/relationKinds';
  import type { RelationLine } from '../core/relations';

  let { fighters, fightingId, onpick, onrelease, minSquad, relationsFor }: {
    fighters: Fighter[];
    fightingId: string;
    onpick: (id: string) => void;
    onrelease: (id: string) => void;
    minSquad: number;
    relationsFor: (id: string) => RelationLine[];
  } = $props();

  let selectedId = $state<string | null>(null);
  let selected = $derived(fighters.find((f) => f.id === selectedId) ?? fighters[0]);

  let confirmId = $state<string | null>(null);
  $effect(() => {
    selected?.id;
    confirmId = null;
  });

  const statLabels: Record<string, string> = {
    strength: 'Сила', speed: 'Швидкість', technique: 'Техніка',
    stamina: 'Витривалість', toughness: 'Міцність',
  };

  const ovr = (f: Fighter) =>
    Math.round(Object.values(f.stats).reduce((a, b) => a + b, 0) / 5);
  const clamp = (n: number) => Math.max(1, Math.min(99, n));

  function affinity(f: Fighter, s: Style): number {
    const o = ovr(f);
    return s === f.mainStyle ? clamp(o + 8) : clamp(o - 18);
  }
  function role(f: Fighter, s: Style): string {
    return s === f.mainStyle ? 'ОСНОВНИЙ' : 'НЕ ПІДХОДИТЬ';
  }

  const countryCode = (f: Fighter) =>
    rosterData.find((c) => c.country === f.country)?.code ?? '';
</script>

{#snippet bar(value: number, kind: string = '')}
  <div class="bar"><div class="fill {kind}" style="width: {value}%"></div></div>
{/snippet}

<h2>Склад</h2>
<p class="sub">Керуй бійчинями, стеж за втомою й дивись характеристики.</p>

{#if selected}
<div class="layout">
  <!-- Ліва колонка: картки -->
  <div class="list">
    {#each fighters as f (f.id)}
      <button class="card" class:active={f.id === selected.id} onclick={() => (selectedId = f.id)}>
        <div class="head">
          <Portrait portrait={f.portrait} name={f.name} width={56} height={64} />
          <div class="title">
            <b>{f.name}</b>
            <Stars value={f.potential} size={13} />
            <span class="atag">{ARCHETYPES[f.archetype].label}</span>
            {#if f.id === fightingId}<span class="badge">У бою</span>{/if}
          </div>
          <span class="age">Вік: {f.age}</span>
        </div>
        <div class="mini">
          <div><small>OVR</small><b>{ovr(f)}</b></div>

          <div><small>Перемоги</small><b>{f.wins}</b></div>
          <div><small>Стиль</small><b>{styleLabels[f.mainStyle]}</b></div>
          <div><small>Мораль</small><b>{f.morale}%</b></div>
        </div>
        <small>Втома</small>
        {@render bar(f.fatigue, 'warn')}
      </button>
    {/each}
  </div>

  <!-- Права колонка: деталі -->
  <div class="detail">
    <div class="top">
      <Portrait portrait={selected.portrait} name={selected.name} width={120} height={140} />
      <div class="info">
        <h1>{selected.name}</h1>
        <span class="country">
          {#if countryCode(selected)}<Flag code={countryCode(selected)} size={22} />{/if}
          {selected.country}
        </span>
        <p>Вік {selected.age} · OVR <b class="accent">{ovr(selected)}</b></p>
        <p>Потенціал: <Stars value={selected.potential} size={18} />
          · стеля OVR <b class="accent">{ceilingOf(selected.potential)}</b></p>
        <p class="styles">
          <span class="tag main">{styleLabels[selected.mainStyle]}</span>
        </p>
        <p><span class="atag big" title={ARCHETYPES[selected.archetype].tagline}>
          {ARCHETYPES[selected.archetype].label}</span>
          <small class="tagline">{ARCHETYPES[selected.archetype].tagline}</small></p>
        <button class="pick" onclick={() => onpick(selected.id)}
          disabled={selected.id === fightingId}>
          {selected.id === fightingId ? 'Вже обрана для бою' : 'Обрати для бою'}
        </button>
          <div class="release">
          {#if confirmId === selected.id}
            <span>Звільнити {selected.name}? Компенсація ${severance(selected.salary)}.</span>
            <button class="danger" onclick={() => { onrelease(selected.id); confirmId = null; }}>Так, звільнити</button>
            <button class="cancel" onclick={() => (confirmId = null)}>Скасувати</button>
          {:else}
            <button class="outline" disabled={fighters.length <= minSquad}
              title={fighters.length <= minSquad ? `Мінімум ${minSquad} бійчини у складі` : ''}
              onclick={() => (confirmId = selected.id)}>Звільнити</button>
          {/if}
        </div>
      </div>
    </div>

    <div class="cols">
      <div>
        <h3>Контракт</h3>
        <div class="box">
          <p><b>Зарплата:</b> ${selected.salary} / тур</p>
          <p><b>Рекорд:</b> {selected.wins} перемог / {selected.losses} поразок</p>
        </div>
      </div>

      <div>
        <h3>Стан</h3>
        <div class="stat"><span>Мораль</span><b>{selected.morale}%</b></div>
        {@render bar(selected.morale, 'good')}
        <div class="stat"><span>Втома</span><b>{selected.fatigue}%</b></div>
        {@render bar(selected.fatigue, 'warn')}
      </div>
    </div>

    <div class="cols">
      <div>
        <h3>Плюси архетипу</h3>
        {#each ARCHETYPES[selected.archetype].perks as p}<p class="perk">+ {p}</p>{/each}
      </div>
      <div>
        <h3>Мінуси архетипу</h3>
        {#each ARCHETYPES[selected.archetype].flaws as p}<p class="flaw">− {p}</p>{/each}
      </div>
    </div>
    <div class="cols">
      <div>
          <div class="stat"><span>Зараз {ovr(selected)}</span><b>стеля {ceilingOf(selected.potential)}</b></div>
        {@render bar((ovr(selected) / ceilingOf(selected.potential)) * 100, 'good')}
        <h3>Основні характеристики</h3>
        {#each Object.entries(selected.stats) as [key, value]}
          <div class="stat"><span>{statLabels[key]}</span><b>{value}</b></div>
          {@render bar(value)}
        {/each}
      </div>

      <div>
        <h3>Схильність до стилів</h3>
        {#each allStyles as s}
          <div class="aff">
            <span>
              {styleLabels[s]}
              <small class:main={s === selected.mainStyle}>{role(selected, s)}</small>
            </span>
            <b class:accent={s === selected.mainStyle}>{affinity(selected, s)}</b>
          </div>
        {/each}
      </div>
          <h3>Відносини</h3>
    {#each relationsFor(selected.id).slice(0, 6) as rl (rl.otherId)}
      <div class="relrow">
        <span>{rl.name}</span>
        <span class="reltag" style="color: {KIND_INFO[rl.kind].color}; border-color: {KIND_INFO[rl.kind].color}">
          {KIND_INFO[rl.kind].icon} {KIND_INFO[rl.kind].label}
        </span>
      </div>
    {:else}
      <p class="muted">Особливих стосунків поки немає.</p>
    {/each}
    </div>
  </div>
</div>
{/if}

<style>
  h2 { margin: 0; }
  .sub { opacity: 0.7; margin: 4px 0 16px; }
  .layout { display: grid; grid-template-columns: 340px 1fr; gap: 20px; text-align: left; }
  .list { display: flex; flex-direction: column; gap: 12px; }

  .card {
    background: #1a1a22; color: inherit; text-align: left; cursor: pointer;
    border: 1px solid #2c2c38; border-top: 3px solid #d29922;
    border-radius: 10px; padding: 12px; font: inherit;
  }
  .card:hover { border-color: #e8335d; }
  .card.active { border-color: #e8335d; background: #22222d; }
  .head { display: flex; gap: 10px; align-items: center; }
  .title { flex: 1; display: flex; flex-direction: column; gap: 4px; }
  .age { opacity: 0.7; font-size: 13px; align-self: flex-start; }
  .badge {
    background: #e8335d; color: #fff; font-size: 11px; padding: 1px 8px;
    border-radius: 4px; align-self: flex-start;
  }
  .mini {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; text-align: center;
    background: #14141b; border-radius: 8px; padding: 8px 4px; margin: 10px 0 8px;
  }
  .mini small { display: block; opacity: 0.6; font-size: 10px; text-transform: uppercase; }
  .mini b { font-size: 14px; }

  .detail {
    background: #1a1a22; border-top: 4px solid #e8335d;
    border-radius: 10px; padding: 24px;
  }
  .top { display: flex; gap: 20px; margin-bottom: 20px; }
  .info h1 { margin: 0 0 6px; }
  .info p { margin: 6px 0; }
  .country { display: inline-flex; align-items: center; gap: 8px; }
  .accent { color: #e8335d; }
  .styles { display: flex; gap: 8px; }
  .tag { padding: 3px 12px; border-radius: 6px; font-size: 13px; }
  .tag.main { background: #e8335d; color: #fff; }
  .tag.second { background: #2c2c38; }
  .pick {
    margin-top: 6px; background: #e8335d; color: #fff; border: none;
    padding: 8px 16px; border-radius: 6px; cursor: pointer;
  }
  .pick:disabled { background: #2c2c38; cursor: default; opacity: 0.7; }

  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; margin-top: 12px; }
  h3 {
    margin: 0 0 10px; padding-bottom: 6px; border-bottom: 1px solid #2c2c38; font-size: 17px;
  }
  .box { background: #14141b; border-radius: 8px; padding: 10px 14px; }
  .box p { margin: 6px 0; }
  .stat { display: flex; justify-content: space-between; margin-top: 10px; }
  .bar { height: 8px; background: #2c2c38; border-radius: 4px; overflow: hidden; margin-top: 4px; }
  .fill { height: 100%; background: #e8335d; }
  .fill.good { background: #3fb950; }
  .fill.warn { background: #d29922; }
  .aff {
    display: flex; justify-content: space-between; align-items: center;
    padding: 8px 0; border-bottom: 1px solid #2c2c38;
  }
  .aff small { margin-left: 6px; font-size: 10px; opacity: 0.6; }
  .aff small.main { color: #e8335d; opacity: 1; }

  @media (max-width: 900px) {
    .layout, .cols { grid-template-columns: 1fr; }
  }

    .atag { font-size: 11px; background: #2c2c38; border: 1px solid #e8335d; color: #fff;
    padding: 1px 8px; border-radius: 4px; align-self: flex-start; }
  .atag.big { font-size: 14px; padding: 3px 12px; }
  .tagline { opacity: 0.6; margin-left: 8px; }
  .perk { color: #3fb950; margin: 6px 0; }
  .flaw { color: #e5534b; margin: 6px 0; }
  .release { margin-top: 10px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 14px; }
  .release button { border-radius: 6px; padding: 7px 14px; cursor: pointer; font: inherit; }
  .outline { background: none; color: #e5534b; border: 1px solid #e5534b; }
  .outline:disabled { opacity: 0.4; cursor: default; }
  .danger { background: #e5534b; color: #fff; border: none; }
  .cancel { background: #2c2c38; color: inherit; border: none; }
  .relrow { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #2c2c38; }
  .reltag { border: 1px solid; border-radius: 20px; padding: 2px 12px; font-size: 13px; }
  .muted { opacity: 0.6; }
</style>