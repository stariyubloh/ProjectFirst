<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import Appearance from './Appearance.svelte';
  import Motives from './Motives.svelte';
  import { seasonSalary } from '../core/transfers';
  import type { Fighter, GameState } from '../core/types';
  import type { Hierarchy } from '../core/hierarchy';
  import { authorityOf } from '../core/authority';
  import { styleLabels } from '../data/styles';
  import { DECLINE_AGE } from '../core/ages';
  import { roster as rosterData } from '../data/roster';
  import Portrait from './Portrait.svelte';
  import Flag from './Flag.svelte';
  import Stars from './Stars.svelte';
  import { ceilingFor, maxStat } from '../core/rating';
  import { ARCHETYPES } from '../data/archtypes';
  import { KIND_INFO } from '../data/relationKinds';
  import type { RelationLine } from '../core/relations';

  import { fansOf } from '../core/press';
  import HerStory from './HerStory.svelte';
  import TalkWindow from './TalkWindow.svelte';
  import { stressOf, masteryOf } from '../core/staff';

  let { game, season, onrenew, fighters, fightingId, mains, lineup, wants, onmain, onpick, onlist, onunlist, listed, marketPrice, maxPrice, minSquad, hierarchy, onalpha, onresetalpha, relationsFor }: {
    game: GameState;
    fighters: Fighter[];
    fightingId: string;
    season: number;
    onrenew: (id: string) => void;
    mains: string[];
    lineup: string[];
    wants: (id: string) => string | null;
    onmain: (id: string) => void;
    onpick: (id: string) => void;
    onlist: (id: string, price: number) => void;
    onunlist: (id: string) => void;
    listed: Record<string, number>;
    marketPrice: (id: string) => number;
    maxPrice: (id: string) => number;
    minSquad: number;
    hierarchy: Hierarchy;
    onalpha: (id: string) => void;
    onresetalpha: () => void;
    relationsFor: (id: string) => RelationLine[];
  } = $props();

  let selectedId = $state<string | null>(null);
  let selected = $derived(fighters.find((f) => f.id === selectedId) ?? fighters[0]);

  let storyOpen = $state(false);
  let talkId = $state<string | null>(null);
  let sellId = $state<string | null>(null);
  let price = $state<number | null>(null);
  let valid = $derived(
    sellId !== null && price !== null && Number.isInteger(price) && price > 0 && price <= maxPrice(sellId),
  );
  function openSell(id: string) {
    price = marketPrice(id);
    sellId = id;
  }
  function confirmSell() {
    if (!sellId || !valid) return;
    onlist(sellId, price!);
    sellId = null;
  }

  const statLabels: Record<string, string> = {
    strength: tr("Сила"), speed: tr("Швидкість"), technique: tr("Техніка"),
    stamina: tr("Витривалість"), toughness: tr("Міцність"),
  };

  const ovr = (f: Fighter) =>
    Math.round(Object.values(f.stats).reduce((a, b) => a + b, 0) / 5);
  const clamp = (n: number) => Math.max(1, Math.min(99, n));

  // сумісність з основним стилем: зараз і на стелі потенціалу
  const affinity = (f: Fighter) => clamp(ovr(f) + 8);
  const affinityMax = (f: Fighter) => clamp(Math.max(ovr(f), ceilingFor(f)) + 8);

  const countryCode = (f: Fighter) =>
    rosterData.find((c) => c.country === f.country)?.code ?? '';
</script>

