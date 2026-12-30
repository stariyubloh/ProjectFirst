<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { Club, Fighter, HallEntry, SeasonStat } from '../core/types';
  import { seasonTable, MIN_FIGHTS, POINTS } from '../core/hall';
  import { ARCHETYPES } from '../data/archtypes';
  import Portrait from './Portrait.svelte';
  import Stars from './Stars.svelte';
  import Flag from '../ui/Flag.svelte';

  let { fighters, clubs, seasonStats, hall, season, round, rounds, myClubId, onprofile }: {
    fighters: Record<string, Fighter>;
    clubs: Record<string, Club>;
    seasonStats: Record<string, SeasonStat>;
    hall: HallEntry[];
    season: number;
    round: number;      // скільки турів уже зіграно
    rounds: number;     // скільки турів у сезоні
    myClubId: string;
    onprofile: (id: string) => void;
  } = $props();

  let scope = $state<'all' | 'mine'>('all');

  let table = $derived(seasonTable(seasonStats, fighters));
  let myIds = $derived(new Set(clubs[myClubId].fighterIds));
  let rows = $derived(scope === 'mine' ? table.filter((r) => myIds.has(r.id)) : table);
  let rank = $derived(
    Object.fromEntries(table.map((r, i) => [r.id, i + 1])) as Record<string, number>,
  );
  let leaderId = $derived(table.find((r) => r.fights >= MIN_FIGHTS)?.id ?? null);
  let hallIds = $derived(new Set(hall.map((h) => h.fighterId)));
  let clubOf = $derived(
    Object.fromEntries(
      Object.values(clubs).flatMap((c) => c.fighterIds.map((id) => [id, c])),
    ) as Record<string, Club>,
  );
  let cards = $derived([...hall].reverse());

  const archLabel = (key: string) =>
    (ARCHETYPES as Record<string, { label: string }>)[key]?.label ?? '';
  const timesIn = (id: string) => hall.filter((h) => h.fighterId === id).length;
</script>

<h2>{tr("Зал слави")}</h2>
<p class="sub">{tr("Статистика бійчинь за сезон і найкращі дівчата за всі сезони.")}</p>

