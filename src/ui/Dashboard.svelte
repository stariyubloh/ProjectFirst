<script lang="ts" module>
  export type Fixture = {
    oppClubId: string; oppId: string; home: boolean; played: boolean;
    plea?: import('../core/scenes').Plea;   // запасна просилася в бій замість основної
  };
  export type MatchRecord = {
    week: number; me: string; opp: string; oppCode: string;
    won: boolean; method: string; log: string[];
  };
</script>

<script lang="ts">
  import { t } from '../i18n.svelte';
  import type { Fighter, Club } from '../core/types';
  import { styleLabels } from '../data/styles';
  import Flag from '../ui/Flag.svelte';

  let { club, week, fighters, opponentClub, opponent, fixture, history,
        selectedId = $bindable(), lineup, onfight, onnextweek, onprofile }: {
    club: Club; week: number; fighters: Fighter[];
    opponentClub: Club; opponent: Fighter; fixture: Fixture; history: MatchRecord[];
    selectedId: string;
    lineup: string[];
    onfight: () => void; onnextweek: () => void; onprofile: (id: string) => void;
  } = $props();

  const ovr = (f: Fighter) =>
    Math.round(Object.values(f.stats).reduce((a, b) => a + b, 0) / 5);
  const avg = (list: number[]) => Math.round(list.reduce((a, b) => a + b, 0) / list.length);

  let selected = $derived(fighters.find((f) => f.id === selectedId) ?? fighters[0]);
  let top = $derived([...fighters].sort((a, b) => ovr(b) - ovr(a)).slice(0, 3));
  let tired = $derived(fighters.filter((f) => f.fatigue >= 50));
  let wins = $derived(history.filter((m) => m.won).length);
</script>

