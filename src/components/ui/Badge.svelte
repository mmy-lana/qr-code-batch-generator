<script lang="ts">
  let { status } = $props<{
    status: 'active' | 'archived' | 'expired';
  }>();

  const config = $derived(() => {
    switch (status) {
      case 'active':
        return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' };
      case 'expired':
        return { bg: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' };
      case 'archived':
      default:
        return { bg: 'bg-zinc-100 text-zinc-600 border-zinc-200', dot: 'bg-zinc-400' };
    }
  });
</script>

<span class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border {config().bg}">
  <span class="h-1.5 w-1.5 rounded-full {config().dot}"></span>
  {status.charAt(0).toUpperCase() + status.slice(1)}
</span>