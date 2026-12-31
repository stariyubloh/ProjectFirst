<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import { FACILITIES, MAX_LEVEL, type FacilityId } from '../data/facilities';

  let { levels, money, onupgrade }: {
    levels: Record<FacilityId, number>;
    money: number;
    onupgrade: (id: FacilityId) => void;
  } = $props();

  const ids = Object.keys(FACILITIES) as FacilityId[];
  const steps = Array.from({ length: MAX_LEVEL }, (_, i) => i + 1);
</script>

<h2>{tr("Об'єкти")}</h2>
<p class="sub">
  {tr("Покращуй клуб за гроші. Бонуси діють одразу. Суперники теж прокачують свої об’єкти. Бюджет:")} <b>${money}</b>
</p>

<div class="grid">
  {#each ids as id (id)}
    {@const def = FACILITIES[id]}
    {@const lvl = levels[id]}
    {@const maxed = lvl >= MAX_LEVEL}
    {@const cost = maxed ? 0 : def.costs[lvl]}
    <section class="card" style="--c: {def.color}">
      <header>
        <span class="icon">{def.icon}</span>
        <div class="head">
          <h3>{def.name}</h3>
          <p class="desc">{def.description}</p>
        </div>
        <span class="lvl">{tr("Рівень")} {lvl}/{MAX_LEVEL}</span>
      </header>

      <div class="pips">
        {#each steps as n}<span class:on={n <= lvl}></span>{/each}
      </div>

      <p class="now">{tr("Зараз:")} <b>{def.effectLabel(def.effects[lvl])}</b></p>

      {#if !maxed}
        <p class="next">{tr("Наступний рівень:")} <b>{def.effectLabel(def.effects[lvl + 1])}</b></p>
        <button class="up" disabled={money < cost} onclick={() => onupgrade(id)}
          title={money < cost ? tx('Не вистачає ${0}', cost - money) : ''}>
          {tr("Покращити до рівня")} {lvl + 1} · ${cost}
        </button>
      {:else}
        <p class="max">{tr("Максимальний рівень досягнуто")}</p>
      {/if}

      <table>
        <thead><tr><th>{tr("Рівень")}</th><th>{tr("Ефект")}</th><th>{tr("Ціна")}</th></tr></thead>
        <tbody>
          {#each steps as n}
            <tr class:done={n <= lvl} class:cur={n === lvl}>
              <td>{n}</td>
              <td>{def.effectLabel(def.effects[n])}</td>
              <td>${def.costs[n - 1]}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </section>
  {/each}
</div>

<style>
  h2 { margin: 0; }
  .sub { opacity: 0.7; margin: 4px 0 16px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 16px; text-align: left; }
  .card {
    background: #14141b; border: 1px solid #2c2c38; border-top: 4px solid var(--c);
    border-radius: 10px; padding: 18px 20px;
  }
  header { display: flex; gap: 14px; align-items: flex-start; }
  .icon { font-size: 34px; line-height: 1; }
  .head { flex: 1; }
  h3 { margin: 0 0 4px; color: var(--c); font-size: 20px; }
  .desc { margin: 0; opacity: 0.7; font-size: 14px; }
  .lvl { background: #1a1a22; border: 1px solid var(--c); border-radius: 6px; padding: 4px 10px; font-size: 13px; white-space: nowrap; }

  .pips { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin: 16px 0 12px; }
  .pips span { height: 6px; border-radius: 3px; background: #2c2c38; }
  .pips span.on { background: var(--c); }

  .now, .next { margin: 6px 0; font-size: 15px; }
  .next { opacity: 0.8; }
  .up {
    margin-top: 10px; width: 100%; background: var(--c); color: #111; font-weight: bold;
    border: none; border-radius: 6px; padding: 10px; cursor: pointer; font: inherit; font-weight: bold;
  }
  .up:hover:not(:disabled) { filter: brightness(1.12); }
  .up:disabled { background: #2c2c38; color: inherit; opacity: 0.6; cursor: default; }
  .max { color: #3fb950; margin: 10px 0 0; }

  table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
  th { text-align: left; opacity: 0.55; font-weight: normal; padding: 6px 4px; border-bottom: 1px solid #2c2c38; }
  td { padding: 6px 4px; border-bottom: 1px solid #1e1e28; opacity: 0.6; }
  tr.done td { opacity: 1; }
  tr.cur td { color: var(--c); font-weight: bold; }
</style>