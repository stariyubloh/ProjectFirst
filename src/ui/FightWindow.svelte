<script lang="ts">
  import { t as tx } from '../i18n.svelte';
  import { t as tr } from '../i18n.svelte';
  import type { Fighter } from '../core/types';
  import type { FightResult } from '../core/fight';
  import type { Frame } from '../core/timeline';
  import { styleLabels } from '../data/styles';
  import Flag from '../ui/Flag.svelte';

  let { a, b, codes, result, frames, onclose, title = '' }: {
    a: Fighter; b: Fighter; codes: [string, string];
    result: FightResult; frames: Frame[]; onclose: () => void; title?: string;
  } = $props();

  // затримка між кадрами, мс
  const speeds = [
    { label: tr("▶ Старт"), delay: 1500 },
    { label: tr("⏩ Швидко"), delay: 1000 },
    { label: tr("⏭ Миттєво"), delay: 100 },
  ];

  let step = $state(0);
  let delay = $state(1500);
  let playing = $state(false);

  let frame = $derived(frames[step]);
  let done = $derived(step === frames.length - 1);
  let shown = $derived(frames.slice(0, step + 1).reverse());
  let fighters = $derived([a, b]);

  const ovr = (f: Fighter) =>
    Math.round(Object.values(f.stats).reduce((x, y) => x + y, 0) / 5);

  function play(ms: number) {
    delay = ms;
    playing = true;
  }

  $effect(() => {
    if (!playing || done) return;
    const next = step + 1; // читаємо step тут, щоб ефект перезапускався після кожного кадру
    const timer = setTimeout(() => (step = next), delay);
    return () => clearTimeout(timer);
  });
</script>

<div class="window" role="dialog" aria-modal="true" aria-label={tr("Бій")}>
  <div class="content">
    {#if title}<h2 style="margin: 0 0 8px; text-align: center; color: #f2c230">{title}</h2>{/if}
    <div class="controls">
      {#each speeds as s}
        <button class:active={playing && !done && delay === s.delay} disabled={done}
          onclick={() => play(s.delay)}>{s.label}</button>
      {/each}
      <button class:active={!playing && step > 0 && !done} disabled={done}
        onclick={() => (playing = false)}>{tr("⏸ Пауза")}</button>
      <button class="close" onclick={onclose}>{done ? tr("Закрити") : tr("Пропустити бій")}</button>
    </div>

    <div class="panel versus">
      {#each fighters as f, i}
        <div class="fighter" class:right={i === 1}
          class:winner={done && result.winnerId === f.id}>
          <img src={`/portraits/${f.portrait}`} alt={f.name} />
          <div>
            <h2>{f.name}</h2>
            <div class="ovr">OVR {ovr(f)}</div>
            <div><Flag code={codes[i]} size={20} /> {tx(f.country)}</div>
            <div class="style">{styleLabels[result.styles[i]]}</div>
          </div>
        </div>
      {/each}
      <div class="score">
        <b>{frame.score[0]} – {frame.score[1]}</b>
        <span>{tr("Раунд")} {frame.round}</span>
      </div>
    </div>

    <div class="stats">
      {#each [0, 1] as i}
        <div class="panel">
          {#each [
            { label: tr("Здоров’я"), value: frame.health[i], color: '#00e676' },
            { label: tr("Витривалість"), value: frame.stamina[i], color: '#29b6f6' },
            { label: tr("Домінування"), value: frame.dominance[i], color: '#e8335d' },
          ] as bar}
            <div class="row"><span>{bar.label}</span><span>{bar.value}%</span></div>
            <div class="bar">
              <div class="fill" style="width: {bar.value}%; background: {bar.color}"></div>
            </div>
          {/each}
        </div>
      {/each}
    </div>

    <div class="row energy-labels">
      <span>{tr("СПОКІЙ")}</span><span class="title">{tr("НАПРУГА БОЮ ⚡")}</span><span>{tr("ВОГОНЬ")}</span>
    </div>
    <div class="bar">
      <div class="fill energy" style="clip-path: inset(0 {100 - frame.energy}% 0 0)"></div>
    </div>

    <div class="panel log" aria-live="polite">
      {#each shown as line, i (step - i)}
        <p class:latest={i === 0}>{line.text}</p>
      {/each}
    </div>
  </div>
</div>

<style>
  .window {
    position: fixed; inset: 0; z-index: 90; overflow-y: auto;
    background: #09090c; color: #e8e8ee; text-align: left;
  }
  .content { width: min(1100px, 94vw); margin: 0 auto; padding: 20px 0; }
  .controls { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 16px; }
  button {
    padding: 10px 18px; border: none; border-radius: 6px; cursor: pointer;
    background: #2c2c38; color: #fff; font: inherit; font-weight: 700;
  }
  button.active { background: #e8335d; }
  button:disabled { opacity: 0.4; cursor: default; }
  .close { background: none; border: 1px solid #e8335d; }

  .panel { background: #121217; border: 1px solid #22222c; border-radius: 12px; padding: 16px; }
  .versus { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; }
  .fighter { display: flex; align-items: center; gap: 14px; grid-column: 1; grid-row: 1; }
  .fighter.right { grid-column: 3; flex-direction: row-reverse; text-align: right; }
  .fighter img {
    width: 90px; height: 90px; border-radius: 50%; object-fit: cover;
    border: 3px solid #ffcc00; box-shadow: 0 0 16px #ffcc0066;
  }
  .fighter.right img { border-color: #ff9933; box-shadow: 0 0 16px #ff993366; }
  .fighter.winner img { border-color: #00e676; box-shadow: 0 0 28px #00e676; }
  h2 { margin: 0; color: #fff; }
  .ovr { color: #e8335d; font-weight: 700; }
  .style { opacity: 0.6; font-size: 14px; }
  .score { grid-column: 2; grid-row: 1; text-align: center; }
  .score b { display: block; font-size: 44px; line-height: 1.2; white-space: nowrap; }
  .score span { background: #e8335d; border-radius: 4px; padding: 2px 10px; font-size: 14px; }

  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 16px 0; }
  .row { display: flex; justify-content: space-between; gap: 8px; margin: 8px 0 4px; font-size: 14px; }
  .bar { height: 12px; background: #2c2c38; border-radius: 6px; overflow: hidden; }
  .fill { height: 100%; transition: width 0.3s, clip-path 0.3s; }
  .energy { background: linear-gradient(90deg, #ffe83b, #ff9020, #ff2d00); }
  .title { color: #ffe83b; font-weight: 700; }
  .energy-labels { opacity: 0.9; }

  .log { margin-top: 16px; height: 240px; overflow-y: auto; }
  .log p { margin: 4px 0; opacity: 0.6; }
  .log p.latest { opacity: 1; font-weight: 700; }

  @media (max-width: 640px) {
    .fighter { flex-direction: column; text-align: center; }
    .fighter.right { flex-direction: column; text-align: center; }
    .score b { font-size: 30px; }
    .stats { gap: 8px; }
    .panel { padding: 10px; }
  }
  .fighter img {
  width: 90px; height: 90px; border-radius: 50%; object-fit: cover;
  object-position: top;   /* додати */
  border: 3px solid #ffcc00; box-shadow: 0 0 16px #ffcc0066;
} 
</style>