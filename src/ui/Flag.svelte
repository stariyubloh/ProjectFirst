<script lang="ts">
  let { code, size = 40 }: { code: string; size?: number } = $props();
</script>

<span class={`fi fi-${code}`} style="font-size: {size / 1.333}px; border-radius: 4px;"></span>
