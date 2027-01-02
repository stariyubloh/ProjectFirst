<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { Fighter, StatKey, TrainingFocus, TrainingPlan, TrainingReport } from '../core/types';
  import { DECLINE_AGE } from '../core/ages';
  import { ARCHETYPES } from '../data/archtypes';
  import { ceilingFor, ovrOf } from '../core/rating';
  import { gainFactor, focusAccuracy, fatigueGain, doubleChance } from '../core/training';
  import Stars from './Stars.svelte';

  let { fighters, team, plans, last, onteam, onfocus, onintensity }: {
    fighters: Fighter[];
    team: number;
    plans: Record<string, TrainingPlan>;
    last: Record<string, TrainingReport>;
    onteam: (value: number) => void;
    onfocus: (id: string, focus: TrainingFocus) => void;
    onintensity: (id: string, value: number | null) => void;
  } = $props();

  const levelNames = [tr("Мінімум"), tr("Дуже легке"), tr("Легке"), tr("Помірне"), tr("Стандарт"),
    tr("Підвищене"), tr("Інтенсивне"), tr("Важке"), tr("Виснажливе"), tr("Максимум")];

  const statLabels: Record<StatKey, string> = {
    strength: tr("Сила"), speed: tr("Швидкість"), technique: tr("Техніка"),
    stamina: tr("Витривалість"), toughness: tr("Міцність"),
    control: tr("Контроль"), aggression: tr("Агресивність"), composure: tr("Холоднокровність"),
    clinch: tr("Клінч"), flexibility: tr("Гнучкість"), submission: tr("Больові"),
  };

  const focusOptions: { id: TrainingFocus; label: string }[] = [
    { id: 'general', label: tr("Загальне") },
    { id: 'strength', label: tr("Сила") },
    { id: 'speed', label: tr("Швидкість") },
    { id: 'technique', label: tr("Техніка") },
    { id: 'stamina', label: tr("Витривалість") },
    { id: 'toughness', label: tr("Міцність") },
    { id: 'control', label: tr("Контроль") },
    { id: 'aggression', label: tr("Агресивність") },
    { id: 'composure', label: tr("Холоднокровність") },
    { id: 'clinch', label: tr("Клінч") },
    { id: 'flexibility', label: tr("Гнучкість") },
    { id: 'submission', label: tr("Больові") },
    { id: 'rest', label: tr("Відпочинок") },
  ];

  const levels = Array.from({ length: 10 }, (_, i) => i + 1);

  const planOf = (id: string): TrainingPlan => plans[id] ?? { focus: 'general', intensity: null };

  function describe(i: number): string {
    return tx('Шанс росту ×{0} · точність фокусу {1}%', gainFactor(i).toFixed(2), Math.round(focusAccuracy(i) * 100))
      + tx(' · подвійний приріст {0}%', Math.round(doubleChance(i) * 100))
      + tx(' · втома +{0} за тиждень (відновлення −10)', Math.round(fatigueGain(i)));
  }

  function report(id: string): string {
    const r = last[id];
    if (!r) return tr("Немає даних");
    const parts = (Object.entries(r.gains) as [StatKey, number][]).map(([k, v]) => `+${v} ${statLabels[k]}`);
    const fat = r.fatigue === 0 ? tr("втома 0") : tx('втома {0}{1}', r.fatigue > 0 ? '+' : '', r.fatigue);
    return tx('{0} · {1}', parts.length ? parts.join(', ') : tr("без росту"), fat);
  }
</script>

<h2>{tx('Тренування')}</h2>
<p class="sub">{tr("Налаштуй навантаження для команди й для кожної бійчині окремо.")}</p>

