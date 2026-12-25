<script lang="ts">
  import type { Club, LeagueState } from '../core/types';
  import { tableOf } from '../core/league';
  import Flag from './flag.svelte';

  let { league, clubs, playerClubId }: {
    league: LeagueState;
    clubs: Record<string, Club>;
    playerClubId: string;
  } = $props();

  let rows = $derived(tableOf(league));
  let upcoming = $derived(league.schedule[league.round] ?? []);
</script>

<h2>Таблиця ліги</h2>
<p class="sub">
  Сезон {league.season} · тур {league.round + 1} з {league.schedule.length}.
  Усі клуби грають між собою, перемога дає 3 очки.
</p>

<section class="box">
  <h3>Чемпіонат</h3>
  <div class="wrap">
    <table>
      <thead>
        <tr>
          <th class="l">Поз.</th>
          <th class="l">Клуб</th>
          <th title="Матчі">М</th>
          <th title="Перемоги">В</th>
          <th title="Поразки">П</th>
          <th title="Виграні раунди">РВ</th>
          <th title="Програні раунди">РП</th>
          <th title="Різниця раундів">Різн.</th>
          <th title="Очки">Очки</th>
        </tr>
      </thead>
      <tbody>
        {#each rows as r, i (r.clubId)}
          <tr class:me={r.clubId === playerClubId} class:leader={i === 0}>
            <td class="l pos">{i + 1}</td>
            <td class="l">
              <span class="club">
                <Flag code={clubs[r.clubId].code} size={22} />
                <b>{clubs[r.clubId].name}</b>
                {#if r.clubId === playerClubId}<em>твій клуб</em>{/if}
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
    М: матчі · В: перемоги · П: поразки · РВ / РП: виграні й програні раунди ·
    Різн.: різниця раундів · Нокаут рахується як 3:0
  </p>
</section>

<div class="cols">
  <section class="box">
    <h3>Пари поточного туру</h3>
    {#each upcoming as m}
      <div class="pair" class:me={m.home === playerClubId || m.away === playerClubId}>
        <span><Flag code={clubs[m.home].code} size={20} /> {clubs[m.home].name}</span>
        <b>VS</b>
        <span>{clubs[m.away].name} <Flag code={clubs[m.away].code} size={20} /></span>
      </div>
    {/each}
  </section>

  <section class="box">
    <h3>Чемпіони минулих сезонів</h3>
    {#if league.champions.length === 0}
      <p class="empty">Перший сезон ще триває.</p>
    {:else}
      {#each [...league.champions].reverse() as c}
        <div class="champ">
          <span>Сезон {c.season}</span>
          <span><Flag code={clubs[c.clubId].code} size={20} /> <b>{clubs[c.clubId].name}</b></span>
        </div>
      {/each}
    {/if}
  </section>
</div>

<style>
  h2 { margin: 0; }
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
</style>