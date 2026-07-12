<script lang="ts">
  import type { Snippet } from 'svelte';

  let { 
    header, 
    footer, 
    children 
  } = $props<{
    header?: Snippet;
    footer?: Snippet;
    children?: Snippet;
  }>();
</script>

<div class="bg-white border border-zinc-200 rounded-xl shadow-xs overflow-hidden flex flex-col">
  {#if header}
    <div class="px-5 py-4 border-b border-zinc-100 bg-zinc-50/50">
      {@render header()}
    </div>
  {/if}
  
  <div class="p-5 flex-1">
    {@render children?.()}
  </div>

  {#if footer}
    <div class="px-5 py-3.5 bg-zinc-50/30 border-t border-zinc-100 flex items-center justify-end gap-3">
      {@render footer()}
    </div>
  {/if}
</div>