{#snippet corner(f: Fighter, code: string)}
  <button class="corner" onclick={() => onprofile(f.id)}>
    <img src={`/portraits/${f.portrait}`} alt={f.name} />
    <b>{f.name}</b>
    <span><Flag {code} size={18} /> OVR {ovr(f)}</span>
    <small>{t(styleLabels[f.mainStyle])}</small>
  </button>
{/snippet}

<section class="card hero">
  <div class="hero-title">
    <span>{t('Бій тижня {0}', week)}</span>
    <span class="tag">{fixture.home ? t('ВДОМА') : t('У ГОСТЯХ')}</span>
  </div>

  <div class="faceoff">
    {@render corner(selected, club.code)}
    <div class="vs">VS</div>
    {@render corner(opponent, opponentClub.code)}
  </div>

  <p class="opp-club">{t('Суперник:')} {opponentClub.name}</p>

  {#if fixture.played}
    <button class="primary" onclick={onnextweek}>{t('Наступний тиждень →')}</button>
  {:else}
    <label>
      {t('Твоя бійчиня:')}
      <select bind:value={selectedId}>
        {#each fighters.filter((f) => lineup.includes(f.id)) as f}
          <option value={f.id} disabled={!!f.injury}>{f.name} · OVR {ovr(f)} · {f.injury ? t('🩹 травма') : t('втома {0}', f.fatigue)}</option>
        {/each}
      </select>
    </label>
    <button class="primary" onclick={onfight}>{t('Вийти на бій')}</button>
  {/if}
</section>

<div class="notice" class:warn={tired.length > 0}>
  {#if fixture.played}
    {t('Бій тижня зіграно. Переходь до наступного тижня.')}
  {:else if tired.length}
    {t('Втомлені бійчині:')} {tired.map((f) => f.name).join(', ')}
  {:else}
    {t('Бій заплановано. Обери бійчиню.')}
  {/if}
</div>

<h3>{t('Найсильніші')}</h3>
<div class="top">
  {#each top as f, i}
    <button class="card fighter" onclick={() => onprofile(f.id)}>
      <div class="head">
        <img src={`/portraits/${f.portrait}`} alt={f.name} />
        <div>
          <b>{i === 0 ? '👑 ' : ''}{f.name}</b>
          <small>{t('Вік')} {f.age} · {t(styleLabels[f.mainStyle])}</small>
        </div>
      </div>
      <div class="numbers">
        <span>OVR<b>{ovr(f)}</b></span>
        <span>{t('В/П')}<b>{f.wins}/{f.losses}</b></span>
        <span>{t('Мораль')}<b>{f.morale}%</b></span>
      </div>
      <small>{t('Втома')} {f.fatigue}%</small>
      <div class="bar"><div style="width: {f.fatigue}%"></div></div>
    </button>
  {/each}
</div>

<div class="bottom">
  <section>
    <h3>{t('Стан команди')}</h3>
    <div class="card">
      <div class="row"><span>{t('Перемоги / поразки')}</span><b>{wins} / {history.length - wins}</b></div>
      <div class="row"><span>{t('Середній OVR')}</span><b>{avg(fighters.map(ovr))}</b></div>
      <div class="row"><span>{t('Середня мораль')}</span><b>{avg(fighters.map((f) => f.morale))}%</b></div>
      <div class="row"><span>{t('Середня втома')}</span><b>{avg(fighters.map((f) => f.fatigue))}%</b></div>
    </div>
  </section>

  <section>
    <h3>{t('Останні бої')}</h3>
    {#each history.slice(0, 5) as m}
      <details class="card match">
        <summary>
          <span class="result" class:won={m.won}>{m.won ? t('В') : t('П')}</span>
          {t('Тиждень')} {m.week}: {m.me} – {m.opp} <Flag code={m.oppCode} size={16} />
          <small>{m.method}</small>
        </summary>
        {#each m.log as line}<p>{line}</p>{/each}
      </details>
    {:else}
      <p class="muted">{t('Боїв ще не було.')}</p>
    {/each}
  </section>
</div>

<style>
  button { font: inherit; color: inherit; cursor: pointer; }
  h3 { margin: 24px 0 10px; font-size: 14px; text-transform: uppercase; opacity: 0.6; }
  small { display: block; opacity: 0.6; font-size: 13px; }
  .card {
    background: #121217; border: 1px solid #262632; border-radius: 12px; padding: 16px;
  }
  .hero { border-top: 4px solid #e8335d; text-align: center; margin-top: 16px; }
  .hero-title { display: flex; justify-content: center; gap: 12px; font-weight: 700; }
  .tag { border: 1px solid #00e676; color: #00e676; border-radius: 4px; padding: 0 8px; font-size: 13px; }
  .faceoff { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin: 14px 0 4px; }
  .corner { display: flex; flex-direction: column; align-items: center; background: none; border: none; }
  .corner img {
    width: 120px; height: 120px; border-radius: 50%; object-fit: cover;
    border: 3px solid #e8335d; margin-bottom: 8px;
  }
  .vs { font-size: 36px; font-weight: 800; color: #e8335d; }
  .opp-club { opacity: 0.6; margin-bottom: 12px; }
  select {
    font: inherit; background: #1f1f28; color: inherit; max-width: 100%;
    border: 1px solid #363644; border-radius: 6px; padding: 6px; margin: 0 8px 8px;
  }
  .primary {
    background: #e8335d; color: #fff; border: none; border-radius: 8px;
    padding: 10px 28px; font-weight: 700;
  }
  .notice { margin-top: 12px; padding: 10px 14px; background: #121217; border-left: 3px solid #00e676; }
  .notice.warn { border-color: #d29922; }
  .top { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .fighter { text-align: left; border-top: 3px solid #ffcc00; }
  .fighter:hover { border-color: #e8335d; }
  .head { display: flex; gap: 12px; align-items: center; }
  .head img { width: 56px; height: 56px; border-radius: 8px; object-fit: cover; }
  .numbers { display: flex; justify-content: space-between; margin: 12px 0; text-align: center; }
  .numbers span { font-size: 12px; text-transform: uppercase; opacity: 0.8; }
  .numbers b { display: block; font-size: 18px; }
  .bar { height: 6px; background: #2c2c38; border-radius: 3px; overflow: hidden; }
  .bar div { height: 100%; background: #e8335d; }
  .bottom { display: grid; grid-template-columns: 1fr 1.4fr; gap: 16px; align-items: start; }
  .row { display: flex; justify-content: space-between; padding: 5px 0; }
  .match { padding: 10px 14px; margin-bottom: 8px; }
  .match summary { cursor: pointer; }
  .result {
    display: inline-block; width: 24px; text-align: center; border-radius: 4px;
    background: #e8335d; color: #fff; font-weight: 700; margin-right: 6px;
  }
  .result.won { background: #1f9d55; }
  .muted { opacity: 0.6; }

  @media (max-width: 720px) {
    .top, .bottom { grid-template-columns: 1fr; }
    .corner img { width: 80px; height: 80px; }
  }
</style>
