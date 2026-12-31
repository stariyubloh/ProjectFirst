<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import type { Club, Fighter, CareerStat } from '../core/types';
  import { scoreOf } from '../core/hall';
  import Portrait from './Portrait.svelte';

  let { career, fighters, clubs, myClubId, onprofile }: {
    career: Record<string, CareerStat>;
    fighters: Record<string, Fighter>;
    clubs: Record<string, Club>;
    myClubId: string;
    onprofile: (id: string) => void;
  } = $props();

  const TOP = 20;
  let scope = $state<'all' | 'mine'>('all');
  let expanded = $state(false);

  let table = $derived(
    Object.entries(career)
      .map(([id, s]) => ({ ...s, id, score: scoreOf(s) }))
      .sort((a, b) => b.score - a.score || b.wins - a.wins || b.knockouts - a.knockouts || a.id.localeCompare(b.id))
      .map((r, i) => ({ ...r, rank: i + 1 })),
  );
  let myIds = $derived(new Set(clubs[myClubId].fighterIds));
  let rows = $derived(scope === 'mine' ? table.filter((r) => myIds.has(r.id)) : table);
  let shown = $derived(expanded ? rows : rows.slice(0, TOP));

  const clubName = (id: string) => {
    const club = Object.values(clubs).find((c) => c.fighterIds.includes(id));
    if (club) return tx(club.name);
    return fighters[id]?.retired || !fighters[id] ? tx('Завершила кар’єру') : tx('Вільна агентка');
  };
</script>

<section>
  <div class="head">
    <h3>{tx('⭐ Топ за всю гру')}</h3>
    <div class="seg">
      <button class={{ on: scope === 'all' }} onclick={() => (scope = 'all')}>{tx('Уся ліга')}</button>
      <button class={{ on: scope === 'mine' }} onclick={() => (scope = 'mine')}>{tx('Мій клуб')}</button>
    </div>
  </div>

  {#if rows.length === 0}
    <p class="muted">{tx('Ще не було жодного бою.')}</p>
  {:else}
    <div class="wrap">
      <table>
        <thead>
          <tr><th>#</th><th class="l">{tx('Бійчиня')}</th><th>{tx('Бої')}</th><th>{tx('В/П')}</th><th>{tx('Нокаути')}</th><th>{tx('Бали')}</th></tr>
        </thead>
        <tbody>
          {#each shown as r (r.id)}
            <tr class={{ mine: myIds.has(r.id) }}>
              <td>{r.rank}</td>
              <td class="l">
                <div class="who">
                  <Portrait portrait={r.portrait} name={r.name} width={34} height={40} />
                  <div>
                    {#if fighters[r.id]}
                      <button class="link" onclick={() => onprofile(r.id)}>{r.name}</button>
                    {:else}<b>{r.name}</b>{/if}
                    <small>{clubName(r.id)}</small>
                  </div>
                </div>
              </td>
              <td>{r.fights}</td><td>{r.wins}/{r.losses}</td><td>{r.knockouts}</td><td class="pts">{r.score}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    {#if rows.length > TOP}
      <button class="more" onclick={() => (expanded = !expanded)}>{expanded ? tx('Згорнути') : tx('Показати всіх ({0})', rows.length)}</button>
    {/if}
  {/if}
</section>

<style>
  section { background: #14141b; border: 1px solid #2c2c38; border-radius: 10px; padding: 18px 20px; margin-bottom: 16px; text-align: left; }
  .head { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
  h3 { margin: 0 0 8px; color: #f2c230; font-size: 18px; }
  .muted { opacity: 0.65; }
  .seg { display: flex; gap: 6px; }
  .seg button, .more { background: #1a1a22; color: inherit; border: 1px solid #2c2c38; border-radius: 6px; padding: 6px 12px; cursor: pointer; font: inherit; font-size: 13px; }
  .seg button.on { border-color: #e8335d; background: #25141b; }
  .more { margin-top: 10px; }
  .wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th { font-size: 12px; text-transform: uppercase; opacity: 0.6; padding: 8px; }
  td { padding: 6px 8px; text-align: center; border-bottom: 1px solid #1e1e28; }
  .l { text-align: left; }
  .who { display: flex; align-items: center; gap: 10px; }
  .who small { display: block; opacity: 0.55; font-size: 12px; }
  .link { background: none; border: none; padding: 0; cursor: pointer; color: #e8335d; font: inherit; text-decoration: underline; }
  .pts { font-weight: bold; font-size: 16px; }
  tr.mine { background: #25141b; }
</style>
