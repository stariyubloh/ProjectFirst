<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { Club, LeagueState } from '../core/types';
  import { MEETINGS } from '../core/league';
  import Flag from '../ui/Flag.svelte';

  let { league, clubs, playerClubId }: {
    league: LeagueState;
    clubs: Record<string, Club>;
    playerClubId: string;
  } = $props();

  type Item = {
    round: number; oppId: string; home: boolean; meeting: number; cycle: number;
    status: 'done' | 'now' | 'next'; result: 'W' | 'L' | null;
  };

  let onlyUpcoming = $state(false);

  let items = $derived.by(() => {
    const seen: Record<string, number> = {};
    const perCycle = league.schedule.length / MEETINGS;
    const out: Item[] = [];
    league.schedule.forEach((round, i) => {
      const match = round.find((x) => x.home === playerClubId || x.away === playerClubId);
      if (!match) return;
      const oppId = match.home === playerClubId ? match.away : match.home;
      seen[oppId] = (seen[oppId] ?? 0) + 1;
      out.push({
        round: i + 1, oppId, home: match.home === playerClubId,
        meeting: seen[oppId], cycle: Math.floor(i / perCycle) + 1,
        status: i < league.round ? 'done' : i === league.round ? 'now' : 'next',
        result: league.myResults[i] ?? null,
      });
    });
    return out;
  });

  let remaining = $derived(items.filter((x) => x.status !== 'done').length);
  let wins = $derived(items.filter((x) => x.result === 'W').length);
  let losses = $derived(items.filter((x) => x.result === 'L').length);

  let cycles = $derived(
    Array.from({ length: MEETINGS }, (_, i) => i + 1)
      .map((c) => ({
        cycle: c,
        list: items.filter((x) => x.cycle === c && (!onlyUpcoming || x.status !== 'done')),
      }))
      .filter((g) => g.list.length > 0),
  );

  let summary = $derived(
    Object.values(clubs)
      .filter((c) => c.id !== playerClubId)
      .map((club) => {
        const mine = items.filter((x) => x.oppId === club.id);
        const done = mine.filter((x) => x.status === 'done');
        return {
          club,
          played: done.length,
          total: mine.length,
          w: done.filter((x) => x.result === 'W').length,
          l: done.filter((x) => x.result === 'L').length,
          next: mine.find((x) => x.status !== 'done') ?? null,
        };
      })
      .sort((a, b) => (a.next?.round ?? 999) - (b.next?.round ?? 999)),
  );
</script>

<h2>{tr("Календар")}</h2>
<p class="sub">
  {tr("Сезон")} {league.season}: {league.schedule.length} {tr("турів, з кожною країною по")} {MEETINGS} {tr("бої. Залишилося боїв:")} <b>{remaining}</b> {tr("· перемог")} {wins}{tr(", поразок")} {losses}.
</p>

<div class="layout">
  <section class="box">
    <div class="bar">
      <h3>{tr("Усі бої проти країн")}</h3>
      <label class="check"><input type="checkbox" bind:checked={onlyUpcoming} /> {tr("Лише майбутні")}</label>
    </div>

    {#each cycles as g (g.cycle)}
      <h4>{tr("Коло")} {g.cycle} {tr("з")} {MEETINGS}</h4>
      {#each g.list as it (it.round)}
        {@const opp = clubs[it.oppId]}
        <div class={['row', it.status]}>
          <span class="round">{tr("Тур")} {it.round}</span>
          <span class="opp"><Flag code={opp.code} size={22} /> <b>{opp.name}</b></span>
          <span class="meet">{tr("зустріч")} {it.meeting}/{MEETINGS}</span>
          <span class="where">{it.home ? tr("Вдома") : tr("У гостях")}</span>
          <span class="status">
            {#if it.result === 'W'}<em class="win">{tr("Перемога")}</em>
            {:else if it.result === 'L'}<em class="loss">{tr("Поразка")}</em>
            {:else if it.status === 'now'}<em class="now">{tr("Зараз")}</em>
            {:else if it.status === 'done'}<em class="done">{tr("Зіграно")}</em>
            {:else}<em class="next">{tr("Попереду")}</em>{/if}
          </span>
        </div>
      {/each}
    {/each}
  </section>

  <section class="box side">
    <h3>{tr("Зведення за країнами")}</h3>
    <table>
      <thead>
        <tr><th class="l">{tr("Країна")}</th><th>{tr("Бої")}</th><th>{tx('В/П')}</th><th>{tr("Найближча")}</th></tr>
      </thead>
      <tbody>
        {#each summary as s (s.club.id)}
          <tr>
            <td class="l"><span class="opp"><Flag code={s.club.code} size={18} /> {tx(s.club.name)}</span></td>
            <td>{s.played}/{s.total}</td>
            <td><span class="win">{s.w}</span>/<span class="loss">{s.l}</span></td>
            <td>{s.next ? tx('тур {0}', s.next.round) : '—'}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>
</div>

<style>
  h2 { margin: 0; }
  h3 { margin: 0; color: #f2c230; font-size: 18px; }
  h4 { margin: 18px 0 8px; font-size: 14px; opacity: 0.65; text-transform: uppercase; letter-spacing: 0.06em; }
  .sub { opacity: 0.75; margin: 4px 0 16px; }
  .layout { display: grid; grid-template-columns: 1.6fr 1fr; gap: 16px; align-items: start; text-align: left; }
  .box { background: #14141b; border: 1px solid #2c2c38; border-radius: 10px; padding: 16px 18px; }
  .bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
  .check { font-size: 14px; display: flex; align-items: center; gap: 6px; }

  .row {
    display: grid; grid-template-columns: 64px 1fr 100px 80px 100px; gap: 8px; align-items: center;
    padding: 8px 10px; border-radius: 6px; font-size: 14px; border-bottom: 1px solid #1e1e28;
  }
  .row.done { opacity: 0.65; }
  .row.now { background: #25141b; border: 1px solid #e8335d; opacity: 1; }
  .round { opacity: 0.6; }
  .opp { display: inline-flex; align-items: center; gap: 8px; }
  .meet, .where { opacity: 0.65; font-size: 13px; }
  .status { text-align: right; }
  em { font-style: normal; font-size: 12px; padding: 2px 10px; border-radius: 4px; background: #24242e; }
  em.win { background: #16301f; color: #3fb950; }
  em.loss { background: #301619; color: #e5534b; }
  em.now { background: #e8335d; color: #fff; font-weight: bold; }
  em.next { background: #1a2333; color: #58a6ff; }

  table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
  th { opacity: 0.55; font-weight: normal; font-size: 12px; text-transform: uppercase; padding: 8px 6px; border-bottom: 1px solid #2c2c38; text-align: center; }
  td { padding: 8px 6px; text-align: center; border-bottom: 1px solid #1e1e28; }
  .l { text-align: left; }
  .win { color: #3fb950; }
  .loss { color: #e5534b; }

  @media (max-width: 900px) {
    .layout { grid-template-columns: 1fr; }
    .row { grid-template-columns: 56px 1fr 90px; }
    .meet, .where { display: none; }
  }
</style>