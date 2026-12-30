<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { Club, Fighter, LeagueState } from '../core/types';
  import { ovrOf } from '../core/rating';
  import { styleLabels } from '../data/styles';
  import Flag from './Flag.svelte';
  import Portrait from './Portrait.svelte';
  import { tableOf, allTimeTableOf, prizeFor } from '../core/league';

  let { league, clubs, playerClubId, fighters, onprofile }: {
    league: LeagueState;
    clubs: Record<string, Club>;
    playerClubId: string;
    fighters: Record<string, Fighter>;
    onprofile: (id: string) => void;
  } = $props();


  let view = $state<'season' | 'top'>('season');
  let top = $derived(allTimeTableOf(league));
  const titles = (clubId: string) => league.champions.filter((c) => c.clubId === clubId).length;

  let openClubId = $state<string | null>(null);
  let openClub = $derived(openClubId ? clubs[openClubId] : null);
  let squad = $derived(
    openClub
      ? openClub.fighterIds.map((id) => fighters[id]).sort((a, b) => ovrOf(b) - ovrOf(a))
      : [],
  );
  
  let rows = $derived(tableOf(league));
  let upcoming = $derived(league.schedule[league.round] ?? []);
</script>

<h2>{tr("Таблиця ліги")}</h2>
<div class="tabs">
  <button class:active={view === 'season'} onclick={() => (view = 'season')}>{tr("Поточний сезон")}</button>
  <button class:active={view === 'top'} onclick={() => (view = 'top')}>🏅 {tr("Топ за всі сезони")}</button>
</div>

