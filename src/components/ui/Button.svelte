<script lang="ts">
  import type { Snippet } from 'svelte';

  // 1. Declare the Prop Interface clearly
  interface Props {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    onclick?: (e: MouseEvent) => void;
    children?: Snippet;
  }

  // 2. Type the destructured left-hand side pattern to avoid widening to 'any'
  let { 
    variant = 'primary', 
    size = 'md', 
    disabled = false, 
    onclick, 
    children 
  }: Props = $props();

  const baseStyles = "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 rounded-lg cursor-pointer disabled:cursor-not-allowed disabled:opacity-50";
  
  const variants: Record<'primary' | 'secondary' | 'danger' | 'ghost', string> = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 border border-indigo-700 focus-visible:outline-indigo-600 shadow-xs",
    secondary: "bg-white text-zinc-700 hover:bg-zinc-50 border border-zinc-200 focus-visible:outline-zinc-600 shadow-2xs",
    danger: "bg-rose-600 text-white hover:bg-rose-700 border border-rose-700 focus-visible:outline-rose-600 shadow-xs",
    ghost: "text-zinc-600 hover:bg-zinc-100 border border-transparent"
  };

  const sizes: Record<'sm' | 'md' | 'lg', string> = {
    sm: "px-2.5 py-1.5 text-xs gap-1.5",
    md: "px-3.5 py-2 text-sm gap-2",
    lg: "px-4 py-2.5 text-sm gap-2.5"
  };
</script>

<!-- 3. Explicitly typecast the keys inline to override any potential TS type loss during desugaring -->
<button 
  type="button"
  class="{baseStyles} {variants[variant as 'primary' | 'secondary' | 'danger' | 'ghost']} {sizes[size as 'sm' | 'md' | 'lg']}" 
  {disabled}
  {onclick}
>
  {@render children?.()}
</button>