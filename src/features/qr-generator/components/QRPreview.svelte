<script lang="ts">
  import QRCode from 'qrcode';
  import Card from '../../../components/ui/Card.svelte';
  import Button from '../../../components/ui/Button.svelte';
  import { qrStore } from '../state/generator.svelte';

  const selectedItem = $derived(qrStore.selectedItem);
  let canvasElement = $state<HTMLCanvasElement | null>(null);

  // Reactively render a compliant QR matrix when selected item or value changes
  $effect(() => {
    if (selectedItem && canvasElement) {
      QRCode.toCanvas(
        canvasElement, 
        selectedItem.value, 
        {
          width: 180,
          margin: 1,
          color: {
            dark: '#09090b', // zinc-950
            light: '#ffffff'
          }
        }, 
        (err) => {
          if (err) console.error('QR Render Error:', err);
        }
      );
    }
  });
</script>

<Card>
  {#snippet header()}
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-sm font-bold text-zinc-900">QR Asset Preview</h2>
        <p class="text-xs text-zinc-500">Live high-fidelity representation</p>
      </div>
      {#if selectedItem}
        <span class="text-[10px] font-mono bg-zinc-100 text-zinc-600 border border-zinc-200 px-1.5 py-0.5 rounded-sm uppercase">
          {selectedItem.format}
        </span>
      {/if}
    </div>
  {/snippet}

  {#if selectedItem}
    <div class="flex flex-col items-center justify-center py-6 gap-6">
      <!-- Real Scannable Canvas Element -->
      <div class="relative bg-white border border-zinc-200 p-4 rounded-2xl shadow-sm">
        <canvas bind:this={canvasElement} class="h-44 w-44 rounded-lg"></canvas>
      </div>

      <!-- Live Metadata Display -->
      <div class="w-full bg-zinc-50 rounded-lg border border-zinc-200/60 p-4 flex flex-col gap-3">
        <div class="flex justify-between items-center text-xs">
          <span class="text-zinc-500 font-medium">Identifier Name</span>
          <span class="font-bold text-zinc-900">{selectedItem.name}</span>
        </div>
        <div class="flex justify-between items-center text-xs">
          <span class="text-zinc-500 font-medium">Resolution</span>
          <span class="font-mono text-zinc-700">{selectedItem.size} x {selectedItem.size} px</span>
        </div>
        <div class="flex justify-between items-start text-xs gap-3">
          <span class="text-zinc-500 font-medium shrink-0">Encoded URL</span>
          <span class="font-mono text-zinc-700 break-all text-right">{selectedItem.value}</span>
        </div>
      </div>
    </div>
  {:else}
    <div class="flex flex-col items-center justify-center py-16 text-center">
      <div class="h-12 w-12 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-400 mb-3">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
        </svg>
      </div>
      <p class="text-sm font-semibold text-zinc-700">No Item Selected</p>
      <p class="text-xs text-zinc-500 mt-1">Select an active identifier to preview vector data.</p>
    </div>
  {/if}

  {#snippet footer()}
    <Button variant="secondary" size="sm" disabled={!selectedItem}>
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      Download Assets
    </Button>
  {/snippet}
</Card>