<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { Fighter, GameState } from '../core/types';
  import type { TransferRecord } from '../core/transferLog';
  import { offersOf, historyOf } from '../core/transferLog';
  import { askingPrice, priceFor, clubOf, poachBlockReason, toggleWatch } from '../core/transferMarket';
  import { ovrOf } from '../core/rating';
  import { styleLabels } from '../data/styles';
  import Flag from './Flag.svelte';
  import Portrait from './Portrait.svelte';
  import Stars from './Stars.svelte';
  import FreeAgents from './FreeAgents.svelte';

  let { game, minSquad, onpoach, onaccept, onreject, onunlist, onprofile, onhire }: {
    game: GameState;
    minSquad: number;
    onpoach: (fighterId: string) => void;
    onaccept: (offerId: number) => void;
    onreject: (offerId: number) => void;
    onunlist: (fighterId: string) => void;
    onprofile: (fighterId: string) => void;
    onhire: (fighterId: string) => void;
  } = $props();

  let section = $state<'offers' | 'agents' | 'poach' | 'listed' | 'history'>('offers');

  let me = $derived(game.clubs[game.playerClubId]);
  let offers = $derived(offersOf(game));
  let agents = $derived(game.freeAgents.map((id) => game.fighters[id]));

  // ---------- переманювання ----------
  let clubFilter = $state('all');
  let sortBy = $state<'ovr' | 'age' | 'price'>('ovr');

  type Row = { f: Fighter; clubId: string; price: number; block: string | null };
  let rows = $derived.by<Row[]>(() => {
    const list: Row[] = [];
    for (const c of Object.values(game.clubs)) {
      if (c.id === game.playerClubId) continue;
      if (clubFilter !== 'all' && clubFilter !== c.id) continue;
      for (const id of c.fighterIds) {
        const f = game.fighters[id];
        list.push({ f, clubId: c.id, price: priceFor(game, f), block: poachBlockReason(game, id) });
      }
    }
    const key = (r: Row) =>
      sortBy === 'ovr' ? ovrOf(r.f)
      : sortBy === 'age' ? -r.f.age : r.price;
    return list.sort((a, b) => key(b) - key(a) || a.f.name.localeCompare(b.f.name, 'uk'));
  });

  // ---------- виставлені на трансфер ----------
  let listed = $derived(
    Object.entries(game.transfers?.listed ?? {}).flatMap(([id, price]) => {
      const club = clubOf(game, id);
      return club ? [{ f: game.fighters[id], club, price, mine: club.id === game.playerClubId }] : [];
    }),
  );

  // ---------- історія ----------
  let kindFilter = $state<'all' | 'poach' | 'free'>('all');
  let limit = $state(40);
  let history = $derived(
    historyOf(game).filter((r) =>
      kindFilter === 'all' ? true : kindFilter === 'poach' ? r.kind === 'poach' : r.kind !== 'poach'),
  );

  const clubName = (id: string | null, fallback: string) => (id ? tx(game.clubs[id].name) : fallback);
  const mineRec = (r: TransferRecord) => r.fromClubId === game.playerClubId || r.toClubId === game.playerClubId;
  const kindLabel = { poach: tr("Трансфер"), signing: tr("Підписання"), release: tr("Звільнення") } as const;
</script>

<h2>{tx('Трансфери')}</h2>
<p class="sub">
  {tr("Бюджет:")} <b>${me.money}</b> {tr("· Склад:")} <b>{me.fighterIds.length}</b>{tr(". Переманюй бійчинь з інших клубів, а ШІ-клуби можуть пропонувати гроші за твоїх.")}
</p>

