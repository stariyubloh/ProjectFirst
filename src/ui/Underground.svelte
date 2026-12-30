<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { GameState, Fighter } from '../core/types';
  import { undergroundRoster } from '../data/underground';
  import { pitLadder } from '../core/pitRank';
  import { undergroundOf, ladderFighter, challengeBlock, reachOf, prizeOf } from '../core/underground';
  import type { PitSize } from '../core/pitCups';
  import { signFee, MAX_SQUAD } from '../core/transfers';
  import { ovrOf } from '../core/rating';
  import { styleLabels } from '../data/styles';
  import Flag from './Flag.svelte';
  import PitCups from './PitCups.svelte';

  let { game, squad, onfight, onsign, onstart, onround }: {
    game: GameState; squad: Fighter[];
    onfight: (fighterId: string, place: number) => void; onsign: (place: number) => void;
    onstart: (size: PitSize, ids: string[]) => void; onround: (index?: number) => void;
  } = $props();

  const tabs = [
    { id: 'duel', label: tr("🔪 Кривава яма (1 на 1)"), color: '#ff5050' },
    { id: 'eight', label: tr("⛓️ Випробування (8)"), color: '#ffeb3b' },
    { id: 'sixteen', label: tr("⚙️ М’ясорубка (16)"), color: '#ff3d00' },
    { id: 'recruit', label: tr("📥 Вербування"), color: '#00e676' },
    { id: 'circuit', label: tr("💀 Коло"), color: '#b388ff' },
    { id: 'history', label: tr("📜 Історія"), color: '#29b6f6' },
  ] as const;
  let section = $state<(typeof tabs)[number]['id']>('duel');
  let picked = $state('');
  let me = $derived(squad.find((f) => f.id === picked && !f.injury) ?? null);
  let u = $derived(undergroundOf(game));
  let ladder = $derived(pitLadder(game).map((r, i) => ({ ...r, pos: i + 1 })));
  let dead = $derived(undergroundRoster.map((_, i) => i + 1).filter((p) => u.marks?.[p]?.dead)
    .map((p) => ladderFighter(p, game)));
  let targets = $derived(me ? ladder.filter((r) => !r.mine && r.pos >= reachOf(game, me.id)) : []);
  let recruits = $derived(ladder.filter((r) => !r.mine && u.beaten.includes(r.place!)));
  let full = $derived(squad.length >= MAX_SQUAD);
  let money = $derived(game.clubs[game.playerClubId].money);
  let free = $derived(u.lastWeek !== game.week);
  const tier = (p: number) => (p <= 8 ? [tr("ЕЛІТА"), '#ff1744'] : p <= 25 ? [tr("ВАЖКИЙ"), '#ff9100'] : [tr("НОВАЧКИ"), '#9e9ea8']);
</script>

<h2>{tr("ПІДПІЛЛЯ")}</h2>
<div class="status">{tr("Доступно цього тижня:")} {free ? tr("так") : tr("ні")}</div>
<p class="motto">{tr("Ні суддів. Ні правил. Ні лікарів. Увесь ризик на тобі.")}</p>
<p class="small">{tr("Звичайний бій: після поразки шанс загинути 1 з 40. Турніри: 1 з 10.")}</p>

