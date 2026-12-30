<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { Fighter } from '../core/types';
  import { signFee, MAX_SQUAD } from '../core/transfers';
  import { ovrOf } from '../core/rating';
  import { styleLabels } from '../data/styles';
  import Stars from './Stars.svelte';

  let { agents, squadSize, money, onhire, onprofile }: {
    agents: Fighter[]; squadSize: number; money: number;
    onhire: (id: string) => void; onprofile: (id: string) => void;
  } = $props();

  let sorted = $derived([...agents].sort((a, b) => ovrOf(b) - ovrOf(a)));
  let full = $derived(squadSize >= MAX_SQUAD);
</script>

<p class="hint">{tr("Тут з’являються звільнені дівчата зі стартових складів і випускниці твоєї академії. Найм коштує 8/30 сезонної зарплати.")}</p>

{#if sorted.length === 0}
  <p>{tr("Поки що нікого не звільнили.")}</p>
{:else}
  <div class="wrap"><table>
    <thead><tr><th>{tr("Ім’я")}</th><th>{tr("Країна")}</th><th>{tx('Вік')}</th><th>{tr("Стиль")}</th><th>OVR</th><th>{tr("Потенціал")}</th><th></th></tr></thead>
    <tbody>
      {#each sorted as f (f.id)}
        {@const fee = signFee(f.salary)}
        <tr>
          <td><button class="link" onclick={() => onprofile(f.id)}>{f.name}</button></td>
          <td>{tx(f.country)}</td><td>{f.age}{#if f.farewell} <span title={tr("Останній сезон перед завершенням кар'єри")}>🏁</span>{/if}</td><td>{styleLabels[f.mainStyle]}</td><td>{ovrOf(f)}</td>
          <td><Stars value={f.potential} size={14} /></td>
          <td>
            <button class="hire" disabled={full || money < fee}
              title={full ? tr("Склад заповнений") : money < fee ? tr("Не вистачає грошей") : ''}
              onclick={() => onhire(f.id)}>{tr("Найняти · $")}{fee}</button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table></div>
{/if}

<style>
  .hint { opacity: 0.7; }
  .wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 6px 10px; border-bottom: 1px solid #22222c; }
  .link { background: none; border: none; padding: 0; color: #e8335d; font: inherit; text-decoration: underline; cursor: pointer; }
  .hire { background: #e8335d; color: #fff; border: none; border-radius: 6px; padding: 6px 12px; cursor: pointer; }
  .hire:disabled { background: #2c2c38; opacity: 0.5; cursor: default; }
</style>
