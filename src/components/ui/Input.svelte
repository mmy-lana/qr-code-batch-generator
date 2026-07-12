<script lang="ts">
  let { 
    label, 
    id, 
    type = 'text', 
    value = $bindable(), 
    placeholder = '', 
    description, 
    min, 
    max 
  } = $props<{
    label: string;
    id: string;
    type?: 'text' | 'number';
    value: string | number;
    placeholder?: string;
    description?: string;
    min?: number;
    max?: number;
  }>();
</script>

<div class="flex flex-col gap-1.5 w-full">
  <label for={id} class="text-xs font-semibold text-zinc-700">{label}</label>
  <input 
    {id} 
    {type} 
    bind:value 
    {placeholder} 
    {min}
    {max}
    class="w-full text-sm bg-white border border-zinc-200 rounded-lg px-3 py-2 text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-shadow shadow-2xs"
  />
  {#if description}
    <p class="text-[11px] text-zinc-500 leading-normal">{description}</p>
  {/if}
</div>