{#if view === 'season'}
<p class="sub">
  {tr("Сезон")} {league.season} {tr("· тур")} {league.round + 1} {tr("з")} {league.schedule.length}{tr(". Усі клуби грають між собою, перемога дає 3 очки.")}
</p>

<section class="box"> 
  <h3>{tr("Чемпіонат")}</h3>
  <div class="wrap">
    <table>
      <thead>
        <tr>
          <th class="l">{tr("Поз.")}</th>
          <th class="l">{tx('Клуб')}</th>
          <th title={tr("Матчі")}>{tr("М")}</th>
          <th title={tr("Перемоги")}>{tx('В')}</th>
          <th title={tr("Поразки")}>{tx('П')}</th>
          <th title={tr("Виграні раунди")}>{tr("РВ")}</th>
          <th title={tr("Програні раунди")}>{tr("РП")}</th>
          <th title={tr("Різниця раундів")}>{tr("Різн.")}</th>
          <th title={tr("Очки")}>{tr("Очки")}</th>  
        </tr>
      </thead>
      <tbody>
        {#each rows as r, i (r.clubId)}
          <tr class:me={r.clubId === playerClubId} class:leader={i === 0}>
            <td class="l pos">{i + 1}</td>
            <td class="l">
              <span class="club">
                <Flag code={clubs[r.clubId].code} size={22} />
              <button class="clublink" onclick={() => (openClubId = r.clubId)}
              title={tr("Показати склад")}>{tx(clubs[r.clubId].name)}</button>
                {#if r.clubId === playerClubId}<em>{tr("твій клуб")}</em>{/if}
              </span>
            </td>
            <td>{r.played}</td>
            <td>{r.wins}</td>
            <td>{r.losses}</td>
            <td>{r.roundsWon}</td>
            <td>{r.roundsLost}</td>
            <td class:plus={r.diff > 0} class:minus={r.diff < 0}>{r.diff > 0 ? '+' : ''}{r.diff}</td>
            <td class="pts">{r.points}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <p class="legend">
    {tr("М: матчі · В: перемоги · П: поразки · РВ / РП: виграні й програні раунди · Різн.: різниця раундів · Нокаут рахується як 5:0")}
  </p>
</section>

<div class="cols">
  <section class="box">
    <h3>{tr("Пари поточного туру")}</h3>
    {#each upcoming as m}
      <div class="pair" class:me={m.home === playerClubId || m.away === playerClubId}>
        <span><Flag code={clubs[m.home].code} size={20} /> {tx(clubs[m.home].name)}</span>
        <b>VS</b>
        <span>{tx(clubs[m.away].name)} <Flag code={clubs[m.away].code} size={20} /></span>
      </div>
    {/each}
  </section>

  <section class="box">
    <h3>{tr("Чемпіони минулих сезонів")}</h3>
    {#if league.champions.length === 0}
      <p class="empty">{tr("Перший сезон ще триває.")}</p>
    {:else}
      {#each [...league.champions].reverse() as c}
        <div class="champ">
          <span>{tr("Сезон")} {c.season}</span>
          <span>🏆 <Flag code={clubs[c.clubId].code} size={20} /> <b>{tx(clubs[c.clubId].name)}</b></span>
        </div>
      {/each}
    {/if}
  </section>
</div>
{:else}
<section class="box">
  <h3>{tr("Топ за всі сезони")}</h3>
  {#if !league.allTimeSeasons}
    <p class="empty">{tr("Топ з’явиться після завершення сезону.")}</p>
  {:else}
    <p class="sub">{tr("Враховано сезонів: {0}", league.allTimeSeasons)}</p>
    <div class="wrap">
      <table>
        <thead>
          <tr>
            <th class="l">{tr("Поз.")}</th>
            <th class="l">{tx('Клуб')}</th>
            <th title={tr("Перемоги")}>{tx('В')}</th>
            <th title={tr("Поразки")}>{tx('П')}</th>
            <th title={tr("Титули")}>🏆</th>
            <th>{tr("Очки")}</th>
          </tr>
        </thead>
        <tbody>
          {#each top as r, i (r.clubId)}
            <tr class:me={r.clubId === playerClubId} class:leader={i === 0}>
              <td class="l pos">{i + 1}</td>
              <td class="l">
                <span class="club">
                  <Flag code={clubs[r.clubId].code} size={22} />
                  <button class="clublink" onclick={() => (openClubId = r.clubId)}
                    title={tr("Показати склад")}>{tx(clubs[r.clubId].name)}</button>
                  {#if r.clubId === playerClubId}<em>{tr("твій клуб")}</em>{/if}
                </span>
              </td>
              <td>{r.wins}</td>
              <td>{r.losses}</td>
              <td>{titles(r.clubId)}</td>
              <td class="pts">{r.points}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>
{/if}

{#if openClub}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="backdrop" onclick={() => (openClubId = null)} role="presentation">
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
    <div class="modal" onclick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
      <div class="mhead">
        <Flag code={openClub.code} size={36} />
        <div>
          <h3>{openClub.name}</h3>
          <p>{tr("Бійчинь:")} {squad.length}{openClubId === playerClubId ? tr(" · твій клуб") : ''}</p>
        </div>
        <button class="x" onclick={() => (openClubId = null)} aria-label={tr("Закрити")}>×</button>
      </div>

      <div class="squad">
        {#each squad as f (f.id)}
          <button class="fighter" onclick={() => onprofile(f.id)}>
            <Portrait portrait={f.portrait} name={f.name} width={48} height={56} />
            <span class="fname"><b>{f.name}</b><small>{tx('Вік')} {f.age} · {styleLabels[f.mainStyle]}</small></span>
            <span class="fnum"><small>OVR</small><b>{ovrOf(f)}</b></span>
            <span class="fnum"><small>{tx('В/П')}</small><b>{f.wins}/{f.losses}</b></span>
          </button>
        {/each}
      </div>
    </div>
  </div>
{/if}
<style>
  h2 { margin: 0; }
  .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin: 12px 0; }
  .tabs button {
    background: #14141b; border: 1px solid #2c2c38; border-radius: 8px;
    color: inherit; font: inherit; padding: 8px 14px; cursor: pointer;
  }
  .tabs button.active { border-color: #e8335d; background: #25141b; }
  h3 { margin: 0 0 12px; color: #f2c230; font-size: 18px; }
  .sub { opacity: 0.7; margin: 4px 0 16px; }

  .box {
    background: #14141b; border: 1px solid #2c2c38; border-radius: 10px;
    padding: 18px 20px; text-align: left; margin-bottom: 16px;
  }
  .wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th {
    font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.6;
    padding: 12px 10px; border-bottom: 1px solid #2c2c38; text-align: center;
  }
  td { padding: 12px 10px; text-align: center; border-bottom: 1px solid #1e1e28; }
  tr:last-child td { border-bottom: none; }
  .l { text-align: left; }
  .pos { opacity: 0.7; width: 50px; }
  .club { display: inline-flex; align-items: center; gap: 10px; }
  .club em { font-style: normal; font-size: 11px; background: #e8335d; color: #fff; padding: 1px 8px; border-radius: 4px; }
  .pts { font-weight: bold; font-size: 17px; }
  .plus { color: #3fb950; }
  .minus { color: #e5534b; }
  tr.leader { background: #1d1b13; }
  tr.me { background: #25141b; }
  tr.me.leader { background: #2a1a1b; }
  .legend { margin: 12px 0 0; font-size: 12px; opacity: 0.55; }

  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .pair {
    display: flex; justify-content: space-between; align-items: center; gap: 10px;
    padding: 10px 12px; border-radius: 8px; background: #1a1a22; margin-bottom: 8px;
  }
  .pair span { display: inline-flex; align-items: center; gap: 8px; }
  .pair b { color: #e8335d; }
  .pair.me { border: 1px solid #e8335d; }
  .champ { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #22222c; }
  .champ span { display: inline-flex; align-items: center; gap: 8px; }
  .empty { opacity: 0.65; margin: 0; }

  @media (max-width: 800px) { .cols { grid-template-columns: 1fr; } }
  .prize { opacity: 0.75; white-space: nowrap; }
  .clublink {
    background: none; border: none; padding: 0; font: inherit; font-weight: 700;
    color: inherit; cursor: pointer; text-decoration: underline dotted;
  }
  .clublink:hover { color: #e8335d; }
  /* нижче за профіль бійчині (z-index 100), щоб профіль відкривався поверх складу */
  .backdrop {
    position: fixed; inset: 0; z-index: 50; background: rgba(0, 0, 0, 0.7);
    display: flex; align-items: center; justify-content: center;
  }
  .modal {
    background: #1a1a22; border-top: 4px solid #e8335d; border-radius: 10px;
    padding: 20px; width: min(520px, 92vw); max-height: 88vh; overflow-y: auto; text-align: left;
  }
  .mhead { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
  .mhead h3 { margin: 0; color: #fff; }
  .mhead p { margin: 2px 0 0; opacity: 0.6; font-size: 14px; }
  .x {
    margin-left: auto; background: none; border: none; color: inherit;
    font-size: 28px; line-height: 1; cursor: pointer;
  }
  .squad { display: flex; flex-direction: column; gap: 8px; }
  .fighter {
    display: flex; align-items: center; gap: 12px; padding: 8px 12px; text-align: left;
    background: #121217; border: 1px solid #2c2c38; border-radius: 8px;
    color: inherit; font: inherit; cursor: pointer;
  }
  .fighter:hover { border-color: #e8335d; }
  .fname { flex: 1; display: flex; flex-direction: column; }
  .fname small, .fnum small { opacity: 0.6; font-size: 12px; }
  .fnum { display: flex; flex-direction: column; align-items: center; min-width: 44px; }
  .fnum b { font-size: 18px; }
</style>