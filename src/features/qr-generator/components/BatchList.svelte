<script lang="ts">
  import Badge from '../../../components/ui/Badge.svelte';
  import Button from '../../../components/ui/Button.svelte';
  import { qrStore } from '../state/generator.svelte';
</script>

<div class="bg-white border border-zinc-200 rounded-xl shadow-xs overflow-hidden flex flex-col h-full">
  <div class="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
    <div>
      <h2 class="text-sm font-bold text-zinc-900">Batched Identifiers</h2>
      <p class="text-xs text-zinc-500">Live operational scan counts and statuses</p>
    </div>
    <div class="flex items-center gap-2">
      <span class="text-xs text-zinc-500">Total: <strong class="font-semibold text-zinc-950">{qrStore.items.length}</strong></span>
    </div>
  </div>

  <div class="overflow-x-auto flex-1 max-h-[580px] overflow-y-auto">
    <table class="w-full text-left border-collapse">
      <thead>
        <tr class="bg-zinc-50 border-b border-zinc-100">
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Identifer</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Source Batch</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Scans</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Format</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Status</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider text-right">Action</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-zinc-100">
        {#each qrStore.items as item (item.id)}
          <tr 
            class="hover:bg-zinc-50/70 transition-colors cursor-pointer {qrStore.selectedId === item.id ? 'bg-indigo-50/40 hover:bg-indigo-50/50' : ''}"
            onclick={() => qrStore.selectedId = item.id}
          >
            <td class="px-5 py-3.5 whitespace-nowrap">
              <div class="flex flex-col gap-0.5">
                <span class="text-xs font-bold text-zinc-900">{item.name}</span>
                <span class="text-[10px] font-mono text-zinc-400">{item.id} • {item.createdAt}</span>
              </div>
            </td>
            <td class="px-5 py-3.5 whitespace-nowrap text-xs text-zinc-600">
              {item.batchName}
            </td>
            <td class="px-5 py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-800">
              {item.scanCount.toLocaleString()}
            </td>
            <td class="px-5 py-3.5 whitespace-nowrap">
              <span class="inline-flex items-center rounded-sm bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold font-mono text-zinc-600 border border-zinc-200">
                {item.format} ({item.size}px)
              </span>
            </td>
            <td class="px-5 py-3.5 whitespace-nowrap">
              <Badge status={item.status} />
            </td>
            <td class="px-5 py-3.5 whitespace-nowrap text-right" onclick={(e) => e.stopPropagation()}>
              <!-- Replaced raw HTML button with the imported custom Button primitive -->
              <Button 
                variant="ghost"
                size="sm"
                onclick={() => qrStore.deleteItem(item.id)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-zinc-400 hover:text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </Button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>