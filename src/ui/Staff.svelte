<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import type { GameState } from '../core/types';
  import { coaches, ROLES, TRAITS, type Coach, type Role } from '../data/staff';
  import { bonusesOf, buyoutOf, coachOf, ownerOf, payOf, refusedThisWeek, OFFERS } from '../core/staff';
  import Flag from './Flag.svelte';

  let { game, onhire, onfire }: {
    game: GameState; onhire: (id: string, share?: number) => void; onfire: (role: Role) => void;
  } = $props();

  const roles = Object.keys(ROLES) as Role[];
  let filter = $state<Role | 'all'>('all');
  let ascending = $state(false);
  let talking = $state<string | null>(null);     // з ким зараз перемовини

  let weekly = $derived(roles.reduce((s, r) => s + payOf(game, r), 0));
  let pool = $derived(
    coaches
      .filter((c) => (filter === 'all' || c.role === filter) && game.staff?.[c.role] !== c.id)
      .sort((a, b) => (ascending ? a.rating - b.rating : b.rating - a.rating)),
  );

  const num = (v: number) => Math.round(v * 10) / 10;
  function lines(c: Coach): string[] {
    const b = bonusesOf(c);
    const styles = c.role === 'striking' ? tr('бокс, тхеквондо, муай-тай, карате') : tr('боротьба, джиу-джитсу, дзюдо');
    return [
      b.train && tr('+{0} очок тренувань за тиждень', b.train),
      b.style && tr('+{0} до володіння стилем ({1})', b.style, styles),
      b.composureMatch && tr('+{0}% холоднокровності в матчі', num(b.composureMatch)),
      b.initiative && tr('+{0}% ініціативи в матчі', num(b.initiative)),
      b.ceiling && tr('+{0} до максимального рейтингу', b.ceiling),
      b.morale && tr('+{0} моралі за тиждень', b.morale),
      b.moraleCap && tr('+{0} до стелі моралі', b.moraleCap),
      b.composure && tr('ріст холоднокровності {0}% за тиждень', b.composure * 10),
      b.toughness && tr('ріст міцності {0}% за тиждень', b.toughness * 10),
      b.stress && tr('−{0} стресу за тиждень', b.stress),
      b.injury && tr('{0}% прискорити лікування', Math.round(b.injury * 100)),
      b.fatigue > 0 && tr('−{0} втоми за тиждень', b.fatigue),
      b.fatigue < 0 && tr('+{0} втоми за тиждень', -b.fatigue),
    ].filter(Boolean) as string[];
  }
</script>

<h3>{tr("Тренерський штаб")}</h3>
<p class="hint">{tr("Зарплати за тиждень: $")}{weekly}{tr(". Ефекти спрацьовують при переході на новий тиждень.")}</p>

