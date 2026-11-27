<script lang="ts">
  import Card from '../../../components/ui/Card.svelte';
  import Button from '../../../components/ui/Button.svelte';
  import Input from '../../../components/ui/Input.svelte';
  import {
    qrStore,
    getCountError,
    getSequenceError,
    getPrefixError,
    getColorContrastError
  } from '../state/generator.svelte';
  import type { BatchSettings, ErrorCorrectionLevel } from '../types';

  let batchName = $state('Sequoia Logistics');
  let baseUrl = $state('http://192.168.1.22:5173'); // Added reactive base URL state
  let prefix = $state('vcard-seq');
  let startSequence = $state(104);
  let count = $state(10);
  let size = $state(512);
  let format = $state<'PNG' | 'SVG' | 'PDF'>('SVG');
  let errorCorrection = $state<ErrorCorrectionLevel>('Q');
  let colorDark = $state('#09090b');
  let colorLight = $state('#ffffff');

  // Live inline validation (BUG-002): invalid input shows a visible message and
  // disables Generate, and the store rejects the same contract at its boundary.
  const countError = $derived(getCountError(count));
  const sequenceError = $derived(getSequenceError(startSequence));
  const prefixError = $derived(getPrefixError(prefix));
  const colorError = $derived(getColorContrastError(colorDark, colorLight));
  const formInvalid = $derived(!!(countError || sequenceError || prefixError || colorError));

  function handleCreateBatch() {
    const settings: BatchSettings = {
      batchName,
      baseUrl, // Bound parameter passed to state machine
      prefix,
      startSequence,
      count,
      format,
      size,
      errorCorrection,
      colorDark,
      colorLight
    };
    qrStore.generateBatch(settings);
  }
</script>

<Card>
  {#snippet header()}
    <div class="flex items-center gap-2">
      <div class="p-1 bg-indigo-50 border border-indigo-100 rounded text-indigo-600">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </div>
      <div>
        <h2 class="text-sm font-bold text-zinc-900">Configure Batch</h2>
        <p class="text-xs text-zinc-500">Configure sequence & generation criteria</p>
      </div>
    </div>
  {/snippet}

  <div class="flex flex-col gap-4.5">
    <Input label="Batch Name" id="batch-name" bind:value={batchName} placeholder="e.g. Retail Store Signs" />
    
    <!-- New Field mapping URL targets -->
    <Input label="Target Base URL" id="base-url" bind:value={baseUrl} placeholder="e.g. http://192.168.1.x:5173" description="The URL/domain encoded inside the generated QR codes" />
    
    <div class="grid grid-cols-2 gap-3.5">
      <div class="flex flex-col gap-1.5">
        <Input label="Code Prefix" id="prefix" bind:value={prefix} placeholder="e.g. qr-retail" error={prefixError} />
      </div>
      <div class="flex flex-col gap-1.5">
        <Input label="Sequence Start" id="seq-start" type="number" bind:value={startSequence} error={sequenceError} />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3.5">
      <div class="flex flex-col gap-1.5">
        <Input label="Generation Count" id="count" type="number" bind:value={count} min={1} max={100} description="Max 100 per run" error={countError} />
      </div>
      
      <div class="flex flex-col gap-1.5">
        <label for="format" class="text-xs font-semibold text-zinc-700">Export Format</label>
        <select id="format" bind:value={format} class="w-full text-sm bg-white border border-zinc-200 rounded-lg px-3 py-2 text-zinc-900 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 shadow-2xs">
          <option value="PNG">PNG Image</option>
          <option value="SVG">SVG Vector</option>
          <option value="PDF">Print PDF</option>
        </select>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3.5">
      <div class="flex flex-col gap-1.5">
        <label for="resolution" class="text-xs font-semibold text-zinc-700">Resolution Size</label>
        <select id="resolution" bind:value={size} class="w-full text-sm bg-white border border-zinc-200 rounded-lg px-3 py-2 text-zinc-900 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 shadow-2xs">
          <option value={256}>256 x 256 px (Standard)</option>
          <option value={512}>512 x 512 px (Retina)</option>
          <option value={1024}>1024 x 1024 px (High Res)</option>
          <option value={2048}>2048 x 2048 px (Print / Vector)</option>
        </select>
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="ecc" class="text-xs font-semibold text-zinc-700">Error Correction</label>
        <select id="ecc" bind:value={errorCorrection} class="w-full text-sm bg-white border border-zinc-200 rounded-lg px-3 py-2 text-zinc-900 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 shadow-2xs">
          <option value="L">Low (7%)</option>
          <option value="M">Medium (15%)</option>
          <option value="Q">Quartile (25%)</option>
          <option value="H">High (30%)</option>
        </select>
      </div>
    </div>

    <div class="flex flex-col gap-1.5">
      <span class="text-xs font-semibold text-zinc-700">QR Colors</span>
      <div class="grid grid-cols-2 gap-3.5">
        <label class="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 cursor-pointer">
          <input type="color" bind:value={colorDark} aria-label="QR module (foreground) color" class="h-7 w-9 shrink-0 rounded border border-zinc-200 bg-white p-0.5 cursor-pointer" />
          <span class="text-xs text-zinc-600">Foreground</span>
        </label>
        <label class="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 cursor-pointer">
          <input type="color" bind:value={colorLight} aria-label="QR background color" class="h-7 w-9 shrink-0 rounded border border-zinc-200 bg-white p-0.5 cursor-pointer" />
          <span class="text-xs text-zinc-600">Background</span>
        </label>
      </div>
      {#if colorError}
        <p role="alert" class="text-[11px] font-medium text-rose-600">{colorError}</p>
      {/if}
    </div>
  </div>

  {#snippet footer()}
    <Button variant="secondary" size="sm" onclick={() => {
      batchName = ''; prefix = ''; startSequence = 1; count = 5;
    }}>Reset</Button>
    <Button variant="primary" size="sm" disabled={formInvalid} onclick={handleCreateBatch}>
     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
      </svg>
      Generate QR Batch
    </Button>
  {/snippet}
</Card>