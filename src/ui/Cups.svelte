<script lang="ts">
  import type { GameState, Fighter } from '../core/types';
  import { cupsOf, roundName, CUP_NAMES, SIZE, CUP_MORALE, type CupKind } from '../core/cups';
  import { ovrOf } from '../core/rating';

  let { game, squad, onstart, onround }: {
    game: GameState; squad: Fighter[];
    onstart: (kind: CupKind, ids: string[]) => void; onround: () => void;
  } = $props();

  let cups = $derived(cupsOf(game));
  let b = $derived(cups.active);
  let running = $derived(!!b && b.champion === undefined);
  let picks = $state<string[]>(['', '', '']);

  const chosen = (kind: CupKind) => picks.slice(0, SIZE[kind]);
  const ready = (kind: CupKind) => {
    const ids = chosen(kind).filter((id) => squad.some((f) => f.id === id));
    return new Set(ids).size === SIZE[kind];
  };
  const label = (i: number) => {
    const e = b!.entries[i];
    return `${game.clubs[e.clubId].name} (${e.ids.map((id) => game.fighters[id].name).join(', ')})`;
  };
  const isMine = (i: number) => b!.entries[i].clubId === game.playerClubId;
</script>

<h3>Турніри</h3>
<p class="hint">Чемпіонат світу проходить після кожного сезону, командний 3×3 — після кожного другого. Втома не накопичується.</p>

{#if !running}
  {#each cups.pending as p (p.kind)}
    <div class="card">
      <b>{CUP_NAMES[p.kind]} · сезон {p.season}</b>
      <span class="hint">Нагорода: кубок і +{CUP_MORALE} моралі всій команді.</span>
      {#each { length: SIZE[p.kind] } as _, i}
        <select value={picks[i]} onchange={(e) => (picks[i] = e.currentTarget.value)}>
          <option value="">Бійчиня {i + 1}</option>
          {#each squad as f (f.id)}<option value={f.id}>{f.name} · OVR {ovrOf(f)}</option>{/each}
        </select>
      {/each}
      <button class="go" disabled={!ready(p.kind)} onclick={() => onstart(p.kind, chosen(p.kind))}>Почати турнір</button>
    </div>
  {:else}
    <p>Зараз доступних турнірів немає. Дограй сезон ліги.</p>
  {/each}
{/if}

{#if b}
  <h4>{CUP_NAMES[b.kind]} · сезон {b.season}</h4>
  {#if running}
    <button class="go" onclick={onround}>Зіграти: {roundName(b.rounds[b.rounds.length - 1].length)}</button>
  {:else}
    <p>🏆 Переможець: <b>{label(b.champion!)}</b></p>
  {/if}
  <div class="bracket">
    {#each b.rounds as round}
      <div class="col">
        <small>{roundName(round.length)}</small>
        {#each round as m}
          <div class="match">
            {#each [m.a, m.b] as side, s}
              <div class={{ win: m.winner === side, mine: isMine(side) }}>
                <span>{label(side)}</span><b>{m.score?.split(':')[s] ?? ''}</b>
              </div>
            {/each}
          </div>
        {/each}
      </div>
    {/each}
  </div>
{/if}

<p>🏆 Твої кубки: <b>{cups.past.filter((w) => w.club === game.clubs[game.playerClubId].name).length}</b></p>

{#if cups.past.length}
  <h4>Переможці минулих турнірів</h4>
  {#each [...cups.past].reverse() as w}
    <p>Сезон {w.season} · {CUP_NAMES[w.kind]}: <b>{w.club}</b> ({w.names})</p>
  {/each}
{/if}

<style>
  .hint { opacity: 0.7; font-size: 14px; }
  .card { display: flex; flex-direction: column; gap: 8px; max-width: 360px; padding: 16px; margin-bottom: 12px;
    background: #14141b; border: 1px solid #262632; border-top: 3px solid #d29922; border-radius: 10px; }
  select { background: #1a1a22; color: inherit; font: inherit; border: 1px solid #363644; border-radius: 6px; padding: 8px; }
  .go { background: #e8335d; color: #fff; border: none; border-radius: 6px; padding: 8px 16px; font: inherit; cursor: pointer; }
  .go:disabled { background: #2c2c38; opacity: 0.5; cursor: default; }
  .bracket { display: flex; gap: 14px; overflow-x: auto; margin-top: 12px; }
  .col { display: flex; flex-direction: column; justify-content: space-around; gap: 8px; min-width: 210px; font-size: 13px; }
  .match { background: #14141b; border: 1px solid #262632; border-radius: 8px; }
  .match div { display: flex; justify-content: space-between; gap: 8px; padding: 5px 8px; opacity: 0.6; }
  .match div.win { opacity: 1; }
  .match div.mine { color: #f2c230; }
</style>
