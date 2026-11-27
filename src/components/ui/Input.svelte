<script lang="ts">
  let { 
    label, 
    id, 
    type = 'text', 
    value = $bindable(), 
    placeholder = '', 
    description, 
    min, 
    max,
    error = null
  } = $props<{
    label: string;
    id: string;
    type?: 'text' | 'number';
    value: string | number;
    placeholder?: string;
    description?: string;
    min?: number;
    max?: number;
    error?: string | null;
  }>();

  const errorId = $derived(`${id}-error`);
  const descriptionId = $derived(`${id}-description`);
  const describedBy = $derived(
    [error ? errorId : null, description ? descriptionId : null].filter(Boolean).join(' ') || undefined
  );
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
    aria-invalid={error ? 'true' : undefined}
    aria-describedby={describedBy}
    class="w-full text-sm bg-white border rounded-lg px-3 py-2 text-zinc-900 placeholder-zinc-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-shadow shadow-2xs {error ? 'border-rose-400' : 'border-zinc-200'}"
  />
  {#if error}
    <p id={errorId} role="alert" class="text-[11px] font-medium text-rose-600">{error}</p>
  {:else if description}
    <p id={descriptionId} class="text-[11px] text-zinc-500 leading-normal">{description}</p>
  {/if}
</div>