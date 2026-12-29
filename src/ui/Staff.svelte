<script lang="ts">
  import { t as tr } from '../i18n.svelte';
  import type { GameState } from '../core/types';
  import { coaches, ROLES, type Role } from '../data/staff';
  import { coachOf } from '../core/staff';
  import { styleLabels } from '../data/styles';

  let { game, onhire, onfire }: { game: GameState; onhire: (id: string) => void; onfire: (role: Role) => void } = $props();

  const roles = Object.keys(ROLES) as Role[];
  let weekly = $derived(roles.reduce((s, r) => s + (coachOf(game, r)?.salary ?? 0), 0));
</script>

<h3>{tr("Тренерський штаб")}</h3>
<p class="hint">{tr("Зарплати за тиждень: $")}{weekly}{tr(". Ефекти спрацьовують при переході на новий тиждень.")}</p>

{#each roles as role (role)}
  {@const current = coachOf(game, role)}
  <section>
    <b>{ROLES[role].icon} {ROLES[role].label}</b>
    <p class="hint">{ROLES[role].info}</p>
    <div class="grid">
      {#each coaches.filter((c) => c.role === role) as c (c.id)}
        <div class={['card', { on: current?.id === c.id }]}>
          <b>{c.name}</b>
          <span>{'★'.repeat(c.level)} · ${c.salary}{tr("/тиж.")}</span>
          {#if c.spec}<small>{tr("Спеціалізація:")} {styleLabels[c.spec]}</small>{/if}
          {#if current?.id === c.id}
            <button onclick={() => onfire(role)}>{tr("Звільнити")}</button>
          {:else}
            <button class="go" onclick={() => onhire(c.id)}>{tr("Найняти")}</button>
          {/if}
        </div>
      {/each}
    </div>
  </section>
{/each}

<style>
  .hint { opacity: 0.7; font-size: 14px; }
  section { margin-bottom: 18px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; }
  .card { display: flex; flex-direction: column; gap: 6px; padding: 12px; background: #14141b; border: 1px solid #262632; border-radius: 10px; }
  .card.on { border-color: #3fb950; }
  button { margin-top: auto; background: #2c2c38; color: inherit; font: inherit; border: none; border-radius: 6px; padding: 6px; cursor: pointer; }
  .go { background: #e8335d; color: #fff; }
</style>
