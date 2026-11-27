import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// INFRA-001: unit test runner. The Svelte plugin compiles `.svelte.ts` runes
// modules (the generator store) so they can be tested in a plain Node context.
export default defineConfig({
  plugins: [svelte()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
