<script lang="ts">
  import Badge from '../../../components/ui/Badge.svelte';
  import Button from '../../../components/ui/Button.svelte';
  import { qrStore } from '../state/generator.svelte';
</script>

<div class="bg-white border border-zinc-200 rounded-xl shadow-xs overflow-hidden flex flex-col h-full">
  <div class="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
    <div>
      <h2 class="text-sm font-bold text-zinc-900">Batched Identifiers</h2>
      <p class="text-xs text-zinc-500">Bundled sample rows are demo data; scan counts are illustrative</p>
    </div>
    <div class="flex items-center gap-2">
      <span class="text-xs text-zinc-500">Total: <strong class="font-semibold text-zinc-950">{qrStore.items.length}</strong></span>
    </div>
  </div>

  <div class="relative overflow-x-auto flex-1 max-h-[580px] overflow-y-auto">
    <table class="w-full text-left border-collapse">
      <thead>
        <tr class="bg-zinc-50 border-b border-zinc-100">
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Identifier</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Source Batch</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Scans</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Format</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Status</th>
          <th class="px-5 py-3 text-[11px] font-bold text-zinc-500 uppercase tracking-wider text-right">Action</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-zinc-100">
        {#each qrStore.items as item (item.id)}
          <!-- A11Y-002: rows are keyboard-operable (Tab + Enter/Space) with a visible focus ring -->
          <tr
            class="hover:bg-zinc-50/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 {qrStore.selectedId === item.id ? 'bg-indigo-50/40 hover:bg-indigo-50/50' : ''}"
            tabindex="0"
            aria-current={qrStore.selectedId === item.id ? 'true' : undefined}
            onclick={() => qrStore.selectedId = item.id}
            onkeydown={(e) => {
              // Only handle keys aimed at the row itself; never swallow
              // Enter/Space activation of the nested delete button.
              if (e.target !== e.currentTarget) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                qrStore.selectedId = item.id;
              }
            }}
          >
            <td class="px-5 py-3.5 whitespace-nowrap">
              <div class="flex flex-col gap-0.5">
                <span class="text-xs font-bold text-zinc-900">{item.name}</span>
                <span class="text-[10px] font-mono text-zinc-600">{item.id} • {item.createdAt}</span>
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
              <!-- A11Y-001: icon-only button gets an accessible name via sr-only text -->
              <Button 
                variant="ghost"
                size="sm"
                onclick={() => qrStore.deleteItem(item.id)}
              >
                <span class="sr-only">Delete {item.name}</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-zinc-500 hover:text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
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