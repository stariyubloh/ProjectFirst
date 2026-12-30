<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { Club, Fighter, Relation, RelationKind } from '../core/types';
  import { intensity, pairKey } from '../core/relations';
  import { KIND_INFO, KIND_ORDER } from '../data/relationKinds';
  import Portrait from './Portrait.svelte';

  let { fighters, clubs, relations, myClubId }: {
    fighters: Record<string, Fighter>;
    clubs: Record<string, Club>;
    relations: Record<string, Relation>;
    myClubId: string;
  } = $props();

  type Row = { key: string; a: Fighter; b: Fighter; r: Relation; kind: RelationKind };

  let scope = $state<'mine' | 'all'>('mine');
  let filter = $state<RelationKind | 'all'>('all');

  let myIds = $derived(clubs[myClubId].fighterIds);
  let squad = $derived(myIds.map((id) => fighters[id]).filter(Boolean));

  let clubOf = $derived(
    Object.fromEntries(
      Object.values(clubs).flatMap((c) => c.fighterIds.map((id) => [id, c.name])),
    ) as Record<string, string>,
  );

  let all = $derived.by(() => {
    const out: Row[] = [];
    for (const [key, r] of Object.entries(relations)) {
      if (!r.kind || r.kind === 'acquaintances') continue;
      const [ia, ib] = key.split('|');
      const a = fighters[ia];
      const b = fighters[ib];
      if (a && b) out.push({ key, a, b, r, kind: r.kind });
    }
    return out;
  });

  let scoped = $derived(
    all.filter((x) => scope === 'all' || myIds.includes(x.a.id) || myIds.includes(x.b.id)),
  );
  let rows = $derived(
    scoped
      .filter((x) => filter === 'all' || x.kind === filter)
      .sort((p, q) => intensity(q.r) - intensity(p.r)),
  );
  let kinds = $derived(KIND_ORDER.filter((k) => k !== 'acquaintances'));

  const countOf = (k: RelationKind) => scoped.filter((x) => x.kind === k).length;
  const kindIn = (a: string, b: string) => relations[pairKey(a, b)]?.kind ?? null;
</script>

<h2>{tx('Відносини')}</h2>
<p class="sub">{tr("Бої, спільні тренування й характери змінюють стосунки між бійчинями.")}</p>