{#snippet bar(value: number, kind: string = '')}
  <div class="bar"><div class="fill {kind}" style="width: {value}%"></div></div>
{/snippet}

{#snippet limit(value: number, max: number, accent: boolean = false)}
  <span class="limit">
    <b class={{ accent }}>{value}</b>
    {#if value >= max}<small class="max">MAX</small>{:else}<small>/ {max}</small>{/if}
  </span>
{/snippet}

<h2>{tx('Склад')}</h2>
<p class="sub">{tr("Керуй бійчинями, стеж за втомою й дивись характеристики.")}</p>

<section class="hier">
  <div class="hhead">
    <b>{tr("ІЄРАРХІЯ РОЗДЯГАЛЬНІ")}</b>
    <span>{tr("— рейтинг авторитету, визначає, хто кине виклик альфі")}</span>
    {#if hierarchy.appointed}<button class="reset" onclick={onresetalpha}>{tr("Віддати титул найсильнішій")}</button>{/if}
  </div>
  <div class="chips">
    {#each hierarchy.rows as row, i (row.id)}
      {@const isAlpha = row.id === hierarchy.alphaId}
      {@const isChallenger = row.id === hierarchy.challengerId}
      <button class={['chip', { alpha: isAlpha, challenger: isChallenger }]} onclick={() => (selectedId = row.id)}>
        <small>{isAlpha ? tr("АЛЬФА") : isChallenger ? tr("ПРЕТЕНДЕНТКА") : `#${i + 1}`}</small>
        <b>{isAlpha ? '👑 ' : isChallenger ? '⚔️ ' : ''}{row.name}</b>
        <small>{tr("авт.")} {row.authority}</small>
      </button>
    {/each}
  </div>
</section>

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
            {#if f.farewell}<span class="atag last">{tr("🏁 Останній сезон")}</span>{/if}
            <span class="atag">{mains.includes(f.id) ? tr("★ Основна") : lineup.includes(f.id) ? tr("⇄ Заміна") : wants(f.id) ? tr("⚔ Хоче в основу") : tr("Запасна")}</span>
            {#if f.injury}<span class="badge">🩹 {f.injury.weeks} {tr("тиж.")}</span>{:else if f.id === fightingId}<span class="badge">{tr("У бою")}</span>{/if}
          </div>
          <span class="age">{tr("Вік:")} {f.age}</span>
        </div>
        <div class="mini">
          <div><small>OVR</small><b>{ovr(f)}</b></div>

          <div><small>{tr("Перемоги")}</small><b>{f.wins}</b></div>
          <div><small>{tr("Стиль")}</small><b>{styleLabels[f.mainStyle]}</b></div>
          <div><small>{tx('Мораль')}</small><b>{f.morale}%</b></div>
        </div>
        <small>{tx('Втома')}</small>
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
          {tx(selected.country)}
        </span>
        <p>{tx('Вік')} {selected.age} · OVR <b class="accent">{ovr(selected)}</b>
          {tr("· Авторитет")} <b class="accent">{authorityOf(selected)}</b></p>
        <Appearance fighter={selected} />
        {#if selected.farewell}
          <p class="career last">{tr("🏁 Прощальний сезон: після нього вона завершить кар'єру.")}</p>
        {:else if selected.age >= DECLINE_AGE}
          <p class="career">{tr("📉 Спад форми: щосезону слабшає, тренується лише техніка.")}</p>
        {/if}
        <p>{tr("Потенціал:")} <Stars value={selected.potential} size={18} />
          {tr("· стеля OVR")} <b class="accent">{ceilingFor(selected)}</b></p>
        <p class="styles">
          <span class="tag main">{styleLabels[selected.mainStyle]}</span>
        </p>
        <p><span class="atag big" title={ARCHETYPES[selected.archetype].tagline}>
          {ARCHETYPES[selected.archetype].label}</span>
          <small class="tagline">{ARCHETYPES[selected.archetype].tagline}</small></p>
        {#if wants(selected.id)}
          <p class="career">{tr("⚔ Хоче в основу:")} {wants(selected.id)}.</p>
        {/if}
        <button class="pick" onclick={() => onpick(selected.id)}
          disabled={selected.id === fightingId || !!selected.injury || !lineup.includes(selected.id)}>
          {selected.id === fightingId ? tr("Вже обрана для бою") : tr("Обрати для бою")}
        </button>
        <button class="pick" onclick={() => onmain(selected.id)} disabled={mains.includes(selected.id)}>
          {mains.includes(selected.id) ? tr("★ Основна у стилі") : tr("Зробити основною")}
        </button>
        <button class="pick" onclick={() => onalpha(selected.id)} disabled={selected.id === hierarchy.alphaId}>
          {selected.id === hierarchy.alphaId ? tr("👑 Альфа роздягальні") : tr("Зробити альфою")}
        </button>
        <button class="pick" onclick={() => (talkId = selected.id)}>{tr("💬 Поговорити")}</button>
        {#if talkId === selected.id}<TalkWindow {game} fighter={selected} onclose={() => (talkId = null)} />{/if}
        <button class="pick" onclick={() => (storyOpen = true)}>{tr("📖 Її історія")}</button>
        {#if storyOpen}<HerStory fighter={selected} onclose={() => (storyOpen = false)} />{/if}
        <div class="release">
          {#if listed[selected.id] !== undefined}
            <span>{tr("На трансфері за")} <b>${listed[selected.id]}</b></span>
            <button class="cancel" onclick={() => onunlist(selected.id)}>{tr("Зняти з трансферу")}</button>
          {:else}
            <button class="outline" disabled={fighters.length <= minSquad}
              title={fighters.length <= minSquad ? tx('Мінімум {0} бійчини у складі', minSquad) : ''}
              onclick={() => openSell(selected.id)}>{tr("Виставити на трансфер")}</button>
          {/if}
        </div>
      </div>
    </div>

    <div class="cols">
      <div>
        <h3>{tr("Контракт")}</h3>
        <div class="box">
          <p><b>{tr("Зарплата:")}</b> ${seasonSalary(selected.salary)} {tr("/ сезон")}</p>
          {#if selected.contract}
            <p><b>{tr("Контракт:")}</b> {tr("ще")} {selected.contract.until - season + 1} {tr("р. · відступні $")}{selected.contract.release}</p>
          {/if}
          <button class="pick" onclick={() => onrenew(selected.id)}>{tr("Продовжити контракт")}</button>
          <p><b>{tr("Рекорд:")}</b> {selected.wins} {tr("перемог /")} {selected.losses} {tr("поразок")}</p>
          {#each selected.cups ?? [] as c}<p>🏆 {tx(c.kind === 'solo' ? 'Кубок чемпіонки світу' : 'Кубок командного чемпіонату 3×3')} · {tx('Сезон')} {c.season}</p>{/each}
          {#each selected.pitWins ?? [] as w}<p>🩸 {tx('Підпільний турнір «{0}»', tx(w.size === 8 ? 'Випробування' : 'М’ясорубка'))} · {tx('Сезон')} {w.season}</p>{/each}
          {#each selected.titles ?? [] as t}<p>🏆 {t}</p>{/each}
        </div>
      </div>

      <div>
        <h3>{tr("Стан")}</h3>
        {#if selected.injury}<p class="flaw">🩹 {selected.injury.name}{tr(": ще")} {selected.injury.weeks} {tr("тиж.")}</p>{/if}
        <div class="stat"><span>{tx('Мораль')}</span><b>{selected.morale}%</b></div>
        {@render bar(selected.morale, 'good')}
        <div class="stat"><span>{tx('Втома')}</span><b>{selected.fatigue}%</b></div>
        {@render bar(selected.fatigue, 'warn')}
        <div class="stat"><span>{tr("Стрес")}</span><b>{stressOf(selected)}%</b></div>
        {@render bar(stressOf(selected))}
        <div class="stat"><span>{tr("Володіння стилем")}</span><b>{masteryOf(selected)}%</b></div>
        {@render bar(masteryOf(selected), 'good')}
        <div class="stat"><span>{tr("Фанати")}</span><b>{fansOf(selected)}</b></div>
        {@render bar(fansOf(selected), 'good')}
      </div>
    </div>

    <div class="cols">
      <div>
        <h3>{tr("Плюси архетипу")}</h3>
        {#each ARCHETYPES[selected.archetype].perks as p}<p class="perk">+ {p}</p>{/each}
      </div>
      <div>
        <h3>{tr("Мінуси архетипу")}</h3>
        {#each ARCHETYPES[selected.archetype].flaws as p}<p class="flaw">− {p}</p>{/each}
      </div>
    </div>
    <div class="cols">
      <div>
          <div class="stat"><span>{tr("Зараз")} {ovr(selected)}</span><b>{tr("стеля")} {ceilingFor(selected)}</b></div>
        {@render bar((ovr(selected) / ceilingFor(selected)) * 100, 'good')}
        <h3>{tr("Основні характеристики")}</h3>
        <p class="muted">{tr("Зараз / максимум. Максимуми особисті для кожної дівчини.")}</p>
        {#each Object.entries(selected.stats) as [key, value]}
          {@const max = maxStat(selected, key as keyof Fighter['stats'])}
          <div class="stat"><span>{statLabels[key]}</span>{@render limit(value, max)}</div>
          <div class="bar ghost">
            <div class="room" style="width: {max}%"></div>
            <div class="fill" style="width: {value}%"></div>
          </div>
        {/each}
      </div>

      <div>
        <h3>{tr("Схильність до стилю")}</h3>
        <p class="muted">{tr("Зараз / максимум")}</p>
        <div class="aff">
          <span>{styleLabels[selected.mainStyle]}</span>
          {@render limit(affinity(selected), affinityMax(selected), true)}
        </div>
      </div>
    </div>

    <Motives fighter={selected} />

    <div>
    <h3>{tx('Відносини')}</h3>
    {#each relationsFor(selected.id) as rl (rl.otherId)}
      <div class="relrow">
        <span>{rl.name}</span>
        <span class="reltag" style="color: {KIND_INFO[rl.kind].color}; border-color: {KIND_INFO[rl.kind].color}">
          {KIND_INFO[rl.kind].icon} {KIND_INFO[rl.kind].label}
        </span>
      </div>
    {:else}
      <p class="muted">{tr("Особливих стосунків поки немає.")}</p>
    {/each}
    </div>
  </div>
</div>
{/if}

{#if sellId}
  <div class="overlay">
    <div class="modal" role="dialog" aria-modal="true" aria-label={tr("Виставити на трансфер")}>
      <h3>{tr("Виставити на трансфер")}</h3>
      <p>{fighters.find((f) => f.id === sellId)?.name}</p>
      <p class="muted">{tr("Ринкова ціна $")}{marketPrice(sellId)}{tr(", максимум $")}{maxPrice(sellId)}</p>
      <input type="number" min="1" max={maxPrice(sellId)} step="100" bind:value={price} aria-label={tr("Ціна")} />
      <div class="release">
        <button class="danger" disabled={!valid} onclick={confirmSell}>{tr("Виставити")}</button>
        <button class="cancel" onclick={() => (sellId = null)}>{tr("Скасувати")}</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .hier { background: #14141b; border: 1px solid #2c2c38; border-radius: 10px; padding: 14px 18px; margin-bottom: 20px; }
  .hhead { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; }
  .hhead span { opacity: 0.6; font-size: 13px; }
  .reset { margin-left: auto; background: none; color: #e8335d; border: none; cursor: pointer; font: inherit; font-size: 13px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  .chip { display: flex; gap: 12px; align-items: center; min-width: 190px; justify-content: space-between;
    background: #1a1a22; color: inherit; font: inherit; border: 1px solid #2c2c38; border-radius: 6px; padding: 8px 12px; cursor: pointer; }
  .chip small { opacity: 0.6; font-size: 11px; }
  .chip.alpha { border-color: #d29922; background: #2a2310; }
  .chip.alpha small:first-child { color: #f2c230; opacity: 1; font-weight: bold; }
  .chip.challenger { border-color: #e5534b; background: #241416; }
  .chip.challenger small:first-child { color: #e5534b; opacity: 1; font-weight: bold; }
  .overlay { position: fixed; inset: 0; background: #000a; display: grid; place-items: center; z-index: 20; }
  .modal { background: #1a1a22; border: 1px solid #e8335d; border-radius: 10px; padding: 20px; width: min(320px, 90vw); }
  .modal input { width: 100%; box-sizing: border-box; font: inherit; padding: 8px; background: #14141b; color: inherit; border: 1px solid #363644; border-radius: 6px; }
  .danger:disabled { opacity: 0.4; cursor: default; }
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
  .career { font-size: 13px; color: #d29922; }
  .last { color: #f0883e; border-color: #f0883e; }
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
  .info h1 { margin: 0 0 6px; font-size: 32px; line-height: 1.2; }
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
  .limit small { margin-left: 4px; opacity: 0.55; }
  .limit .max { color: #f2c230; opacity: 1; font-weight: bold; }
  .ghost { position: relative; }
  .ghost .room { position: absolute; inset: 0 auto 0 0; background: #55556a; }
  .ghost .fill { position: relative; }
</style>