<nav>
  {#each tabs as t (t.id)}
    <button class={{ active: section === t.id }} style="--c: {t.color}" onclick={() => (section = t.id)}>{t.label}</button>
  {/each}
</nav>

{#if section === 'duel'}
  <h4 style="color: #ff5050">{tr("Миттєве насильство")}</h4>
  <p class="muted">{tr("Обери бійчиню, а потім суперницю. Що вище місце суперниці, то більший приз.")}</p>
  <div class="split">
    <div class="list">
      {#each squad as f (f.id)}
        <button class={['pick', { on: me?.id === f.id }]} disabled={!!f.injury} onclick={() => (picked = f.id)}>
          <b>{f.name}</b><small>OVR {ovrOf(f)} {tr("· Втома")} {f.fatigue}{f.injury ? tr(" · 🩹 травма") : ''}</small>
        </button>
      {/each}
    </div>
    <div>
      {#if !me}
        <p class="center">{tr("Обери бійчиню зі свого складу.")}</p>
      {:else}
        <p class="muted">{me.name} {tr("може кинути виклик до місця №")}{reachOf(game, me.id)}.</p>
        {#each targets as r (r.id)}
          {@const block = challengeBlock(game, me.id, r.place!)}
          <div class="row">
            <span class="num">#{r.pos}</span>
            <img src={`/portraits/${r.f.portrait}`} alt={r.f.name} />
            <span class="who"><b>{r.f.name}</b><small>OVR {ovrOf(r.f)} · {styleLabels[r.f.mainStyle]}{r.f.injury ? ' · 🩹' : ''}</small></span>
            <span class="money">${prizeOf(game, r.place!)}</span>
            <button class="go" disabled={!!block} title={block ?? ''} onclick={() => onfight(me!.id, r.place!)}>{tr("Викликати")}</button>
          </div>
        {/each}
      {/if}
    </div>
  </div>
{:else if section === 'eight' || section === 'sixteen'}
  {#key section}
    <PitCups {game} {squad} size={section === 'eight' ? 8 : 16} {onstart} {onround} />
  {/key}
{:else if section === 'recruit'}
  <h4 style="color: #00e676">{tr("Вербування з підпілля")}</h4>
  <p>{tr("Переможені тобою в Кривавій ямі можуть приєднатися до клубу.")}<br />{tr("Склад:")} {squad.length}/{MAX_SQUAD} {tr("· Гроші: $")}{money}</p>
  {#if recruits.length === 0}
    <div class="empty"><p>{tr("Поки нікого вербувати.")}</p><p>{tr("Перемагай у Кривавій ямі, щоб список поповнився.")}</p></div>
  {:else}
    {#each recruits as r (r.id)}
      {@const fee = signFee(r.f.salary)}
      <div class="row">
        <img src={`/portraits/${r.f.portrait}`} alt={r.f.name} />
        <span class="who"><b>{r.f.name}</b><small>OVR {ovrOf(r.f)} · {styleLabels[r.f.mainStyle]} · {r.f.age} {tr("р.")}</small></span>
        <button class="go" disabled={full || money < fee} title={full ? tr("Склад заповнений") : money < fee ? tr("Не вистачає грошей") : ''}
          onclick={() => onsign(r.place!)}>{tr("Контракт · $")}{fee}</button>
      </div>
    {/each}
  {/if}
{:else if section === 'circuit'}
  {#if ladder[0]}
    <div class="champ">
      <small>{tr("ТРИМАЄ ЯМУ")}</small>
      <h3>{ladder[0].f.name}</h3>
      <span>OVR {ovrOf(ladder[0].f)} · {styleLabels[ladder[0].f.mainStyle]} · {ladder[0].f.age} {tr("р.")}</span>
    </div>
  {/if}
  <div class="wrap">
    <table>
      <thead><tr><th>#</th><th>{tr("Бійчиня")}</th><th>{tx('Вік')}</th><th>{tr("Рівень")}</th><th>OVR</th><th>{tr("Стиль")}</th><th>{tr("Стан")}</th></tr></thead>
      <tbody>
        {#each ladder as r (r.id)}
          <tr class={{ mine: r.mine }}>
            <td>{r.pos}</td>
            <td><Flag code={r.f.code} size={16} /> <b>{r.f.name}</b></td>
            <td>{r.f.age}</td>
            <td style="color: {tier(r.pos)[1]}"><b>{tier(r.pos)[0]}</b></td>
            <td>{ovrOf(r.f)}</td>
            <td>{styleLabels[r.f.mainStyle]}</td>
            <td>{r.mine ? tr('Твоя бійчиня') : r.f.injury ? tx('🩹 {0} тиж.', r.f.injury.weeks) : tr("Готова")}</td>
          </tr>
        {/each}
        {#each dead as f (f.id)}
          <tr class="gone">
            <td>—</td>
            <td><Flag code={f.code} size={16} /> <b>{f.name}</b></td>
            <td>{f.age}</td>
            <td></td>
            <td>{ovrOf(f)}</td>
            <td>{styleLabels[f.mainStyle]}</td>
            <td>{tr("✝ Загинула")}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{:else if !u.log?.length}
  <p class="muted">{tr("Історія підпілля поки порожня.")}</p>
{:else}
  {#each [...u.log].reverse() as h}
    <p class="log" style="border-color: {h.won ? '#00e676' : '#ff5050'}">{tr("Сезон")} {h.season}{tr(", тиждень")} {h.week}: {h.text}</p>
  {/each}
{/if}

<style>
  h2 { color: #ff5050; margin: 0; }
  .status { background: #3a1518; color: #ff5050; padding: 2px 0; }
  .motto { font-style: italic; opacity: 0.7; margin: 2px 0; }
  .small { font-size: 13px; opacity: 0.6; }
  .muted { opacity: 0.6; }
  nav { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 0 16px; border-bottom: 1px solid #363644; margin-bottom: 20px; }
  nav button { background: #1a1a22; color: #fff; font: inherit; font-weight: bold; border: 2px solid #363644; border-radius: 6px; padding: 10px 18px; cursor: pointer; }
  nav button.active { background: var(--c); border-color: var(--c); color: #111; }
  h4 { margin: 0 0 4px; font-size: 18px; }
  .split { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px; }
  .list { display: flex; flex-direction: column; gap: 10px; }
  .pick { display: flex; flex-direction: column; text-align: left; background: #09090c; color: inherit; font: inherit;
    border: 1px solid #2a1518; border-radius: 10px; padding: 10px 12px; cursor: pointer; }
  .pick.on { border-color: #ff5050; background: #2a1216; }
  .pick:disabled { opacity: 0.4; cursor: default; }
  .pick small, .who small { opacity: 0.6; }
  .center { text-align: center; opacity: 0.6; margin-top: 60px; }
  .row { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid #22222c; }
  .num { width: 34px; opacity: 0.6; }
  .who { display: flex; flex-direction: column; flex: 1; }
  .money { color: #00e676; }
  img { width: 40px; height: 40px; object-fit: cover; object-position: top; border-radius: 6px; }
  .go { background: #ff5050; color: #fff; border: none; border-radius: 6px; padding: 6px 12px; cursor: pointer; }
  .go:disabled { background: #2c2c38; opacity: 0.5; cursor: default; }
  .empty { text-align: center; background: #14141b; border: 1px solid #262632; border-radius: 10px; padding: 16px; }
  .champ { background: #14141b; border-left: 4px solid #b388ff; border-radius: 10px; padding: 16px 20px; margin-bottom: 16px; }
  .champ small { color: #b388ff; letter-spacing: 2px; }
  .champ h3 { margin: 4px 0; font-size: 24px; }
  .wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 8px 12px 8px 0; border-bottom: 1px solid #22222c; }
  .gone { opacity: 0.45; }
  .mine td { background: #2a2310; color: #f2c230; }
  .log { border-left: 3px solid; padding-left: 10px; margin: 8px 0; }
</style>