<section class="team">
  <div class="teamhead">
    <div>
      <h3>{tr("Інтенсивність командних тренувань")}</h3>
      <p class="desc">{describe(team)}</p>
    </div>
    <div class="badge"><b>{team}</b> {levelNames[team - 1]}</div>
  </div>

  <div class="slider">
    <span>{tr("Мінімум")}</span>
    <input type="range" min="1" max="10" step="1" value={team}
      aria-label={tr("Інтенсивність командних тренувань")}
      oninput={(e) => onteam(Number(e.currentTarget.value))} />
    <span>{tr("Максимум")}</span>
  </div>
  <div class="segs">
    {#each levels as n}<span class:on={n <= team}></span>{/each}
  </div>
</section>

<h3 class="title">{tr("Індивідуальний фокус")}</h3>
<div class="tablewrap">
  <table>
    <thead>
      <tr>
        <th>{tr("Бійчиня")}</th><th>{tr("Потенціал")}</th><th>{tx('Втома')}</th>
        <th>{tr("Фокус тренування")}</th><th>{tr("Інтенсивність")}</th><th>{tr("Минулий тиждень")}</th>
      </tr>
    </thead>
    <tbody>
      {#each fighters as f (f.id)}
        <tr>
          <td>
            <b>{f.name}</b>
            <small>{tx('Вік')} {f.age} · {ARCHETYPES[f.archetype].label}{f.age >= DECLINE_AGE ? tr(" · лише техніка") : ''}</small>
          </td>
          <td class="c">
            <Stars value={f.potential} size={13} />
            <small>{tr("стеля")} {ceilingFor(f)} ·
              <span class="togo">+{Math.max(0, ceilingFor(f) - ovrOf(f))}</span></small>
          </td>
          <td class="c">
            <b class:hot={f.fatigue > 75} class:warm={f.fatigue > 50 && f.fatigue <= 75}>{f.fatigue}%</b>
            <div class="bar"><div class="fill" class:hot={f.fatigue > 75} style="width: {f.fatigue}%"></div></div>
          </td>
          <td>
            <select aria-label={tr("Фокус тренування")} onchange={(e) => onfocus(f.id, e.currentTarget.value as TrainingFocus)}>
              {#each focusOptions as o}
                <option value={o.id} selected={planOf(f.id).focus === o.id}>{o.label}</option>
              {/each}
            </select>
          </td>
          <td>
            <select aria-label={tr("Інтенсивність")} disabled={planOf(f.id).focus === 'rest'}
              onchange={(e) => onintensity(f.id, e.currentTarget.value === 'team' ? null : Number(e.currentTarget.value))}>
              <option value="team" selected={planOf(f.id).intensity === null}>{tr("Як у команди (")}{team})</option>
              {#each levels as n}
                <option value={n} selected={planOf(f.id).intensity === n}>{n} · {levelNames[n - 1]}</option>
              {/each}
            </select>
          </td>
          <td class="c last">{report(f.id)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<div class="note">
  {tr("Тренування виконується автоматично при натисканні «Наступний тиждень». Характеристики не можуть перевищити стелю потенціалу. Втома понад 50% зменшує приріст, а бої додають ще 15-25% втоми, тому перед важливим боєм постав")} <b>{tr("Відпочинок")}</b>{tr(". Від рівня 7 втома накопичується швидше, ніж відновлюється.")}
</div>

<style>
  h2 { margin: 0; }
  h3 { margin: 0; }
  .sub { opacity: 0.7; margin: 4px 0 16px; }
  .title { margin: 28px 0 12px; }

  .team {
    background: #1a1a22; border: 1px solid #2c2c38; border-left: 4px solid #f2c230;
    border-radius: 10px; padding: 18px 20px; text-align: left;
  }
  .teamhead { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; }
  .teamhead h3 { color: #f2c230; margin-bottom: 6px; }
  .desc { margin: 0; opacity: 0.75; font-size: 14px; }
  .badge {
    background: #26261d; border: 1px solid #f2c230; border-radius: 8px;
    padding: 8px 16px; white-space: nowrap; color: #f2c230;
  }
  .badge b { font-size: 20px; margin-right: 6px; }
  .slider { display: flex; align-items: center; gap: 14px; margin-top: 18px; }
  .slider input { flex: 1; accent-color: #f2c230; }
  .slider span { opacity: 0.7; font-size: 13px; }
  .segs { display: grid; grid-template-columns: repeat(10, 1fr); gap: 6px; margin-top: 10px; }
  .segs span { height: 3px; background: #2c2c38; border-radius: 2px; }
  .segs span.on { background: #f2c230; }

  .tablewrap { background: #1a1a22; border: 1px solid #2c2c38; border-radius: 10px; overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; text-align: left; }
  th {
    font-size: 12px; text-transform: uppercase; opacity: 0.6; letter-spacing: 0.05em;
    padding: 14px 16px; border-bottom: 1px solid #2c2c38;
  }
  td { padding: 12px 16px; border-bottom: 1px solid #22222c; vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  td small { display: block; opacity: 0.6; font-size: 12px; margin-top: 2px; }
  .c { text-align: center; }
  .togo { color: #3fb950; font-weight: bold; }
  .last { font-size: 13px; opacity: 0.85; }

  .bar { height: 5px; background: #2c2c38; border-radius: 3px; overflow: hidden; margin: 5px auto 0; width: 70px; }
  .fill { height: 100%; background: #3fb950; }
  .fill.hot { background: #e5534b; }
  b.hot { color: #e5534b; }
  b.warm { color: #d29922; }

  select {
    background: #14141b; color: inherit; border: 1px solid #363644;
    border-radius: 6px; padding: 7px 10px; font: inherit; min-width: 150px;
  }
  select:disabled { opacity: 0.4; }

  .note {
    margin-top: 20px; padding: 14px 18px; background: #1d1319;
    border-left: 3px solid #e8335d; border-radius: 6px; font-size: 14px; text-align: left;
  }
</style>