<section class="box">
  <div class="bhead">
    <div>
      <h3>{tr("Сезон")} {season}{tr(": бійчині, що вийшли на ринг")}</h3>
      <p class="muted">
        {tr("Зіграно турів:")} {round} {tr("з")} {rounds}{tr(". Наприкінці сезону найкраща за балами (мінімум")} {MIN_FIGHTS} {tr("бої) потрапить у Зал слави.")}
      </p>
    </div>
    <div class="seg">
      <button class:on={scope === 'all'} onclick={() => (scope = 'all')}>{tr("Уся ліга")}</button>
      <button class:on={scope === 'mine'} onclick={() => (scope = 'mine')}>{tr("Мій клуб")}</button>
    </div>
  </div>

  {#if rows.length === 0}
    <p class="empty">{tr("У цьому сезоні ще не було жодного бою.")}</p>
  {:else}
    <div class="wrap">
      <table>
        <thead>
          <tr>
            <th>#</th><th class="l">{tr("Бійчиня")}</th>
            <th title={tr("Бої")}>{tr("Бої")}</th><th title={tr("Перемоги")}>{tx('В')}</th><th title={tr("Поразки")}>{tx('П')}</th>
            <th title={tr("Перемоги нокаутом")}>{tr("Нок.")}</th><th title={tr("Виграні : програні раунди")}>{tr("Раунди")}</th>
            <th title={tr("Бали сезону")}>{tr("Бали")}</th>
          </tr>
        </thead>
        <tbody>
          {#each rows as r (r.id)}
            {@const f = fighters[r.id]}
            {@const c = clubOf[r.id]}
            <tr class:mine={myIds.has(r.id)} class:leader={r.id === leaderId} class:low={r.fights < MIN_FIGHTS}
              title={r.fights < MIN_FIGHTS ? tx('Менше {0} боїв: поки не претендує', MIN_FIGHTS) : ''}>
              <td class="pos">{rank[r.id]}</td>
              <td class="l">
                <div class="who">
                  <Portrait portrait={f.portrait} name={f.name} width={34} height={40} />
                  <div>
                    <button class="link" onclick={() => onprofile(r.id)}>{f.name}</button>
                    {#if hallIds.has(r.id)}<span title={tr("Вже в Залі слави")}>🏆</span>{/if}
                    {#if r.id === leaderId}<em>{tr("лідер")}</em>{/if}
                    <small>{c ? tx(c.name) : tr("Вільна агентка")}</small>
                  </div>
                </div>
              </td>
              <td>{r.fights}</td><td>{r.wins}</td><td>{r.losses}</td>
              <td>{r.knockouts}</td><td>{r.roundsWon}:{r.roundsLost}</td>
              <td class="pts">{r.score}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}

  <details class="rules">
    <summary>{tr("Як рахуються бали")}</summary>
    <p>
      {tr("Перемога +")}{POINTS.win} {tr("· нокаут додатково +")}{POINTS.knockout} {tr("· виграний раунд +")}{POINTS.roundWon} {tr("· програний раунд")} {POINTS.roundLost} {tr("· поразка")} {POINTS.loss}{tr(". Нокаут вважається рахунком 5:0.")}
    </p>
  </details>
</section>

<section class="box">
  <h3>{tr("🏆 Зал слави")}</h3>
  {#if cards.length === 0}
    <p class="empty">
      {tr("Поки порожньо. Кращі бійчині кожного сезону потраплятимуть сюди після його завершення.")}
    </p>
  {:else}
    <div class="cards">
      {#each cards as h (h.season)}
        <article class="hcard">
          <div class="ribbon">{tr("Сезон")} {h.season}</div>
          <div class="top">
            <Portrait portrait={h.portrait} name={h.name} width={90} height={110} />
            <div class="info">
              <h4>👑 {h.name}</h4>
              <p class="meta">
                {#if h.clubCode}<Flag code={h.clubCode} size={18} />{/if}
                {tx(h.clubName)} · {tx(h.country)}
              </p>
              <p class="meta">
                <Stars value={h.potential} size={13} hidden={!!clubOf[h.fighterId] && clubOf[h.fighterId].id !== myClubId} />
                {#if archLabel(h.archetype)}<span class="atag">{archLabel(h.archetype)}</span>{/if}
              </p>
              {#if timesIn(h.fighterId) > 1}
                <span class="multi">{tr("Зал слави ×")}{timesIn(h.fighterId)}</span>
              {/if}
            </div>
            <div class="score"><b>{h.score}</b><small>{tr("балів")}</small></div>
          </div>

          <div class="nums">
            <div><b>{h.stat.fights}</b><small>{tr("Бої")}</small></div>
            <div><b>{h.stat.wins}/{h.stat.losses}</b><small>{tx('В/П')}</small></div>
            <div><b>{h.stat.knockouts}</b><small>{tr("Нокаути")}</small></div>
            <div><b>{h.stat.roundsWon}:{h.stat.roundsLost}</b><small>{tr("Раунди")}</small></div>
            <div><b>{h.ovr}</b><small>OVR</small></div>
            <div><b>{h.age}</b><small>{tx('Вік')}</small></div>
          </div>

          <p class="foot">
            {#if h.championClub}{tr("Чемпіон ліги:")} <b>{tx(h.championClub)}</b>.{/if}
            {#if h.runnersUp.length}
              {tr("Також у трійці:")} {h.runnersUp.map((r) => `${r.name} (${r.score})`).join(', ')}.
            {/if}
          </p>
        </article>
      {/each}
    </div>
  {/if}
</section>

<style>
  h2 { margin: 0; }
  h3 { margin: 0 0 6px; color: #f2c230; font-size: 18px; }
  .sub { opacity: 0.7; margin: 4px 0 16px; }
  .muted { opacity: 0.65; margin: 0 0 12px; font-size: 14px; }
  .empty { opacity: 0.65; margin: 8px 0; }
  .box {
    background: #14141b; border: 1px solid #2c2c38; border-radius: 10px;
    padding: 18px 20px; margin-bottom: 16px; text-align: left;
  }
  .bhead { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .seg { display: flex; gap: 6px; align-self: flex-start; }
  .seg button {
    background: #1a1a22; color: inherit; border: 1px solid #2c2c38; border-radius: 6px;
    padding: 6px 12px; cursor: pointer; font: inherit; font-size: 13px;
  }
  .seg button.on { border-color: #e8335d; background: #25141b; }

  .wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th {
    font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.6;
    padding: 10px; border-bottom: 1px solid #2c2c38; text-align: center;
  }
  td { padding: 8px 10px; text-align: center; border-bottom: 1px solid #1e1e28; }
  .l { text-align: left; }
  .pos { opacity: 0.6; width: 40px; }
  .pts { font-weight: bold; font-size: 16px; }
  tr.mine { background: #25141b; }
  tr.leader { background: #1d1b13; }
  tr.mine.leader { background: #2a1a1b; }
  tr.low td { opacity: 0.55; }
  .who { display: flex; align-items: center; gap: 10px; text-align: left; }
  .who small { display: block; opacity: 0.55; font-size: 12px; }
  .who em {
    font-style: normal; font-size: 11px; background: #f2c230; color: #111;
    padding: 1px 7px; border-radius: 4px; margin-left: 6px;
  }
  .link {
    background: none; border: none; padding: 0; cursor: pointer;
    color: #e8335d; font: inherit; text-decoration: underline;
  }
  .rules { margin-top: 12px; font-size: 14px; }
  .rules p { opacity: 0.8; margin: 8px 0 0; }

  .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 14px; margin-top: 10px; }
  .hcard {
    position: relative; background: linear-gradient(180deg, #211d12, #1a1a22 60%);
    border: 1px solid #5a4a1c; border-radius: 10px; padding: 18px 16px 14px;
  }
  .ribbon {
    position: absolute; top: -10px; left: 16px; background: #f2c230; color: #111;
    font-weight: bold; font-size: 12px; padding: 3px 12px; border-radius: 4px;
  }
  .top { display: flex; gap: 14px; align-items: flex-start; }
  .info { flex: 1; }
  .info h4 { margin: 0 0 6px; font-size: 20px; }
  .meta { margin: 4px 0; font-size: 13px; opacity: 0.85; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .atag { font-size: 11px; border: 1px solid #e8335d; border-radius: 4px; padding: 1px 8px; }
  .multi { display: inline-block; margin-top: 4px; font-size: 12px; background: #f2c230; color: #111; padding: 2px 10px; border-radius: 10px; font-weight: bold; }
  .score { text-align: center; }
  .score b { display: block; font-size: 30px; color: #f2c230; }
  .score small { opacity: 0.6; }
  .nums { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; margin-top: 14px; text-align: center; background: #14141b; border-radius: 8px; padding: 8px 4px; }
  .nums b { display: block; }
  .nums small { opacity: 0.55; font-size: 11px; text-transform: uppercase; }
  .foot { margin: 12px 0 0; font-size: 13px; opacity: 0.8; }
</style>