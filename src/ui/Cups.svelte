<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import Bracket, { type Match, type Side } from './Bracket.svelte';
  import type { GameState, Fighter } from '../core/types';
  import { cupsOf, roundName, CUP_NAMES, SIZE, CUP_MORALE, type CupKind } from '../core/cups';
  import { ovrOf } from '../core/rating';
  import { CUP_REWARD, leagueCups, cupWinners } from '../core/trophies';
  import Portrait from './Portrait.svelte';

  let { game, squad, onstart, onround }: {
    game: GameState; squad: Fighter[];
    onstart: (kind: CupKind, ids: string[]) => void; onround: (index?: number) => void;
  } = $props();

  let cups = $derived(cupsOf(game));
  let b = $derived(cups.active);
  let running = $derived(!!b && b.champion === undefined);
  let picks = $state<string[]>(['', '', '']);

  const side = (i: number): Side => {
    const e = b!.entries[i];
    const club = game.clubs[e.clubId];
    return { label: e.ids.length > 1 ? tx(club.name) : undefined, mine: isMine(i),
      people: e.ids.map((id) => { const f = game.fighters[id];
        return { name: f.name, portrait: f.portrait, info: e.ids.length > 1 ? `OVR ${ovrOf(f)}` : `${tx(club.name)} · OVR ${ovrOf(f)}` }; }) };
  };
  let rounds = $derived((b?.rounds ?? []).map((round) => round.map((m): Match => ({
    a: side(m.a), b: side(m.b), score: b!.kind === 'team' ? m.score : undefined,
    winner: m.winner === undefined ? undefined : m.winner === m.a ? 'a' : 'b',
  }))));

  const chosen = (kind: CupKind) => picks.slice(0, SIZE[kind]);
  const ready = (kind: CupKind) => {
    const ids = chosen(kind).filter((id) => squad.some((f) => f.id === id));
    return new Set(ids).size === SIZE[kind];
  };
  const label = (i: number) => {
    const e = b!.entries[i];
    return `${tx(game.clubs[e.clubId].name)} (${e.ids.map((id) => game.fighters[id].name).join(', ')})`;
  };
  const isMine = (i: number) => b!.entries[i].clubId === game.playerClubId;

  let league = $derived(leagueCups(game, game.playerClubId));
  let winners = $derived(cupWinners(game, game.playerClubId));
</script>

<h3>{tx('Турніри')}</h3>
<p class="hint">{tr("Чемпіонат світу проходить після кожного сезону, командний 3×3 — після кожного другого. Втома не накопичується.")}</p>

{#if !running}
  {#each cups.pending as p (p.kind)}
    <div class="card">
      <b>{CUP_NAMES[p.kind]} {tr("· сезон")} {p.season}</b>
      <span class="hint">{tr('Нагорода: кубок кожній переможниці, фанати +{0}, характеристики +{1} (до стелі); клубу ${2} і +{3} моралі всій команді.',
        CUP_REWARD[p.kind].fans, CUP_REWARD[p.kind].stat, CUP_REWARD[p.kind].money, CUP_MORALE)}</span>
      {#each { length: SIZE[p.kind] } as _, i}
        <select value={picks[i]} onchange={(e) => (picks[i] = e.currentTarget.value)}>
          <option value="">{tr("Бійчиня")} {i + 1}</option>
          {#each squad as f (f.id)}<option value={f.id}>{f.name} · OVR {ovrOf(f)}</option>{/each}
        </select>
      {/each}
      <button class="go" disabled={!ready(p.kind)} onclick={() => onstart(p.kind, chosen(p.kind))}>{tr("Почати турнір")}</button>
    </div>
  {:else}
    <p>{tr("Зараз доступних турнірів немає. Дограй сезон ліги.")}</p>
  {/each}
{/if}

{#if b}
  <h4>{CUP_NAMES[b.kind]} {tr("· сезон")} {b.season}</h4>
  {#if !running}
    <p>{tr("🏆 Переможець:")} <b>{label(b.champion!)}</b></p>
  {/if}
  <Bracket {rounds} onfight={running ? onround : undefined} onsim={running ? () => onround() : undefined} />
{/if}

<h4>{tr('Шафа з кубками')}</h4>
<div class="shelf">
  {#each league as season (season)}
    <div class="trophy gold"><span class="icon">🏆</span><b>{tr('Кубок ліги')}</b><small>{tr('Сезон')} {season}</small></div>
  {/each}
  {#each winners as w (w.fighter.id)}
    {#each w.cups as c (c.kind + c.season)}
      <div class="trophy">
        <Portrait portrait={w.fighter.portrait} name={w.fighter.name} width={44} height={52} />
        <b>{c.kind === 'solo' ? '🏆' : '🏅'} {w.fighter.name}</b>
        <small>{CUP_NAMES[c.kind]} · {tr('Сезон')} {c.season}</small>
      </div>
    {/each}
  {/each}
</div>
{#if !league.length && !winners.length}<p class="hint">{tr('Поки порожньо. Виграй лігу або турнір.')}</p>{/if}

{#if cups.past.length}
  <h4>{tr("Переможці минулих турнірів")}</h4>
  {#each [...cups.past].reverse() as w}
    <p>{tr("Сезон")} {w.season} · {CUP_NAMES[w.kind]}: <b>{tx(w.club)}</b> ({w.names})</p>
  {/each}
{/if}

<style>
  .hint { opacity: 0.7; font-size: 14px; }
  .shelf { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 8px; }
  .trophy { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 140px; padding: 12px;
    text-align: center; background: #14141b; border: 1px solid #262632; border-radius: 10px; }
  .trophy.gold { border-color: #d29922; background: #2a2310; }
  .trophy small { opacity: 0.6; font-size: 12px; }
  .icon { font-size: 44px; line-height: 1.2; }
  .card { display: flex; flex-direction: column; gap: 8px; max-width: 360px; padding: 16px; margin-bottom: 12px;
    background: #14141b; border: 1px solid #262632; border-top: 3px solid #d29922; border-radius: 10px; }
  select { background: #1a1a22; color: inherit; font: inherit; border: 1px solid #363644; border-radius: 6px; padding: 8px; }
  .go { background: #e8335d; color: #fff; border: none; border-radius: 6px; padding: 8px 16px; font: inherit; cursor: pointer; }
  .go:disabled { background: #2c2c38; opacity: 0.5; cursor: default; }
</style>
