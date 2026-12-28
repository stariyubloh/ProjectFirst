<script lang="ts">
  import type { GameState, Fighter } from '../core/types';
  import { undergroundRoster } from '../data/underground';
  import { undergroundOf, ladderFighter, challengeBlock, reachOf, prizeOf } from '../core/underground';
  import { signFee, MAX_SQUAD } from '../core/transfers';
  import { ovrOf } from '../core/rating';
  import { styleLabels } from '../data/styles';
  import Flag from './Flag.svelte';

  let { game, squad, onfight, onsign }: {
    game: GameState; squad: Fighter[];
    onfight: (fighterId: string, place: number) => void; onsign: (place: number) => void;
  } = $props();

  let section = $state<'ladder' | 'beaten'>('ladder');
  let picked = $state('');
  let me = $derived(squad.find((f) => f.id === picked) ?? squad[0]);
  let u = $derived(undergroundOf(game));
  let ladder = $derived(undergroundRoster.map((_, i) => ({ place: i + 1, f: ladderFighter(i + 1, game) })));
  let beaten = $derived(ladder.filter((r) => u.beaten.includes(r.place)));
  let full = $derived(squad.length >= MAX_SQUAD);
  let money = $derived(game.clubs[game.playerClubId].money);
</script>

<h3 class="title">ПІДПІЛЬНІ БОЇ</h3>
<p>{u.lastWeek === game.week ? 'Цього тижня бій уже проведено.' : 'Цього тижня можна провести один бій.'}</p>
<p class="risk">☠ Бої без правил і суддів: після поразки є шанс 1 з 40, що твоя бійчиня загине.</p>

<div class="row">
  <button class={{ active: section === 'ladder' }} onclick={() => (section = 'ladder')}>Рейтинг</button>
  <button class={{ active: section === 'beaten' }} onclick={() => (section = 'beaten')}>Переможені ({beaten.length})</button>
</div>

{#if section === 'ladder'}
  <p>Твоя дівчина:
    <select value={me.id} onchange={(e) => (picked = e.currentTarget.value)}>
      {#each squad as f (f.id)}<option value={f.id}>{f.name} · OVR {ovrOf(f)} · втома {f.fatigue}</option>{/each}
    </select>
    Може кинути виклик до місця №{reachOf(game, me.id)}.</p>
{:else if beaten.length === 0}
  <p>Ще нікого не переможено.</p>
{/if}

<table>
  <tbody>
    {#each section === 'ladder' ? ladder : beaten as r (r.place)}
      {@const signed = u.signed.includes(r.place)}
      <tr>
        <td>#{r.place}</td>
        <td><img src={`/portraits/${r.f.portrait}`} alt={r.f.name} /></td>
        <td><b>{r.f.name}</b><br /><small><Flag code={r.f.code} size={16} /> {r.f.age} р. · {styleLabels[r.f.mainStyle]}</small>
          {#if u.marks?.[r.place]?.dead}<br /><small>✝ Загинула</small>
          {:else if r.f.injury}<br /><small>🩹 {r.f.injury.name}, ще {r.f.injury.weeks} тиж.</small>{/if}
        </td>
        <td>OVR {ovrOf(r.f)}</td>
        <td>{u.marks?.[r.place]?.dead || signed ? '' : `💰 $${prizeOf(game, r.place)}`}</td>
        <td>
          {#if u.marks?.[r.place]?.dead}
            <small>—</small>
          {:else if signed}
            <small>Підписала контракт</small>
          {:else if section === 'beaten'}
            {@const fee = signFee(r.f.salary)}
            <button class="go" disabled={full || money < fee} title={full ? 'Склад заповнений' : money < fee ? 'Не вистачає грошей' : ''}
              onclick={() => onsign(r.place)}>Запропонувати контракт · ${fee}</button>
          {:else}
            {@const block = challengeBlock(game, me.id, r.place)}
            <button class="go" disabled={!!block} title={block ?? ''} onclick={() => onfight(me.id, r.place)}>Кинути виклик</button>
          {/if}
        </td>
      </tr>
    {/each}
  </tbody>
</table>

<style>
  .title { color: #ff5050; }
  .risk { color: #ff8080; }
  .row { display: flex; gap: 8px; margin: 12px 0; }
  .row button, select { background: #1a1a22; color: inherit; font: inherit; border: 1px solid #363644; border-radius: 6px; padding: 8px 14px; }
  .row button.active { background: #ff5050; border-color: #ff5050; color: #fff; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 6px 10px; border-bottom: 1px solid #22222c; }
  img { width: 44px; height: 44px; object-fit: cover; border-radius: 6px; display: block; }
  .go { background: #e8335d; color: #fff; border: none; border-radius: 6px; padding: 6px 12px; cursor: pointer; }
  .go:disabled { background: #2c2c38; opacity: 0.5; cursor: default; }
</style>
