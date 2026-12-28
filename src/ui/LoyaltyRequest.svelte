<script lang="ts">
  import type { RequestAnswer } from '../core/loyalty';

  let { name, onanswer }: { name: string; onanswer: (a: RequestAnswer) => void } = $props();
</script>

<div class="overlay">
  <div class="modal" role="dialog" aria-modal="true" aria-label="Прохання про трансфер">
    <h3>🚪 {name} хоче піти</h3>
    <p>«Я не бачу тут свого майбутнього. Виставіть мене на трансфер».</p>
    <button class="go" onclick={() => onanswer('list')}>Виставити на трансфер</button>
    <button onclick={() => onanswer('talk')}>Поговорити</button>
    <button onclick={() => onanswer('refuse')}>Відмовити</button>
  </div>
</div>

<style>
  .overlay { position: fixed; inset: 0; background: #000b; display: grid; place-items: center; z-index: 95; padding: 16px; }
  .modal { display: flex; flex-direction: column; gap: 8px; width: min(420px, 100%); box-sizing: border-box; padding: 22px;
    background: #14141b; border-top: 4px solid #d29922; border-radius: 12px; }
  h3, p { margin: 0 0 4px; }
  button { background: #2c2c38; color: inherit; font: inherit; border: none; border-radius: 6px; padding: 10px; cursor: pointer; }
  .go { background: #e8335d; color: #fff; }
</style>
