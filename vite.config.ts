import { defineConfig } from 'vitest/config';
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1500 },
  server: { port: 5190 },
  test: { include: ['tests/**/*.test.ts'] },
});
