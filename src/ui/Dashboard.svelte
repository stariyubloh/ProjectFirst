<script lang="ts" module>
  export type Fixture = {
    oppClubId: string; oppId: string; home: boolean; played: boolean;
    style?: import('../data/styles').Style;   // дисципліна матчу (з 4-го сезону)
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
  import { styleLabels, type Style } from '../data/styles';
  import { PENALTY_MIN, PENALTY_MAX } from '../core/discipline';
  import Flag from '../ui/Flag.svelte';
  import DisciplinePicker from './DisciplinePicker.svelte';

  let { club, week, fighters, opponentClub, opponent, fixture, history,
        selectedId = $bindable(), lineup, rules, rivals, onstyle, onfight, onnextweek, onprofile }: {
    club: Club; week: number; fighters: Fighter[];
    opponentClub: Club; opponent: Fighter; fixture: Fixture; history: MatchRecord[];
    selectedId: string;
    lineup: string[];
    rules: boolean;       // чи діє правило дисциплін
    rivals: Fighter[];    // хто в суперника може вийти на матч
    onstyle: (style: Style | null) => void;
    onfight: () => void; onnextweek: () => void; onprofile: (id: string) => void;
  } = $props();

  const ovr = (f: Fighter) =>
    Math.round(Object.values(f.stats).reduce((a, b) => a + b, 0) / 5);
  const avg = (list: number[]) => Math.round(list.reduce((a, b) => a + b, 0) / list.length);

  let selected = $derived(fighters.find((f) => f.id === selectedId) ?? fighters[0]);
  let top = $derived([...fighters].sort((a, b) => ovr(b) - ovr(a)).slice(0, 3));
  let tired = $derived(fighters.filter((f) => f.fatigue >= 50));
  let wins = $derived(history.filter((m) => m.won).length);

  let choosing = $derived(rules && !fixture.played && !fixture.style);
  let arenaOpen = $state(false);   // вікно вибору стилю

  function pickStyle(style: Style) {
    arenaOpen = false;
    onstyle(style);
  }
  function changeStyle() {
    onstyle(null);
    arenaOpen = true;
  }
  let mine = $derived(fighters.filter((f) => lineup.includes(f.id)));
  let offStyle = $derived(rules && !!fixture.style && selected.mainStyle !== fixture.style);
  const statNames: Record<string, string> = {
    strength: 'Сила', speed: 'Швидкість', technique: 'Техніка', stamina: 'Витривалість', toughness: 'Міцність',
  };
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

  {#if rules && !fixture.played}
    <p class="rule">
      {#if choosing}{t('Ти господарка: обери дисципліну бою.')}
      {:else}{t('Дисципліна: {0}', t(styleLabels[fixture.style!]))} · {fixture.home ? t('обрав ти') : t('обрав суперник')}
        {#if fixture.home && !fixture.plea}<button class="change" onclick={changeStyle}>{t('← Змінити')}</button>{/if}
      {/if}
    </p>
  {/if}

  {#if choosing}
    <p class="versus">VS <Flag code={opponentClub.code} size={22} /> <b>{t(opponentClub.name)}</b></p>
    <button class="primary" onclick={() => (arenaOpen = true)}>{t('Перейти до матчу')}</button>
  {:else}
  <div class="faceoff">
    {@render corner(selected, club.code)}
    <div class="vs">VS</div>
    {@render corner(opponent, opponentClub.code)}
  </div>

  <p class="opp-club">{t('Суперник:')} {t(opponentClub.name)}</p>

  {#if rules && !fixture.played}
    <div class="intel">
      {#each Object.entries(opponent.stats) as [key, value]}
        <span>{t(statNames[key])}<b>{value}</b></span>
      {/each}
    </div>
    {#if opponent.mainStyle !== fixture.style}
      <p class="good">{t('Суперниця не володіє цим стилем: вона б’ється зі штрафом −{0}…{1}.', PENALTY_MIN, PENALTY_MAX)}</p>
    {/if}
  {/if}

  {#if fixture.played}
    <button class="primary" onclick={onnextweek}>{t('Наступний тиждень →')}</button>
  {:else}
    <label>
      {t('Твоя бійчиня:')}
      <select bind:value={selectedId}>
        {#each fighters.filter((f) => lineup.includes(f.id)) as f}
          <option value={f.id} disabled={!!f.injury}>{f.name} · {t(styleLabels[f.mainStyle])} · OVR {ovr(f)} · {f.injury ? t('🩹 травма') : t('втома {0}', f.fatigue)}{rules && f.mainStyle !== fixture.style ? ' · ⚠' : ''}</option>
        {/each}
      </select>
    </label>
    <button class="primary" onclick={onfight}>{t('Вийти на бій')}</button>
    {#if offStyle}
      <p class="bad">{t('⚠ {0} не володіє цим стилем: штраф −{1}…{2} до всіх характеристик.', selected.name, PENALTY_MIN, PENALTY_MAX)}</p>
    {/if}
  {/if}
  {/if}
</section>

<div class="notice" class:warn={tired.length > 0}>
  {#if fixture.played}
    {t('Бій тижня зіграно. Переходь до наступного тижня.')}
  {:else if tired.length}
    {t('Втомлені бійчині:')} {tired.map((f) => f.name).join(', ')}
  {:else}
    {choosing ? t('Бій заплановано. Перейди до матчу й обери стиль.') : t('Бій заплановано. Обери бійчиню.')}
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

<svelte:window onkeydown={(e) => e.key === 'Escape' && (arenaOpen = false)} />

{#if choosing && arenaOpen}
  <div class="window" role="dialog" aria-modal="true">
    <button class="change back" onclick={() => (arenaOpen = false)}>{t('← Назад')}</button>
    <DisciplinePicker {mine} opponentName={opponentClub.name} onpick={pickStyle} />
  </div>
{/if}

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
  .window { position: fixed; inset: 0; z-index: 800; overflow-y: auto; padding: 24px clamp(16px, 3vw, 48px); background: #08080b; }
  .back { margin: 0; padding: 0; }
  .versus { display: flex; justify-content: center; align-items: center; gap: 8px; font-size: 18px; margin: 16px 0; }
  .opp-club { opacity: 0.6; margin-bottom: 12px; }
  .rule { margin: 8px 0 0; color: #f2c230; font-weight: 700; }
  .change { background: none; border: none; color: #e8335d; margin-left: 8px; }
  .intel { display: flex; justify-content: center; flex-wrap: wrap; gap: 18px; margin-bottom: 12px; font-size: 12px; opacity: 0.85; }
  .intel b { display: block; font-size: 16px; }
  .bad { color: #e5534b; margin: 10px 0 0; }
  .good { color: #3fb950; margin: 0 0 12px; }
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
  .head img { width: 56px; height: 56px; border-radius: 8px; object-fit: cover; object-position: top; }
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
  .corner img {
  width: 120px; height: 120px; border-radius: 50%; object-fit: cover;
  object-position: top;   /* додати */
  border: 3px solid #e8335d; margin-bottom: 8px;
}
</style>
