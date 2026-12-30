<script lang="ts">
  let { portrait, name, width = 56, height = 64 }:
    { portrait: string; name: string; width?: number; height?: number } = $props();

  let failed = $state(false);

  // коли міняється дівчина, пробуємо завантажити фото знову
  $effect(() => {
    portrait;
    failed = false;
  });

  let hue = $derived([...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 0));
</script>

<div class="photo" style="width: {width}px; height: {height}px; background: hsl({hue}, 45%, 30%)">
  {#if !failed}
    <img src={`/portraits/${portrait}`} alt={name} onerror={() => (failed = true)} />
  {:else}
    <span style="font-size: {width / 2}px">{name.slice(0, 1)}</span>
  {/if}
</div>

<style>
  .photo {
    border-radius: 8px; border: 2px solid #e8335d; overflow: hidden; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center; color: #fff;
  }
  img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;   /* фото 600×800: обрізаємо знизу, щоб голова лишалася в кадрі */
}
</style>