<script lang="ts">
  import QRCode from 'qrcode';
  import Card from '../../../components/ui/Card.svelte';
  import Button from '../../../components/ui/Button.svelte';
  import { qrStore } from '../state/generator.svelte';
  import { downloadBlob, exportBatchZip, exportItemFile, getQrEncodeError } from '../utils/qrExport';

  const selectedItem = $derived(qrStore.selectedItem);
  let canvasElement = $state<HTMLCanvasElement | null>(null);
  let renderError = $state<string | null>(null);
  let exportError = $state<string | null>(null);
  let exporting = $state(false);
  let renderToken = 0;

  const visibleError = $derived(renderError ?? qrStore.lastError ?? exportError);

  // ISO/IEC 18004 recommends a quiet zone of at least 4 modules around the
  // symbol; a 1-module border is not reliably scannable (BUG-005).
  const QUIET_ZONE_MODULES = 4;

  function clearCanvas(canvas: HTMLCanvasElement) {
    // Resetting width clears the bitmap without needing a 2d context,
    // so a failed render can never leave the previous code on screen.
    canvas.width = canvas.width;
  }

  function fitPreviewBox(canvas: HTMLCanvasElement) {
    // The renderer sizes the bitmap AND its inline style to the rendered
    // resolution; pin the on-screen box so large resolutions (up to 2048 px)
    // preview at a fixed size without distorting the layout.
    canvas.style.width = '176px';
    canvas.style.height = '176px';
  }

  function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }

  // Reactively render a compliant QR matrix when selected item or value changes
  $effect(() => {
    const item = selectedItem;
    const canvas = canvasElement;
    if (!item || !canvas) {
      renderError = null;
      return;
    }

    // Never attempt (or keep) a render for a value that cannot be encoded.
    const encodeError = getQrEncodeError(item.value, item.errorCorrection);
    if (encodeError) {
      clearCanvas(canvas);
      renderError = `Preview unavailable: ${encodeError}`;
      return;
    }

    const token = ++renderToken;
    fitPreviewBox(canvas);
    try {
      QRCode.toCanvas(
        canvas, 
        item.value, 
        {
          // The item's real configuration (BUG-004): resolution, error
          // correction and colors all reach the encoder — nothing ignored.
          width: item.size,
          margin: QUIET_ZONE_MODULES,
          errorCorrectionLevel: item.errorCorrection,
          color: {
            dark: item.colorDark,
            light: item.colorLight
          }
        }, 
        (err) => {
          if (token !== renderToken) return; // ignore stale render callbacks
          fitPreviewBox(canvas);
          if (err) {
            console.error('QR Render Error:', err);
            clearCanvas(canvas);
            renderError = `Preview unavailable: ${errorMessage(err)}`;
          } else {
            renderError = null;
          }
        }
      );
    } catch (err) {
      console.error('QR Render Error:', err);
      clearCanvas(canvas);
      renderError = `Preview unavailable: ${errorMessage(err)}`;
    }
  });

  async function downloadSelected() {
    const item = selectedItem;
    if (!item || exporting) return;
    exporting = true;
    exportError = null;
    try {
      const file = await exportItemFile(item);
      downloadBlob(file.blob, file.filename);
    } catch (err) {
      exportError = `Export failed: ${errorMessage(err)}`;
    } finally {
      exporting = false;
    }
  }

  async function downloadAssets() {
    const item = selectedItem;
    if (!item || exporting) return;
    exporting = true;
    exportError = null;
    try {
      const batchItems = qrStore.items.filter((entry) => entry.batchName === item.batchName);
      const file = await exportBatchZip(batchItems, item.batchName);
      downloadBlob(file.blob, file.filename);
    } catch (err) {
      exportError = `Export failed: ${errorMessage(err)}`;
    } finally {
      exporting = false;
    }
  }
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

  {#if visibleError}
    <div class="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700" role="alert">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
      </svg>
      <span>{visibleError}</span>
    </div>
  {/if}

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
        <div class="flex justify-between items-center text-xs">
          <span class="text-zinc-500 font-medium">Error Correction</span>
          <span class="font-mono text-zinc-700">Level {selectedItem.errorCorrection}</span>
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
    <Button variant="primary" size="sm" disabled={!selectedItem || exporting} onclick={downloadSelected}>
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      Download {selectedItem ? selectedItem.format : 'Asset'}
    </Button>
    <Button variant="secondary" size="sm" disabled={!selectedItem || exporting} onclick={downloadAssets}>
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      Download Assets
    </Button>
  {/snippet}
</Card>