<section class="box">
  <h3>{tr("Карта роздягальні")}</h3>
  <div class="wrap">
    <table class="matrix">
      <thead>
        <tr>
          <th></th>
          {#each squad as f}<th title={f.name}>{f.name.slice(0, 2)}</th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each squad as a}
          <tr>
            <th class="l">{a.name}</th>
            {#each squad as b}
              {#if a.id === b.id}
                <td class="self">—</td>
              {:else}
                {@const k = kindIn(a.id, b.id)}
                <td title={k ? tx('{0} і {1}: {2}', a.name, b.name, KIND_INFO[k].label) : ''}>
                  {#if k && k !== 'acquaintances'}
                    <span style="color: {KIND_INFO[k].color}">{KIND_INFO[k].icon}</span>
                  {:else}<span class="dot">·</span>{/if}
                </td>
              {/if}
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>

<div class="toolbar">
  <div class="seg">
    <button class:on={scope === 'mine'} onclick={() => (scope = 'mine')}>{tr("Мій клуб")}</button>
    <button class:on={scope === 'all'} onclick={() => (scope = 'all')}>{tr("Уся ліга")}</button>
  </div>
  <div class="chips">
    <button class:on={filter === 'all'} onclick={() => (filter = 'all')}>{tr("Усі (")}{scoped.length})</button>
    {#each kinds as k}
      <button class:on={filter === k} onclick={() => (filter = k)}
        style="--c: {KIND_INFO[k].color}">{KIND_INFO[k].icon} {KIND_INFO[k].label} ({countOf(k)})</button>
    {/each}
  </div>
</div>

{#if rows.length === 0}
  <p class="empty">{tr("Тут поки порожньо. Стосунки з'являться після кількох боїв і тижнів у клубі.")}</p>
{/if}

<div class="grid">
  {#each rows as row (row.key)}
    {@const info = KIND_INFO[row.kind]}
    <article class="card" style="border-top-color: {info.color}">
      <div class="people">
        <div class="who">
          <Portrait portrait={row.a.portrait} name={row.a.name} width={48} height={56} />
          <b>{row.a.name}</b><small>{tr(clubOf[row.a.id] ?? "Вільна агентка")}</small>
        </div>
        <span class="badge" style="color: {info.color}; border-color: {info.color}">
          {info.icon} {info.label}
        </span>
        <div class="who">
          <Portrait portrait={row.b.portrait} name={row.b.name} width={48} height={56} />
          <b>{row.b.name}</b><small>{tr(clubOf[row.b.id] ?? "Вільна агентка")}</small>
        </div>
      </div>

      <div class="meters">
        <div><span>{tr("Дружба")} {row.r.bond > 0 ? '+' : ''}{row.r.bond}</span>
          <div class="bar"><div class="fill friend" style="width: {(row.r.bond + 100) / 2}%"></div></div></div>
        <div><span>{tr("Суперництво")} {row.r.rivalry}</span>
          <div class="bar"><div class="fill rival" style="width: {row.r.rivalry}%"></div></div></div>
        <div><span>{tr("Романтика")} {row.r.romance}</span>
          <div class="bar"><div class="fill love" style="width: {row.r.romance}%"></div></div></div>
      </div>

      {#if row.r.notes.length}<p class="note">{row.r.notes[0]}</p>{/if}
    </article>
  {/each}
</div>

<details class="legend">
  <summary>{tr("Що означають відносини")}</summary>
  {#each KIND_ORDER.filter((k) => k !== 'acquaintances') as k}
    <p>
      <b style="color: {KIND_INFO[k].color}">{KIND_INFO[k].icon} {KIND_INFO[k].label}</b><br />
      {tr("Бій:")} {KIND_INFO[k].fight}<br />{tr("Клуб:")} {KIND_INFO[k].club}
    </p>
  {/each}
</details>

<style>
  h2 { margin: 0; }
  h3 { margin: 0 0 12px; color: #f2c230; font-size: 18px; }
  .sub { opacity: 0.7; margin: 4px 0 16px; }
  .box { background: #14141b; border: 1px solid #2c2c38; border-radius: 10px; padding: 16px 20px; margin-bottom: 16px; text-align: left; }
  .wrap { overflow-x: auto; }
  .matrix { border-collapse: collapse; }
  .matrix th, .matrix td { padding: 6px 10px; text-align: center; font-size: 15px; }
  .matrix th { font-size: 12px; opacity: 0.7; font-weight: normal; }
  .matrix th.l { text-align: left; opacity: 1; }
  .self { opacity: 0.25; }
  .dot { opacity: 0.25; }

  .toolbar { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; margin-bottom: 14px; }
  .seg, .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .toolbar button {
    background: #1a1a22; color: inherit; border: 1px solid #2c2c38; border-radius: 6px;
    padding: 6px 12px; cursor: pointer; font: inherit; font-size: 13px;
  }
  .toolbar button.on { border-color: var(--c, #e8335d); background: #25141b; }

  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 12px; }
  .card { background: #1a1a22; border: 1px solid #2c2c38; border-top: 3px solid; border-radius: 10px; padding: 14px; text-align: left; }
  .people { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .who { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 110px; text-align: center; }
  .who small { opacity: 0.55; font-size: 11px; }
  .badge { border: 1px solid; border-radius: 20px; padding: 4px 12px; font-size: 13px; text-align: center; }
  .meters { display: grid; gap: 8px; margin-top: 12px; }
  .meters span { font-size: 12px; opacity: 0.75; }
  .bar { height: 6px; background: #2c2c38; border-radius: 3px; overflow: hidden; margin-top: 3px; }
  .fill { height: 100%; }
  .fill.friend { background: #3fb950; }
  .fill.rival { background: #d29922; }
  .fill.love { background: #ff5c8a; }
  .note { margin: 12px 0 0; font-size: 13px; opacity: 0.7; font-style: italic; }
  .empty { opacity: 0.65; }
  .legend { margin-top: 20px; }
  .legend p { margin: 10px 0; font-size: 14px; opacity: 0.9; }
</style>