<div class="tabs">
  <button class={{ active: section === 'offers' }} onclick={() => (section = 'offers')}>
    {tr("Пропозиції")} {#if offers.length}<span class="badge">{offers.length}</span>{/if}
  </button>
  <button class={{ active: section === 'agents' }} onclick={() => (section = 'agents')}>
    {tr("Вільні агентки")} {#if agents.length}<span class="badge">{agents.length}</span>{/if}
  </button>
  <button class={{ active: section === 'poach' }} onclick={() => (section = 'poach')}>{tr("Переманити")}</button>
  <button class={{ active: section === 'listed' }} onclick={() => (section = 'listed')}>
    {tr("Виставлені на трансфер")} {#if listed.length}<span class="badge">{listed.length}</span>{/if}
  </button>
  <button class={{ active: section === 'history' }} onclick={() => (section = 'history')}>
    {tr("Історія (2 сезони)")}
  </button>
</div>

{#if section === 'agents'}
  <FreeAgents {agents} squadSize={me.fighterIds.length} money={me.money} {onhire} {onprofile} />
{:else if section === 'listed'}
  {#if listed.length === 0}
    <p class="empty">{tr("Зараз на трансфері нікого немає.")}</p>
  {:else}
    <table>
      <thead>
        <tr><th>{tr("Бійчиня")}</th><th>{tx('Клуб')}</th><th>{tx('Вік')}</th><th>OVR</th><th>{tr("Потенціал")}</th><th>{tr("Ціна")}</th><th></th></tr>
      </thead>
      <tbody>
        {#each listed as r (r.f.id)}
          <tr>
            <td><button class="link" onclick={() => onprofile(r.f.id)}>{r.f.name}</button></td>
            <td>{tx(r.club.name)}</td>
            <td>{r.f.age}{#if r.f.farewell} <span title={tr("Останній сезон перед завершенням кар'єри")}>🏁</span>{/if}</td>
            <td>{ovrOf(r.f)}</td>
            <td><Stars value={r.f.potential} size={14} hidden={!r.mine} /></td>
            <td>${r.price}</td>
            <td>
              {#if r.mine}
                <button onclick={() => onunlist(r.f.id)}>{tr("Зняти з трансферу")}</button>
              {:else}
                {@const block = poachBlockReason(game, r.f.id)}
                <button disabled={!!block} title={block ?? ''} onclick={() => onpoach(r.f.id)}>{tr("Купити")}</button>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
{:else if section === 'offers'}
  {#if offers.length === 0}
    <p class="empty">{tr("Поки що пропозицій немає. Клуби придивляються до сильніших бійчинь, і пропозиції приходитимуть сюди щотижня.")}</p>
  {:else}
    {#each offers as o (o.id)}
      {@const f = game.fighters[o.fighterId]}
      {@const buyer = game.clubs[o.fromClubId]}
      {@const left = Math.max(0, o.expiresWeek - game.week)}
      {@const market = askingPrice(game, f)}
      {@const tooSmall = me.fighterIds.length <= minSquad}
      <div class="card offer">
        <button class="who" onclick={() => onprofile(f.id)}>
          <Portrait portrait={f.portrait} name={f.name} width={56} height={64} />
          <span class="fname">
            <b>{f.name}</b>
            <small>{tx('Вік')} {f.age}{f.farewell ? ' 🏁' : ''} · {styleLabels[f.mainStyle]} · OVR {ovrOf(f)}</small>
            <Stars value={f.potential} size={13} />
          </span>
        </button>
        <div class="deal">
          <span><Flag code={buyer.code} size={18} /> <b>{tx(buyer.name)}</b> {tr("пропонує")}</span>
          <b class="fee">${o.fee}</b>
          <small>{tr("ринкова ціна $")}{market} {tr("· діє ще")} {left} {left === 1 ? tr("тиждень") : tr("тижні")}</small>
        </div>
        <div class="btns">
          <button class="yes" disabled={tooSmall} onclick={() => onaccept(o.id)}
            title={tooSmall ? tx('У складі має лишитись щонайменше {0}', minSquad) : ''}>{tr("Прийняти")}</button>
          <button class="no" onclick={() => onreject(o.id)}>{tr("Відхилити")}</button>
        </div>
      </div>
    {/each}
  {/if}

{:else if section === 'poach'}
  <div class="filters">
    <label>{tx('Клуб')}
      <select bind:value={clubFilter}>
        <option value="all">{tr("Усі клуби")}</option>
        {#each Object.values(game.clubs).filter((c) => c.id !== game.playerClubId) as c}
          <option value={c.id}>{tx(c.name)}</option>
        {/each}
      </select>
    </label>
    <label>{tr("Сортувати")}
      <select bind:value={sortBy}>
        <option value="ovr">{tr("за OVR")}</option>
        <option value="age">{tr("за віком (молодші)")}</option>
        <option value="price">{tr("за ціною")}</option>
      </select>
    </label>
  </div>

  <div class="wrap">
    <table>
      <thead>
        <tr><th class="l">{tr("Бійчиня")}</th><th class="l">{tx('Клуб')}</th><th>{tx('Вік')}</th><th>{tr("Стиль")}</th><th>OVR</th><th>{tr("Потенціал")}</th><th>{tr("Ціна")}</th><th></th></tr>
      </thead>
      <tbody>
        {#each rows as r (r.f.id)}
          {@const c = game.clubs[r.clubId]}
          <tr>
            <td class="l">
              <button class={['star', { on: game.watched?.includes(r.f.id) }]}
                aria-pressed={!!game.watched?.includes(r.f.id)}
                title={game.watched?.includes(r.f.id) ? tr("Не стежити") : tr("Стежити")}
                onclick={() => toggleWatch(game, r.f.id)}>{game.watched?.includes(r.f.id) ? '★' : '☆'}</button>
              <button class="link person" onclick={() => onprofile(r.f.id)}>
                <Portrait portrait={r.f.portrait} name={r.f.name} width={34} height={40} />{r.f.name}
              </button>
            </td>
            <td class="l"><span class="clubcell"><Flag code={c.code} size={18} /> {tx(c.name)}</span></td>
            <td>{r.f.age}{#if r.f.farewell} <span title={tr("Останній сезон перед завершенням кар'єри")}>🏁</span>{/if}</td>
            <td>{styleLabels[r.f.mainStyle]}</td>
            <td><b>{ovrOf(r.f)}</b></td>
            <td><Stars value={r.f.potential} size={13} hidden /></td>
            <td>${r.price}</td>
            <td>
              <button class="buy" disabled={r.block !== null} title={r.block ?? ''}
                onclick={() => onpoach(r.f.id)}>{tr("Переманити")}</button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p class="legend">{tr("Клуб просить більше за свою найкращу (+50%) і другу за силою (+25%) бійчиню. Гроші йдуть клубу-продавцю.")}</p>

{:else}
  <div class="chips">
    <button class={{ active: kindFilter === 'all' }} onclick={() => { kindFilter = 'all'; limit = 40; }}>{tr("Усі")}</button>
    <button class={{ active: kindFilter === 'poach' }} onclick={() => { kindFilter = 'poach'; limit = 40; }}>{tr("Між клубами")}</button>
    <button class={{ active: kindFilter === 'free' }} onclick={() => { kindFilter = 'free'; limit = 40; }}>{tr("Вільні агентки")}</button>
  </div>

  {#if history.length === 0}
    <p class="empty">{tr("Трансферів ще не було.")}</p>
  {:else}
    <div class="list">
      {#each history.slice(0, limit) as r (r.id)}
        <div class={{ rec: true, mine: mineRec(r) }}>
          <span class="when">{tr("С")}{r.season} {tr("· Т")}{r.week}</span>
          <span class={`kind ${r.kind}`}>{kindLabel[r.kind]}</span>
          <button class="link" onclick={() => onprofile(r.fighterId)}>{r.fighterName}</button>
          <span class="route">
            {clubName(r.fromClubId, tr("Вільна агентка"))} → {clubName(r.toClubId, tr("Звільнена"))}
          </span>
          <span class="amount">${r.fee}</span>
        </div>
      {/each}
    </div>
    {#if history.length > limit}
      <button class="more" onclick={() => (limit += 40)}>{tr("Показати ще (")}{history.length - limit})</button>
    {/if}
  {/if}
{/if}

<style>
  .star { background: none; border: none; padding: 0 8px 0 0; font-size: 20px; color: #8b8b99; cursor: pointer; vertical-align: middle; }
  .star.on { color: #f2c230; }
  h2 { margin: 0; color: #fff; }
  .sub { opacity: 0.7; margin: 4px 0 14px; }
  .empty { opacity: 0.65; }
  button { font: inherit; color: inherit; cursor: pointer; }

  .tabs, .chips { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
  .tabs button, .chips button {
    background: #1a1a22; border: 1px solid #2c2c38; border-radius: 6px; padding: 8px 14px;
  }
  .tabs button.active, .chips button.active { border-color: #e8335d; color: #e8335d; }
  .badge {
    background: #e8335d; color: #fff; border-radius: 10px; padding: 0 7px;
    font-size: 12px; font-weight: 700; margin-left: 4px;
  }

  .card {
    background: #14141b; border: 1px solid #2c2c38; border-radius: 10px;
    padding: 14px 16px; margin-bottom: 10px;
  }
  .offer { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; border-left: 4px solid #f2c230; }
  .who { display: flex; align-items: center; gap: 12px; background: none; border: none; text-align: left; padding: 0; min-width: 240px; }
  .fname { display: flex; flex-direction: column; gap: 2px; }
  small { opacity: 0.6; font-size: 12px; }
  .deal { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 200px; }
  .deal span { display: inline-flex; align-items: center; gap: 6px; }
  .fee { font-size: 24px; color: #3fb950; }
  .btns { display: flex; gap: 8px; }
  .yes, .no, .buy {
    border: none; border-radius: 6px; padding: 8px 16px; font-weight: 700; color: #fff;
  }
  .yes { background: #1f9d55; }
  .no { background: #2c2c38; }
  .buy { background: #e8335d; padding: 6px 12px; white-space: nowrap; }
  .yes:disabled, .buy:disabled { background: #2c2c38; opacity: 0.55; cursor: default; }

  .filters { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 12px; }
  .filters label { display: flex; align-items: center; gap: 8px; opacity: 0.85; }
  select {
    font: inherit; background: #1f1f28; color: inherit;
    border: 1px solid #363644; border-radius: 6px; padding: 6px;
  }
  .wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th {
    font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.6;
    padding: 10px 8px; border-bottom: 1px solid #2c2c38; text-align: center; white-space: nowrap;
  }
  td { padding: 8px; text-align: center; border-bottom: 1px solid #1e1e28; }
  .l { text-align: left; }
  .link { background: none; border: none; padding: 0; color: #e8335d; text-decoration: underline; }
  .person { display: inline-flex; align-items: center; gap: 10px; }
  .clubcell { display: inline-flex; align-items: center; gap: 8px; }
  .legend { margin: 12px 0 0; font-size: 12px; opacity: 0.55; }

  .list { display: flex; flex-direction: column; gap: 6px; }
  .rec {
    display: grid; grid-template-columns: 90px 110px minmax(100px, 1fr) minmax(180px, 2fr) 80px;
    align-items: center; gap: 10px; padding: 8px 12px;
    background: #14141b; border: 1px solid #22222c; border-radius: 8px; text-align: left;
  }
  .rec.mine { border-color: #e8335d; background: #1c141a; }
  .when { opacity: 0.6; font-size: 13px; }
  .kind { font-size: 12px; font-weight: 700; text-transform: uppercase; }
  .kind.poach { color: #f2c230; }
  .kind.signing { color: #3fb950; }
  .kind.release { color: #e5534b; }
  .route { opacity: 0.85; }
  .amount { text-align: right; font-weight: 700; }
  .more { margin-top: 12px; background: #1a1a22; border: 1px solid #2c2c38; border-radius: 6px; padding: 8px 14px; }

  @media (max-width: 720px) {
    .rec { grid-template-columns: 1fr 1fr; }
    .amount { text-align: left; }
  }
</style>
