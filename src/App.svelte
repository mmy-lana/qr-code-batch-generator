<script lang="ts">
  import Navbar from './components/layout/Navbar.svelte';
  import Footer from './components/layout/Footer.svelte';
  import GeneratorForm from './features/qr-generator/components/GeneratorForm.svelte';
  import BatchList from './features/qr-generator/components/BatchList.svelte';
  import QRPreview from './features/qr-generator/components/QRPreview.svelte';
  import { qrStore } from './features/qr-generator/state/generator.svelte';

  // CONTENT-001: overview metrics are derived from live store state instead of
  // hard-coded figures presented as enterprise telemetry.
  const batchCount = $derived(new Set(qrStore.items.map((item) => item.batchName)).size);
  const activeCount = $derived(qrStore.items.filter((item) => item.status === 'active').length);
</script>

<div class="flex flex-col h-screen w-screen bg-zinc-50/50 overflow-hidden font-sans antialiased text-zinc-900">
  <!-- Core SaaS Header -->
  <Navbar />

  <!-- Layout Container -->
  <main class="flex-1 overflow-y-auto p-6 md:p-8">
    <div class="max-w-[1400px] mx-auto flex flex-col gap-6">
      
      <!-- Top Overview Dashboard Metrics (CONTENT-001: live store values, not mock telemetry) -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white border border-zinc-200 rounded-xl p-5 shadow-2xs flex justify-between items-center">
          <div>
            <p class="text-xs font-semibold text-zinc-500">QR Codes in Workspace</p>
            <p class="text-2xl font-bold text-zinc-900 mt-1">{qrStore.items.length}</p>
          </div>
          <div class="p-2.5 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
        </div>

        <div class="bg-white border border-zinc-200 rounded-xl p-5 shadow-2xs flex justify-between items-center">
          <div>
            <p class="text-xs font-semibold text-zinc-500">Source Batches</p>
            <p class="text-2xl font-bold text-zinc-900 mt-1">{batchCount}</p>
          </div>
          <div class="p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-600">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
        </div>

        <div class="bg-white border border-zinc-200 rounded-xl p-5 shadow-2xs flex justify-between items-center">
          <div>
            <p class="text-xs font-semibold text-zinc-500">Active Codes</p>
            <p class="text-2xl font-bold text-zinc-900 mt-1">{activeCount}</p>
          </div>
          <div class="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Main Columns Grid Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Configuration Side panel -->
        <div class="min-w-0 lg:col-span-4">
          <GeneratorForm />
        </div>

        <!-- Central Tracking Board -->
        <div class="min-w-0 h-full lg:col-span-5">
          <BatchList />
        </div>

        <!-- Right Side Live Visualizer Previewer -->
        <div class="min-w-0 lg:col-span-3">
          <QRPreview />
        </div>
      </div>

    </div>
  </main>

  <!-- Clean Bottom Bar -->
  <Footer />
</div>