<div class="layout">
  <div class="current">
    <h4>{tr('Твій штаб')}</h4>
    {#each roles as role (role)}
      {@const c = coachOf(game, role)}
      <section class="card">
        <small class="role">{ROLES[role].icon} {ROLES[role].label}</small>
        {#if c}
          <div class="head"><b>{c.name}</b><span class="rating">{c.rating}</span></div>
          <small title={TRAITS[c.trait].info} class="trait">{TRAITS[c.trait].label}</small>
          <small class="bonus">{lines(c).join(' · ')}</small>
          <div class="head">
            <small>${payOf(game, role)}{tr("/тиж.")}</small>
            <button onclick={() => onfire(role)}>{tr("Звільнити")}</button>
          </div>
        {:else}
          <i class="hint">{tr('Вакансія')}</i>
        {/if}
      </section>
    {/each}
  </div>

  <div class="pool">
    <h4>{tr('Ринок тренерів')}</h4>
    <label class="filter">{tr('Роль:')}
      <select bind:value={filter}>
        <option value="all">{tr('Усі ролі')}</option>
        {#each roles as role}<option value={role}>{ROLES[role].label}</option>{/each}
      </select>
    </label>
    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>{tr('Ім’я')}</th><th>{tr('Роль')}</th><th>{tr('Риса')}</th><th>{tr('Бонуси')}</th>
            <th><button class="sort" onclick={() => (ascending = !ascending)}>{tr('Рейтинг')} {ascending ? '▲' : '▼'}</button></th>
            <th>{tr('Зарплата')}</th><th>{tr('Статус')}</th><th>{tr('Дія')}</th>
          </tr>
        </thead>
        <tbody>
          {#each pool as c (c.id)}
            {@const owner = ownerOf(game, c)}
            <tr>
              <td><b>{c.name}</b></td>
              <td>{ROLES[c.role].label}</td>
              <td><span class="trait" title={TRAITS[c.trait].info}>{TRAITS[c.trait].label}</span></td>
              <td class="bonus">{lines(c).join(' · ')}</td>
              <td><b>{c.rating}</b></td>
              <td class="salary">${c.salary}<small>{tr("/тиж.")}</small></td>
              <td>
                {#if owner}<Flag code={owner.slice(2)} size={18} /> {tr(game.clubs[owner].name)}
                {:else}<span class="hint">{tr('Вільний агент')}</span>{/if}
              </td>
              <td>
                {#if owner}
                  <button class="go" onclick={() => onhire(c.id)}>{tr('Викупити ${0}', buyoutOf(c))}</button>
                {:else if refusedThisWeek(game, c)}
                  <span class="hint">{tr('Відмовився')}</span>
                {:else if talking === c.id}
                  <div class="offers">
                    {#each OFFERS as o}
                      <button onclick={() => { talking = null; onhire(c.id, o.share); }}>
                        ${Math.round(c.salary * o.share)} · {Math.round(o.chance * 100)}%
                      </button>
                    {/each}
                    <button onclick={() => (talking = null)}>✕</button>
                  </div>
                {:else}
                  <button class="go" onclick={() => (talking = c.id)}>{tr('Перемовини')}</button>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<style>
  .hint { opacity: 0.7; font-size: 14px; }
  h4 { color: #e8335d; margin: 0 0 10px; }
  .layout { display: grid; grid-template-columns: minmax(220px, 300px) 1fr; gap: 20px; align-items: start; text-align: left; }
  @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } }
  .current { display: flex; flex-direction: column; gap: 10px; }
  .card { display: flex; flex-direction: column; gap: 4px; padding: 12px; background: #14141b; border: 1px solid #262632; border-radius: 10px; }
  .role { text-transform: uppercase; opacity: 0.6; }
  .head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .rating { font-weight: 700; color: #d4af37; }
  .trait { color: #ff5c85; border-bottom: 1px dotted; cursor: help; align-self: flex-start; }
  .bonus { color: #a8e0bd; font-size: 12px; }
  .filter { display: block; margin-bottom: 10px; }
  select { font: inherit; background: #1a1a22; color: #fff; border: 1px solid #2c2c38; border-radius: 6px; padding: 5px 8px; margin-left: 6px; }
  .scroll { max-height: 65svh; overflow: auto; border: 1px solid #262632; border-radius: 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { position: sticky; top: 0; background: #14141b; text-align: left; font-size: 12px; text-transform: uppercase; padding: 10px 8px; }
  td { padding: 10px 8px; border-top: 1px solid #262632; vertical-align: middle; }
  td.bonus { min-width: 180px; max-width: 280px; }
  .salary { color: #3fb950; white-space: nowrap; }
  button { background: #2c2c38; color: inherit; font: inherit; font-size: 13px; border: none; border-radius: 6px; padding: 6px 10px; cursor: pointer; white-space: nowrap; }
  .go { background: #e8335d; color: #fff; }
  .sort { background: none; padding: 0; text-transform: uppercase; font-size: 12px; font-weight: 700; }
  .offers { display: flex; flex-direction: column; gap: 4px; }
</style>
